import { Suspense } from "react"
import { ArticleDetail } from "@/components/article-detail"
import { MobileNavigation } from "@/components/mobile-navigation"
import { PageTransition } from "@/components/page-transition"
import { AdvancedLoading } from "@/components/advanced-loading"
import { FuturisticBackground } from "@/components/futuristic-background"
import { Recommendations } from "@/components/recommendations"

interface ArticlePageProps {
  params: {
    id: string
  }
}

export default function ArticlePage({ params }: ArticlePageProps) {
  return (
    <PageTransition>
      <main className="min-h-screen pb-16">
        <FuturisticBackground />
        <div className="container max-w-md mx-auto p-4">
          <Suspense fallback={<AdvancedLoading />}>
            <ArticleDetail id={params.id} />
            <Recommendations currentArticleId={params.id} />
          </Suspense>
        </div>
        <MobileNavigation activeItem="feed" />
      </main>
    </PageTransition>
  )
}
