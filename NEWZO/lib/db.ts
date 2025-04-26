import Dexie, { type Table } from "dexie"
import type { NewsItem, UserPreferences } from "./types"
import { v4 as uuidv4 } from "uuid"

export class AIPulseDatabase extends Dexie {
  newsItems!: Table<NewsItem>
  bookmarks!: Table<NewsItem>
  userPreferences!: Table<UserPreferences & { id: number }>
  botUsage!: Table<{ id: number; count: number; date: string }>

  constructor() {
    super("AIPulseDatabase")

    this.version(1).stores({
      newsItems: "id, source, *tags",
      bookmarks: "id, source, *tags",
      userPreferences: "id",
      botUsage: "id",
    })
  }

  async initializeIfEmpty() {
    try {
      // Check if we need to initialize each table
      await this.initializeNewsItems()
      await this.initializeUserPreferences()
      await this.initializeBotUsage()

      console.log("Database initialized successfully")
    } catch (error) {
      console.error("Error during database initialization:", error)
      // Even if there's an error, we'll consider it initialized to prevent repeated attempts
    }
  }

  private async initializeNewsItems() {
    const newsCount = await this.newsItems.count()

    if (newsCount === 0) {
      console.log("Initializing news items...")

      // Use a completely different approach - create new IDs for mock data
      const timestamp = Date.now().toString()

      // Regular news items with unique IDs
      const defaultNews = getMockNewsItems().map((item, index) => ({
        ...item,
        id: `init-${timestamp}-news-${index}`, // Guaranteed unique IDs
      }))

      // Trending items with unique IDs
      const trendingNews = getMockTrendingItems().map((item, index) => ({
        ...item,
        id: `init-${timestamp}-trending-${index}`, // Guaranteed unique IDs
      }))

      // Add items in bulk with error handling
      try {
        await this.newsItems.bulkAdd(defaultNews)
        console.log(`Added ${defaultNews.length} regular news items`)
      } catch (error) {
        console.error("Error adding regular news items:", error)
        // Continue execution even if this fails
      }

      try {
        await this.newsItems.bulkAdd(trendingNews)
        console.log(`Added ${trendingNews.length} trending news items`)
      } catch (error) {
        console.error("Error adding trending news items:", error)
        // Continue execution even if this fails
      }
    } else {
      console.log(`News items table already has ${newsCount} items, skipping initialization`)
    }
  }

  private async initializeUserPreferences() {
    const prefsCount = await this.userPreferences.count()

    if (prefsCount === 0) {
      console.log("Initializing user preferences...")

      const defaultPrefs: UserPreferences & { id: number } = {
        id: 1,
        topics: ["AI", "Machine Learning", "NLP"],
        notifications: {
          realTime: true,
          dailyDigest: false,
          weeklyNewsletter: true,
        },
      }

      try {
        await this.userPreferences.add(defaultPrefs)
        console.log("Added default user preferences")
      } catch (error) {
        console.error("Error adding user preferences:", error)
        // Continue execution even if this fails
      }
    } else {
      console.log("User preferences already exist, skipping initialization")
    }
  }

  private async initializeBotUsage() {
    const usageCount = await this.botUsage.count()

    if (usageCount === 0) {
      console.log("Initializing bot usage...")

      try {
        await this.botUsage.add({
          id: 1,
          count: 0,
          date: new Date().toDateString(),
        })
        console.log("Added default bot usage")
      } catch (error) {
        console.error("Error adding bot usage:", error)
        // Continue execution even if this fails
      }
    } else {
      console.log("Bot usage already exists, skipping initialization")
    }
  }

  async getNewsItems(): Promise<NewsItem[]> {
    try {
      return await this.newsItems.filter((item) => !item.isTrending).toArray()
    } catch (error) {
      console.error("Error getting news items:", error)
      return getMockNewsItems() // Fallback to mock data
    }
  }

  async getTrendingItems(): Promise<NewsItem[]> {
    try {
      return await this.newsItems.filter((item) => item.isTrending).toArray()
    } catch (error) {
      console.error("Error getting trending items:", error)
      return getMockTrendingItems() // Fallback to mock data
    }
  }

  async getBookmarks(): Promise<NewsItem[]> {
    try {
      return await this.bookmarks.toArray()
    } catch (error) {
      console.error("Error getting bookmarks:", error)
      return [] // Empty array as fallback
    }
  }

