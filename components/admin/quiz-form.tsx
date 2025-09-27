"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import type { Quiz, Question } from "@/lib/quiz"
import { Plus, Trash2, Edit, Sparkles } from "lucide-react"
import { QuestionForm } from "./question-form"
import { QuestionGenerator } from "@/components/ai/question-generator"

interface QuizFormProps {
  quiz?: Quiz
  onSave: (quiz: Omit<Quiz, "id" | "createdAt" | "updatedAt">) => void
  onCancel: () => void
}

export function QuizForm({ quiz, onSave, onCancel }: QuizFormProps) {
  const [title, setTitle] = useState(quiz?.title || "")
  const [description, setDescription] = useState(quiz?.description || "")
  const [category, setCategory] = useState(quiz?.category || "")
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">(quiz?.difficulty || "easy")
  const [timeLimit, setTimeLimit] = useState(quiz?.timeLimit || 15)
  const [isActive, setIsActive] = useState(quiz?.isActive ?? true)
  const [questions, setQuestions] = useState<Question[]>(quiz?.questions || [])
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null)
  const [showQuestionForm, setShowQuestionForm] = useState(false)
  const [showAIGenerator, setShowAIGenerator] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (questions.length === 0) {
      alert("Please add at least one question")
      return
    }

    onSave({
      title,
      description,
      category,
      difficulty,
      timeLimit,
      isActive,
      questions,
      createdBy: "1", // Current admin user
    })
  }

  const handleAddQuestion = (question: Omit<Question, "id">) => {
    const newQuestion: Question = {
      ...question,
      id: `q${Date.now()}`,
    }
    setQuestions([...questions, newQuestion])
    setShowQuestionForm(false)
  }

  const handleEditQuestion = (question: Question) => {
    const updatedQuestions = questions.map((q) => (q.id === question.id ? question : q))
    setQuestions(updatedQuestions)
    setEditingQuestion(null)
  }

  const handleDeleteQuestion = (questionId: string) => {
    setQuestions(questions.filter((q) => q.id !== questionId))
  }

  const handleAIQuestionsGenerated = (aiQuestions: Omit<Question, "id">[]) => {
    const newQuestions = aiQuestions.map((q) => ({
      ...q,
      id: `q${Date.now()}_${Math.random()}`,
    }))
    setQuestions([...questions, ...newQuestions])
    setShowAIGenerator(false)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{quiz ? "Edit Quiz" : "Create New Quiz"}</CardTitle>
          <CardDescription>
            {quiz ? "Update quiz details and questions" : "Fill in the quiz information and add questions"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Quiz Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter quiz title"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g., Programming, Science, History"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what this quiz covers"
                rows={3}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                <Label htmlFor="timeLimit">Time Limit (minutes)</Label>
                <Input
                  id="timeLimit"
                  type="number"
                  min="1"
                  max="180"
                  value={timeLimit}
                  onChange={(e) => setTimeLimit(Number(e.target.value))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <div className="flex items-center space-x-2 pt-2">
                  <Switch checked={isActive} onCheckedChange={setIsActive} />
                  <span className="text-sm">{isActive ? "Active" : "Inactive"}</span>
                </div>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Questions Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Questions ({questions.length})</CardTitle>
              <CardDescription>Add and manage quiz questions</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowAIGenerator(true)}
                className="flex items-center gap-2 bg-transparent"
              >
                <Sparkles className="w-4 h-4" />
                AI Generate
              </Button>
              <Button type="button" onClick={() => setShowQuestionForm(true)} className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Add Question
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {questions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No questions added yet. Click "Add Question" or "AI Generate" to get started.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {questions.map((question, index) => (
                <div key={question.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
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
                      <h4 className="font-medium mb-2">{question.question}</h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={() => setEditingQuestion(question)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteQuestion(question.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-1">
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
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex items-center gap-4">
        <Button type="submit" onClick={handleSubmit} disabled={questions.length === 0}>
          {quiz ? "Update Quiz" : "Create Quiz"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>

      {/* Question Form Modal */}
      {(showQuestionForm || editingQuestion) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-background rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <QuestionForm
              question={editingQuestion || undefined}
              onSave={editingQuestion ? handleEditQuestion : handleAddQuestion}
              onCancel={() => {
                setShowQuestionForm(false)
                setEditingQuestion(null)
              }}
            />
          </div>
        </div>
      )}

      {/* AI Question Generator Modal */}
      {showAIGenerator && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-background rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <QuestionGenerator
                onQuestionsGenerated={handleAIQuestionsGenerated}
                onClose={() => setShowAIGenerator(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
