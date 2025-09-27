"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { LeaderboardEntry } from "@/lib/leaderboard"
import { Trophy, Medal, Award, TrendingUp, Clock, Target } from "lucide-react"

interface LeaderboardTableProps {
  entries: LeaderboardEntry[]
  title?: string
  showQuizCount?: boolean
  currentUserId?: string
}

export function LeaderboardTable({
  entries,
  title = "Leaderboard",
  showQuizCount = true,
  currentUserId,
}: LeaderboardTableProps) {
  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-5 h-5 text-yellow-500" />
      case 2:
        return <Medal className="w-5 h-5 text-gray-400" />
      case 3:
        return <Award className="w-5 h-5 text-amber-600" />
      default:
        return (
          <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-muted-foreground">
            #{rank}
          </span>
        )
    }
  }

  const getBadgeVariant = (badge: string) => {
    switch (badge) {
      case "Perfect Score":
      case "Quiz Master":
        return "default" as const
      case "Near Perfect":
      case "Excellent":
      case "Speed Demon":
        return "secondary" as const
      case "On Fire":
      case "Dedicated":
        return "destructive" as const
      default:
        return "outline" as const
    }
  }

  const formatDate = (date: Date) => {
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 1) return "Today"
    if (diffDays === 2) return "Yesterday"
    if (diffDays <= 7) return `${diffDays - 1} days ago`
    return date.toLocaleDateString()
  }

  if (entries.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Trophy className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No entries yet. Be the first to take a quiz!</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Rank</TableHead>
                <TableHead>User</TableHead>
                <TableHead className="text-center">Avg Score</TableHead>
                <TableHead className="text-center">Best Score</TableHead>
                <TableHead className="text-center">Attempts</TableHead>
                {showQuizCount && <TableHead className="text-center">Quizzes</TableHead>}
                <TableHead className="text-center">Last Active</TableHead>
                <TableHead>Badges</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry, index) => (
                <TableRow
                  key={entry.userId}
                  className={`${entry.userId === currentUserId ? "bg-primary/5 border-primary/20" : ""} ${
                    index < 3 ? "bg-muted/30" : ""
                  }`}
                >
                  <TableCell>
                    <div className="flex items-center justify-center">{getRankIcon(entry.rank)}</div>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={entry.userAvatar || "/placeholder.svg"} alt={entry.userName} />
                        <AvatarFallback>{entry.userName.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{entry.userName}</p>
                        {entry.userId === currentUserId && (
                          <Badge variant="outline" className="text-xs">
                            You
                          </Badge>
                        )}
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <TrendingUp className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">{entry.averageScore}%</span>
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Target className="w-4 h-4 text-muted-foreground" />
                      <span
                        className={`font-medium ${
                          entry.bestScore >= 90
                            ? "text-green-600 dark:text-green-400"
                            : entry.bestScore >= 70
                              ? "text-blue-600 dark:text-blue-400"
                              : "text-muted-foreground"
                        }`}
                      >
                        {entry.bestScore}%
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    <span className="text-muted-foreground">{entry.totalAttempts}</span>
                  </TableCell>

                  {showQuizCount && (
                    <TableCell className="text-center">
                      <span className="text-muted-foreground">{entry.totalQuizzes}</span>
                    </TableCell>
                  )}

                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">{formatDate(entry.recentActivity)}</span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {entry.badges.map((badge, badgeIndex) => (
                        <Badge key={badgeIndex} variant={getBadgeVariant(badge)} className="text-xs">
                          {badge}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
