import { Suspense } from "react"
import { NewsFeed } from "@/components/news-feed"
import { MobileNavigation } from "@/components/mobile-navigation"
import { PageTransition } from "@/components/page-transition"
import { AppTour } from "@/components/app-tour"
import { AdvancedLoading } from "@/components/advanced-loading"
import { FuturisticBackground } from "@/components/futuristic-background"
import { AdvancedSearch } from "@/components/advanced-search"
import { WelcomeMessage } from "@/components/welcome-message"

export default async function FeedPage() {
  return (
    <PageTransition>
      <main className="min-h-screen pb-16">
        <FuturisticBackground />
        <div className="container max-w-md mx-auto p-4">
          <h1 className="text-2xl font-bold mb-4 bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
            AI Pulse
          </h1>

          <WelcomeMessage />

          <div className="mb-6">
            <AdvancedSearch />
          </div>

          <Suspense fallback={<AdvancedLoading />}>
            <NewsFeed />
          </Suspense>
        </div>
        <MobileNavigation activeItem="feed" />
        <AppTour />
      </main>
    </PageTransition>
  )
}
