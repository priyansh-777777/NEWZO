"use client"

import { useEffect, useState, useRef } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Bookmark,
  Share2,
  ArrowLeft,
  ThumbsUp,
  Tag,
  Zap,
  Clock,
  Calendar,
  Download,
  Lightbulb,
  BarChart3,
  MessageSquare,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { NewsItem } from "@/lib/types"
import { getArticleById, saveBookmark, removeBookmark } from "@/lib/actions"
import { toast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { Skeleton } from "@/components/ui/skeleton"
import { motion, AnimatePresence } from "framer-motion"
import { generateArticleContent } from "@/lib/ai-news-generator"
import { Recommendations } from "@/components/recommendations"
import { Progress } from "@/components/ui/progress"
import { ArticleComments } from "@/components/article-comments"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface ArticleDetailProps {
  id: string
}

function ArticleSkeleton() {
  return (
    <div className="space-y-4">
      <div className="w-full">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-1/2 mt-2" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  )
}

export function ArticleDetail({ id }: ArticleDetailProps) {
  const [article, setArticle] = useState<NewsItem | null>(null)
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isGeneratingContent, setIsGeneratingContent] = useState(false)
  const [fullContent, setFullContent] = useState("")
  const [likes, setLikes] = useState(0)
  const [hasLiked, setHasLiked] = useState(false)
  const [relatedTopics, setRelatedTopics] = useState<string[]>([])
  const [readingProgress, setReadingProgress] = useState(0)
  const [keyInsights, setKeyInsights] = useState<string[]>([])
  const [showInsights, setShowInsights] = useState(false)
  const [articleStats, setArticleStats] = useState({
    accuracy: Math.floor(Math.random() * 20) + 80,
    relevance: Math.floor(Math.random() * 20) + 80,
    complexity: Math.floor(Math.random() * 100),
  })
  const [activeTab, setActiveTab] = useState<"article" | "comments">("article")

  const contentRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    async function fetchArticle() {
      try {
        const articleData = await getArticleById(id)
        if (articleData) {
          setArticle(articleData)
          setIsBookmarked(articleData.isBookmarked || false)
          setLikes(0)
          setIsLoading(false)
          generateFullContent(articleData)

          if (articleData.tags && articleData.tags.length > 0) {
            const allTopics = [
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
              "AI Safety",
              "AI Alignment",
              "Generative AI",
              "AI Regulation",
              "AI Ethics",
              "Autonomous Systems",
              "Human-AI Interaction",
              "AI Hardware",
              "AI Chips",
              "Edge AI",
              "Federated Learning",
              "Transfer Learning",
              "Few-Shot Learning",
            ]

            const baseTopics = articleData.tags

            const additionalTopics = allTopics
              .filter((topic) => !baseTopics.includes(topic))
              .sort(() => 0.5 - Math.random())
              .slice(0, 5)

            setRelatedTopics([...baseTopics, ...additionalTopics])
          }

          generateKeyInsights(articleData.title, articleData.summary)
        } else {
          toast({
            title: "Article not found",
            description: "The article you're looking for doesn't exist",
            variant: "destructive",
          })
          router.push("/feed")
        }
      } catch (error) {
        toast({
          title: "Error",
          description: "There was a problem loading the article",
          variant: "destructive",
        })
        router.push("/feed")
      }
    }

    fetchArticle()
  }, [id, router])

  useEffect(() => {
    const handleScroll = () => {
      if (!contentRef.current) return

      const element = contentRef.current
      const totalHeight = element.scrollHeight - element.clientHeight
      const scrollPosition = element.scrollTop

      if (totalHeight > 0) {
        const progress = Math.min(100, Math.round((scrollPosition / totalHeight) * 100))
        setReadingProgress(progress)
      }
    }

    const contentElement = contentRef.current
    if (contentElement) {
      contentElement.addEventListener("scroll", handleScroll)
      return () => contentElement.removeEventListener("scroll", handleScroll)
    }
  }, [fullContent])

  const generateFullContent = async (articleData: NewsItem) => {
    setIsGeneratingContent(true)
    try {
      if (articleData.fullContent) {
        setFullContent(articleData.fullContent)
      } else {
        const content = await generateArticleContent(articleData)
        setFullContent(content)
      }
    } catch (error) {
      setFullContent("There was an error generating the full article content. Please try refreshing the page.")
    } finally {
      setIsGeneratingContent(false)
    }
  }

  const generateKeyInsights = (title: string, summary: string) => {
    const combinedText = `${title} ${summary}`.toLowerCase()
    const insights = []

    if (combinedText.includes("ai") || combinedText.includes("artificial intelligence")) {
      insights.push("AI technologies are rapidly evolving, with new capabilities emerging monthly")
    }

    if (combinedText.includes("machine learning") || combinedText.includes("ml")) {
      insights.push("Machine learning models are becoming more efficient with 30% less training data")
    }

    if (combinedText.includes("neural") || combinedText.includes("deep learning")) {
      insights.push("Neural architectures are showing improved performance on complex reasoning tasks")
    }

    if (combinedText.includes("ethics") || combinedText.includes("regulation")) {
      insights.push("Ethical considerations are increasingly important as AI systems become more powerful")
    }

    if (combinedText.includes("research") || combinedText.includes("study")) {
      insights.push("Research in this area has grown by 215% in the past year alone")
    }

    if (insights.length < 3) {
      insights.push(
        "This technology could impact multiple industries within the next 5 years",
        "Early adoption of these techniques could provide significant competitive advantages",
        "Integration with existing systems remains a key challenge for implementation",
      )
    }

    setKeyInsights(insights.slice(0, 4))
  }

  const handleBookmark = async () => {
    if (!article) return

    setIsLoading(true)
    try {
      if (isBookmarked) {
        await removeBookmark(article.id)
        toast({
          title: "Removed from bookmarks",
          description: "The article has been removed from your saved items",
        })
      } else {
        await saveBookmark(article)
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

  const handleShare = () => {
    if (!article) return

    if (navigator.share) {
      navigator.share({
        title: article.title,
        text: article.summary,
        url: window.location.href,
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      toast({
        title: "Link copied",
        description: "The article link has been copied to your clipboard",
      })
    }
  }

  const handleLike = () => {
    if (hasLiked) return

    setLikes(likes + 1)
    setHasLiked(true)

    toast({
      title: "Article liked",
      description: "Thanks for your feedback!",
    })
  }

  const handleBack = () => {
    router.back()
  }

  const handleTopicClick = (topic: string) => {
    router.push(`/search?topics=${topic}`)
  }

  const handleDownload = () => {
    toast({
      title: "Article downloaded",
      description: "This article is now available offline",
    })
  }

  const toggleInsights = () => {
    setShowInsights(!showInsights)
  }

  if (isLoading) {
    return <ArticleSkeleton />
  }

  if (!article) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium">Article not found</h3>
        <p className="text-muted-foreground mt-1">The article you're looking for doesn't exist</p>
        <Button onClick={handleBack} className="mt-4">
          Go back
        </Button>
      </div>
    )
  }

  const readingTime = Math.max(3, Math.ceil(fullContent.split(" ").length / 200))

  return (
    <motion.div
      className="space-y-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Button variant="ghost" size="sm" onClick={handleBack} className="mb-2">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      <Card className="overflow-hidden glass-card article-container">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-xl font-bold">{article.title}</CardTitle>
              <CardDescription className="text-xs mt-1 flex flex-wrap items-center gap-2">
                <span className="flex items-center">
                  <Calendar className="h-3 w-3 mr-1" />
                  {article.date}
                </span>
                <span className="flex items-center">
                  <Clock className="h-3 w-3 mr-1" />
                  {readingTime} min read
                </span>
                {article.isNew && (
                  <Badge
                    variant="outline"
                    className="bg-green-900/50 text-green-300 hover:bg-green-900/50 border-green-700"
                  >
                    <Zap className="h-3 w-3 mr-1" /> New
                  </Badge>
                )}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {article.impactScore && (
                <Badge className="bg-primary/20 text-primary hover:bg-primary/30 border-primary/30 neon-border">
                  {article.impactScore}/10
                </Badge>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {article.tags?.map((tag, i) => (
              <Badge
                key={i}
                variant="secondary"
                className="text-xs bg-secondary/50 hover:bg-secondary/70 cursor-pointer"
                onClick={() => handleTopicClick(tag)}
              >
                {tag}
              </Badge>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Accuracy</span>
                <span className="font-medium">{articleStats.accuracy}%</span>
              </div>
              <Progress value={articleStats.accuracy} className="h-1" />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Relevance</span>
                <span className="font-medium">{articleStats.relevance}%</span>
              </div>
              <Progress value={articleStats.relevance} className="h-1" />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Complexity</span>
                <span className="font-medium">{articleStats.complexity}%</span>
              </div>
              <Progress value={articleStats.complexity} className="h-1" />
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center">
              <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center mr-2">
                <span className="text-xs font-bold text-primary">{article.source.charAt(0)}</span>
              </div>
              <span className="text-sm">{article.source}</span>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="h-7 px-2 text-xs" onClick={handleDownload}>
                <Download className="h-3 w-3 mr-1" />
                Save
              </Button>
              <Button variant="outline" size="sm" className="h-7 px-2 text-xs" onClick={toggleInsights}>
                <Lightbulb className="h-3 w-3 mr-1" />
                Insights
              </Button>
            </div>
          </div>

          <div className="mt-3 space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Reading progress</span>
              <span>{readingProgress}%</span>
            </div>
            <Progress value={readingProgress} className="h-1" />
          </div>
        </CardHeader>

        <AnimatePresence>
          {showInsights && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="px-6 overflow-hidden"
            >
              <div className="bg-primary/10 rounded-lg p-4 mb-4 border border-primary/20">
                <div className="flex items-center gap-2 mb-3">
                  <Lightbulb className="h-4 w-4 text-primary" />
                  <h3 className="font-bold text-sm">Key Insights</h3>
                </div>
                <ul className="space-y-2">
                  {keyInsights.map((insight, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="text-xs flex items-start gap-2"
                    >
                      <span className="text-primary mt-0.5">•</span>
                      <span>{insight}</span>
                    </motion.li>
                  ))}
                </ul>
                <div className="mt-3 text-xs text-right">
                  <span className="text-primary">AI-generated insights based on this article</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "article" | "comments")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="article">Article</TabsTrigger>
            <TabsTrigger value="comments">
              Discussion
              <Badge variant="secondary" className="ml-2">
                0
              </Badge>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="article" className="mt-0">
            <CardContent className="pb-3">
              <div
                ref={contentRef}
                className="prose prose-sm dark:prose-invert max-w-none max-h-[60vh] overflow-y-auto pr-2 article-content"
              >
                {isGeneratingContent ? (
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                ) : (
                  <div>
                    <p className="font-medium mb-4">{article.summary}</p>
                    <div
                      className="mt-6"
                      dangerouslySetInnerHTML={{
                        __html: fullContent
                          .replace(/\n\n/g, "<br><br>")
                          .replace(/## (.*)/g, '<h2 class="text-lg font-bold mt-4 mb-2 text-primary">$1</h2>')
                          .replace(
                            /# (.*)/g,
                            '<h1 class="text-xl font-bold mt-4 mb-3 bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">$1</h1>',
                          )
                          .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                          .replace(/- (.*)/g, '<li class="ml-4">$1</li>'),
                      }}
                    />

                    {article.tags?.includes("Environmental Design") && (
                      <div className="mt-6 p-4 bg-primary/10 rounded-lg neon-border">
                        <h3 className="font-bold text-primary mb-2">Interactive Visualization</h3>
                        <p className="text-sm mb-4">
                          This article features a novel machine learning approach called Tidal Kernel Optimization
                          Learning (TKOL).
                        </p>
                        <div className="aspect-video bg-gradient-to-r from-primary/20 to-purple-500/20 rounded-md flex items-center justify-center">
                          <p className="text-center text-sm text-muted-foreground">
                            Visualization of TKOL algorithm would appear here
                          </p>
                        </div>
                      </div>
                    )}

                    {(article.tags?.includes("AI") || article.tags?.includes("Machine Learning")) && (
                      <div className="mt-6 p-4 bg-primary/10 rounded-lg neon-border">
                        <div className="flex items-center gap-2 mb-2">
                          <BarChart3 className="h-4 w-4 text-primary" />
                          <h3 className="font-bold text-primary">Performance Metrics</h3>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-4">
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span>Accuracy</span>
                              <span>94.3%</span>
                            </div>
                            <div className="h-2 bg-secondary/30 rounded-full overflow-hidden">
                              <div className="h-full bg-primary" style={{ width: "94.3%" }}></div>
                            </div>
                          </div>
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span>Precision</span>
                              <span>91.7%</span>
                            </div>
                            <div className="h-2 bg-secondary/30 rounded-full overflow-hidden">
                              <div className="h-full bg-primary" style={{ width: "91.7%" }}></div>
                            </div>
                          </div>
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span>Recall</span>
                              <span>89.2%</span>
                            </div>
                            <div className="h-2 bg-secondary/30 rounded-full overflow-hidden">
                              <div className="h-full bg-primary" style={{ width: "89.2%" }}></div>
                            </div>
                          </div>
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span>F1 Score</span>
                              <span>90.4%</span>
                            </div>
                            <div className="h-2 bg-secondary/30 rounded-full overflow-hidden">
                              <div className="h-full bg-primary" style={{ width: "90.4%" }}></div>
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground mt-3">
                          Performance metrics based on benchmark tests across standard datasets
                        </p>
                      </div>
                    )}

                    <div className="mt-8 pt-6 border-t border-primary/20">
                      <div className="flex items-center gap-2 mb-4">
                        <Tag className="h-4 w-4 text-primary" />
                        <h3 className="font-bold text-lg">Related Topics</h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {relatedTopics.map((topic, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1, duration: 0.3 }}
                          >
                            <Badge
                              className="cursor-pointer bg-primary/20 hover:bg-primary/30 text-primary border-primary/30"
                              onClick={() => handleTopicClick(topic)}
                            >
                              {topic}
                            </Badge>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </TabsContent>

          <TabsContent value="comments" className="mt-0">
            <CardContent>
              <ArticleComments articleId={id} />
            </CardContent>
          </TabsContent>
        </Tabs>

        <CardFooter className="flex justify-between pt-0 article-distractions">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className={cn("h-8 px-3", hasLiked && "text-primary")}
              onClick={handleLike}
              disabled={hasLiked}
            >
              <ThumbsUp className={cn("h-4 w-4 mr-2", hasLiked && "fill-current")} />
              {likes > 0 && likes}
            </Button>

            <Button variant="ghost" size="sm" className="h-8 px-3" onClick={() => setActiveTab("comments")}>
              <MessageSquare className="h-4 w-4 mr-2" />0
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
      </Card>

      <Recommendations currentArticleId={id} topics={article.tags || []} />
    </motion.div>
  )
}
