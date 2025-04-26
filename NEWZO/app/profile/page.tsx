
import { MobileNavigation } from "@/components/mobile-navigation"
import { UserProfile } from "@/components/user-profile"
import { PageTransition } from "@/components/page-transition"
import { FuturisticBackground } from "@/components/futuristic-background"

export default async function ProfilePage() {
  return (
    <PageTransition>
      <main className="min-h-screen pb-16">
        <FuturisticBackground />
        <div className="container max-w-md mx-auto p-4">
          <h1 className="text-2xl font-bold mb-4 bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
            Your Profile
          </h1>
          <UserProfile />
        </div>
        <MobileNavigation activeItem="profile" />
      </main>
    </PageTransition>
  )
}
