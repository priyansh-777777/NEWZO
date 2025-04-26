import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { NewsItem, BotUsage } from "./types"
import { db } from "./db"
import { generateContentForBot } from "./ai-news-generator"

interface AppState {
  theme: "light" | "dark" | "system"
  setTheme: (theme: "light" | "dark" | "system") => void

  username: string | null
  setUsername: (username: string) => void

  avatar: number | null
  setAvatar: (avatar: number) => void

  hasSeenTour: boolean
  setHasSeenTour: (value: boolean) => void

  isDbInitialized: boolean
  dbInitError: string | null
  initializeDb: () => Promise<void>

  visibleItemCount: number
  incrementVisibleItemCount: () => void
  resetVisibleItemCount: () => void

  isGenerating: boolean
  generateContent: () => Promise<NewsItem[]>
  cachedArticles: NewsItem[]
  setCachedArticles: (articles: NewsItem[]) => void
  addCachedArticle: (article: NewsItem) => void

  botUsage: BotUsage
  updateBotUsage: () => Promise<BotUsage>
  getBotUsage: () => Promise<BotUsage>

  isLoading: boolean
  setIsLoading: (value: boolean) => void
  activeTab: "feed" | "trending" | "bookmarks" | "profile"
  setActiveTab: (tab: "feed" | "trending" | "bookmarks" | "profile") => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      theme: "dark",
      setTheme: (theme) => set({ theme }),

      username: null,
      setUsername: (username) => set({ username }),

      avatar: null,
      setAvatar: (avatar) => set({ avatar }),

      hasSeenTour: false,
      setHasSeenTour: (value) => set({ hasSeenTour: value }),

      isDbInitialized: false,
      dbInitError: null,
      initializeDb: async () => {
        try {
          await db.initializeIfEmpty()
          set({ isDbInitialized: true, dbInitError: null })
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error)
          set({
            isDbInitialized: true,
            dbInitError: errorMessage,
          })
        }
      },

      visibleItemCount: 2,
      incrementVisibleItemCount: () => set((state) => ({ visibleItemCount: state.visibleItemCount + 1 })),
      resetVisibleItemCount: () => set({ visibleItemCount: 2 }),

      isGenerating: false,
      cachedArticles: [],
      setCachedArticles: (articles) => set({ cachedArticles: articles }),
      addCachedArticle: (article) =>
        set((state) => ({
          cachedArticles: [...state.cachedArticles, article],
        })),

      generateContent: async () => {
        set({ isGenerating: true })
        try {
          const usage = await get().updateBotUsage()
          if (usage.limitReached) {
            set({ isGenerating: false })
            return []
          }

          const standardItems = await db.generateNewContent()
          const specializedItems = await generateContentForBot()

          const allNewItems = [...standardItems, ...specializedItems]

          set((state) => ({
            cachedArticles: [...state.cachedArticles, ...allNewItems],
            isGenerating: false,
          }))

          return allNewItems
        } catch (error) {
          set({ isGenerating: false })
          return []
        }
      },

      botUsage: {
        count: 0,
        limit: 15,
        remaining: 15,
        limitReached: false,
        resetTime: "05:30:00",
      },
      updateBotUsage: async () => {
        try {
          const usage = await db.incrementBotUsage()
          const limit = 15
          const remaining = Math.max(0, limit - usage.count)
          const limitReached = usage.count >= limit
          const botUsage = {
            count: usage.count,
            limit,
            remaining,
            limitReached,
            resetTime: "05:30:00",
          }
          set({ botUsage })
          return botUsage
        } catch (error) {
          return get().botUsage
        }
      },
      getBotUsage: async () => {
        try {
          const usage = await db.getBotUsage()
          const limit = 15
          const remaining = Math.max(0, limit - usage.count)
          const limitReached = usage.count >= limit
          const botUsage = {
            count: usage.count,
            limit,
            remaining,
            limitReached,
            resetTime: "05:30:00",
          }
          set({ botUsage })
          return botUsage
        } catch (error) {
          return get().botUsage
        }
      },

      isLoading: false,
      setIsLoading: (value) => set({ isLoading: value }),
      activeTab: "feed",
      setActiveTab: (tab) => set({ activeTab: tab }),
    }),
    {
      name: "ai-pulse-storage",
      partialize: (state) => ({
        theme: state.theme,
        hasSeenTour: state.hasSeenTour,
        activeTab: state.activeTab,
        visibleItemCount: state.visibleItemCount,
        cachedArticles: state.cachedArticles,
        username: state.username,
        avatar: state.avatar,
      }),
    },
  ),
)
