"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/hooks/use-toast"
import { updateUserPreferences } from "@/lib/actions"
import { useRouter } from "next/navigation"
import { useAppStore } from "@/lib/store"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export function UserProfile() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const username = useAppStore((state) => state.username)
  const avatar = useAppStore((state) => state.avatar)
  const setUsername = useAppStore((state) => state.setUsername)
  const setAvatar = useAppStore((state) => state.setAvatar)

  const [preferences, setPreferences] = useState({
    topics: ["AI", "Machine Learning", "NLP", "Computer Vision"],
    notifications: {
      realTime: true,
      dailyDigest: false,
      weeklyNewsletter: true,
    },
  })

  const handleTopicToggle = (topic: string) => {
    setPreferences((prev) => {
      const newTopics = prev.topics.includes(topic) ? prev.topics.filter((t) => t !== topic) : [...prev.topics, topic]

      return {
        ...prev,
        topics: newTopics,
      }
    })
  }

  const handleNotificationToggle = (key: keyof typeof preferences.notifications) => {
    setPreferences((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key],
      },
    }))
  }

  const handleSavePreferences = async () => {
    setIsLoading(true)
    try {
      await updateUserPreferences(preferences)
      toast({
        title: "Preferences saved",
        description: "Your preferences have been updated successfully",
      })
      router.refresh()
    } catch (error) {
      toast({
        title: "Error saving preferences",
        description: "There was a problem updating your preferences",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const availableTopics = [
    "AI",
    "Machine Learning",
    "NLP",
    "Computer Vision",
    "Robotics",
    "Ethics",
    "Research",
    "Industry News",
    "Startups",
    "Big Tech",
    "Open Source",
    "Tutorials",
    "Cybersecurity",
    "Quantum Computing",
    "Deep Learning",
  ]

  // Avatar images - 4 animated character avatars (2 male, 2 female)
  const avatarImages = [
    "/male-avatar1.png", // Male character 1
    "/female-avatar1.png", // Female character 1
    "/male-avatar2.png", // Male character 2
    "/female-avatar2.png", // Female character 2
  ]

  return (
    <Tabs defaultValue="preferences">
      <TabsList className="grid w-full grid-cols-1">
        <TabsTrigger value="preferences">Preferences</TabsTrigger>
      </TabsList>

      <TabsContent value="preferences" className="mt-4">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={avatarImages[avatar ? avatar - 1 : 0]} />
                <AvatarFallback>A</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle>AI Pulse User</CardTitle>
                <CardDescription>Customize your feed to see the content that matters to you</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Topics of Interest</h3>
              <div className="flex flex-wrap gap-2">
                {availableTopics.map((topic) => (
                  <Badge
                    key={topic}
                    variant={preferences.topics.includes(topic) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => handleTopicToggle(topic)}
                  >
                    {topic}
                  </Badge>
                ))}
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="text-sm font-medium">Notification Settings</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="real-time" className="flex flex-col">
                    <span>Real-time updates</span>
                    <span className="text-xs text-muted-foreground">
                      Get notified about major AI breakthroughs immediately
                    </span>
                  </Label>
                  <Switch
                    id="real-time"
                    checked={preferences.notifications.realTime}
                    onCheckedChange={() => handleNotificationToggle("realTime")}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="daily-digest" className="flex flex-col">
                    <span>Daily digest</span>
                    <span className="text-xs text-muted-foreground">Receive a summary of the day's top AI news</span>
                  </Label>
                  <Switch
                    id="daily-digest"
                    checked={preferences.notifications.dailyDigest}
                    onCheckedChange={() => handleNotificationToggle("dailyDigest")}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="weekly-newsletter" className="flex flex-col">
                    <span>Weekly newsletter</span>
                    <span className="text-xs text-muted-foreground">
                      Get a curated weekly newsletter with the best AI content
                    </span>
                  </Label>
                  <Switch
                    id="weekly-newsletter"
                    checked={preferences.notifications.weeklyNewsletter}
                    onCheckedChange={() => handleNotificationToggle("weeklyNewsletter")}
                  />
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={handleSavePreferences} disabled={isLoading} className="w-full">
              {isLoading ? "Saving..." : "Save Preferences"}
            </Button>
          </CardFooter>
        </Card>
      </TabsContent>
    </Tabs>
  )
}
