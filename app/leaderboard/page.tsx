"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Trophy, Users, TrendingUp, ArrowLeft, Crown, Target, Medal } from "lucide-react"
import { type LeaderboardEntry, type QuizLeaderboard, leaderboardService } from "@/lib/leaderboard"
import { quizService } from "@/lib/quiz"
import { LeaderboardTable } from "@/components/leaderboard/leaderboard-table"
import { TopPerformers } from "@/components/leaderboard/top-performers"

export default function LeaderboardPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [globalLeaderboard, setGlobalLeaderboard] = useState<LeaderboardEntry[]>([])
  const [quizLeaderboards, setQuizLeaderboards] = useState<QuizLeaderboard[]>([])
  const [selectedQuizId, setSelectedQuizId] = useState<string>("all")
  const [userRank, setUserRank] = useState<{ rank: number; total: number } | null>(null)

  useEffect(() => {
    if (!user) {
      router.push("/")
      return
    }

    // Load global leaderboard
    const global = leaderboardService.getGlobalLeaderboard()
    setGlobalLeaderboard(global)

    // Load quiz-specific leaderboards
    const quizzes = quizService.getAllQuizzes().filter((quiz) => quiz.isActive)
    const quizLeaderboardsData: QuizLeaderboard[] = []

    quizzes.forEach((quiz) => {
      const leaderboard = leaderboardService.getQuizLeaderboard(quiz.id)
      if (leaderboard && leaderboard.entries.length > 0) {
        quizLeaderboardsData.push(leaderboard)
      }
    })

    setQuizLeaderboards(quizLeaderboardsData)

    // Get user rank
    if (user) {
      const rank = leaderboardService.getUserRank(user.id)
      setUserRank(rank)
    }
  }, [user, router])

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  const currentLeaderboard =
    selectedQuizId === "all"
      ? globalLeaderboard
      : quizLeaderboards.find((ql) => ql.quizId === selectedQuizId)?.entries || []

  const topPerformers = globalLeaderboard.slice(0, 3)
  const userEntry = globalLeaderboard.find((entry) => entry.userId === user.id)

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Trophy className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold">Leaderboard</h1>
          </div>

          <div className="flex items-center gap-4">
            <Avatar className="w-8 h-8">
              <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Header Stats */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Quiz Champions</h2>
          <p className="text-muted-foreground mb-6">
            See how you rank against other learners and celebrate top performers
          </p>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Total Players</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">{globalLeaderboard.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-chart-2/10 rounded-lg flex items-center justify-center">
                    <Target className="w-5 h-5 text-chart-2" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Your Rank</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-chart-2">{userRank ? `#${userRank.rank}` : "N/A"}</div>
                {userRank && <p className="text-xs text-muted-foreground">of {userRank.total} players</p>}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-chart-3/10 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-chart-3" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Your Avg Score</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-chart-3">{userEntry ? `${userEntry.averageScore}%` : "0%"}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-chart-4/10 rounded-lg flex items-center justify-center">
                    <Medal className="w-5 h-5 text-chart-4" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Your Best Score</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-chart-4">{userEntry ? `${userEntry.bestScore}%` : "0%"}</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Top Performers */}
        <div className="mb-8">
          <TopPerformers entries={topPerformers} />
        </div>

        {/* Your Performance */}
        {userEntry && (
          <Card className="mb-8 border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-primary" />
                Your Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-6">
                <Avatar className="w-16 h-16">
                  <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
                  <AvatarFallback className="text-lg">{user.name.charAt(0)}</AvatarFallback>
                </Avatar>

                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">{user.name}</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Rank</p>
                      <p className="font-semibold text-lg">#{userEntry.rank}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Avg Score</p>
                      <p className="font-semibold text-lg">{userEntry.averageScore}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Best Score</p>
                      <p className="font-semibold text-lg">{userEntry.bestScore}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Attempts</p>
                      <p className="font-semibold text-lg">{userEntry.totalAttempts}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {userEntry.badges.map((badge, index) => (
                    <Badge key={index} variant="default">
                      {badge}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Leaderboard Tabs */}
        <Tabs defaultValue="global" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <TabsList>
              <TabsTrigger value="global">Global Leaderboard</TabsTrigger>
              <TabsTrigger value="quiz">Quiz Specific</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="global">
            <LeaderboardTable entries={globalLeaderboard} title="Global Leaderboard" currentUserId={user.id} />
          </TabsContent>

          <TabsContent value="quiz" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <CardTitle>Quiz-Specific Leaderboards</CardTitle>
                    <CardDescription>View rankings for individual quizzes</CardDescription>
                  </div>

                  <Select value={selectedQuizId} onValueChange={setSelectedQuizId}>
                    <SelectTrigger className="w-full sm:w-[250px]">
                      <SelectValue placeholder="Select a quiz" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Quizzes</SelectItem>
                      {quizLeaderboards.map((ql) => (
                        <SelectItem key={ql.quizId} value={ql.quizId}>
                          {ql.quizTitle}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
            </Card>

            {selectedQuizId === "all" ? (
              <div className="space-y-6">
                {quizLeaderboards.map((ql) => (
                  <LeaderboardTable
                    key={ql.quizId}
                    entries={ql.entries}
                    title={ql.quizTitle}
                    showQuizCount={false}
                    currentUserId={user.id}
                  />
                ))}
              </div>
            ) : (
              <LeaderboardTable
                entries={currentLeaderboard}
                title={quizLeaderboards.find((ql) => ql.quizId === selectedQuizId)?.quizTitle || "Quiz Leaderboard"}
                showQuizCount={false}
                currentUserId={user.id}
              />
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
