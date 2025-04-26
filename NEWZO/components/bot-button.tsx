"use client"

import { useState, useEffect } from "react"
import { Bot, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { refreshFeed } from "@/lib/actions"
import { useAppStore } from "@/lib/store"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { motion } from "framer-motion"

export function BotButton() {
  const [showLimitDialog, setShowLimitDialog] = useState(false)
  const router = useRouter()

  const isGenerating = useAppStore((state) => state.isGenerating)
  const generateContent = useAppStore((state) => state.generateContent)
  const getBotUsage = useAppStore((state) => state.getBotUsage)
  const botUsage = useAppStore((state) => state.botUsage)
  const incrementVisibleItemCount = useAppStore((state) => state.incrementVisibleItemCount)
  const visibleItemCount = useAppStore((state) => state.visibleItemCount)
  const cachedArticles = useAppStore((state) => state.cachedArticles)

  useEffect(() => {
    getBotUsage()
  }, [getBotUsage])

  const handleGenerate = async () => {
    try {
      if (visibleItemCount < cachedArticles.length) {
        incrementVisibleItemCount()
        toast({
          title: "New content revealed",
          description: "One more article has been revealed",
        })
        return
      }

      toast({
        title: "Generating AI content",
        description: "Please wait while we create fresh content for you...",
      })

      const newItems = await generateContent()

      if (newItems.length === 0) {
        setShowLimitDialog(true)
        return
      }

      incrementVisibleItemCount()

      toast({
        title: "AI content generated",
        description: `New AI news has been generated for you`,
      })

      await refreshFeed()
      router.refresh()
    } catch (error) {
      toast({
        title: "Generation failed",
        description: "There was a problem generating new content",
        variant: "destructive",
      })
    }
  }

  return (
    <>
      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="relative">
        <Button
          variant="default"
          size="icon"
          className={`h-16 w-16 rounded-full shadow-lg bg-gradient-to-r from-primary to-purple-500 ${
            isGenerating ? "animate-pulse" : "bot-button-pulse"
          } neon-border android-fab`}
          onClick={handleGenerate}
          disabled={isGenerating}
        >
          {isGenerating ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
            >
              <Sparkles className="h-7 w-7" />
            </motion.div>
          ) : (
            <Bot className="h-7 w-7" />
          )}
          <span className="sr-only">Generate AI News</span>
        </Button>
      </motion.div>

      <Dialog open={showLimitDialog} onOpenChange={setShowLimitDialog}>
        <DialogContent className="sm:max-w-md glass-card">
          <DialogHeader>
            <DialogTitle>Daily Limit Reached</DialogTitle>
            <DialogDescription>
              You've reached your daily limit of {botUsage.limit} AI content generations. The limit will reset tomorrow
              at 5:30 AM.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-center py-4">
            <div className="w-full bg-muted rounded-full h-2.5">
              <div
                className="bg-gradient-to-r from-primary to-purple-500 h-2.5 rounded-full"
                style={{ width: `${(botUsage.count / botUsage.limit) * 100}%` }}
              ></div>
            </div>
            <span className="ml-4 text-sm">
              {botUsage.count}/{botUsage.limit}
            </span>
          </div>
          <DialogFooter className="flex flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setShowLimitDialog(false)}>
              Close
            </Button>
            <Button
              className="bg-gradient-to-r from-primary to-purple-500 neon-border"
              onClick={() => {
                setShowLimitDialog(false)
                toast({
                  title: "Coming Soon",
                  description: "Premium plans will be available soon!",
                })
              }}
            >
              Upgrade to Pro
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
