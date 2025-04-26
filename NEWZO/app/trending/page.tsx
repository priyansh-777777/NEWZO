import { Suspense } from "react"
import { TrendingList } from "@/components/trending-list"
import { MobileNavigation } from "@/components/mobile-navigation"
import { PageTransition } from "@/components/page-transition"
import { AdvancedLoading } from "@/components/advanced-loading"
import { FuturisticBackground } from "@/components/futuristic-background"

export default async function TrendingPage() {
  return (
    <PageTransition>
      <main className="min-h-screen pb-16">
        <FuturisticBackground />
        <div className="container max-w-md mx-auto p-4">
          <h1 className="text-2xl font-bold mb-4 bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
            Trending in AI
          </h1>
          <Suspense fallback={<AdvancedLoading />}>
            <TrendingList />
          </Suspense>
        </div>
        <MobileNavigation activeItem="trending" />
      </main>
    </PageTransition>
  )
}
