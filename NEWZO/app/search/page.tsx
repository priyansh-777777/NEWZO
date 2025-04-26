import { Suspense } from "react"
import { MobileNavigation } from "@/components/mobile-navigation"
import { PageTransition } from "@/components/page-transition"
import { AdvancedLoading } from "@/components/advanced-loading"
import { FuturisticBackground } from "@/components/futuristic-background"
import { AdvancedSearch } from "@/components/advanced-search"
import { SearchResults } from "@/components/search-results"

interface SearchPageProps {
  searchParams: {
    q?: string
    topics?: string
    impact?: string
    sort?: string
    from?: string
    to?: string
  }
}

export default function SearchPage({ searchParams }: SearchPageProps) {
  // Parse search parameters
  const query = searchParams.q || ""
  const topics = searchParams.topics ? searchParams.topics.split(",") : []
  const impactRange = searchParams.impact ? searchParams.impact.split(",").map(Number) : [0, 10]
  const sortBy = (searchParams.sort as "relevance" | "date" | "impact" | "popularity") || "relevance"
  const dateRange = {
    from: searchParams.from ? new Date(searchParams.from) : undefined,
    to: searchParams.to ? new Date(searchParams.to) : undefined,
  }

  return (
    <PageTransition>
      <main className="min-h-screen pb-16">
        <FuturisticBackground />
        <div className="container max-w-md mx-auto p-4">
          <h1 className="text-2xl font-bold mb-4 bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
            Search AI Pulse
          </h1>

          <AdvancedSearch />

          <div className="mt-6">
            <Suspense fallback={<AdvancedLoading />}>
              <SearchResults
                query={query}
                topics={topics}
                impactRange={impactRange}
                sortBy={sortBy}
                dateRange={dateRange}
              />
            </Suspense>
          </div>
        </div>
        <MobileNavigation activeItem="feed" />
      </main>
    </PageTransition>
  )
}
c