"use server"

import { revalidatePath } from "next/cache"
import type { NewsItem, UserPreferences } from "@/lib/types"
import { db } from "./db"

// Bookmarks Management
export async function getBookmarks(): Promise<NewsItem[]> {
  try {
    return await db.getBookmarks()
  } catch (error) {
    console.error("Error getting bookmarks:", error)
    return []
  }
}

export async function saveBookmark(item: NewsItem) {
  try {
    await db.addBookmark(item)
    revalidatePath("/bookmarks")
    return { success: true }
  } catch (error) {
    console.error("Error saving bookmark:", error)
    return { success: false, error }
  }
}

export async function removeBookmark(id: string) {
  try {
    await db.removeBookmark(id)
    revalidatePath("/bookmarks")
    return { success: true }
  } catch (error) {
    console.error("Error removing bookmark:", error)
    return { success: false, error }
  }
}

// Article Management
export async function getArticleById(id: string): Promise<NewsItem | null> {
  try {
    const article = await db.getArticleById(id)
    return article || null
  } catch (error) {
    console.error("Error getting article:", error)
    return null
  }
}

// User Preferences
export async function getUserPreferences(): Promise<UserPreferences> {
  try {
    return await db.getUserPreferences()
  } catch (error) {
    console.error("Error getting user preferences:", error)
    return {
      topics: ["AI", "Machine Learning", "NLP"],
      notifications: {
        realTime: true,
        dailyDigest: false,
        weeklyNewsletter: true,
      },
    }
  }
}

export async function updateUserPreferences(preferences: UserPreferences) {
  try {
    await db.updateUserPreferences(preferences)
    revalidatePath("/profile")
    revalidatePath("/feed")
    return { success: true }
  } catch (error) {
    console.error("Error updating user preferences:", error)
    return { success: false, error }
  }
}

// Feed Management
export async function refreshFeed() {
  try {
    // Force revalidation of the feed
    revalidatePath("/feed")
    revalidatePath("/trending")
    return { success: true }
  } catch (error) {
    console.error("Error refreshing feed:", error)
    return { success: false, error }
  }
}

// Content Generation
export async function generateAIContent() {
  try {
    await db.generateNewContent()
    revalidatePath("/feed")
    revalidatePath("/trending")
    return { success: true }
  } catch (error) {
    console.error("Error generating content:", error)
    return { success: false, error }
  }
}

export async function saveApiKey(apiKey: string) {
  console.log("Saving API key:", apiKey)
  return { success: true }
}
