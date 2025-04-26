"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Bot, X } from "lucide-react"
import { useAppStore } from "@/lib/store"

export function WelcomeMessage() {
  const [showMessage, setShowMessage] = useState(false)
  const showAllContent = useAppStore((state) => state.showAllContent)

  useEffect(() => {
    // Only show the welcome message if we're not showing all content yet
    if (!showAllContent) {
      const timer = setTimeout(() => {
        setShowMessage(true)
      }, 1000)

      return () => clearTimeout(timer)
    }
  }, [showAllContent])

  if (showAllContent) return null

  return (
    <AnimatePresence>
      {showMessage && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className="mb-6"
        >
          <Card className="backdrop-blur-sm bg-background/70 border border-primary/20">
            <CardContent className="p-4 relative">
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-2 top-2 h-6 w-6"
                onClick={() => setShowMessage(false)}
              >
                <X className="h-4 w-4" />
              </Button>

              <div className="flex items-start gap-3">
                <div className="bg-primary/20 p-2 rounded-full">
                  <Bot className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-sm mb-1">Welcome to AI Pulse!</h3>
                  <p className="text-sm text-muted-foreground">
                    We're showing you a preview of the latest AI news. Click the AI bot button at the bottom to reveal
                    more content and generate fresh articles.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
