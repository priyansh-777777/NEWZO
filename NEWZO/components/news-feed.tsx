"use client"

import { useEffect, useState } from "react"
import { NewsCard } from "@/components/news-card"
import { generateAINews } from "@/lib/ai-news-generator"
import type { NewsItem } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { TopicFilter } from "@/components/topic-filter"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown } from "lucide-react"
import { useAppStore } from "@/lib/store"

export function NewsFeed() {
  const [newsItems, setNewsItems] = useState<NewsItem[]>([])
  const [filteredItems, setFilteredItems] = useState<NewsItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedTopic, setSelectedTopic] = useState("All")
  const { toast } = useToast()

  // Get the visibleItemCount from the store
  const visibleItemCount = useAppStore((state) => state.visibleItemCount)
  const cachedArticles = useAppStore((state) => state.cachedArticles)
  const setCachedArticles = useAppStore((state) => state.setCachedArticles)

  useEffect(() => {
    async function fetchNews() {
      try {
        setIsLoading(true)

        // If we have cached articles, use them
        if (cachedArticles.length > 0) {
          setNewsItems(cachedArticles)
          setFilteredItems(cachedArticles)
          setIsLoading(false)
          return
        }

        // Otherwise get news from database
        const items = await generateAINews()
        setNewsItems(items)
        setFilteredItems(items)

        // Cache the articles
        setCachedArticles(items)
      } catch (error) {
        console.error("Error fetching news:", error)
        toast({
          title: "Error",
          description: "There was a problem loading the news feed",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchNews()
  }, [toast, cachedArticles, setCachedArticles])

  const handleFilterChange = (topic: string) => {
    setSelectedTopic(topic)

    if (topic === "All") {
      setFilteredItems(newsItems)
    } else {
      const filtered = newsItems.filter((item) =>
        item.tags?.some(
          (tag) => tag.toLowerCase().includes(topic.toLowerCase()) || topic.toLowerCase().includes(tag.toLowerCase()),
        ),
      )
      setFilteredItems(filtered)
    }
  }

  // Determine how many items to show
  const visibleItems = filteredItems.slice(0, visibleItemCount)
  const hasMoreItems = filteredItems.length > visibleItemCount

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-10 bg-muted animate-pulse rounded-lg mb-4"></div>
        {Array.from({ length: 2 }).map((_, index) => (
          <div key={index} className="h-48 bg-muted animate-pulse rounded-lg"></div>
        ))}
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <TopicFilter onFilterChange={handleFilterChange} />

      <div className="space-y-4">
        <AnimatePresence initial={false}>
          {visibleItems.length > 0 ? (
            visibleItems.map((item, index) => (
              <motion.div
                key={item.id || index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <NewsCard item={item} index={index} />
              </motion.div>
            ))
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
              <h3 className="text-lg font-medium">No articles found</h3>
              <p className="text-muted-foreground mt-1">Try selecting a different topic</p>
            </motion.div>
          )}
        </AnimatePresence>

        {hasMoreItems && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center mt-6">
            <div className="text-center text-sm text-muted-foreground">
              <p className="mb-2">Click the AI bot button to reveal more content</p>
              <ChevronDown className="h-5 w-5 mx-auto animate-bounce" />
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
