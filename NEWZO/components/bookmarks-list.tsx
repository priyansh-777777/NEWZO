"use client"

import { useState, useEffect } from "react"
import { getBookmarks } from "@/lib/actions"
import { NewsCard } from "@/components/news-card"
import { TopicFilter } from "@/components/topic-filter"
import type { NewsItem } from "@/lib/types"
import { motion } from "framer-motion"

export function BookmarksList() {
  const [bookmarks, setBookmarks] = useState<NewsItem[]>([])
  const [filteredBookmarks, setFilteredBookmarks] = useState<NewsItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchBookmarks() {
      try {
        setIsLoading(true)
        const items = await getBookmarks()
        setBookmarks(items)
        setFilteredBookmarks(items)
      } catch (error) {
        console.error("Error fetching bookmarks:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchBookmarks()
  }, [])

  const handleFilterChange = (topic: string) => {
    if (topic === "All") {
      setFilteredBookmarks(bookmarks)
    } else {
      const filtered = bookmarks.filter((item) =>
        item.tags?.some(
          (tag) => tag.toLowerCase().includes(topic.toLowerCase()) || topic.toLowerCase().includes(tag.toLowerCase()),
        ),
      )
      setFilteredBookmarks(filtered)
    }
  }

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

  if (bookmarks.length === 0) {
    return (
      <motion.div
        className="text-center py-12"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h3 className="text-lg font-medium">No bookmarks yet</h3>
        <p className="text-muted-foreground mt-1">Save articles to read them later</p>
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <TopicFilter onFilterChange={handleFilterChange} />

      <div className="space-y-4">
        {filteredBookmarks.length > 0 ? (
          filteredBookmarks.map((item, index) => (
            <NewsCard key={item.id || index} item={{ ...item, isBookmarked: true }} index={index} />
          ))
        ) : (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium">No bookmarks found</h3>
            <p className="text-muted-foreground mt-1">Try selecting a different topic</p>
          </div>
        )}
      </div>
    </motion.div>
  )
}
"use client"

import { useState, useEffect } from "react"
import { getBookmarks } from "@/lib/actions"
import { NewsCard } from "@/components/news-card"
import { TopicFilter } from "@/components/topic-filter"
import type { NewsItem } from "@/lib/types"
import { motion } from "framer-motion"

export function BookmarksList() {
  const [bookmarks, setBookmarks] = useState<NewsItem[]>([])
  const [filteredBookmarks, setFilteredBookmarks] = useState<NewsItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchBookmarks() {
      try {
        setIsLoading(true)
        const items = await getBookmarks()
        setBookmarks(items)
        setFilteredBookmarks(items)
      } catch (error) {
        console.error("Error fetching bookmarks:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchBookmarks()
  }, [])

  const handleFilterChange = (topic: string) => {
    if (topic === "All") {
      setFilteredBookmarks(bookmarks)
    } else {
      const filtered = bookmarks.filter((item) =>
        item.tags?.some(
          (tag) => tag.toLowerCase().includes(topic.toLowerCase()) || topic.toLowerCase().includes(tag.toLowerCase()),
        ),
      )
      setFilteredBookmarks(filtered)
    }
  }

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

  if (bookmarks.length === 0) {
    return (
      <motion.div
        className="text-center py-12"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h3 className="text-lg font-medium">No bookmarks yet</h3>
        <p className="text-muted-foreground mt-1">Save articles to read them later</p>
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <TopicFilter onFilterChange={handleFilterChange} />

      <div className="space-y-4">
        {filteredBookmarks.length > 0 ? (
          filteredBookmarks.map((item, index) => (
            <NewsCard key={item.id || index} item={{ ...item, isBookmarked: true }} index={index} />
          ))
        ) : (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium">No bookmarks found</h3>
            <p className="text-muted-foreground mt-1">Try selecting a different topic</p>
          </div>
        )}
      </div>
    </motion.div>
  )
}
