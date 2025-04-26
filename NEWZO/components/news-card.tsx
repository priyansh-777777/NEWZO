"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Bookmark, Share2, ThumbsUp, MessageSquare, Award, Zap } from "lucide-react"
import { cn } from "@/lib/utils"
import type { NewsItem } from "@/lib/types"
import { saveBookmark, removeBookmark } from "@/lib/actions"
import { toast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { motion } from "framer-motion"

interface NewsCardProps {
  item: NewsItem
  index?: number
}

export function NewsCard({ item, index = 0 }: NewsCardProps) {
  const [isBookmarked, setIsBookmarked] = useState(item.isBookmarked || false)
  const [isLoading, setIsLoading] = useState(false)
  const [isLiked, setIsLiked] = useState(false)
  const [likes, setLikes] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.3 },
    )

    if (cardRef.current) {
      observer.observe(cardRef.current)
    }

    return () => observer.disconnect()
  }, [])

  const handleBookmark = async (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()

    setIsLoading(true)
    try {
      if (isBookmarked) {
        await removeBookmark(item.id)
        toast({
          title: "Removed from bookmarks",
          description: "The article has been removed from your saved items",
        })
      } else {
        await saveBookmark(item)
        toast({
          title: "Added to bookmarks",
          description: "The article has been saved to your bookmarks",
        })
      }
      setIsBookmarked(!isBookmarked)
    } catch (error) {
      toast({
        title: "Error",
        description: "There was a problem updating your bookmarks",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()

    if (!isLiked) {
      setLikes(likes + 1)
      setIsLiked(true)
      toast({
        title: "Article liked",
        description: "Thanks for your feedback!",
      })
    }
  }

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()

    if (navigator.share) {
      navigator.share({
        title: item.title,
        text: item.summary,
        url: `/article/${item.id}`,
      })
    } else {
      navigator.clipboard.writeText(`${window.location.origin}/article/${item.id}`)
      toast({
        title: "Link copied",
        description: "The article link has been copied to your clipboard",
      })
    }
  }

  const readingTime = Math.max(1, Math.ceil(item.summary.split(" ").length / 200))

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 20 }}
      animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className="relative cyber-highlight"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Link href={`/article/${item.id}`}>
        <Card className="overflow-hidden glass-card hover:border-primary/40 transition-all duration-300">
          {item.impactScore && item.impactScore >= 8 && (
            <div className="absolute -right-3 -top-3 z-10">
              <motion.div
                initial={{ rotate: -30, scale: 0.8 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <Badge className="bg-gradient-to-r from-amber-500 to-yellow-300 text-black font-bold flex items-center gap-1 px-2 py-1 shadow-lg neon-border">
                  <Award className="h-3 w-3" /> Top Story
                </Badge>
              </motion.div>
            </div>
          )}

          <CardHeader className="pb-3">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-lg font-bold line-clamp-2">{item.title}</CardTitle>
                <CardDescription className="text-xs mt-1 flex items-center gap-2">
                  <span>
                    {item.source} • {item.date}
                  </span>
                  {item.isNew && (
                    <Badge
                      variant="outline"
                      className="ml-2 bg-green-900/50 text-green-300 hover:bg-green-900/50 border-green-700"
                    >
                      <Zap className="h-3 w-3 mr-1" /> New
                    </Badge>
                  )}
                </CardDescription>
              </div>
              {item.impactScore && (
                <Badge className="bg-primary/20 text-primary hover:bg-primary/30 border-primary/30 neon-border">
                  {item.impactScore}/10
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {item.tags?.map((tag, i) => (
                <Badge key={i} variant="secondary" className="text-xs bg-secondary/50 hover:bg-secondary/70">
                  {tag}
                </Badge>
              ))}
            </div>
          </CardHeader>
          <CardContent className="pb-3">
            <p className="text-sm text-muted-foreground line-clamp-3">{item.summary}</p>
            <div className="flex items-center justify-between mt-2">
              <Button
                variant="link"
                className="p-0 h-auto text-xs text-primary"
                onClick={(e) => {
                  e.stopPropagation()
                  e.preventDefault()
                  router.push(`/article/${item.id}`)
                }}
              >
                Read more
              </Button>
              <span className="text-xs text-muted-foreground">{readingTime} min read</span>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between pt-0">
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                className={cn("h-8 w-8 p-0", isLiked && "text-primary")}
                onClick={handleLike}
              >
                <ThumbsUp className={cn("h-4 w-4", isLiked && "fill-current")} />
                <span className="sr-only">Like</span>
                {likes > 0 && <span className="ml-1 text-xs">{likes}</span>}
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={(e) => {
                  e.stopPropagation()
                  e.preventDefault()
                  router.push(`/article/${item.id}?tab=comments`)
                }}
              >
                <MessageSquare className="h-4 w-4" />
                <span className="sr-only">Comments</span>
                <span className="ml-1 text-xs">0</span>
              </Button>
            </div>

            <div className="flex gap-2">
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={handleShare}>
                <Share2 className="h-4 w-4" />
                <span className="sr-only">Share</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className={cn("h-8 w-8 p-0", isBookmarked && "text-primary")}
                onClick={handleBookmark}
                disabled={isLoading}
              >
                <Bookmark className={cn("h-4 w-4", isBookmarked && "fill-current")} />
                <span className="sr-only">Bookmark</span>
              </Button>
            </div>
          </CardFooter>

          <motion.div
            className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.3 }}
          />
        </Card>
      </Link>
    </motion.div>
  )
}
