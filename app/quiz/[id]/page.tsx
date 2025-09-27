"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Brain, Clock, Target, Play, ArrowLeft, AlertTriangle } from "lucide-react"
import { type Quiz, type QuizAttempt, quizService } from "@/lib/quiz"
import { QuizTimer } from "@/components/quiz/quiz-timer"
import { QuizProgress } from "@/components/quiz/quiz-progress"
import { QuizQuestion } from "@/components/quiz/quiz-question"
import { QuizResults } from "@/components/quiz/quiz-results"

interface QuizPageProps {
  params: {
    id: string
  }
}

type QuizState = "preview" | "active" | "completed"

export default function QuizPage({ params }: QuizPageProps) {
  const { user } = useAuth()
  const router = useRouter()
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [quizState, setQuizState] = useState<QuizState>("preview")
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [timeSpent, setTimeSpent] = useState(0)
  const [quizAttempt, setQuizAttempt] = useState<QuizAttempt | null>(null)
  const [startTime, setStartTime] = useState<Date | null>(null)

  useEffect(() => {
    if (!user) {
      router.push("/")
      return
    }

    const foundQuiz = quizService.getQuizById(params.id)
    if (!foundQuiz) {
      router.push("/dashboard")
      return
    }

    setQuiz(foundQuiz)
  }, [params.id, user, router])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (quizState === "active" && startTime) {
      interval = setInterval(() => {
        setTimeSpent(Math.floor((Date.now() - startTime.getTime()) / 1000))
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [quizState, startTime])

  const startQuiz = () => {
    setQuizState("active")
    setStartTime(new Date())
    setCurrentQuestion(0)
    setAnswers({})
    setTimeSpent(0)
  }

  const handleAnswerSelect = (answer: number) => {
    if (!quiz) return
    const questionId = quiz.questions[currentQuestion].id
    setAnswers((prev) => ({ ...prev, [questionId]: answer }))
  }

  const handleNext = () => {
    if (!quiz || currentQuestion >= quiz.questions.length - 1) return
    setCurrentQuestion(currentQuestion + 1)
  }

  const handlePrevious = () => {
    if (currentQuestion <= 0) return
    setCurrentQuestion(currentQuestion - 1)
  }

  const handleTimeUp = () => {
    submitQuiz()
  }

  const submitQuiz = () => {
    if (!quiz || !user) return

    // Calculate score
    let correctCount = 0
    quiz.questions.forEach((question) => {
      const userAnswer = answers[question.id]
      if (userAnswer === question.correctAnswer) {
        correctCount++
      }
    })

    const score = Math.round((correctCount / quiz.questions.length) * 100)

    const attempt: Omit<QuizAttempt, "id" | "completedAt"> = {
      quizId: quiz.id,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      score,
      totalQuestions: quiz.questions.length,
      timeSpent,
      answers,
    }

    const savedAttempt = quizService.submitQuizAttempt(attempt)
    setQuizAttempt(savedAttempt)
    setQuizState("completed")
  }

  const retakeQuiz = () => {
    setQuizState("preview")
    setCurrentQuestion(0)
    setAnswers({})
    setTimeSpent(0)
    setQuizAttempt(null)
    setStartTime(null)
  }

  if (!user || !quiz) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (quizState === "completed" && quizAttempt) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-4 flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold">QuizMaster</h1>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <QuizResults
            quiz={quiz}
            attempt={quizAttempt}
            userAnswers={answers}
            onRetakeQuiz={retakeQuiz}
            onGoHome={() => router.push("/dashboard")}
          />
        </main>
      </div>
    )
  }

  if (quizState === "active") {
    const currentQuestionData = quiz.questions[currentQuestion]
    const selectedAnswer = answers[currentQuestionData.id] ?? null
    const answeredQuestions = new Set(
      quiz.questions.map((_, index) => index).filter((index) => answers[quiz.questions[index].id] !== undefined),
    )

    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Brain className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold">{quiz.title}</h1>
                <p className="text-sm text-muted-foreground">{quiz.category}</p>
              </div>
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
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              <QuizTimer totalTime={quiz.timeLimit * 60} onTimeUp={handleTimeUp} isActive={quizState === "active"} />

              <QuizProgress
                currentQuestion={currentQuestion}
                totalQuestions={quiz.questions.length}
                answeredQuestions={answeredQuestions}
              />

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Quiz Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Questions:</span>
                    <span>{quiz.questions.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Difficulty:</span>
                    <Badge
                      variant={
                        quiz.difficulty === "easy"
                          ? "secondary"
                          : quiz.difficulty === "medium"
                            ? "default"
                            : "destructive"
                      }
                      className="text-xs"
                    >
                      {quiz.difficulty}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Answered:</span>
                    <span>
                      {answeredQuestions.size}/{quiz.questions.length}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              <QuizQuestion
                question={currentQuestionData}
                questionNumber={currentQuestion}
                totalQuestions={quiz.questions.length}
                selectedAnswer={selectedAnswer}
                onAnswerSelect={handleAnswerSelect}
                onPrevious={handlePrevious}
                onNext={handleNext}
                onSubmit={submitQuiz}
                canGoBack={currentQuestion > 0}
                canGoNext={currentQuestion < quiz.questions.length - 1}
                isLastQuestion={currentQuestion === quiz.questions.length - 1}
              />
            </div>
          </div>
        </main>
      </div>
    )
  }

  // Preview state
  const stats = quizService.getQuizStats(quiz.id)
  const userAttempts = quizService
    .getAllAttempts()
    .filter((attempt) => attempt.userId === user.id && attempt.quizId === quiz.id)
  const bestScore = userAttempts.length > 0 ? Math.max(...userAttempts.map((a) => a.score)) : null

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Brain className="w-5 h-5 text-primary-foreground" />
          </div>
          <h1 className="text-xl font-bold">QuizMaster</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader className="text-center">
              <div className="space-y-4">
                <div className="flex justify-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                    <Brain className="w-8 h-8 text-primary" />
                  </div>
                </div>

                <div>
                  <CardTitle className="text-2xl mb-2">{quiz.title}</CardTitle>
                  <CardDescription className="text-base">{quiz.description}</CardDescription>
                </div>

                <div className="flex items-center justify-center gap-3">
                  <Badge variant="outline">{quiz.category}</Badge>
                  <Badge
                    variant={
                      quiz.difficulty === "easy"
                        ? "secondary"
                        : quiz.difficulty === "medium"
                          ? "default"
                          : "destructive"
                    }
                  >
                    {quiz.difficulty}
                  </Badge>
                  {bestScore && (
                    <Badge variant="outline" className="text-green-600 dark:text-green-400">
                      Best: {bestScore}%
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Quiz Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="flex items-center justify-center mb-2">
                    <Target className="w-5 h-5 text-primary" />
                  </div>
                  <div className="text-2xl font-bold">{quiz.questions.length}</div>
                  <div className="text-sm text-muted-foreground">Questions</div>
                </div>

                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="flex items-center justify-center mb-2">
                    <Clock className="w-5 h-5 text-chart-2" />
                  </div>
                  <div className="text-2xl font-bold">{quiz.timeLimit}</div>
                  <div className="text-sm text-muted-foreground">Minutes</div>
                </div>

                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="flex items-center justify-center mb-2">
                    <Brain className="w-5 h-5 text-chart-3" />
                  </div>
                  <div className="text-2xl font-bold">{stats.totalAttempts}</div>
                  <div className="text-sm text-muted-foreground">Attempts</div>
                </div>

                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="flex items-center justify-center mb-2">
                    <Target className="w-5 h-5 text-chart-4" />
                  </div>
                  <div className="text-2xl font-bold">{stats.averageScore}%</div>
                  <div className="text-sm text-muted-foreground">Avg Score</div>
                </div>
              </div>

              {/* Instructions */}
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Instructions:</strong> You have {quiz.timeLimit} minutes to complete {quiz.questions.length}{" "}
                  questions. Once you start, the timer cannot be paused. Make sure you have a stable internet connection
                  and won't be interrupted.
                </AlertDescription>
              </Alert>

              {/* Previous Attempts */}
              {userAttempts.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-semibold">Your Previous Attempts</h3>
                  <div className="space-y-2">
                    {userAttempts.slice(-3).map((attempt, index) => (
                      <div key={attempt.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline">Attempt {userAttempts.length - index}</Badge>
                          <span className="text-sm">
                            {new Date(attempt.completedAt).toLocaleDateString()} at{" "}
                            {new Date(attempt.completedAt).toLocaleTimeString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={attempt.score >= 70 ? "default" : "secondary"}
                            className={attempt.score >= 70 ? "text-green-600 dark:text-green-400" : ""}
                          >
                            {attempt.score}%
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {Math.floor(attempt.timeSpent / 60)}:{String(attempt.timeSpent % 60).padStart(2, "0")}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Start Button */}
              <div className="text-center pt-4">
                <Button size="lg" onClick={startQuiz} className="flex items-center gap-2">
                  <Play className="w-5 h-5" />
                  {userAttempts.length > 0 ? "Retake Quiz" : "Start Quiz"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