  async addBookmark(item: NewsItem) {
    try {
      const exists = await this.bookmarks.get(item.id)
      if (!exists) {
        return await this.bookmarks.add({ ...item, isBookmarked: true })
      }
    } catch (error) {
      console.error("Error adding bookmark:", error)
    }
  }

  async removeBookmark(id: string) {
    try {
      return await this.bookmarks.delete(id)
    } catch (error) {
      console.error("Error removing bookmark:", error)
    }
  }

  async getArticleById(id: string): Promise<NewsItem | undefined> {
    try {
      // First check bookmarks
      let article = await this.bookmarks.get(id)
      if (article) {
        return { ...article, isBookmarked: true }
      }

      // Then check news items
      article = await this.newsItems.get(id)
      if (article) {
        // Check if it's bookmarked
        const isBookmarked = (await this.bookmarks.get(id)) !== undefined
        return { ...article, isBookmarked }
      }

      return undefined
    } catch (error) {
      console.error("Error getting article by ID:", error)
      return undefined
    }
  }

  async getUserPreferences(): Promise<UserPreferences> {
    try {
      const prefs = await this.userPreferences.get(1)
      if (prefs) {
        return prefs
      }
    } catch (error) {
      console.error("Error getting user preferences:", error)
    }

    // Return default if not found or error
    return {
      topics: ["AI", "Machine Learning", "NLP"],
      notifications: {
        realTime: true,
        dailyDigest: false,
        weeklyNewsletter: true,
      },
    }
  }

  async updateUserPreferences(preferences: UserPreferences) {
    try {
      return await this.userPreferences.update(1, preferences)
    } catch (error) {
      console.error("Error updating user preferences:", error)
    }
  }

  async getBotUsage() {
    try {
      const usage = await this.botUsage.get(1)
      if (!usage) {
        return { count: 0, date: new Date().toDateString() }
      }

      // Check if it's a new day
      const now = new Date()
      const resetTime = new Date(now.toDateString() + " 05:30:00")
      const lastUsageDate = new Date(usage.date)

      // If it's a new day and past reset time, reset the counter
      if (now.toDateString() !== lastUsageDate.toDateString() && now >= resetTime) {
        await this.botUsage.update(1, { count: 0, date: now.toDateString() })
        return { count: 0, date: now.toDateString() }
      }

      return usage
    } catch (error) {
      console.error("Error getting bot usage:", error)
      return { count: 0, date: new Date().toDateString() }
    }
  }

  async incrementBotUsage() {
    try {
      const usage = await this.getBotUsage()
      await this.botUsage.update(1, { count: usage.count + 1, date: usage.date })
      return { count: usage.count + 1, date: usage.date }
    } catch (error) {
      console.error("Error incrementing bot usage:", error)
      return { count: 0, date: new Date().toDateString() }
    }
  }

  async generateNewContent() {
    try {
      // In a real app, this would call an API
      // For now, we'll generate some random content
      const newItems: NewsItem[] = []

      for (let i = 0; i < 5; i++) {
        const isNew = Math.random() > 0.5
        const isTrending = Math.random() > 0.7
        const impactScore = Math.floor(Math.random() * 5) + 5

        const item: NewsItem = {
          id: uuidv4(), // Generate a unique ID
          title: getRandomTitle(),
          summary: getRandomSummary(),
          source: getRandomSource(),
          date: getRandomDate(),
          tags: getRandomTags(),
          impactScore,
          isNew,
          isTrending,
          likes: Math.floor(Math.random() * 100) + 10,
          comments: Math.floor(Math.random() * 20),
        }

        newItems.push(item)

        // Add each item individually with error handling
        try {
          await this.newsItems.add(item)
        } catch (error) {
          console.error(`Error adding generated item ${item.id}:`, error)
          // Continue with the next item
        }
      }

      // Occasionally add the environmental design article with a new ID
      if (Math.random() > 0.7) {
        const envDesignItem: NewsItem = {
          id: uuidv4(),
          title: "ML-Powered System Revolutionizes Environmental Design",
          summary:
            "Researchers have developed a machine learning system that analyzes environmental conditions and optimizes design for sustainable development, featuring novel 'Tidal Kernel Optimization Learning'.",
          source: "Nature Scientific Reports",
          date: getRandomDate(),
          tags: ["Machine Learning", "Environmental Design", "Sustainable Development", "TKOL"],
          impactScore: 9,
          isNew: true,
          isTrending: true,
          likes: Math.floor(Math.random() * 100) + 50,
          comments: Math.floor(Math.random() * 30) + 10,
        }

        newItems.push(envDesignItem)

        try {
          await this.newsItems.add(envDesignItem)
        } catch (error) {
          console.error(`Error adding environmental design item:`, error)
        }
      }

      return newItems
    } catch (error) {
      console.error("Error generating content:", error)
      return [] // Return empty array on error
    }
  }
}

