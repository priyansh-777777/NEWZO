"use client"

import { useEffect, useState } from "react"
import { NewsCard } from "@/components/news-card"
import { getTrendingNews } from "@/lib/ai-news-generator"
import type { NewsItem } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { TopicFilter } from "@/components/topic-filter"
import { motion } from "framer-motion"

export function TrendingList() {
  const [trendingItems, setTrendingItems] = useState<NewsItem[]>([])
  const [filteredItems, setFilteredItems] = useState<NewsItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedTopic, setSelectedTopic] = useState("All")
  const { toast } = useToast()

  useEffect(() => {
    async function fetchTrendingNews() {
      try {
        setIsLoading(true)
        // Get trending news from database
        const items = await getTrendingNews()
        setTrendingItems(items)
        setFilteredItems(items)
      } catch (error) {
        console.error("Error fetching trending news:", error)
        toast({
          title: "Error",
          description: "There was a problem loading trending news",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchTrendingNews()
  }, [toast])

  const handleFilterChange = (topic: string) => {
    setSelectedTopic(topic)

    if (topic === "All") {
      setFilteredItems(trendingItems)
    } else {
      const filtered = trendingItems.filter((item) =>
        item.tags?.some(
          (tag) => tag.toLowerCase().includes(topic.toLowerCase()) || topic.toLowerCase().includes(tag.toLowerCase()),
        ),
      )
      setFilteredItems(filtered)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-10 bg-muted animate-pulse rounded-lg mb-4"></div>
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-48 bg-muted animate-pulse rounded-lg"></div>
        ))}
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <TopicFilter onFilterChange={handleFilterChange} />

      <div className="space-y-4">
        {filteredItems.length > 0 ? (
          filteredItems.map((item, index) => <NewsCard key={item.id || index} item={item} index={index} />)
        ) : (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium">No trending articles found</h3>
            <p className="text-muted-foreground mt-1">Try selecting a different topic</p>
          </div>
        )}
      </div>
    </motion.div>
  )
}
