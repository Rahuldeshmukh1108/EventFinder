"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Calendar, Clock, MapPin, Users, Heart, Share2, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { LazyImage } from "@/components/lazy-image"
import { useAuth } from "@/lib/auth"
import { getEventById, type Event } from "@/lib/events"
import { addToWishlist, removeFromWishlist, isInWishlist } from "@/lib/wishlist"
import { BookingModal } from "@/components/booking-modal"
import Link from "next/link"

export default function EventDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [inWishlist, setInWishlist] = useState(false)
  const [wishlistLoading, setWishlistLoading] = useState(false)
  const [showBookingModal, setShowBookingModal] = useState(false)

  useEffect(() => {
    if (params.id) {
      loadEvent()
    }
  }, [params.id])

  useEffect(() => {
    if (user && event?.id) {
      checkWishlistStatus()
    }
  }, [user, event?.id])

  const loadEvent = async () => {
    try {
      setLoading(true)
      const foundEvent = await getEventById(params.id as string)
      setEvent(foundEvent)
    } catch (error) {
      console.error("Failed to load event:", error)
    } finally {
      setLoading(false)
    }
  }

  const checkWishlistStatus = async () => {
    if (!user || !event?.id) return

    try {
      const status = await isInWishlist(user.id, event.id)
      setInWishlist(status)
    } catch (error) {
      console.error("Failed to check wishlist status:", error)
    }
  }

  const handleWishlist = async () => {
    if (!user) {
      router.push("/login")
      return
    }

    if (!event?.id) return

    try {
      setWishlistLoading(true)

      if (inWishlist) {
        await removeFromWishlist(user.id, event.id)
        setInWishlist(false)
      } else {
        await addToWishlist(user.id, event.id)
        setInWishlist(true)
      }
    } catch (error: any) {
      console.error("Wishlist operation failed:", error)
      alert(error.message || "Failed to update wishlist. Please try again.")
    } finally {
      setWishlistLoading(false)
    }
  }

  const handleBooking = () => {
    if (!user) {
      router.push("/login")
      return
    }
    setShowBookingModal(true)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Event not found</h2>
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </div>
    )
  }

  const availableTickets = event.maxAttendees - event.currentAttendees

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => router.back()} className="flex items-center space-x-2">
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </Button>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleWishlist}
                disabled={wishlistLoading}
                className={inWishlist ? "bg-red-50 border-red-200 text-red-600" : "bg-transparent"}
              >
                <Heart className={`h-4 w-4 mr-2 ${inWishlist ? "fill-current" : ""}`} />
                {inWishlist ? "Saved" : "Save"}
              </Button>
              <Button variant="outline" size="sm" className="bg-transparent">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Event Image */}
            <div className="relative aspect-[16/9] rounded-xl overflow-hidden">
              <LazyImage
                src={event.imageUrl || "/placeholder.svg"}
                alt={event.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4">
                <Badge className="bg-primary text-primary-foreground">{event.category}</Badge>
              </div>
            </div>

            {/* Event Details */}
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold font-serif mb-4">{event.title}</h1>
                <p className="text-lg text-muted-foreground leading-relaxed">{event.description}</p>
              </div>

              {/* Event Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <Calendar className="h-5 w-5 text-accent" />
                    <div>
                      <p className="font-medium">Date</p>
                      <p className="text-muted-foreground">
                        {event.date.toLocaleDateString("en-US", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Clock className="h-5 w-5 text-accent" />
                    <div>
                      <p className="font-medium">Time</p>
                      <p className="text-muted-foreground">{event.time}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-5 w-5 text-accent" />
                    <div>
                      <p className="font-medium">Location</p>
                      <p className="text-muted-foreground">{event.location}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Users className="h-5 w-5 text-accent" />
                    <div>
                      <p className="font-medium">Available Tickets</p>
                      <p className="text-muted-foreground">{availableTickets} remaining</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Organizer Info */}
              <div className="bg-muted p-6 rounded-lg">
                <h3 className="font-semibold text-lg mb-2">Organized by</h3>
                <p className="text-muted-foreground">{event.organizerName}</p>
              </div>
            </div>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="text-2xl font-bold">
                  <span className="text-gray-800">${event.price}</span>
                  <span className="text-base font-normal text-muted-foreground ml-2">per ticket</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="bg-muted p-4 rounded-lg space-y-2">
                    <div className="flex justify-between">
                      <span>Ticket Price</span>
                      <span className="text-gray-800">${event.price}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Platform Fee (5%)</span>
                      <span className="text-gray-800">${(event.price * 0.05).toFixed(2)}</span>
                    </div>
                    <div className="border-t pt-2 flex justify-between font-bold">
                      <span>Total per ticket</span>
                      <span className="text-gray-800">${(event.price * 1.05).toFixed(2)}</span>
                    </div>
                  </div>

                  <Button onClick={handleBooking} disabled={availableTickets === 0} className="w-full" size="lg">
                    {availableTickets === 0 ? "Sold Out" : "Book Tickets"}
                  </Button>

                  {!user && (
                    <p className="text-sm text-muted-foreground text-center">
                      <Link href="/login" className="text-primary hover:underline">
                        Sign in
                      </Link>{" "}
                      to book tickets
                    </p>
                  )}

                  <div className="text-center text-sm text-muted-foreground">
                    <p>Secure payment via Instamojo</p>
                    <p>{availableTickets} tickets remaining</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <BookingModal event={event} isOpen={showBookingModal} onClose={() => setShowBookingModal(false)} />
    </div>
  )
}
