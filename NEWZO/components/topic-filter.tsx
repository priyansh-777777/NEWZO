"use client"

import { useState } from "react"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface TopicFilterProps {
  onFilterChange: (topic: string) => void
}

export function TopicFilter({ onFilterChange }: TopicFilterProps) {
  const [selectedTopic, setSelectedTopic] = useState<string>("All")

  const topics = [
    "All",
    "AI",
    "Machine Learning",
    "Deep Learning",
    "Cybersecurity",
    "Quantum Computing",
    "NLP",
    "Computer Vision",
    "Robotics",
  ]

  const handleTopicSelect = (topic: string) => {
    setSelectedTopic(topic)
    onFilterChange(topic)
  }

  return (
    <div className="mb-4">
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex space-x-2 p-1">
          {topics.map((topic) => (
            <Button
              key={topic}
              variant="outline"
              size="sm"
              onClick={() => handleTopicSelect(topic)}
              className={cn(
                "rounded-full text-xs px-3 py-1 h-auto",
                selectedTopic === topic
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : "bg-background hover:bg-muted",
              )}
            >
              {topic}
            </Button>
          ))}
        </div>
        <ScrollBar orientation="horizontal" className="h-1.5" />
      </ScrollArea>
    </div>
  )
}
