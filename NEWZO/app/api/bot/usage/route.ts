import { NextResponse } from "next/server"
import { cookies } from "next/headers"

const DAILY_LIMIT = 15
const RESET_TIME = "05:30:00" // 5:30 AM

export async function GET(request: Request) {
  try {
    const cookieStore = cookies()
    const usageData = cookieStore.get("bot-usage")?.value

    let usage = { count: 0, date: new Date().toDateString() }

    if (usageData) {
      try {
        usage = JSON.parse(usageData)

        // Check if it's a new day after reset time
        const now = new Date()
        const resetTime = new Date(now.toDateString() + " " + RESET_TIME)
        const lastUsageDate = new Date(usage.date)

        // If it's a new day and past reset time, reset the counter
        if (now.toDateString() !== lastUsageDate.toDateString() && now >= resetTime) {
          usage = { count: 0, date: now.toDateString() }
        }
      } catch (e) {
        console.error("Error parsing usage data:", e)
      }
    }

    return NextResponse.json({
      count: usage.count,
      limit: DAILY_LIMIT,
      remaining: Math.max(0, DAILY_LIMIT - usage.count),
      limitReached: usage.count >= DAILY_LIMIT,
      resetTime: RESET_TIME,
    })
  } catch (error) {
    console.error("Error getting bot usage:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const cookieStore = cookies()
    const usageData = cookieStore.get("bot-usage")?.value

    let usage = { count: 0, date: new Date().toDateString() }

    if (usageData) {
      try {
        usage = JSON.parse(usageData)

        // Check if it's a new day after reset time
        const now = new Date()
        const resetTime = new Date(now.toDateString() + " " + RESET_TIME)
        const lastUsageDate = new Date(usage.date)

        // If it's a new day and past reset time, reset the counter
        if (now.toDateString() !== lastUsageDate.toDateString() && now >= resetTime) {
          usage = { count: 0, date: now.toDateString() }
        }
      } catch (e) {
        console.error("Error parsing usage data:", e)
      }
    }

    // Increment usage count
    usage.count += 1

    // Save updated usage
    cookies().set("bot-usage", JSON.stringify(usage), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: "/",
    })

    return NextResponse.json({
      count: usage.count,
      limit: DAILY_LIMIT,
      remaining: Math.max(0, DAILY_LIMIT - usage.count),
      limitReached: usage.count >= DAILY_LIMIT,
      resetTime: RESET_TIME,
    })
  } catch (error) {
    console.error("Error updating bot usage:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
