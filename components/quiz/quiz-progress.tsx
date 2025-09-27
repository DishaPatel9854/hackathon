"use client"

import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { CheckCircle } from "lucide-react"

interface QuizProgressProps {
  currentQuestion: number
  totalQuestions: number
  answeredQuestions: Set<number>
}

export function QuizProgress({ currentQuestion, totalQuestions, answeredQuestions }: QuizProgressProps) {
  const progress = (currentQuestion / totalQuestions) * 100
  const answeredCount = answeredQuestions.size

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="outline">
            Question {currentQuestion + 1} of {totalQuestions}
          </Badge>
          <Badge variant="secondary">{answeredCount} answered</Badge>
        </div>
      </div>

      <div className="space-y-2">
        <Progress value={progress} className="h-2" />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Progress</span>
          <span>{Math.round(progress)}% complete</span>
        </div>
      </div>

      {/* Question indicators */}
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: totalQuestions }, (_, index) => (
          <div
            key={index}
            className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-medium transition-colors ${
              index === currentQuestion
                ? "border-primary bg-primary text-primary-foreground"
                : answeredQuestions.has(index)
                  ? "border-green-500 bg-green-500 text-white"
                  : "border-muted-foreground/30 text-muted-foreground"
            }`}
          >
            {answeredQuestions.has(index) && index !== currentQuestion ? (
              <CheckCircle className="w-4 h-4" />
            ) : (
              index + 1
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
