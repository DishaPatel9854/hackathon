import { quizService, type QuizAttempt } from "./quiz"

export interface LeaderboardEntry {
  userId: string
  userName: string
  userAvatar?: string
  totalAttempts: number
  averageScore: number
  bestScore: number
  totalQuizzes: number
  rank: number
  recentActivity: Date
  badges: string[]
}

export interface QuizLeaderboard {
  quizId: string
  quizTitle: string
  entries: LeaderboardEntry[]
}

class LeaderboardService {
  getGlobalLeaderboard(): LeaderboardEntry[] {
    const attempts = quizService.getAllAttempts()

    // Group attempts by user
    const userStats = new Map<
      string,
      {
        attempts: QuizAttempt[]
        userName: string
        userAvatar?: string
      }
    >()

    attempts.forEach((attempt) => {
      if (!userStats.has(attempt.userId)) {
        userStats.set(attempt.userId, {
          attempts: [],
          userName: attempt.userName,
          userAvatar: attempt.userAvatar,
        })
      }
      userStats.get(attempt.userId)!.attempts.push(attempt)
    })

    // Calculate stats for each user
    const leaderboardEntries: LeaderboardEntry[] = []

    userStats.forEach((userData, userId) => {
      const userAttempts = userData.attempts
      const totalAttempts = userAttempts.length
      const averageScore = Math.round(userAttempts.reduce((sum, attempt) => sum + attempt.score, 0) / totalAttempts)
      const bestScore = Math.max(...userAttempts.map((attempt) => attempt.score))
      const uniqueQuizzes = new Set(userAttempts.map((attempt) => attempt.quizId))
      const totalQuizzes = uniqueQuizzes.size
      const recentActivity = new Date(Math.max(...userAttempts.map((attempt) => attempt.completedAt.getTime())))

      // Calculate badges
      const badges = this.calculateBadges(userAttempts, averageScore, bestScore, totalQuizzes)

      leaderboardEntries.push({
        userId,
        userName: userData.userName,
        userAvatar: userData.userAvatar,
        totalAttempts,
        averageScore,
        bestScore,
        totalQuizzes,
        rank: 0, // Will be set after sorting
        recentActivity,
        badges,
      })
    })

    // Sort by average score (descending), then by total attempts (descending)
    leaderboardEntries.sort((a, b) => {
      if (a.averageScore !== b.averageScore) {
        return b.averageScore - a.averageScore
      }
      return b.totalAttempts - a.totalAttempts
    })

    // Assign ranks
    leaderboardEntries.forEach((entry, index) => {
      entry.rank = index + 1
    })

    return leaderboardEntries
  }

  getQuizLeaderboard(quizId: string): QuizLeaderboard | null {
    const quiz = quizService.getQuizById(quizId)
    if (!quiz) return null

    const attempts = quizService.getAttemptsByQuizId(quizId)

    // Group by user and get best score for each
    const userBestScores = new Map<string, QuizAttempt>()

    attempts.forEach((attempt) => {
      const existing = userBestScores.get(attempt.userId)
      if (!existing || attempt.score > existing.score) {
        userBestScores.set(attempt.userId, attempt)
      }
    })

    const entries: LeaderboardEntry[] = []

    userBestScores.forEach((bestAttempt, userId) => {
      const userAttempts = attempts.filter((attempt) => attempt.userId === userId)
      const averageScore = Math.round(
        userAttempts.reduce((sum, attempt) => sum + attempt.score, 0) / userAttempts.length,
      )

      entries.push({
        userId,
        userName: bestAttempt.userName,
        userAvatar: bestAttempt.userAvatar,
        totalAttempts: userAttempts.length,
        averageScore,
        bestScore: bestAttempt.score,
        totalQuizzes: 1,
        rank: 0,
        recentActivity: bestAttempt.completedAt,
        badges: this.calculateBadges([bestAttempt], averageScore, bestAttempt.score, 1),
      })
    })

    // Sort by best score (descending), then by fewest attempts (ascending)
    entries.sort((a, b) => {
      if (a.bestScore !== b.bestScore) {
        return b.bestScore - a.bestScore
      }
      return a.totalAttempts - b.totalAttempts
    })

    // Assign ranks
    entries.forEach((entry, index) => {
      entry.rank = index + 1
    })

    return {
      quizId,
      quizTitle: quiz.title,
      entries,
    }
  }

  private calculateBadges(
    attempts: QuizAttempt[],
    averageScore: number,
    bestScore: number,
    totalQuizzes: number,
  ): string[] {
    const badges: string[] = []

    // Score-based badges
    if (bestScore === 100) badges.push("Perfect Score")
    else if (bestScore >= 95) badges.push("Near Perfect")
    else if (bestScore >= 90) badges.push("Excellent")
    else if (averageScore >= 85) badges.push("Consistent")

    // Activity-based badges
    if (totalQuizzes >= 10) badges.push("Quiz Master")
    else if (totalQuizzes >= 5) badges.push("Active Learner")

    if (attempts.length >= 20) badges.push("Dedicated")
    else if (attempts.length >= 10) badges.push("Persistent")

    // Speed badges (if completed quickly)
    const fastCompletions = attempts.filter((attempt) => {
      const quiz = quizService.getQuizById(attempt.quizId)
      if (!quiz) return false
      const expectedTime = quiz.timeLimit * 60 * 0.7 // 70% of time limit
      return attempt.timeSpent <= expectedTime && attempt.score >= 80
    })

    if (fastCompletions.length >= 3) badges.push("Speed Demon")

    // Recent activity
    const recentAttempts = attempts.filter((attempt) => {
      const daysSince = (Date.now() - attempt.completedAt.getTime()) / (1000 * 60 * 60 * 24)
      return daysSince <= 7
    })

    if (recentAttempts.length >= 3) badges.push("On Fire")

    return badges.slice(0, 3) // Limit to 3 badges
  }

  getTopPerformers(limit = 10): LeaderboardEntry[] {
    return this.getGlobalLeaderboard().slice(0, limit)
  }

  getUserRank(userId: string): { rank: number; total: number } | null {
    const leaderboard = this.getGlobalLeaderboard()
    const userEntry = leaderboard.find((entry) => entry.userId === userId)

    if (!userEntry) return null

    return {
      rank: userEntry.rank,
      total: leaderboard.length,
    }
  }
}

export const leaderboardService = new LeaderboardService()