// Helper functions for generating random content
function getRandomTitle(): string {
  const titles = [
    "OpenAI Unveils GPT-5 with Revolutionary Reasoning Capabilities",
    "Google DeepMind's AlphaCode 2 Outperforms 99% of Human Programmers",
    "New Neural Network Architecture Reduces Training Time by 80%",
    "Researchers Develop Self-Improving AI for Medical Diagnostics",
    "Quantum Machine Learning Breakthrough Announced by IBM",
    "Meta's Latest AI Model Can Generate Photorealistic Videos from Text",
    "Microsoft Introduces AI-Powered Coding Assistant for Visual Studio",
    "Anthropic's Claude 3 Shows Human-Level Understanding in Complex Tasks",
    "AI Ethics Board Proposes New Standards for Model Transparency",
    "Researchers Create AI That Can Explain Its Decision-Making Process",
    "New Multimodal AI System Can Process Text, Images, and Audio Simultaneously",
    "Breakthrough in Reinforcement Learning Enables More Efficient Training",
    "AI-Generated Content Detection Tool Reaches 95% Accuracy",
    "Neural Networks Now Capable of Learning with Minimal Training Data",
    "Open Source LLM Matches Performance of Commercial Models",
  ]

  return titles[Math.floor(Math.random() * titles.length)]
}

function getRandomSummary(): string {
  const summaries = [
    "Researchers have developed a new approach to artificial intelligence that enables systems to learn from much smaller datasets than previously required, potentially democratizing AI development.",
    "A breakthrough in neural network architecture has led to a significant reduction in the computational resources needed for training large language models, making AI more accessible.",
    "Scientists have created an AI system capable of explaining its decision-making process in natural language, addressing one of the key challenges in AI transparency and trust.",
    "A new multimodal AI model can seamlessly process and understand connections between text, images, and audio inputs, representing a major step forward in machine comprehension.",
    "Researchers have developed a self-improving AI system for medical diagnostics that continuously learns from new data and physician feedback, improving accuracy over time.",
    "A team of AI researchers has announced a new approach to reinforcement learning that significantly reduces the time and computational resources required for training complex models.",
    "The latest advancement in quantum machine learning demonstrates exponential speedups for certain types of problems, potentially revolutionizing fields like drug discovery and materials science.",
    "A new open-source large language model has achieved performance comparable to leading commercial models, making advanced AI capabilities more accessible to researchers and developers.",
    "Researchers have developed a more efficient transformer architecture that reduces the computational requirements for training and inference while maintaining high performance.",
    "A new AI system can generate photorealistic videos from text descriptions, representing a significant advancement in generative AI technology.",
  ]

  return summaries[Math.floor(Math.random() * summaries.length)]
}

function getRandomSource(): string {
  const sources = [
    "TechCrunch",
    "MIT Technology Review",
    "Wired",
    "The Verge",
    "VentureBeat",
    "Nature",
    "Science",
    "ArXiv",
    "AI Research Journal",
    "Google Research Blog",
  ]
  return sources[Math.floor(Math.random() * sources.length)]
}

function getRandomDate(): string {
  const now = new Date()
  const daysAgo = Math.floor(Math.random() * 7)
  const date = new Date(now)
  date.setDate(date.getDate() - daysAgo)
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
}

function getRandomTags(): string[] {
  const allTags = [
    "AI",
    "Machine Learning",
    "Deep Learning",
    "Neural Networks",
    "NLP",
    "Computer Vision",
    "Robotics",
    "Ethics",
    "Research",
    "GPT",
    "LLM",
    "Transformer",
    "Reinforcement Learning",
    "Quantum Computing",
    "Multimodal AI",
  ]
  const numTags = Math.floor(Math.random() * 3) + 2 // 2-4 tags
  const tags: string[] = []

  while (tags.length < numTags) {
    const tag = allTags[Math.floor(Math.random() * allTags.length)]
    if (!tags.includes(tag)) {
      tags.push(tag)
    }
  }

  return tags
}

