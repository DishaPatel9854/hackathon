"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Lightbulb, Sparkles } from "lucide-react"
import { aiService, type AIHint } from "@/lib/ai"

interface AIHintProps {
  question: string
  options: string[]
  onHintReceived?: (hint: string) => void
}

export function AIHintComponent({ question, options, onHintReceived }: AIHintProps) {
  const [hint, setHint] = useState<AIHint | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleGetHint = async () => {
    setIsLoading(true)
    setError("")

    try {
      const aiHint = await aiService.generateHint(question, options)
      setHint(aiHint)
      onHintReceived?.(aiHint.hint)
    } catch (err) {
      setError("Unable to generate hint at this time. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      {!hint && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleGetHint}
          disabled={isLoading}
          className="flex items-center gap-2 bg-transparent"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lightbulb className="w-4 h-4 text-yellow-500" />}
          {isLoading ? "Getting AI Hint..." : "Get AI Hint"}
        </Button>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {hint && (
        <Card className="border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/10">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
              AI Hint
              <Badge variant="outline" className="text-xs">
                Confidence: {Math.round(hint.confidence * 100)}%
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-yellow-800 dark:text-yellow-200">{hint.hint}</p>
            <div className="mt-3 flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleGetHint} disabled={isLoading}>
                <Lightbulb className="w-3 h-3 mr-1" />
                Get Another Hint
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
