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
  const [error, setError] = useState<string | null>(null)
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
      setError(null)
      console.log("Fetching event with ID:", params.id)
      
      if (!params.id || typeof params.id !== 'string') {
        throw new Error("Invalid event ID")
      }

      const foundEvent = await getEventById(params.id)
      console.log("Found event:", foundEvent)
      
      if (!foundEvent) {
        setError("Event not found")
        return
      }
      
      setEvent(foundEvent)
    } catch (error: any) {
      console.error("Failed to load event:", error)
      setError(error.message || "Failed to load event details. Please try again.")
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

  const handleShare = async () => {
    if (navigator.share && event) {
      try {
        await navigator.share({
          title: event.title,
          text: event.description,
          url: window.location.href,
        })
      } catch (error) {
        console.log("Sharing failed:", error)
        // Fallback to copying URL
        navigator.clipboard.writeText(window.location.href)
        alert("Event URL copied to clipboard!")
      }
    } else {
      // Fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(window.location.href)
      alert("Event URL copied to clipboard!")
    }
  }

  const handleRetry = () => {
    loadEvent()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <Button variant="ghost" onClick={() => router.back()} className="flex items-center space-x-2">
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </Button>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading event details...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-background">
        <div className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <Button variant="ghost" onClick={() => router.back()} className="flex items-center space-x-2">
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </Button>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-center max-w-md mx-auto px-4">
            <h2 className="text-2xl font-bold mb-4">
              {error === "Event not found" ? "Event Not Found" : "Error Loading Event"}
            </h2>
            <p className="text-muted-foreground mb-6">
              {error === "Event not found" 
                ? "The event you're looking for doesn't exist or has been removed."
                : error || "Something went wrong while loading the event details."
              }
            </p>
            <div className="space-y-3">
              {error && error !== "Event not found" && (
                <Button onClick={handleRetry} className="w-full">
                  Try Again
                </Button>
              )}
              <Link href="/">
                <Button variant="outline" className="w-full bg-transparent">
                  Back to Home
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const availableTickets = event.maxAttendees - event.currentAttendees
  const eventDate = event.date instanceof Date ? event.date : new Date(event.date)
  const isEventEnded = eventDate <= new Date()
  const isPastEvent = eventDate.toDateString() < new Date().toDateString()
  const isToday = eventDate.toDateString() === new Date().toDateString()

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
                {wishlistLoading ? "..." : inWishlist ? "Saved" : "Save"}
              </Button>
              <Button variant="outline" size="sm" className="bg-transparent" onClick={handleShare}>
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
              {availableTickets <= 10 && availableTickets > 0 && (
                <div className="absolute top-4 right-4">
                  <Badge variant="destructive">Only {availableTickets} left!</Badge>
                </div>
              )}
              {availableTickets === 0 && (
                <div className="absolute top-4 right-4">
                  <Badge variant="destructive">Sold Out</Badge>
                </div>
              )}
              {isPastEvent && (
                <div className="absolute top-4 right-4">
                  <Badge variant="secondary">Event Ended</Badge>
                </div>
              )}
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
                        {eventDate.toLocaleDateString("en-US", {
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
                      <p className="text-muted-foreground">
                        {availableTickets} of {event.maxAttendees} remaining
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Organizer Info */}
              <div className="bg-muted p-6 rounded-lg">
                <h3 className="font-semibold text-lg mb-2">Organized by</h3>
                <p className="text-muted-foreground">{event.organizerName}</p>
                {user?.id === event.organizerId && (
                  <div className="mt-4 flex space-x-2">
                    <Link href="/organizer">
                      <Button variant="outline" size="sm" className="bg-transparent">
                        Manage Event
                      </Button>
                    </Link>
                  </div>
                )}
              </div>

              {/* Event Status */}
              <div className={`p-4 rounded-lg border ${
                isToday ? "bg-green-50 border-green-200" :
                isPastEvent ? "bg-gray-50 border-gray-200" :
                "bg-blue-50 border-blue-200"
              }`}>
                <h4 className={`font-medium mb-2 ${
                  isToday ? "text-green-900" :
                  isPastEvent ? "text-gray-900" :
                  "text-blue-900"
                }`}>Event Status</h4>
                <p className={`text-sm ${
                  isToday ? "text-green-700" :
                  isPastEvent ? "text-gray-700" :
                  "text-blue-700"
                }`}>
                  {isToday 
                    ? "This event is happening today!"
                    : isPastEvent
                    ? "This event has ended"
                    : eventDate > new Date(Date.now() + 24 * 60 * 60 * 1000)
                    ? `This event starts in ${Math.ceil((eventDate.getTime() - Date.now()) / (24 * 60 * 60 * 1000))} days`
                    : "This event starts tomorrow"
                  }
                </p>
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

                  {availableTickets > 0 && !isPastEvent ? (
                    <Button 
                      onClick={handleBooking} 
                      className="w-full" 
                      size="lg"
                    >
                      Book Tickets
                    </Button>
                  ) : isPastEvent ? (
                    <Button disabled className="w-full" size="lg">
                      Event Ended
                    </Button>
                  ) : (
                    <Button disabled className="w-full" size="lg">
                      Sold Out
                    </Button>
                  )}

                  {!user && !isPastEvent && (
                    <p className="text-sm text-muted-foreground text-center">
                      <Link href="/login" className="text-primary hover:underline">
                        Sign in
                      </Link>{" "}
                      to book tickets
                    </p>
                  )}

                  <div className="text-center text-sm text-muted-foreground space-y-1">
                    <p>Secure payment via Instamojo</p>
                    <p>
                      {availableTickets > 0 
                        ? `${availableTickets} tickets remaining`
                        : "No tickets available"
                      }
                    </p>
                    {availableTickets > 0 && availableTickets <= 10 && !isPastEvent && (
                      <p className="text-orange-600 font-medium">
                        Hurry! Only {availableTickets} tickets left
                      </p>
                    )}
                  </div>

                  {/* Attendance Info */}
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <h4 className="font-medium text-green-900 mb-2">Attendance</h4>
                    <div className="space-y-1 text-sm text-green-700">
                      <div className="flex justify-between">
                        <span>Registered:</span>
                        <span>{event.currentAttendees}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Capacity:</span>
                        <span>{event.maxAttendees}</span>
                      </div>
                      <div className="flex justify-between font-medium">
                        <span>Fill Rate:</span>
                        <span>{Math.round((event.currentAttendees / event.maxAttendees) * 100)}%</span>
                      </div>
                    </div>
                    <div className="mt-2 w-full bg-green-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${(event.currentAttendees / event.maxAttendees) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="mt-4">
              <CardContent className="p-4 space-y-3">
                <h4 className="font-medium mb-3">Quick Actions</h4>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleWishlist}
                    disabled={wishlistLoading}
                    className="w-full justify-start bg-transparent"
                  >
                    <Heart className={`h-4 w-4 mr-2 ${inWishlist ? "fill-current text-red-500" : ""}`} />
                    {inWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleShare}
                    className="w-full justify-start bg-transparent"
                  >
                    <Share2 className="h-4 w-4 mr-2" />
                    Share Event
                  </Button>
                  <Link href="/" className="block">
                    <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Browse More Events
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {event && (
        <BookingModal 
          event={event} 
          isOpen={showBookingModal} 
          onClose={() => setShowBookingModal(false)} 
        />
      )}
    </div>
  )
}