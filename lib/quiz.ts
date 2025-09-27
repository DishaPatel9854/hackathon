export interface Question {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation?: string
  difficulty: "easy" | "medium" | "hard"
  category: string
}

export interface Quiz {
  id: string
  title: string
  description: string
  category: string
  difficulty: "easy" | "medium" | "hard"
  timeLimit: number // in minutes
  questions: Question[]
  isActive: boolean
  createdAt: Date
  updatedAt: Date
  createdBy: string
}

export interface QuizAttempt {
  id: string
  quizId: string
  userId: string
  userName: string
  userAvatar?: string
  score: number
  totalQuestions: number
  timeSpent: number // in seconds
  answers: Record<string, number>
  completedAt: Date
}

// Mock data for demo
const MOCK_QUIZZES: Quiz[] = [
  {
    id: "1",
    title: "JavaScript Fundamentals",
    description: "Test your knowledge of JavaScript basics including variables, functions, and control structures.",
    category: "Programming",
    difficulty: "easy",
    timeLimit: 15,
    isActive: true,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
    createdBy: "1",
    questions: [
      {
        id: "q1",
        question: "What is the correct way to declare a variable in JavaScript?",
        options: ["var myVar;", "variable myVar;", "v myVar;", "declare myVar;"],
        correctAnswer: 0,
        explanation: "The 'var' keyword is used to declare variables in JavaScript.",
        difficulty: "easy",
        category: "Programming",
      },
      {
        id: "q2",
        question: "Which of the following is NOT a JavaScript data type?",
        options: ["String", "Boolean", "Integer", "Undefined"],
        correctAnswer: 2,
        explanation: "JavaScript has Number type, not Integer specifically.",
        difficulty: "easy",
        category: "Programming",
      },
    ],
  },
  {
    id: "2",
    title: "React Hooks Deep Dive",
    description: "Advanced concepts in React Hooks including useEffect, useContext, and custom hooks.",
    category: "React",
    difficulty: "hard",
    timeLimit: 30,
    isActive: true,
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-15"),
    createdBy: "1",
    questions: [
      {
        id: "q3",
        question: "When does useEffect run by default?",
        options: ["Before render", "After every render", "Only on mount", "Only on unmount"],
        correctAnswer: 1,
        explanation: "useEffect runs after every completed render by default.",
        difficulty: "medium",
        category: "React",
      },
    ],
  },
]

const MOCK_ATTEMPTS: QuizAttempt[] = [
  {
    id: "a1",
    quizId: "1",
    userId: "2",
    userName: "John Student",
    userAvatar: "/student-avatar.png",
    score: 85,
    totalQuestions: 2,
    timeSpent: 420,
    answers: { q1: 0, q2: 2 },
    completedAt: new Date("2024-01-20"),
  },
]

class QuizService {
  private quizzes: Quiz[] = [...MOCK_QUIZZES]
  private attempts: QuizAttempt[] = [...MOCK_ATTEMPTS]

  // Quiz CRUD operations
  getAllQuizzes(): Quiz[] {
    return this.quizzes
  }

  getQuizById(id: string): Quiz | null {
    return this.quizzes.find((quiz) => quiz.id === id) || null
  }

  createQuiz(quiz: Omit<Quiz, "id" | "createdAt" | "updatedAt">): Quiz {
    const newQuiz: Quiz = {
      ...quiz,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    this.quizzes.push(newQuiz)
    return newQuiz
  }

  updateQuiz(id: string, updates: Partial<Quiz>): Quiz | null {
    const index = this.quizzes.findIndex((quiz) => quiz.id === id)
    if (index === -1) return null

    this.quizzes[index] = {
      ...this.quizzes[index],
      ...updates,
      updatedAt: new Date(),
    }
    return this.quizzes[index]
  }

  deleteQuiz(id: string): boolean {
    const index = this.quizzes.findIndex((quiz) => quiz.id === id)
    if (index === -1) return false

    this.quizzes.splice(index, 1)
    return true
  }

  // Question operations
  addQuestionToQuiz(quizId: string, question: Omit<Question, "id">): Question | null {
    const quiz = this.getQuizById(quizId)
    if (!quiz) return null

    const newQuestion: Question = {
      ...question,
      id: `q${Date.now()}`,
    }

    quiz.questions.push(newQuestion)
    quiz.updatedAt = new Date()
    return newQuestion
  }

  updateQuestion(quizId: string, questionId: string, updates: Partial<Question>): Question | null {
    const quiz = this.getQuizById(quizId)
    if (!quiz) return null

    const questionIndex = quiz.questions.findIndex((q) => q.id === questionId)
    if (questionIndex === -1) return null

    quiz.questions[questionIndex] = { ...quiz.questions[questionIndex], ...updates }
    quiz.updatedAt = new Date()
    return quiz.questions[questionIndex]
  }

  deleteQuestion(quizId: string, questionId: string): boolean {
    const quiz = this.getQuizById(quizId)
    if (!quiz) return false

    const questionIndex = quiz.questions.findIndex((q) => q.id === questionId)
    if (questionIndex === -1) return false

    quiz.questions.splice(questionIndex, 1)
    quiz.updatedAt = new Date()
    return true
  }

  // Attempt operations
  getAllAttempts(): QuizAttempt[] {
    return this.attempts
  }

  getAttemptsByQuizId(quizId: string): QuizAttempt[] {
    return this.attempts.filter((attempt) => attempt.quizId === quizId)
  }

  submitQuizAttempt(attempt: Omit<QuizAttempt, "id" | "completedAt">): QuizAttempt {
    const newAttempt: QuizAttempt = {
      ...attempt,
      id: Date.now().toString(),
      completedAt: new Date(),
    }
    this.attempts.push(newAttempt)
    return newAttempt
  }

  // Analytics
  getQuizStats(quizId: string) {
    const attempts = this.getAttemptsByQuizId(quizId)
    if (attempts.length === 0) {
      return {
        totalAttempts: 0,
        averageScore: 0,
        averageTime: 0,
        passRate: 0,
      }
    }

    const totalScore = attempts.reduce((sum, attempt) => sum + attempt.score, 0)
    const totalTime = attempts.reduce((sum, attempt) => sum + attempt.timeSpent, 0)
    const passCount = attempts.filter((attempt) => attempt.score >= 70).length

    return {
      totalAttempts: attempts.length,
      averageScore: Math.round(totalScore / attempts.length),
      averageTime: Math.round(totalTime / attempts.length),
      passRate: Math.round((passCount / attempts.length) * 100),
    }
  }
}

export const quizService = new QuizService()
