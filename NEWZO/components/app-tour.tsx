"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { X, ArrowRight } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useAppStore } from "@/lib/store"

export function AppTour() {
  const [showTour, setShowTour] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)

  const hasSeenTour = useAppStore((state) => state.hasSeenTour)
  const setHasSeenTour = useAppStore((state) => state.setHasSeenTour)

  useEffect(() => {
    // Check if this is the user's first visit
    if (!hasSeenTour) {
      // Wait a bit before showing the tour to let the page load
      const timer = setTimeout(() => {
        setShowTour(true)
        setHasSeenTour(true)
      }, 2000)

      return () => clearTimeout(timer)
    }
  }, [hasSeenTour, setHasSeenTour])

  const steps = [
    {
      title: "Welcome to AI Pulse!",
      content: "Your personalized AI news companion. Let's take a quick tour to help you get started.",
      position: "center",
    },
    {
      title: "Topic Filters",
      content: "Use these filters to quickly find news about specific AI topics that interest you.",
      position: "top",
    },
    {
      title: "AI News Bot",
      content: "Click this button anytime to generate fresh AI news content tailored to your interests.",
      position: "bottom",
    },
    {
      title: "Read Articles",
      content: "Tap on any article to read the full AI-generated content with all the details.",
      position: "center",
    },
    {
      title: "You're all set!",
      content: "Enjoy staying up-to-date with the latest in AI. You can customize more in your profile settings.",
      position: "center",
    },
  ]

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      setShowTour(false)
    }
  }

  const handleSkip = () => {
    setShowTour(false)
  }

  if (!showTour) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", damping: 20, stiffness: 300 }}
        >
          <Card className="w-[90%] max-w-md backdrop-blur-xl bg-background/70 border border-primary/20">
            <CardHeader className="relative">
              <Button variant="ghost" size="icon" className="absolute right-2 top-2" onClick={handleSkip}>
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </Button>
              <CardTitle>{steps[currentStep].title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p>{steps[currentStep].content}</p>

              {/* Progress indicator */}
              <div className="flex justify-center mt-6 space-x-1">
                {steps.map((_, index) => (
                  <motion.div
                    key={index}
                    className={`h-1 rounded-full ${index === currentStep ? "bg-primary w-6" : "bg-primary/30 w-2"}`}
                    initial={{ opacity: 0.5 }}
                    animate={{ opacity: index === currentStep ? 1 : 0.5 }}
                    transition={{ duration: 0.3 }}
                  />
                ))}
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" onClick={handleSkip}>
                Skip Tour
              </Button>
              <Button className="bg-gradient-to-r from-primary to-purple-500" onClick={handleNext}>
                {currentStep < steps.length - 1 ? (
                  <span className="flex items-center">
                    Next <ArrowRight className="ml-2 h-4 w-4" />
                  </span>
                ) : (
                  "Get Started"
                )}
              </Button>
            </CardFooter>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
