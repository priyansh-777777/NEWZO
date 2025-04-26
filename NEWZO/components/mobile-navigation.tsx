"use client"

import Link from "next/link"
import { Home, Bookmark, TrendingUp, User } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { BotButton } from "@/components/bot-button"
import { motion } from "framer-motion"

interface MobileNavigationProps {
  activeItem: "feed" | "bookmarks" | "trending" | "profile"
}

export function MobileNavigation({ activeItem }: MobileNavigationProps) {
  return (
    <motion.div
      className="fixed bottom-0 left-0 right-0 border-t border-primary/20 glass-card z-50 android-bottom-nav android-elevation-3"
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, delay: 0.5 }}
    >
      <div className="container max-w-md mx-auto">
        <div className="flex items-center justify-between p-2">
          <Link href="/feed" className="flex-1">
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "w-full flex flex-col h-14 rounded-lg android-ripple",
                activeItem === "feed" && "bg-primary/20 neon-border",
              )}
            >
              <Home className={cn("h-5 w-5 mb-1", activeItem === "feed" ? "text-primary" : "text-muted-foreground")} />
              <span className={cn("text-xs", activeItem === "feed" ? "text-primary" : "text-muted-foreground")}>
                Feed
              </span>
            </Button>
          </Link>

          <Link href="/trending" className="flex-1">
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "w-full flex flex-col h-14 rounded-lg android-ripple",
                activeItem === "trending" && "bg-primary/20 neon-border",
              )}
            >
              <TrendingUp
                className={cn("h-5 w-5 mb-1", activeItem === "trending" ? "text-primary" : "text-muted-foreground")}
              />
              <span className={cn("text-xs", activeItem === "trending" ? "text-primary" : "text-muted-foreground")}>
                Trending
              </span>
            </Button>
          </Link>

          <div className="flex-1 flex justify-center -mt-8">
            <BotButton />
          </div>

          <Link href="/bookmarks" className="flex-1">
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "w-full flex flex-col h-14 rounded-lg android-ripple",
                activeItem === "bookmarks" && "bg-primary/20 neon-border",
              )}
            >
              <Bookmark
                className={cn("h-5 w-5 mb-1", activeItem === "bookmarks" ? "text-primary" : "text-muted-foreground")}
              />
              <span className={cn("text-xs", activeItem === "bookmarks" ? "text-primary" : "text-muted-foreground")}>
                Saved
              </span>
            </Button>
          </Link>

          <Link href="/profile" className="flex-1">
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "w-full flex flex-col h-14 rounded-lg android-ripple",
                activeItem === "profile" && "bg-primary/20 neon-border",
              )}
            >
              <User
                className={cn("h-5 w-5 mb-1", activeItem === "profile" ? "text-primary" : "text-muted-foreground")}
              />
              <span className={cn("text-xs", activeItem === "profile" ? "text-primary" : "text-muted-foreground")}>
                Profile
              </span>
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  )
}
