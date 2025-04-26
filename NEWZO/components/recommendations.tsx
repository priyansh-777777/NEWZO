"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Sparkles, Zap } from "lucide-react"
import { motion } from "framer-motion"
import { db } from "@/lib/db"
import type { NewsItem } from "@/lib/types"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"

interface RecommendationsProps {
  currentArticleId?: string
  topics?: string[]
}

export function Recommendations({ currentArticleId, topics = [] }: RecommendationsProps) {
  const [recommendations, setRecommendations] = useState<NewsItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchRecommendations() {
      try {
        setIsLoading(true)

        // Get all news items
        const allItems = await db.getNewsItems()
        const trendingItems = await db.getTrendingItems()
        const allNews = [...allItems, ...trendingItems]

        // Filter out current article
        let filtered = allNews.filter((item) => item.id !== currentArticleId)

        // Filter by topics if provided
        if (topics.length > 0) {
          filtered = filtered.filter((item) => item.tags?.some((tag) => topics.includes(tag)))
        }

        // Sort by relevance (impact score)
        filtered.sort((a, b) => (b.impactScore || 0) - (a.impactScore || 0))

        // Take top 5
        setRecommendations(filtered.slice(0, 5))
      } catch (error) {
        console.error("Error fetching recommendations:", error)
        setRecommendations([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchRecommendations()
  }, [currentArticleId, topics])

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-6 bg-muted animate-pulse rounded-lg w-1/2 mb-2"></div>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-40 w-64 flex-shrink-0 bg-muted animate-pulse rounded-lg"></div>
          ))}
        </div>
      </div>
    )
  }

  if (recommendations.length === 0) {
    return null
  }

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
          Recommended for You
        </h3>
        <Sparkles className="h-4 w-4 text-primary" />
      </div>

      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex gap-4 pb-4">
          {recommendations.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.3 }}
              className="w-64 flex-shrink-0"
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
            >
              <Link href={`/article/${item.id}`}>
                <Card className="h-full glass-card hover:border-primary/40 transition-all duration-300 cyber-highlight">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium line-clamp-2 text-sm">{item.title}</h4>
                      {item.isNew && (
                        <Badge className="bg-green-900/50 text-green-300 border-green-700 ml-1 h-5">
                          <Zap className="h-3 w-3 mr-1" />
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-3 mb-3">{item.summary}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-muted-foreground">{item.source}</span>
                      {item.impactScore && (
                        <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full neon-border">
                          {item.impactScore}/10
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
        <ScrollBar orientation="horizontal" className="h-1.5" />
      </ScrollArea>
    </div>
  )
}
