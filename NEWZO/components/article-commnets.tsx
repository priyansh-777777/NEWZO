"use client"

import { useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { ThumbsUp, Reply, MoreHorizontal } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useToast } from "@/hooks/use-toast"
import { useAppStore } from "@/lib/store"
import type { Comment } from "@/lib/types"

interface ArticleCommentsProps {
  articleId: string
}

export function ArticleComments({ articleId }: ArticleCommentsProps) {
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState("")
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()
  const username = useAppStore((state) => state.username)
  const avatar = useAppStore((state) => state.avatar)

  // Sources for comments instead of usernames
  const sources = [
    "AI Researcher",
    "Data Scientist",
    "ML Engineer",
    "Tech Journalist",
    "Industry Expert",
    "AI Enthusiast",
  ]

  const getRandomSource = () => {
    return sources[Math.floor(Math.random() * sources.length)]
  }

  const handleAddComment = () => {
    if (!newComment.trim()) return
    if (!username) {
      toast({
        title: "Username required",
        description: "Please set a username to comment",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    setTimeout(() => {
      const comment: Comment = {
        id: `new-${Date.now()}`,
        articleId,
        userId: "currentUser",
        userName: getRandomSource(),
        content: newComment,
        timestamp: "Just now",
        likes: 0,
      }

      setComments([comment, ...comments])
      setNewComment("")
      setIsSubmitting(false)

      toast({
        title: "Comment added",
        description: "Your comment has been added to the discussion",
      })
    }, 1000)
  }

  const handleAddReply = (commentId: string) => {
    if (!replyContent.trim()) return
    if (!username) {
      toast({
        title: "Username required",
        description: "Please set a username to reply",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    setTimeout(() => {
      const reply: Comment = {
        id: `reply-${Date.now()}`,
        articleId,
        userId: "currentUser",
        userName: getRandomSource(),
        content: replyContent,
        timestamp: "Just now",
        likes: 0,
      }

      setComments(
        comments.map((comment) => {
          if (comment.id === commentId) {
            return {
              ...comment,
              replies: [...(comment.replies || []), reply],
            }
          }
          return comment
        }),
      )

      setReplyingTo(null)
      setReplyContent("")
      setIsSubmitting(false)

      toast({
        title: "Reply added",
        description: "Your reply has been added to the discussion",
      })
    }, 1000)
  }

  const handleLike = (commentId: string, isReply = false, parentId?: string) => {
    if (isReply && parentId) {
      setComments(
        comments.map((comment) => {
          if (comment.id === parentId) {
            return {
              ...comment,
              replies: comment.replies?.map((reply) =>
                reply.id === commentId ? { ...reply, likes: reply.likes + 1 } : reply,
              ),
            }
          }
          return comment
        }),
      )
    } else {
      setComments(
        comments.map((comment) => (comment.id === commentId ? { ...comment, likes: comment.likes + 1 } : comment)),
      )
    }
  }

  return (
    <div className="mt-8 space-y-6">
      <h2 className="text-xl font-bold">Discussion</h2>

      <div className="flex gap-3">
        <Avatar>
          <AvatarImage src={`/male-avatar${avatar || 1}.png`} />
          <AvatarFallback>A</AvatarFallback>
        </Avatar>

        <div className="flex-1">
          <Textarea
            placeholder="Add your thoughts to the discussion..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="resize-none"
          />
          <div className="flex justify-end mt-2">
            <Button onClick={handleAddComment} disabled={!newComment.trim() || isSubmitting} size="sm">
              {isSubmitting ? "Posting..." : "Post Comment"}
            </Button>
          </div>
        </div>
      </div>

      <Separator className="my-6" />

      {comments.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-muted-foreground">No comments yet. Be the first to start the discussion!</p>
        </div>
      ) : (
        <div className="space-y-6">
          <AnimatePresence>
            {comments.map((comment) => (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                <div className="flex gap-3">
                  <Avatar>
                    <AvatarImage
                      src={`/${Math.random() > 0.5 ? "male" : "female"}-avatar${Math.floor(Math.random() * 2) + 1}.png`}
                    />
                    <AvatarFallback>A</AvatarFallback>
                  </Avatar>

                  <div className="flex-1">
                    <div className="bg-muted/50 p-3 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium text-sm">{comment.userName}</h4>
                          <p className="text-xs text-muted-foreground">{comment.timestamp}</p>
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </div>
                      <p className="mt-2 text-sm">{comment.content}</p>
                    </div>

                    <div className="flex gap-4 mt-2 ml-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2 text-xs"
                        onClick={() => handleLike(comment.id)}
                      >
                        <ThumbsUp className="h-3 w-3 mr-1" />
                        {comment.likes > 0 && comment.likes}
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2 text-xs"
                        onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                      >
                        <Reply className="h-3 w-3 mr-1" />
                        Reply
                      </Button>
                    </div>

                    <AnimatePresence>
                      {replyingTo === comment.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-3 ml-6 overflow-hidden"
                        >
                          <Textarea
                            placeholder="Write a reply..."
                            value={replyContent}
                            onChange={(e) => setReplyContent(e.target.value)}
                            className="resize-none text-sm"
                          />
                          <div className="flex justify-end mt-2 gap-2">
                            <Button variant="outline" size="sm" onClick={() => setReplyingTo(null)}>
                              Cancel
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleAddReply(comment.id)}
                              disabled={!replyContent.trim() || isSubmitting}
                            >
                              {isSubmitting ? "Posting..." : "Reply"}
                            </Button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {comment.replies && comment.replies.length > 0 && (
                      <div className="mt-4 ml-6 space-y-4">
                        {comment.replies.map((reply) => (
                          <div key={reply.id} className="flex gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage
                                src={`/${Math.random() > 0.5 ? "male" : "female"}-avatar${Math.floor(Math.random() * 2) + 1}.png`}
                              />
                              <AvatarFallback>A</AvatarFallback>
                            </Avatar>

                            <div className="flex-1">
                              <div className="bg-muted/30 p-3 rounded-lg">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <h4 className="font-medium text-sm">{reply.userName}</h4>
                                    <p className="text-xs text-muted-foreground">{reply.timestamp}</p>
                                  </div>
                                  <Button variant="ghost" size="icon" className="h-6 w-6">
                                    <MoreHorizontal className="h-3 w-3" />
                                  </Button>
                                </div>
                                <p className="mt-2 text-sm">{reply.content}</p>
                              </div>

                              <div className="flex gap-4 mt-1 ml-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 px-2 text-xs"
                                  onClick={() => handleLike(reply.id, true, comment.id)}
                                >
                                  <ThumbsUp className="h-3 w-3 mr-1" />
                                  {reply.likes > 0 && reply.likes}
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
