"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { LeaderboardEntry } from "@/lib/leaderboard"
import { Trophy, Medal, Award, Crown } from "lucide-react"

interface TopPerformersProps {
  entries: LeaderboardEntry[]
  limit?: number
}

export function TopPerformers({ entries, limit = 3 }: TopPerformersProps) {
  const topEntries = entries.slice(0, limit)

  if (topEntries.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-primary" />
            Top Performers
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Trophy className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No top performers yet!</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-6 h-6 text-yellow-500" />
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />
      case 3:
        return <Award className="w-6 h-6 text-amber-600" />
      default:
        return null
    }
  }

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "from-yellow-500/20 to-yellow-600/20 border-yellow-500/30"
      case 2:
        return "from-gray-400/20 to-gray-500/20 border-gray-400/30"
      case 3:
        return "from-amber-600/20 to-amber-700/20 border-amber-600/30"
      default:
        return "from-muted/50 to-muted border-border"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Crown className="w-5 h-5 text-primary" />
          Top Performers
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {topEntries.map((entry, index) => (
            <div
              key={entry.userId}
              className={`relative p-4 rounded-lg bg-gradient-to-r border ${getRankColor(entry.rank)}`}
            >
              <div className="flex items-center gap-4">
                {/* Rank Icon */}
                <div className="flex-shrink-0">{getRankIcon(entry.rank)}</div>

                {/* User Info */}
                <div className="flex items-center gap-3 flex-1">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={entry.userAvatar || "/placeholder.svg"} alt={entry.userName} />
                    <AvatarFallback>{entry.userName.charAt(0)}</AvatarFallback>
                  </Avatar>

                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{entry.userName}</h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>Avg: {entry.averageScore}%</span>
                      <span>Best: {entry.bestScore}%</span>
                      <span>{entry.totalAttempts} attempts</span>
                    </div>
                  </div>
                </div>

                {/* Badges */}
                <div className="flex flex-col gap-1">
                  {entry.badges.slice(0, 2).map((badge, badgeIndex) => (
                    <Badge key={badgeIndex} variant="secondary" className="text-xs">
                      {badge}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Rank Number */}
              <div className="absolute top-2 right-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    entry.rank === 1
                      ? "bg-yellow-500 text-white"
                      : entry.rank === 2
                        ? "bg-gray-400 text-white"
                        : entry.rank === 3
                          ? "bg-amber-600 text-white"
                          : "bg-muted text-muted-foreground"
                  }`}
                >
                  #{entry.rank}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
