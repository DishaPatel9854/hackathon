"use client"

import { useState, useEffect } from "react"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Clock, AlertTriangle } from "lucide-react"

interface QuizTimerProps {
  totalTime: number // in seconds
  onTimeUp: () => void
  isActive: boolean
}

export function QuizTimer({ totalTime, onTimeUp, isActive }: QuizTimerProps) {
  const [timeLeft, setTimeLeft] = useState(totalTime)

  useEffect(() => {
    if (!isActive) return

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          onTimeUp()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [isActive, onTimeUp])

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const progress = ((totalTime - timeLeft) / totalTime) * 100
  const isLowTime = timeLeft <= 60 // Last minute warning

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className={`w-4 h-4 ${isLowTime ? "text-destructive" : "text-muted-foreground"}`} />
          <span className="text-sm font-medium">Time Remaining</span>
        </div>
        <Badge variant={isLowTime ? "destructive" : "secondary"} className="flex items-center gap-1">
          {isLowTime && <AlertTriangle className="w-3 h-3" />}
          {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
        </Badge>
      </div>

      <div className="space-y-2">
        <Progress value={progress} className="h-2" />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Started</span>
          <span>
            {Math.floor(totalTime / 60)} min{Math.floor(totalTime / 60) !== 1 ? "s" : ""} total
          </span>
        </div>
      </div>

      {isLowTime && (
        <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-2 rounded-lg">
          <AlertTriangle className="w-4 h-4" />
          <span>Less than 1 minute remaining!</span>
        </div>
      )}
    </div>
  )
}
