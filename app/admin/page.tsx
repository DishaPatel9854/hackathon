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
import {
  Brain,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  Users,
  Clock,
  TrendingUp,
  LogOut,
  BarChart3,
} from "lucide-react"
import { type Quiz, quizService } from "@/lib/quiz"
import { QuizForm } from "@/components/admin/quiz-form"

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [filteredQuizzes, setFilteredQuizzes] = useState<Quiz[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState("all")
  const [filterDifficulty, setFilterDifficulty] = useState("all")
  const [showQuizForm, setShowQuizForm] = useState(false)
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null)

  useEffect(() => {
    if (!user || user.role !== "admin") {
      router.push("/")
      return
    }

    // Load quizzes
    const allQuizzes = quizService.getAllQuizzes()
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
          quiz.description.toLowerCase().includes(searchTerm.toLowerCase()),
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

  const handleCreateQuiz = (quizData: Omit<Quiz, "id" | "createdAt" | "updatedAt">) => {
    const newQuiz = quizService.createQuiz(quizData)
    setQuizzes([...quizzes, newQuiz])
    setShowQuizForm(false)
  }

  const handleUpdateQuiz = (quizData: Omit<Quiz, "id" | "createdAt" | "updatedAt">) => {
    if (!editingQuiz) return

    const updatedQuiz = quizService.updateQuiz(editingQuiz.id, quizData)
    if (updatedQuiz) {
      setQuizzes(quizzes.map((q) => (q.id === editingQuiz.id ? updatedQuiz : q)))
      setEditingQuiz(null)
    }
  }

  const handleDeleteQuiz = (quizId: string) => {
    if (confirm("Are you sure you want to delete this quiz? This action cannot be undone.")) {
      const success = quizService.deleteQuiz(quizId)
      if (success) {
        setQuizzes(quizzes.filter((q) => q.id !== quizId))
      }
    }
  }

  const categories = Array.from(new Set(quizzes.map((q) => q.category)))
  const totalAttempts = quizService.getAllAttempts().length

  if (!user || user.role !== "admin") {
    return null
  }

  if (showQuizForm || editingQuiz) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Brain className="w-5 h-5 text-primary-foreground" />
              </div>
              <h1 className="text-xl font-bold">QuizMaster Admin</h1>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <QuizForm
            quiz={editingQuiz || undefined}
            onSave={editingQuiz ? handleUpdateQuiz : handleCreateQuiz}
            onCancel={() => {
              setShowQuizForm(false)
              setEditingQuiz(null)
            }}
          />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold">QuizMaster Admin</h1>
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
                  Admin
                </Badge>
              </div>
            </div>

            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Brain className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg">Total Quizzes</CardTitle>
                  <CardDescription>Active & Inactive</CardDescription>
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
                  <Users className="w-5 h-5 text-chart-2" />
                </div>
                <div>
                  <CardTitle className="text-lg">Total Attempts</CardTitle>
                  <CardDescription>All time</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-chart-2">{totalAttempts}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-chart-3/10 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-chart-3" />
                </div>
                <div>
                  <CardTitle className="text-lg">Active Quizzes</CardTitle>
                  <CardDescription>Currently available</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-chart-3">{quizzes.filter((q) => q.isActive).length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-chart-4/10 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-chart-4" />
                </div>
                <div>
                  <CardTitle className="text-lg">Categories</CardTitle>
                  <CardDescription>Unique topics</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-chart-4">{categories.length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Quiz Management */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle>Quiz Management</CardTitle>
                <CardDescription>Create, edit, and manage your quizzes</CardDescription>
              </div>
              <Button onClick={() => setShowQuizForm(true)} className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Create Quiz
              </Button>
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
                <Brain className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No quizzes found</h3>
                <p className="text-muted-foreground mb-4">
                  {quizzes.length === 0
                    ? "Get started by creating your first quiz"
                    : "Try adjusting your search or filters"}
                </p>
                {quizzes.length === 0 && (
                  <Button onClick={() => setShowQuizForm(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Quiz
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredQuizzes.map((quiz) => {
                  const stats = quizService.getQuizStats(quiz.id)
                  return (
                    <div key={quiz.id} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold">{quiz.title}</h3>
                            <Badge variant={quiz.isActive ? "default" : "secondary"}>
                              {quiz.isActive ? "Active" : "Inactive"}
                            </Badge>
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
                          </div>

                          <p className="text-muted-foreground mb-3">{quiz.description}</p>

                          <div className="flex items-center gap-6 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Brain className="w-4 h-4" />
                              {quiz.questions.length} questions
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {quiz.timeLimit} minutes
                            </div>
                            <div className="flex items-center gap-1">
                              <Users className="w-4 h-4" />
                              {stats.totalAttempts} attempts
                            </div>
                            {stats.totalAttempts > 0 && (
                              <div className="flex items-center gap-1">
                                <TrendingUp className="w-4 h-4" />
                                {stats.averageScore}% avg score
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm" onClick={() => router.push(`/quiz/${quiz.id}`)}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => setEditingQuiz(quiz)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDeleteQuiz(quiz.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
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
