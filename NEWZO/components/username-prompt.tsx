"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "@/hooks/use-toast"
import { useAppStore } from "@/lib/store"

export function UsernamePrompt() {
  const [username, setUsername] = useState("")
  const [showPrompt, setShowPrompt] = useState(true)

  const savedUsername = useAppStore((state) => state.username)
  const setAppUsername = useAppStore((state) => state.setUsername)

  useEffect(() => {
    // Check if username is already set
    if (savedUsername) {
      setShowPrompt(false)
    }
  }, [savedUsername])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!username.trim()) {
      toast({
        title: "Username required",
        description: "Please enter a username to continue",
        variant: "destructive",
      })
      return
    }

    // Save username
    setAppUsername(username)
    setShowPrompt(false)

    toast({
      title: "Welcome!",
      description: `You're now signed in as ${username}`,
    })
  }

  if (!showPrompt) return null

  return (
    <AnimatePresence>
      {showPrompt && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="w-full max-w-md mx-4"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
          >
            <Card className="glass-card border-primary/20">
              <CardHeader>
                <CardTitle className="text-xl bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                  Welcome to AI Pulse
                </CardTitle>
                <CardDescription>
                  Please enter a username to continue. This will be used to identify you in discussions.
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleSubmit}>
                <CardContent>
                  <Input
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="bg-background/50"
                    autoFocus
                  />
                </CardContent>
                <CardFooter>
                  <Button type="submit" className="w-full bg-gradient-to-r from-primary to-purple-500">
                    Continue
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
