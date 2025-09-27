import { generateText } from "ai"
import type { Question } from "./quiz"

export interface AIQuestionSuggestion {
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
  difficulty: "easy" | "medium" | "hard"
  category: string
}

export interface AIHint {
  hint: string
  confidence: number
}

class AIService {
  async generateQuestions(
    topic: string,
    difficulty: "easy" | "medium" | "hard",
    count = 5,
  ): Promise<AIQuestionSuggestion[]> {
    try {
      const prompt = `Generate ${count} multiple-choice quiz questions about "${topic}" with ${difficulty} difficulty level.

For each question, provide:
1. A clear, well-written question
2. 4 answer options (A, B, C, D)
3. The correct answer (0-3 index)
4. A brief explanation of why the answer is correct
5. Categorize the question appropriately

Format the response as a JSON array of objects with this structure:
{
  "question": "Question text here",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correctAnswer": 0,
  "explanation": "Explanation text",
  "difficulty": "${difficulty}",
  "category": "${topic}"
}

Make sure questions are:
- Appropriate for ${difficulty} level
- Clear and unambiguous
- Educational and engaging
- Factually correct

Return only the JSON array, no additional text.`

      const { text } = await generateText({
        model: "openai/gpt-4o-mini",
        prompt,
        temperature: 0.7,
      })

      // Parse the JSON response
      const questions = JSON.parse(text.trim()) as AIQuestionSuggestion[]

      // Validate and clean the questions
      return questions.filter((q) => q.question && q.options && q.options.length === 4 && q.explanation).slice(0, count)
    } catch (error) {
      console.error("Error generating AI questions:", error)
      throw new Error("Failed to generate questions. Please try again.")
    }
  }

  async generateHint(question: string, options: string[], userContext?: string): Promise<AIHint> {
    try {
      const prompt = `You are helping a student with a quiz question. Provide a helpful hint that guides them toward the correct answer without giving it away directly.

Question: "${question}"

Options:
${options.map((option, index) => `${String.fromCharCode(65 + index)}. ${option}`).join("\n")}

${userContext ? `Student context: ${userContext}` : ""}

Provide a hint that:
- Helps narrow down the options
- Explains relevant concepts
- Encourages critical thinking
- Doesn't directly reveal the answer
- Is encouraging and educational

Respond with a JSON object:
{
  "hint": "Your helpful hint here",
  "confidence": 0.85
}

The confidence should be between 0.5 and 1.0 based on how helpful you think the hint will be.`

      const { text } = await generateText({
        model: "openai/gpt-4o-mini",
        prompt,
        temperature: 0.6,
      })

      const result = JSON.parse(text.trim()) as AIHint

      return {
        hint:
          result.hint ||
          "Think about the key concepts related to this topic and eliminate options that seem less likely.",
        confidence: Math.max(0.5, Math.min(1.0, result.confidence || 0.7)),
      }
    } catch (error) {
      console.error("Error generating AI hint:", error)
      return {
        hint: "Consider the context of the question and think about which option makes the most logical sense.",
        confidence: 0.6,
      }
    }
  }

  async improveQuestion(
    question: string,
    options: string[],
    feedback?: string,
  ): Promise<{
    improvedQuestion: string
    improvedOptions: string[]
    suggestions: string[]
  }> {
    try {
      const prompt = `Improve this quiz question to make it clearer, more engaging, and educationally effective.

Current Question: "${question}"

Current Options:
${options.map((option, index) => `${String.fromCharCode(65 + index)}. ${option}`).join("\n")}

${feedback ? `Specific feedback to address: ${feedback}` : ""}

Please provide improvements for:
1. Question clarity and engagement
2. Answer options (make them more distinct and educational)
3. General suggestions for enhancement

Respond with a JSON object:
{
  "improvedQuestion": "Enhanced question text",
  "improvedOptions": ["Option A", "Option B", "Option C", "Option D"],
  "suggestions": ["Suggestion 1", "Suggestion 2", "Suggestion 3"]
}

Focus on making the question more engaging while maintaining educational value.`

      const { text } = await generateText({
        model: "openai/gpt-4o-mini",
        prompt,
        temperature: 0.7,
      })

      const result = JSON.parse(text.trim())

      return {
        improvedQuestion: result.improvedQuestion || question,
        improvedOptions: result.improvedOptions || options,
        suggestions: result.suggestions || ["Consider adding more context to the question"],
      }
    } catch (error) {
      console.error("Error improving question:", error)
      return {
        improvedQuestion: question,
        improvedOptions: options,
        suggestions: ["Unable to generate suggestions at this time"],
      }
    }
  }

  async generateQuizSummary(
    quizTitle: string,
    questions: Question[],
    userScore: number,
    timeSpent: number,
  ): Promise<string> {
    try {
      const prompt = `Generate a personalized summary for a student who just completed a quiz.

Quiz: "${quizTitle}"
Questions: ${questions.length}
Score: ${userScore}%
Time Spent: ${Math.floor(timeSpent / 60)}m ${timeSpent % 60}s

Provide an encouraging, personalized summary that:
- Acknowledges their performance
- Highlights strengths
- Suggests areas for improvement (if score < 80%)
- Motivates continued learning
- Is positive and constructive

Keep it concise (2-3 sentences) and encouraging.`

      const { text } = await generateText({
        model: "openai/gpt-4o-mini",
        prompt,
        temperature: 0.8,
      })

      return text.trim()
    } catch (error) {
      console.error("Error generating quiz summary:", error)
      return `Great job completing "${quizTitle}"! You scored ${userScore}% and showed good effort. Keep practicing to continue improving your knowledge!`
    }
  }
}

export const aiService = new AIService()
