import type { NewsItem } from "@/lib/types"

// API endpoints
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.example.com"
const ENDPOINTS = {
  generateContent: "/api/generate",
  summarize: "/api/summarize",
  trending: "/api/trending",
  userPreferences: "/api/user/preferences",
}

// Error handling utility
const handleApiError = (error: unknown) => {
  console.error("API Error:", error)
  if (error instanceof Response) {
    return error.json().then((data) => {
      throw new Error(data.message || "API Error")
    })
  }
  throw error
}

// API service functions
export const apiService = {
  // Generate AI news content
  async generateContent(topics: string[] = [], count = 5): Promise<NewsItem[]> {
    try {
      const response = await fetch(`${API_BASE_URL}${ENDPOINTS.generateContent}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ topics, count }),
      })

      if (!response.ok) {
        throw response
      }

      return await response.json()
    } catch (error) {
      handleApiError(error)
      // Return empty array as fallback
      return []
    }
  },

  // Get trending AI topics
  async getTrendingTopics(): Promise<string[]> {
    try {
      const response = await fetch(`${API_BASE_URL}${ENDPOINTS.trending}`)

      if (!response.ok) {
        throw response
      }

      const data = await response.json()
      return data.topics || []
    } catch (error) {
      handleApiError(error)
      // Return default topics as fallback
      return ["AI", "Machine Learning", "GPT", "Neural Networks", "Computer Vision"]
    }
  },

  // Summarize external content
  async summarizeUrl(url: string): Promise<string> {
    try {
      const response = await fetch(`${API_BASE_URL}${ENDPOINTS.summarize}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url }),
      })

      if (!response.ok) {
        throw response
      }

      const data = await response.json()
      return data.summary || "Summary not available"
    } catch (error) {
      handleApiError(error)
      return "Failed to generate summary. Please try again later."
    }
  },

  // Update user preferences
  async updateUserPreferences(preferences: any): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}${ENDPOINTS.userPreferences}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(preferences),
      })

      if (!response.ok) {
        throw response
      }

      return true
    } catch (error) {
      handleApiError(error)
      return false
    }
  },
}
