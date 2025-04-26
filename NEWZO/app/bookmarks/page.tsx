import { Suspense } from "react"
import { BookmarksList } from "@/components/bookmarks-list"
import { MobileNavigation } from "@/components/mobile-navigation"
import { PageTransition } from "@/components/page-transition"
import { AdvancedLoading } from "@/components/advanced-loading"
import { FuturisticBackground } from "@/components/futuristic-background"

export default async function BookmarksPage() {
  return (
    <PageTransition>
      <main className="min-h-screen pb-16">
        <FuturisticBackground />
        <div className="container max-w-md mx-auto p-4">
          <h1 className="text-2xl font-bold mb-4 bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
            Saved Items
          </h1>
          <Suspense fallback={<AdvancedLoading />}>
            <BookmarksList />
          </Suspense>
        </div>
        <MobileNavigation activeItem="bookmarks" />
      </main>
    </PageTransition>
  )
}
