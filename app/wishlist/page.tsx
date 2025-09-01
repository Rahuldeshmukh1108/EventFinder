"use client"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Heart, Calendar, Clock, MapPin, Users, Trash2, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth"
import { getUserWishlist, removeFromWishlist, type WishlistItem } from "@/lib/wishlist"
import type { Event } from "@/lib/events"
import { LazyImage } from "@/components/lazy-image"

export default function WishlistPage() {
  const [wishlistItems, setWishlistItems] = useState<(WishlistItem & { event: Event })[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [removing, setRemoving] = useState<string | null>(null)
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isLoading) return // Wait for auth to load
    
    if (!user) {
      router.push("/login")
      return
    }

    loadWishlist()
  }, [user, isLoading, router])

  const loadWishlist = async () => {
    if (!user?.id) return

    try {
      setLoading(true)
      setError(null)
      console.log("Loading wishlist for user:", user.id)
      const items = await getUserWishlist(user.id)
      console.log("Loaded wishlist items:", items)
      setWishlistItems(items)
    } catch (error: any) {
      console.error("Failed to load wishlist:", error)
      setError(error.message || "Failed to load wishlist. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveFromWishlist = async (eventId: string) => {
    if (!user || removing) return

    try {
      setRemoving(eventId)
      console.log("Removing event from wishlist:", eventId)
      await removeFromWishlist(user.id, eventId)
      setWishlistItems((items) => items.filter((item) => item.eventId !== eventId))
      console.log("Successfully removed from wishlist")
    } catch (error: any) {
      console.error("Failed to remove from wishlist:", error)
      alert(error.message || "Failed to remove from wishlist. Please try again.")
    } finally {
      setRemoving(null)
    }
  }

  const handleRetry = () => {
    loadWishlist()
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <Card className="w-full max-w-sm sm:max-w-md">
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="text-lg sm:text-xl">Access Denied</CardTitle>
            <CardDescription className="text-sm sm:text-base">Please login to view your wishlist.</CardDescription>
          </CardHeader>
          <CardContent className="px-4 sm:px-6">
            <Alert>
              <AlertDescription className="text-sm">You need to be logged in to access your wishlist.</AlertDescription>
            </Alert>
            <div className="mt-4 space-y-2">
              <Link href="/login">
                <Button className="w-full text-sm sm:text-base">Go to Login</Button>
              </Link>
              <Link href="/">
                <Button variant="outline" className="w-full bg-transparent text-sm sm:text-base">
                  Back to Home
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-to-r from-pink-600 to-rose-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Events
              </Button>
            </Link>
            <div className="flex items-center space-x-3">
              <Heart className="h-8 w-8" />
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold font-serif">My Wishlist</h1>
                <p className="text-pink-100 text-sm sm:text-base mt-1">
                  {loading ? "Loading..." : `${wishlistItems.length} saved events`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
        {/* Debug Info */}
        {!loading && !error && (
          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              DEBUG: User ID: {user.id}, Wishlist Items: {wishlistItems.length}
            </p>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading your wishlist...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-6">
                <h3 className="text-lg font-medium text-foreground mb-2">Error Loading Wishlist</h3>
                <p className="text-red-600 mb-4">{error}</p>
                <Button onClick={handleRetry} variant="outline">
                  Try Again
                </Button>
              </CardContent>
            </Card>
          </div>
        ) : wishlistItems.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Your wishlist is empty</h3>
            <p className="text-muted-foreground mb-6">
              Start adding events to your wishlist to keep track of events you're interested in.
            </p>
            <Link href="/">
              <Button className="bg-pink-600 hover:bg-pink-700">Browse Events</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistItems.map((item) => (
              <Card
                key={item.id}
                className="group hover:shadow-lg transition-shadow duration-200 bg-card border border-border h-full flex flex-col"
              >
                <div className="relative overflow-hidden aspect-[4/3]">
                  <LazyImage
                    src={item.event.imageUrl || "/placeholder.svg"}
                    alt={item.event.title}
                    className="w-full h-full object-cover"
                  />
                  <Badge className="absolute top-3 left-3 bg-white text-foreground text-xs px-2 py-1">
                    {item.event.category}
                  </Badge>
                  <div className="absolute bottom-3 right-3 bg-white px-2 py-1 text-sm font-medium">
                    ${item.event.price}
                  </div>
                </div>

                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-lg font-semibold text-foreground line-clamp-2">
                    {item.event.title}
                  </CardTitle>
                  <CardDescription className="text-muted-foreground line-clamp-2 text-sm">
                    {item.event.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="p-4 pt-0 flex-1 flex flex-col justify-between">
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{item.event.date.toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{item.event.time}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-2 min-w-0 flex-1">
                        <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <span className="truncate">{item.event.location}</span>
                      </div>
                      <div className="flex items-center space-x-2 ml-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>{item.event.maxAttendees - item.event.currentAttendees} left</span>
                      </div>
                    </div>

                    <div className="text-xs text-muted-foreground">
                      Added {item.addedAt.toLocaleDateString()}
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Link href={`/events/${item.event.id}`} className="flex-1">
                      <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                        View Details
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRemoveFromWishlist(item.eventId)}
                      disabled={removing === item.eventId}
                      className="bg-transparent hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                      title="Remove from wishlist"
                    >
                      {removing === item.eventId ? (
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-red-600 border-t-transparent" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        {!loading && !error && wishlistItems.length > 0 && (
          <div className="mt-8 text-center">
            <Link href="/">
              <Button variant="outline" className="bg-transparent">
                Browse More Events
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}