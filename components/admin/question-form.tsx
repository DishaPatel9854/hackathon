"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import type { Question } from "@/lib/quiz"
import { Plus, Trash2 } from "lucide-react"

interface QuestionFormProps {
  question?: Question
  onSave: (question: Question | Omit<Question, "id">) => void
  onCancel: () => void
}

export function QuestionForm({ question, onSave, onCancel }: QuestionFormProps) {
  const [questionText, setQuestionText] = useState(question?.question || "")
  const [options, setOptions] = useState<string[]>(question?.options || ["", "", "", ""])
  const [correctAnswer, setCorrectAnswer] = useState(question?.correctAnswer || 0)
  const [explanation, setExplanation] = useState(question?.explanation || "")
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">(question?.difficulty || "easy")
  const [category, setCategory] = useState(question?.category || "")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validate that all options are filled
    if (options.some((option) => option.trim() === "")) {
      alert("Please fill in all answer options")
      return
    }

    const questionData = {
      question: questionText,
      options: options.filter((option) => option.trim() !== ""),
      correctAnswer,
      explanation: explanation || undefined,
      difficulty,
      category,
    }

    if (question) {
      onSave({ ...question, ...questionData })
    } else {
      onSave(questionData)
    }
  }

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options]
    newOptions[index] = value
    setOptions(newOptions)
  }

  const addOption = () => {
    if (options.length < 6) {
      setOptions([...options, ""])
    }
  }

  const removeOption = (index: number) => {
    if (options.length > 2) {
      const newOptions = options.filter((_, i) => i !== index)
      setOptions(newOptions)

      // Adjust correct answer if necessary
      if (correctAnswer >= newOptions.length) {
        setCorrectAnswer(0)
      } else if (correctAnswer > index) {
        setCorrectAnswer(correctAnswer - 1)
      }
    }
  }

  return (
    <Card className="border-0 shadow-none">
      <CardHeader>
        <CardTitle>{question ? "Edit Question" : "Add New Question"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="question">Question</Label>
            <Textarea
              id="question"
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Enter your question here..."
              rows={3}
              required
            />
          </div>

          <div className="space-y-4">
            <Label>Answer Options</Label>
            <RadioGroup value={correctAnswer.toString()} onValueChange={(value) => setCorrectAnswer(Number(value))}>
              {options.map((option, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                  <div className="flex-1 flex items-center space-x-2">
                    <Label htmlFor={`option-${index}`} className="text-sm font-medium min-w-[20px]">
                      {String.fromCharCode(65 + index)}.
                    </Label>
                    <Input
                      value={option}
                      onChange={(e) => updateOption(index, e.target.value)}
                      placeholder={`Option ${String.fromCharCode(65 + index)}`}
                      required
                    />
                    {options.length > 2 && (
                      <Button type="button" variant="ghost" size="sm" onClick={() => removeOption(index)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </RadioGroup>

            {options.length < 6 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addOption}
                className="flex items-center gap-2 bg-transparent"
              >
                <Plus className="w-4 h-4" />
                Add Option
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g., Programming, Science"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="explanation">Explanation (Optional)</Label>
            <Textarea
              id="explanation"
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Explain why this is the correct answer..."
              rows={2}
            />
          </div>

          <div className="flex items-center gap-4 pt-4">
            <Button type="submit">{question ? "Update Question" : "Add Question"}</Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
