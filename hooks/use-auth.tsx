"use client"

import { useState, useEffect, createContext, useContext, type ReactNode } from "react"
import { type AuthState, authService } from "@/lib/auth"

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  signup: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isLoading: true,
  })

  useEffect(() => {
    // Initialize auth state
    const user = authService.getCurrentUser()
    setAuthState({ user, isLoading: false })
  }, [])

  const login = async (email: string, password: string) => {
    setAuthState((prev) => ({ ...prev, isLoading: true }))

    const { user, error } = await authService.login(email, password)

    setAuthState({ user, isLoading: false })

    if (error) {
      return { success: false, error }
    }

    return { success: true }
  }

  const signup = async (email: string, password: string, name: string) => {
    setAuthState((prev) => ({ ...prev, isLoading: true }))

    const { user, error } = await authService.signup(email, password, name)

    setAuthState({ user, isLoading: false })

    if (error) {
      return { success: false, error }
    }

    return { success: true }
  }

  const logout = () => {
    authService.logout()
    setAuthState({ user: null, isLoading: false })
  }

  return <AuthContext.Provider value={{ ...authState, login, signup, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
