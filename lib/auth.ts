export interface User {
  id: string
  email: string
  name: string
  role: "admin" | "student"
  avatar?: string
  createdAt: Date
}

export interface AuthState {
  user: User | null
  isLoading: boolean
}

// Mock users for demo (in production, this would be in a database)
const MOCK_USERS: User[] = [
  {
    id: "1",
    email: "admin@quiz.com",
    name: "Quiz Admin",
    role: "admin",
    avatar: "/admin-avatar.png",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "2",
    email: "student@quiz.com",
    name: "John Student",
    role: "student",
    avatar: "/student-avatar.png",
    createdAt: new Date("2024-01-15"),
  },
]

class AuthService {
  private currentUser: User | null = null

  constructor() {
    // Load user from localStorage on initialization
    if (typeof window !== "undefined") {
      const savedUser = localStorage.getItem("quiz_user")
      if (savedUser) {
        this.currentUser = JSON.parse(savedUser)
      }
    }
  }

  async login(email: string, password: string): Promise<{ user: User | null; error: string | null }> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Mock authentication logic
    const user = MOCK_USERS.find((u) => u.email === email)

    if (!user) {
      return { user: null, error: "User not found" }
    }

    // In production, verify password hash
    if (password !== "password123") {
      return { user: null, error: "Invalid password" }
    }

    this.currentUser = user
    if (typeof window !== "undefined") {
      localStorage.setItem("quiz_user", JSON.stringify(user))
    }

    return { user, error: null }
  }

  async signup(email: string, password: string, name: string): Promise<{ user: User | null; error: string | null }> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Check if user already exists
    const existingUser = MOCK_USERS.find((u) => u.email === email)
    if (existingUser) {
      return { user: null, error: "User already exists" }
    }

    // Create new user
    const newUser: User = {
      id: Date.now().toString(),
      email,
      name,
      role: "student",
      avatar: `/placeholder.svg?height=40&width=40&query=${encodeURIComponent(name)}+avatar`,
      createdAt: new Date(),
    }

    MOCK_USERS.push(newUser)
    this.currentUser = newUser

    if (typeof window !== "undefined") {
      localStorage.setItem("quiz_user", JSON.stringify(newUser))
    }

    return { user: newUser, error: null }
  }

  logout(): void {
    this.currentUser = null
    if (typeof window !== "undefined") {
      localStorage.removeItem("quiz_user")
    }
  }

  getCurrentUser(): User | null {
    return this.currentUser
  }

  isAuthenticated(): boolean {
    return this.currentUser !== null
  }

  isAdmin(): boolean {
    return this.currentUser?.role === "admin"
  }
}

export const authService = new AuthService()
