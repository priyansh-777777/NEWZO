"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { Loader2, ArrowRight, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { FuturisticBackground } from "@/components/futuristic-background"
import { useAppStore } from "@/lib/store"
import { CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { toast } from "@/hooks/use-toast"

export default function WelcomePage() {
  const [isLoading, setIsLoading] = useState(false)
  const [currentFeature, setCurrentFeature] = useState(0)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [showUsernamePrompt, setShowUsernamePrompt] = useState(false)
  const [username, setUsername] = useState("")
  const [selectedAvatar, setSelectedAvatar] = useState(1)
  const router = useRouter()
  const containerRef = useRef<HTMLDivElement>(null)
  const controls = useRef(null)

  const initializeDb = useAppStore((state) => state.initializeDb)
  const isDbInitialized = useAppStore((state) => state.isDbInitialized)
  const setAppUsername = useAppStore((state) => state.setUsername)
  const setAppAvatar = useAppStore((state) => state.setAvatar)

  useEffect(() => {
    if (!isDbInitialized) {
      initializeDb()
    }
  }, [initializeDb, isDbInitialized])

  const features = [
    {
      title: "Real-time AI News",
      description: "Stay updated with the latest breakthroughs and developments in artificial intelligence",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2v8"></path>
          <path d="m4.93 10.93 1.41 1.41"></path>
          <path d="M2 18h2"></path>
          <path d="M20 18h2"></path>
          <path d="m19.07 10.93-1.41 1.41"></path>
          <path d="M22 22H2"></path>
          <path d="m16 6-4 4-4-4"></path>
          <path d="M16 18a4 4 0 0 0-8 0"></path>
        </svg>
      ),
    },
    {
      title: "Personalized Content",
      description: "Discover AI news tailored to your interests and preferences",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
      ),
    },
    {
      title: "AI-Generated Insights",
      description: "Get detailed analysis and summaries powered by advanced AI",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
        </svg>
      ),
    },
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length)
    }, 4000)

    return () => clearInterval(interval)
  }, [features.length])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect()
        setMousePosition({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        })
      }
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  const handleGetStarted = () => {
    setShowUsernamePrompt(true)
  }

  const handleSubmitUser = () => {
    if (!username.trim()) {
      toast({
        title: "Username required",
        description: "Please enter a username to continue",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)
    setAppUsername(username)
    setAppAvatar(selectedAvatar)

    setTimeout(() => {
      router.push("/feed")
    }, 1000)
  }

  // Avatar images - 4 animated character avatars (2 male, 2 female)
  const avatarImages = [
    "/male-avatar1.png", // Male character 1
    "/female-avatar1.png", // Female character 1
    "/male-avatar2.png", // Male character 2
    "/female-avatar2.png", // Female character 2
  ]

  return (
    <div ref={containerRef} className="min-h-screen flex flex-col items-center justify-center p-4 overflow-hidden">
      <FuturisticBackground />

      <AnimatePresence>
        {showUsernamePrompt ? (
          <motion.div
            className="relative z-10 backdrop-blur-xl bg-background/30 dark:bg-background/20 border border-primary/20 rounded-2xl p-8 max-w-md w-full shadow-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <CardHeader>
              <CardTitle className="text-xl bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                Create Your Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Choose a username</label>
                <Input
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-background/50"
                  autoFocus
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Select an avatar</label>
                <div className="flex flex-wrap gap-3 justify-center">
                  {avatarImages.map((avatar, index) => (
                    <div
                      key={index}
                      className={`cursor-pointer transition-all duration-200 ${
                        selectedAvatar === index + 1 ? "scale-110 ring-2 ring-primary" : "opacity-70"
                      } rounded-full`}
                      onClick={() => setSelectedAvatar(index + 1)}
                    >
                      <Avatar className="h-16 w-16">
                        <AvatarImage src={avatar || "/placeholder.svg"} alt={`Character ${index + 1}`} />
                        <AvatarFallback>{index + 1}</AvatarFallback>
                      </Avatar>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button
                onClick={handleSubmitUser}
                className="w-full bg-gradient-to-r from-primary to-purple-500"
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Continue to App</>}
              </Button>
            </CardFooter>
          </motion.div>
        ) : (
          <motion.div
            className="relative z-10 backdrop-blur-xl bg-background/30 dark:bg-background/20 border border-primary/20 rounded-2xl p-8 max-w-md w-full shadow-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              className="absolute bg-gradient-to-r from-primary/20 to-purple-500/20 rounded-full pointer-events-none blur-3xl"
              animate={{
                x: mousePosition.x - 150,
                y: mousePosition.y - 150,
              }}
              transition={{ type: "spring", damping: 30, stiffness: 200 }}
              style={{
                width: "300px",
                height: "300px",
              }}
            />

            <motion.div className="text-center relative z-10">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.8, type: "spring" }}
                className="mb-8"
              >
                <div className="relative w-24 h-24 mx-auto mb-6">
                  <motion.div
                    className="absolute inset-0 rounded-full bg-primary/20"
                    animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.5, 0.2] }}
                    transition={{ duration: 3, repeat: Number.POSITIVE_INFINITY, repeatType: "loop" }}
                  />
                  <motion.div
                    className="absolute inset-0 rounded-full bg-primary/40"
                    animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 3, delay: 0.2, repeat: Number.POSITIVE_INFINITY, repeatType: "loop" }}
                  />
                  <motion.div
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-primary to-purple-500 flex items-center justify-center"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Sparkles className="h-10 w-10 text-white" />
                  </motion.div>
                </div>

                <motion.h1
                  className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent mb-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.5 }}
                >
                  AI Pulse
                </motion.h1>

                <motion.div
                  className="h-20 mb-8"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.8 }}
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentFeature}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.5 }}
                      className="flex flex-col items-center"
                    >
                      <div className="text-primary mb-2">{features[currentFeature].icon}</div>
                      <h2 className="text-lg font-medium mb-1">{features[currentFeature].title}</h2>
                      <p className="text-sm text-muted-foreground">{features[currentFeature].description}</p>
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.2, duration: 0.5 }}
                className="relative"
              >
                <Button
                  size="lg"
                  className={cn(
                    "w-full text-lg font-medium relative overflow-hidden group bg-gradient-to-r from-primary to-purple-500 hover:from-primary/90 hover:to-purple-500/90 android-button",
                    isLoading && "pointer-events-none",
                  )}
                  onClick={handleGetStarted}
                  disabled={isLoading}
                >
                  <span className={cn("flex items-center justify-center", isLoading && "opacity-0")}>
                    Get Started
                    <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </span>
                  {isLoading && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <Loader2 className="h-5 w-5 animate-spin" />
                    </span>
                  )}
                  <motion.span
                    className="absolute bottom-0 left-0 h-1 bg-white/20"
                    initial={{ width: 0 }}
                    animate={isLoading ? { width: "100%" } : { width: 0 }}
                    transition={{ duration: 1.5, ease: "easeInOut" }}
                  />
                </Button>

                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {[...Array(3)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute inset-0 rounded-md bg-white/10"
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={isLoading ? { scale: 1.5, opacity: 0 } : {}}
                        transition={{ duration: 1, delay: i * 0.2, repeat: isLoading ? Number.POSITIVE_INFINITY : 0 }}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5, duration: 0.5 }}
                className="mt-8 text-xs text-muted-foreground"
              >
                <p>Discover the future of AI technology</p>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute bottom-8 left-0 right-0 flex justify-center space-x-2 z-10">
        {features.map((_, index) => (
          <motion.div
            key={index}
            className={`h-2 w-2 rounded-full ${currentFeature === index ? "bg-primary" : "bg-primary/30"}`}
            animate={{
              scale: currentFeature === index ? [1, 1.3, 1] : 1,
            }}
            transition={{
              duration: 0.5,
              repeat: currentFeature === index ? Number.POSITIVE_INFINITY : 0,
              repeatType: "loop",
            }}
            onClick={() => setCurrentFeature(index)}
            style={{ cursor: "pointer" }}
          />
        ))}
      </div>
    </div>
  )
}
