"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Sparkles, Plus, RefreshCw } from "lucide-react"
import { aiService, type AIQuestionSuggestion } from "@/lib/ai"
import type { Question } from "@/lib/quiz"

interface QuestionGeneratorProps {
  onQuestionsGenerated: (questions: Omit<Question, "id">[]) => void
  onClose: () => void
}

export function QuestionGenerator({ onQuestionsGenerated, onClose }: QuestionGeneratorProps) {
  const [topic, setTopic] = useState("")
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium")
  const [count, setCount] = useState(5)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedQuestions, setGeneratedQuestions] = useState<AIQuestionSuggestion[]>([])
  const [selectedQuestions, setSelectedQuestions] = useState<Set<number>>(new Set())
  const [error, setError] = useState("")

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError("Please enter a topic")
      return
    }

    setIsGenerating(true)
    setError("")

    try {
      const questions = await aiService.generateQuestions(topic, difficulty, count)
      setGeneratedQuestions(questions)
      // Select all questions by default
      setSelectedQuestions(new Set(questions.map((_, index) => index)))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate questions")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleQuestionToggle = (index: number) => {
    const newSelected = new Set(selectedQuestions)
    if (newSelected.has(index)) {
      newSelected.delete(index)
    } else {
      newSelected.add(index)
    }
    setSelectedQuestions(newSelected)
  }

  const handleAddSelected = () => {
    const selectedQuestionsData = generatedQuestions
      .filter((_, index) => selectedQuestions.has(index))
      .map((q) => ({
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        difficulty: q.difficulty,
        category: q.category,
      }))

    onQuestionsGenerated(selectedQuestionsData)
    onClose()
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            AI Question Generator
          </CardTitle>
          <CardDescription>Generate quiz questions automatically using AI</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="topic">Topic</Label>
              <Input
                id="topic"
                placeholder="e.g., JavaScript, History, Science"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                disabled={isGenerating}
              />
            </div>

            <div className="space-y-2">
              <Label>Difficulty</Label>
              <Select value={difficulty} onValueChange={(value: "easy" | "medium" | "hard") => setDifficulty(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="count">Number of Questions</Label>
              <Select value={count.toString()} onValueChange={(value) => setCount(Number(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 Questions</SelectItem>
                  <SelectItem value="5">5 Questions</SelectItem>
                  <SelectItem value="10">10 Questions</SelectItem>
                  <SelectItem value="15">15 Questions</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button
              onClick={handleGenerate}
              disabled={isGenerating || !topic.trim()}
              className="flex items-center gap-2"
            >
              {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {isGenerating ? "Generating..." : "Generate Questions"}
            </Button>

            {generatedQuestions.length > 0 && (
              <Button variant="outline" onClick={handleGenerate} disabled={isGenerating}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Regenerate
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {generatedQuestions.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Generated Questions</CardTitle>
                <CardDescription>Select the questions you want to add to your quiz</CardDescription>
              </div>
              <Badge variant="secondary">{selectedQuestions.size} selected</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {generatedQuestions.map((question, index) => (
              <div
                key={index}
                className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                  selectedQuestions.has(index) ? "border-primary bg-primary/5" : "border-border hover:bg-accent"
                }`}
                onClick={() => handleQuestionToggle(index)}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    <div
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                        selectedQuestions.has(index)
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-muted-foreground"
                      }`}
                    >
                      {selectedQuestions.has(index) && <Plus className="w-3 h-3" />}
                    </div>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline">Q{index + 1}</Badge>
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

                    <h4 className="font-medium mb-3">{question.question}</h4>

                    <div className="space-y-2 mb-3">
                      {question.options.map((option, optionIndex) => (
                        <div
                          key={optionIndex}
                          className={`text-sm p-2 rounded ${
                            optionIndex === question.correctAnswer
                              ? "bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200"
                              : "bg-muted"
                          }`}
                        >
                          {String.fromCharCode(65 + optionIndex)}. {option}
                          {optionIndex === question.correctAnswer && (
                            <Badge variant="secondary" className="ml-2 text-xs">
                              Correct
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>

                    {question.explanation && (
                      <div className="text-sm text-muted-foreground bg-muted p-2 rounded">
                        <strong>Explanation:</strong> {question.explanation}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            <div className="flex items-center gap-4 pt-4">
              <Button
                onClick={handleAddSelected}
                disabled={selectedQuestions.size === 0}
                className="flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add {selectedQuestions.size} Selected Question{selectedQuestions.size !== 1 ? "s" : ""}
              </Button>
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
