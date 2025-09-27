"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import type { Question } from "@/lib/quiz"
import { ChevronLeft, ChevronRight, Flag } from "lucide-react"
import { AIHintComponent } from "@/components/ai/ai-hint"

interface QuizQuestionProps {
  question: Question
  questionNumber: number
  totalQuestions: number
  selectedAnswer: number | null
  onAnswerSelect: (answer: number) => void
  onPrevious: () => void
  onNext: () => void
  onSubmit: () => void
  canGoBack: boolean
  canGoNext: boolean
  isLastQuestion: boolean
}

export function QuizQuestion({
  question,
  questionNumber,
  totalQuestions,
  selectedAnswer,
  onAnswerSelect,
  onPrevious,
  onNext,
  onSubmit,
  canGoBack,
  canGoNext,
  isLastQuestion,
}: QuizQuestionProps) {
  const [showHint, setShowHint] = useState(false)

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between mb-2">
          <Badge variant="outline">Question {questionNumber + 1}</Badge>
          <Badge
            variant={
              question.difficulty === "easy"
                ? "secondary"
                : question.difficulty === "medium"
                  ? "default"
                  : "destructive"
            }
          >
            {question.difficulty}
          </Badge>
        </div>
        <CardTitle className="text-xl leading-relaxed text-balance">{question.question}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <RadioGroup
          value={selectedAnswer?.toString() || ""}
          onValueChange={(value) => onAnswerSelect(Number(value))}
          className="space-y-3"
        >
          {question.options.map((option, index) => (
            <div
              key={index}
              className={`flex items-center space-x-3 p-4 rounded-lg border transition-colors hover:bg-accent ${
                selectedAnswer === index ? "border-primary bg-primary/5" : "border-border"
              }`}
            >
              <RadioGroupItem value={index.toString()} id={`option-${index}`} />
              <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer text-sm leading-relaxed">
                <span className="font-medium mr-2">{String.fromCharCode(65 + index)}.</span>
                {option}
              </Label>
            </div>
          ))}
        </RadioGroup>

        <div className="space-y-4">
          {question.explanation && (
            <div className="space-y-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowHint(!showHint)}
                className="flex items-center gap-2 text-muted-foreground"
              >
                <Flag className="w-4 h-4" />
                {showHint ? "Hide Hint" : "Show Hint"}
              </Button>
              {showHint && (
                <div className="p-3 bg-muted rounded-lg text-sm text-muted-foreground">
                  <strong>Hint:</strong> {question.explanation}
                </div>
              )}
            </div>
          )}

          <AIHintComponent question={question.question} options={question.options} />
        </div>

        <div className="flex items-center justify-between pt-4">
          <Button
            variant="outline"
            onClick={onPrevious}
            disabled={!canGoBack}
            className="flex items-center gap-2 bg-transparent"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>

          <div className="text-sm text-muted-foreground">
            {questionNumber + 1} of {totalQuestions}
          </div>

          {isLastQuestion ? (
            <Button onClick={onSubmit} className="flex items-center gap-2">
              Submit Quiz
            </Button>
          ) : (
            <Button onClick={onNext} disabled={!canGoNext} className="flex items-center gap-2">
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
