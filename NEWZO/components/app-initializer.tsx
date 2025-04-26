"use client"

import { useEffect, useState } from "react"
import { useAppStore } from "@/lib/store"
import { toast } from "@/hooks/use-toast"

export function AppInitializer() {
  const initializeDb = useAppStore((state) => state.initializeDb)
  const isDbInitialized = useAppStore((state) => state.isDbInitialized)
  const dbInitError = useAppStore((state) => state.dbInitError)
  const [initAttempted, setInitAttempted] = useState(false)

  useEffect(() => {
    if (!isDbInitialized && !initAttempted) {
      console.log("Attempting database initialization...")
      setInitAttempted(true)

      // Add a small delay to ensure the component is fully mounted
      const timer = setTimeout(() => {
        initializeDb().catch((error) => {
          console.error("Unhandled database initialization error:", error)
          toast({
            title: "Database Error",
            description: "There was a problem initializing the database. Some features may not work correctly.",
            variant: "destructive",
          })
        })
      }, 500)

      return () => clearTimeout(timer)
    }
  }, [initializeDb, isDbInitialized, initAttempted])

  // Show toast if there was an error during initialization
  useEffect(() => {
    if (dbInitError) {
      toast({
        title: "Database Warning",
        description: "The app will work, but some features might be limited. You can continue using the app.",
        variant: "default",
      })
    }
  }, [dbInitError])

  return null
}
