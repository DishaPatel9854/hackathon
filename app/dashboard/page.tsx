"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Brain, Search, Filter, Play, Clock, Target, Trophy, LogOut, BookOpen, TrendingUp, Users } from "lucide-react"
import { type Quiz, quizService } from "@/lib/quiz"

export default function StudentDashboard() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [filteredQuizzes, setFilteredQuizzes] = useState<Quiz[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState("all")
  const [filterDifficulty, setFilterDifficulty] = useState("all")

  useEffect(() => {
    if (!user || user.role !== "student") {
      router.push("/")
      return
    }

    // Load active quizzes
    const allQuizzes = quizService.getAllQuizzes().filter((quiz) => quiz.isActive)
    setQuizzes(allQuizzes)
    setFilteredQuizzes(allQuizzes)
  }, [user, router])

  useEffect(() => {
    // Apply filters
    let filtered = quizzes

    if (searchTerm) {
      filtered = filtered.filter(
        (quiz) =>
          quiz.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          quiz.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          quiz.category.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (filterCategory !== "all") {
      filtered = filtered.filter((quiz) => quiz.category === filterCategory)
    }

    if (filterDifficulty !== "all") {
      filtered = filtered.filter((quiz) => quiz.difficulty === filterDifficulty)
    }

    setFilteredQuizzes(filtered)
  }, [quizzes, searchTerm, filterCategory, filterDifficulty])

  const categories = Array.from(new Set(quizzes.map((q) => q.category)))
  const userAttempts = quizService.getAllAttempts().filter((attempt) => attempt.userId === user?.id)
  const averageScore =
    userAttempts.length > 0
      ? Math.round(userAttempts.reduce((sum, attempt) => sum + attempt.score, 0) / userAttempts.length)
      : 0

  if (!user || user.role !== "student") {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold">QuizMaster</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <Avatar className="w-8 h-8">
                <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="hidden sm:block">
                <p className="text-sm font-medium">{user.name}</p>
                <Badge variant="secondary" className="text-xs">
                  Student
                </Badge>
              </div>
            </div>

            <Button variant="ghost" size="sm" onClick={() => router.push("/leaderboard")}>
              <Trophy className="w-4 h-4" />
            </Button>

            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Welcome back, {user.name}!</h2>
          <p className="text-muted-foreground">Ready to test your knowledge? Choose a quiz below to get started.</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg">Available Quizzes</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{quizzes.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-chart-2/10 rounded-lg flex items-center justify-center">
                  <Target className="w-5 h-5 text-chart-2" />
                </div>
                <div>
                  <CardTitle className="text-lg">Attempts</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-chart-2">{userAttempts.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-chart-3/10 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-chart-3" />
                </div>
                <div>
                  <CardTitle className="text-lg">Average Score</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-chart-3">{averageScore}%</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-chart-4/10 rounded-lg flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-chart-4" />
                </div>
                <div>
                  <CardTitle className="text-lg">Best Score</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-chart-4">
                {userAttempts.length > 0 ? Math.max(...userAttempts.map((a) => a.score)) : 0}%
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quiz Browser */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle>Available Quizzes</CardTitle>
                <CardDescription>Choose a quiz to test your knowledge</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search quizzes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filterDifficulty} onValueChange={setFilterDifficulty}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Difficulty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Difficulties</SelectItem>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Quiz List */}
            {filteredQuizzes.length === 0 ? (
              <div className="text-center py-12">
                <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No quizzes found</h3>
                <p className="text-muted-foreground">
                  {quizzes.length === 0 ? "No quizzes are currently available" : "Try adjusting your search or filters"}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredQuizzes.map((quiz) => {
                  const stats = quizService.getQuizStats(quiz.id)
                  const userAttempt = userAttempts.find((attempt) => attempt.quizId === quiz.id)

                  return (
                    <Card key={quiz.id} className="hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex-1">
                            <CardTitle className="text-lg mb-2">{quiz.title}</CardTitle>
                            <div className="flex items-center gap-2 mb-3">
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
                              {userAttempt && (
                                <Badge variant="outline" className="text-xs">
                                  Best: {userAttempt.score}%
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>

                        <CardDescription className="text-sm leading-relaxed">{quiz.description}</CardDescription>
                      </CardHeader>

                      <CardContent>
                        <div className="flex items-center justify-between mb-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1">
                              <Brain className="w-4 h-4" />
                              {quiz.questions.length} questions
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {quiz.timeLimit} min
                            </div>
                            <div className="flex items-center gap-1">
                              <Users className="w-4 h-4" />
                              {stats.totalAttempts} attempts
                            </div>
                          </div>
                        </div>

                        <Button
                          onClick={() => router.push(`/quiz/${quiz.id}`)}
                          className="w-full flex items-center gap-2"
                        >
                          <Play className="w-4 h-4" />
                          {userAttempt ? "Retake Quiz" : "Start Quiz"}
                        </Button>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
