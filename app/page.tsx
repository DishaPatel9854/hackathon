"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/use-auth"
import { LoginForm } from "@/components/auth/login-form"
import { SignupForm } from "@/components/auth/signup-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Brain, Trophy, Users, Clock, LogOut, Settings, BookOpen } from "lucide-react"
import { useRouter } from "next/navigation"

export default function HomePage() {
  const { user, logout, isLoading } = useAuth()
  const [authMode, setAuthMode] = useState<"login" | "signup">("login")
  const router = useRouter()

  useEffect(() => {
    if (user) {
      // Redirect based on user role
      if (user.role === "admin") {
        router.push("/admin")
      } else {
        router.push("/dashboard")
      }
    }
  }, [user, router])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (user) {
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
                    {user.role}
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
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-2">Welcome back, {user.name}!</h2>
            <p className="text-muted-foreground">
              {user.role === "admin"
                ? "Manage your quizzes and track student progress"
                : "Continue your learning journey with interactive quizzes"}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Active Quizzes</CardTitle>
                    <CardDescription>Available to attempt</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">12</div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-chart-2/10 rounded-lg flex items-center justify-center">
                    <Trophy className="w-5 h-5 text-chart-2" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Your Score</CardTitle>
                    <CardDescription>Average performance</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-chart-2">85%</div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-chart-3/10 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-chart-3" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Leaderboard</CardTitle>
                    <CardDescription>Your ranking</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-chart-3">#3</div>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => router.push(user.role === "admin" ? "/admin" : "/dashboard")}
              className="flex items-center gap-2"
            >
              {user.role === "admin" ? <Settings className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
              {user.role === "admin" ? "Admin Dashboard" : "Browse Quizzes"}
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={() => router.push("/leaderboard")}
              className="flex items-center gap-2"
            >
              <Trophy className="w-4 h-4" />
              View Leaderboard
            </Button>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-chart-2/5" />

        <header className="relative border-b border-border bg-card/50 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Brain className="w-5 h-5 text-primary-foreground" />
              </div>
              <h1 className="text-xl font-bold">QuizMaster</h1>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant={authMode === "login" ? "default" : "ghost"}
                size="sm"
                onClick={() => setAuthMode("login")}
              >
                Sign In
              </Button>
              <Button
                variant={authMode === "signup" ? "default" : "ghost"}
                size="sm"
                onClick={() => setAuthMode("signup")}
              >
                Sign Up
              </Button>
            </div>
          </div>
        </header>

        <main className="relative container mx-auto px-4 py-16">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Hero Content */}
            <div className="space-y-8">
              <div className="space-y-4">
                <Badge variant="secondary" className="w-fit">
                  Modern Learning Platform
                </Badge>
                <h1 className="text-4xl lg:text-6xl font-bold leading-tight text-balance">
                  Master Knowledge with <span className="text-primary">Interactive Quizzes</span>
                </h1>
                <p className="text-xl text-muted-foreground text-pretty">
                  Join thousands of learners on our cutting-edge quiz platform. Test your knowledge, compete with
                  others, and track your progress with real-time analytics and AI-powered insights.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="text-center p-4 rounded-lg bg-card border">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <Clock className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-1">Timed Challenges</h3>
                  <p className="text-sm text-muted-foreground">Real-time countdown timers</p>
                </div>

                <div className="text-center p-4 rounded-lg bg-card border">
                  <div className="w-12 h-12 bg-chart-2/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <Trophy className="w-6 h-6 text-chart-2" />
                  </div>
                  <h3 className="font-semibold mb-1">Leaderboards</h3>
                  <p className="text-sm text-muted-foreground">Compete globally</p>
                </div>

                <div className="text-center p-4 rounded-lg bg-card border">
                  <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <Brain className="w-6 h-6 text-chart-3" />
                  </div>
                  <h3 className="font-semibold mb-1">AI Insights</h3>
                  <p className="text-sm text-muted-foreground">Smart recommendations</p>
                </div>
              </div>
            </div>

            {/* Right Column - Auth Form */}
            <div className="flex justify-center">
              {authMode === "login" ? (
                <LoginForm onSuccess={() => {}} onSwitchToSignup={() => setAuthMode("signup")} />
              ) : (
                <SignupForm onSuccess={() => {}} onSwitchToLogin={() => setAuthMode("login")} />
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