// Mock data for initial database population
function getMockNewsItems(): NewsItem[] {
  return [
    {
      id: "1",
      title: "OpenAI Releases GPT-5 with Enhanced Reasoning Capabilities",
      summary:
        "OpenAI has announced the release of GPT-5, featuring significant improvements in reasoning, factuality, and multimodal understanding. The new model demonstrates human-level performance on complex tasks.",
      source: "TechCrunch",
      date: "April 14, 2025",
      tags: ["LLM", "OpenAI", "GPT"],
      impactScore: 9,
      isNew: true,
      likes: 42,
      comments: 7,
    },
    {
      id: "2",
      title: "Google DeepMind Achieves Breakthrough in Protein Folding Prediction",
      summary:
        "Google DeepMind researchers have developed a new AI system that can predict protein structures with unprecedented accuracy, potentially revolutionizing drug discovery and biological research.",
      source: "Nature",
      date: "April 13, 2025",
      tags: ["DeepMind", "Healthcare", "Research"],
      impactScore: 8,
      likes: 31,
      comments: 5,
    },
    {
      id: "3",
      title: "EU Passes Comprehensive AI Regulation Framework",
      summary:
        "The European Union has passed a landmark AI regulation framework that establishes strict guidelines for AI development and deployment, focusing on transparency, accountability, and ethical considerations.",
      source: "Reuters",
      date: "April 12, 2025",
      tags: ["Regulation", "Ethics", "Policy"],
      impactScore: 7,
      likes: 18,
      comments: 9,
    },
    {
      id: "4",
      title: "Meta Introduces Advanced AI Assistant for Workplace Productivity",
      summary:
        "Meta has launched a new AI assistant designed to enhance workplace productivity by automating routine tasks, providing real-time information, and facilitating seamless collaboration across teams.",
      source: "The Verge",
      date: "April 11, 2025",
      tags: ["Meta", "Productivity", "Assistant"],
      impactScore: 6,
      isNew: true,
      likes: 24,
      comments: 3,
    },
    {
      id: "5",
      title: "Researchers Develop Self-Improving AI System for Code Generation",
      summary:
        "A team of researchers has developed a novel AI system capable of improving its own code generation capabilities through continuous learning, potentially transforming software development practices.",
      source: "MIT Technology Review",
      date: "April 10, 2025",
      tags: ["Coding", "Research", "AutoML"],
      impactScore: 7,
      likes: 37,
      comments: 6,
    },
  ]
}

function getMockTrendingItems(): NewsItem[] {
  return [
    {
      id: "t1",
      title: "Anthropic's Claude 3 Outperforms Human Experts in Medical Diagnosis",
      summary:
        "Anthropic's latest AI model Claude 3 has demonstrated superior performance compared to human medical experts in diagnosing complex conditions from medical images and patient data, raising discussions about AI's role in healthcare.",
      source: "JAMA",
      date: "April 13, 2025",
      tags: ["Healthcare", "Claude", "Anthropic"],
      impactScore: 9,
      isNew: true,
      isTrending: true,
      likes: 187,
      comments: 43,
    },
    {
      id: "t2",
      title: "Open-Source AI Model Matches Commercial Leaders in Benchmark Tests",
      summary:
        "A new open-source AI model developed by a collaborative research initiative has matched or exceeded the performance of leading commercial models in standard benchmark tests, potentially democratizing access to cutting-edge AI capabilities.",
      source: "GitHub Blog",
      date: "April 12, 2025",
      tags: ["Open Source", "Benchmarks", "LLM"],
      impactScore: 8,
      isTrending: true,
      likes: 142,
      comments: 31,
    },
    {
      id: "t3",
      title: "Tesla Unveils Fully Autonomous Humanoid Robot for Manufacturing",
      summary:
        "Tesla has unveiled its fully autonomous humanoid robot designed for manufacturing environments, featuring advanced dexterity, vision systems, and adaptive learning capabilities that could transform industrial automation.",
      source: "Bloomberg",
      date: "April 14, 2025",
      tags: ["Robotics", "Tesla", "Automation"],
      impactScore: 9,
      isNew: true,
      isTrending: true,
      likes: 203,
      comments: 47,
    },
  ]
}

// Create and export a singleton instance
export const db = new AIPulseDatabase()
