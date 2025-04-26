"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Search, Filter, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import type { SearchFilters } from "@/lib/types"

export function AdvancedSearch() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [showFilters, setShowFilters] = useState(false)
  const [selectedTopics, setSelectedTopics] = useState<string[]>([])
  const [impactRange, setImpactRange] = useState([0, 10])
  const [sortBy, setSortBy] = useState<SearchFilters["sortBy"]>("relevance")

  const [dateRange, setDateRange] = useState<{
    from: Date | undefined
    to: Date | undefined
  }>({
    from: undefined,
    to: undefined,
  })

  const availableTopics = [
    "AI",
    "Machine Learning",
    "Deep Learning",
    "Neural Networks",
    "NLP",
    "Computer Vision",
    "Robotics",
    "Ethics",
    "Research",
    "GPT",
    "LLM",
    "Transformer",
    "Reinforcement Learning",
    "Quantum Computing",
    "Multimodal AI",
  ]

  const handleSearch = () => {
    // Construct search params
    const searchParams = new URLSearchParams()

    if (searchQuery) {
      searchParams.set("q", searchQuery)
    }

    if (selectedTopics.length > 0) {
      searchParams.set("topics", selectedTopics.join(","))
    }

    if (impactRange[0] > 0 || impactRange[1] < 10) {
      searchParams.set("impact", `${impactRange[0]},${impactRange[1]}`)
    }

    if (sortBy !== "relevance") {
      searchParams.set("sort", sortBy)
    }

    if (dateRange.from) {
      searchParams.set("from", dateRange.from.toISOString().split("T")[0])
    }

    if (dateRange.to) {
      searchParams.set("to", dateRange.to.toISOString().split("T")[0])
    }

    // Navigate to search results
    router.push(`/search?${searchParams.toString()}`)
  }

  const handleTopicToggle = (topic: string) => {
    setSelectedTopics((prev) => (prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]))
  }

  const handleClearFilters = () => {
    setSelectedTopics([])
    setImpactRange([0, 10])
    setSortBy("relevance")
    setDateRange({ from: undefined, to: undefined })
  }

  return (
    <div className="w-full space-y-4">
      <div className="relative">
        <Input
          type="text"
          placeholder="Search AI news and research..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pr-20"
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setShowFilters(!showFilters)}>
            <Filter className="h-4 w-4" />
            <span className="sr-only">Filters</span>
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleSearch}>
            <Search className="h-4 w-4" />
            <span className="sr-only">Search</span>
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="space-y-4 p-4 bg-background/50 backdrop-blur-sm border rounded-lg">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-medium">Advanced Filters</h3>
                <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                  Clear All
                </Button>
              </div>

              <div className="space-y-2">
                <Label htmlFor="topics">Topics</Label>
                <ScrollArea className="h-24 w-full rounded-md border">
                  <div className="flex flex-wrap gap-2 p-2">
                    {availableTopics.map((topic) => (
                      <Badge
                        key={topic}
                        variant={selectedTopics.includes(topic) ? "default" : "outline"}
                        className="cursor-pointer"
                        onClick={() => handleTopicToggle(topic)}
                      >
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              <div className="space-y-2">
                <Label>Impact Score Range</Label>
                <div className="px-2">
                  <Slider
                    defaultValue={[0, 10]}
                    max={10}
                    step={1}
                    value={impactRange}
                    onValueChange={setImpactRange}
                    className="my-4"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{impactRange[0]}</span>
                    <span>{impactRange[1]}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date Range</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !dateRange.from && !dateRange.to && "text-muted-foreground",
                        )}
                      >
                        <Calendar className="mr-2 h-4 w-4" />
                        {dateRange.from ? (
                          dateRange.to ? (
                            <>
                              {dateRange.from.toLocaleDateString()} - {dateRange.to.toLocaleDateString()}
                            </>
                          ) : (
                            dateRange.from.toLocaleDateString()
                          )
                        ) : (
                          "Select date range"
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        mode="range"
                        selected={{
                          from: dateRange.from,
                          to: dateRange.to,
                        }}
                        onSelect={(range) => setDateRange({ from: range?.from, to: range?.to })}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label>Sort By</Label>
                  <Select value={sortBy} onValueChange={(value) => setSortBy(value as SearchFilters["sortBy"])}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="relevance">Relevance</SelectItem>
                      <SelectItem value="date">Date (Newest)</SelectItem>
                      <SelectItem value="impact">Impact Score</SelectItem>
                      <SelectItem value="popularity">Popularity</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button className="w-full" onClick={handleSearch}>
                Apply Filters
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
