"use client"

import { useEffect, useState } from "react"
import { NewsCard } from "@/components/news-card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { motion } from "framer-motion"
import { useToast } from "@/hooks/use-toast"
import { db } from "@/lib/db"
import type { NewsItem } from "@/lib/types"

interface SearchResultsProps {
  query: string
  topics: string[]
  impactRange: number[]
  sortBy: "relevance" | "date" | "impact" | "popularity"
  dateRange: {
    from: Date | undefined
    to: Date | undefined
  }
}

export function SearchResults({ query, topics, impactRange, sortBy, dateRange }: SearchResultsProps) {
  const [results, setResults] = useState<NewsItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<"all" | "articles" | "research">("all")
  const { toast } = useToast()

  useEffect(() => {
    async function performSearch() {
      setIsLoading(true)
      try {
        // Get all news items
        const allItems = await db.getNewsItems()
        const trendingItems = await db.getTrendingItems()
        const allNews = [...allItems, ...trendingItems]

        // Filter based on search criteria
        let filtered = allNews

        // Text search
        if (query) {
          const searchTerms = query.toLowerCase().split(" ")
          filtered = filtered.filter((item) => {
            const titleMatch = searchTerms.some((term) => item.title.toLowerCase().includes(term))
            const summaryMatch = searchTerms.some((term) => item.summary.toLowerCase().includes(term))
            const tagsMatch = item.tags?.some((tag) => searchTerms.some((term) => tag.toLowerCase().includes(term)))
            return titleMatch || summaryMatch || tagsMatch
          })
        }

        // Topic filter
        if (topics.length > 0) {
          filtered = filtered.filter((item) => item.tags?.some((tag) => topics.includes(tag)))
        }

        // Impact score filter
        if (impactRange[0] > 0 || impactRange[1] < 10) {
          filtered = filtered.filter(
            (item) => (item.impactScore || 0) >= impactRange[0] && (item.impactScore || 0) <= impactRange[1],
          )
        }

        // Date filter
        if (dateRange.from || dateRange.to) {
          filtered = filtered.filter((item) => {
            const itemDate = new Date(item.date)
            const fromCheck = dateRange.from ? itemDate >= dateRange.from : true
            const toCheck = dateRange.to ? itemDate <= dateRange.to : true
            return fromCheck && toCheck
          })
        }

        // Sort results
        switch (sortBy) {
          case "date":
            filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            break
          case "impact":
            filtered.sort((a, b) => (b.impactScore || 0) - (a.impactScore || 0))
            break
          case "popularity":
            filtered.sort((a, b) => (b.likes || 0) + (b.comments || 0) - ((a.likes || 0) + (a.comments || 0)))
            break
          // For relevance, we keep the default order which prioritizes matches in title
          default:
            break
        }

        setResults(filtered)
      } catch (error) {
        console.error("Error performing search:", error)
        toast({
          title: "Search Error",
          description: "There was a problem with your search. Please try again.",
          variant: "destructive",
        })
        setResults([])
      } finally {
        setIsLoading(false)
      }
    }

    performSearch()
  }, [query, topics, impactRange, sortBy, dateRange, toast])

  // Filter results based on active tab
  const filteredResults =
    activeTab === "all"
      ? results
      : activeTab === "research"
        ? results.filter((item) => item.tags?.some((tag) => ["Research", "Paper", "Study", "Academic"].includes(tag)))
        : results.filter((item) => !item.tags?.some((tag) => ["Research", "Paper", "Study", "Academic"].includes(tag)))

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

  if (results.length === 0) {
    return (
      <motion.div
        className="text-center py-12"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h3 className="text-lg font-medium">No results found</h3>
        <p className="text-muted-foreground mt-1">Try adjusting your search criteria</p>
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-medium">{results.length} Results</h2>
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
          <TabsList className="grid grid-cols-3 h-8">
            <TabsTrigger value="all" className="text-xs">
              All
            </TabsTrigger>
            <TabsTrigger value="articles" className="text-xs">
              Articles
            </TabsTrigger>
            <TabsTrigger value="research" className="text-xs">
              Research
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="space-y-4">
        {filteredResults.map((item, index) => (
          <NewsCard key={item.id} item={item} index={index} />
        ))}
      </div>

      {filteredResults.length < results.length && (
        <div className="text-center mt-4">
          <Button variant="outline" onClick={() => setActiveTab("all")}>
            Show All Results
          </Button>
        </div>
      )}
    </motion.div>
  )
}
