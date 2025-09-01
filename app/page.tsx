"use client"

import type React from "react"
import { useState, useEffect, useMemo, useCallback, memo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import Link from "next/link"
import { UserProfileDropdown } from "@/components/user-profile-dropdown"
import { LazyImage } from "@/components/lazy-image"
import { useAuth } from "@/lib/auth"
import { getEvents, type Event } from "@/lib/events" // FIXED: Using getEvents instead of getEventsByOrganizer
import { addToWishlist, removeFromWishlist, isInWishlist } from "@/lib/wishlist"

const SearchIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
)

const MapPinIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path d="M20 10c0 6-10 12-10 12s-10-6-10-12a10 10 0 0 1 20 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
)

const CalendarIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
)

const ClockIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12,6 12,12 16,14" />
  </svg>
)

const UsersIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
)

const StarIcon = () => (
  <svg className="h-4 w-4" fill="currentColor" stroke="currentColor" viewBox="0 0 24 24">
    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
  </svg>
)

const HeartIcon = ({ filled = false }: { filled?: boolean }) => (
  <svg className="h-4 w-4" fill={filled ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
)

const MusicIcon = () => (
  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path d="M9 18V5l12-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </svg>
)

const LaptopIcon = () => (
  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="17" x2="12" y2="21" />
  </svg>
)

const TrophyIcon = () => (
  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
    <path d="M4 22h16" />
    <path d="M10 14.66V17c0 .55.47.98.97 1.21C12.04 18.75 14 20 14 20s1.96-1.25 3.03-1.79c.5-.23.97-.66.97-1.21v-2.34" />
    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
  </svg>
)

const FilmIcon = () => (
  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
    <line x1="8" y1="3" x2="8" y2="17" />
    <line x1="16" y1="3" x2="16" y2="17" />
    <line x1="2" y1="9" x2="8" y2="9" />
    <line x1="2" y1="11" x2="8" y2="11" />
    <line x1="16" y1="9" x2="22" y2="9" />
    <line x1="16" y1="11" x2="22" y2="11" />
  </svg>
)

const UtensilsIcon = () => (
  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
    <path d="M7 2v20" />
    <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
  </svg>
)

const PaletteIcon = () => (
  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <circle cx="13.5" cy="6.5" r=".5" />
    <circle cx="17.5" cy="10.5" r=".5" />
    <circle cx="8.5" cy="7.5" r=".5" />
    <circle cx="6.5" cy="12.5" r=".5" />
    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
  </svg>
)

const categories = [
  { name: "Music", icon: MusicIcon },
  { name: "Technology", icon: LaptopIcon },
  { name: "Sports", icon: TrophyIcon },
  { name: "Theater", icon: FilmIcon },
  { name: "Dining", icon: UtensilsIcon },
  { name: "Art", icon: PaletteIcon },
]

const EventCard = memo(({ event }: { event: Event }) => {
  const [inWishlist, setInWishlist] = useState(false)
  const [wishlistLoading, setWishlistLoading] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    if (user && event.id) {
      checkWishlistStatus()
    }
  }, [user, event.id])

  const checkWishlistStatus = async () => {
    if (!user || !event.id) return

    try {
      const status = await isInWishlist(user.id, event.id)
      setInWishlist(status)
    } catch (error) {
      console.error("Failed to check wishlist status:", error)
    }
  }

  const handleWishlist = async () => {
    if (!user) {
      alert("Please login to add events to your wishlist")
      return
    }

    if (!event.id) return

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

  return (
    <Card className="group hover:shadow-md transition-shadow duration-200 bg-card border border-border h-full flex flex-col">
      <div className="relative overflow-hidden aspect-[4/3]">
        <LazyImage
          src={event.imageUrl || "/placeholder.svg"}
          alt={event.title}
          className="w-full h-full object-cover"
        />
        <Badge className="absolute top-3 left-3 bg-white text-foreground text-xs px-2 py-1">{event.category}</Badge>
        <div className="absolute bottom-3 right-3 bg-white px-2 py-1 text-sm font-medium">${event.price}</div>
        <Button
          variant="ghost"
          size="sm"
          className={`absolute top-3 right-3 p-2 rounded-full ${
            inWishlist ? "bg-red-500 text-white hover:bg-red-600" : "bg-white/80 text-gray-600 hover:bg-white"
          }`}
          onClick={handleWishlist}
          disabled={wishlistLoading}
        >
          <HeartIcon filled={inWishlist} />
        </Button>
      </div>

      <CardHeader className="p-4 pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg font-semibold text-foreground line-clamp-2">{event.title}</CardTitle>
          <div className="flex items-center space-x-1 text-xs text-muted-foreground">
            <StarIcon />
            <span>4.8</span>
          </div>
        </div>
        <CardDescription className="text-muted-foreground line-clamp-2 text-sm">{event.description}</CardDescription>
      </CardHeader>

      <CardContent className="p-4 pt-0 flex-1 flex flex-col justify-between">
        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2">
              <CalendarIcon />
              <span>{event.date.toLocaleDateString()}</span>
            </div>
            <div className="flex items-center space-x-2">
              <ClockIcon />
              <span>{event.time}</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2 min-w-0 flex-1">
              <MapPinIcon />
              <span className="truncate">{event.location}</span>
            </div>
            <div className="flex items-center space-x-2 ml-2">
              <UsersIcon />
              <span>{event.maxAttendees - event.currentAttendees} left</span>
            </div>
          </div>
        </div>

        <Link href={`/events/${event.id}`} className="w-full">
          <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
            View Details
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
})

EventCard.displayName = "EventCard"

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [locationQuery, setLocationQuery] = useState("")
  const [isVisible, setIsVisible] = useState(false)
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user, isLoading } = useAuth()

  useEffect(() => {
    setIsVisible(true)
    loadEvents()
  }, [])

  // FIXED: Changed from getEventsByOrganizer to getEvents
  const loadEvents = async () => {
    try {
      setLoading(true)
      setError(null)
      console.log("Fetching all events from Firebase...")
      const fetchedEvents = await getEvents() // FIXED: Correct function call
      console.log("Fetched events:", fetchedEvents)
      setEvents(fetchedEvents)
    } catch (error) {
      console.error("Failed to load events:", error)
      setError("Failed to load events. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const filteredEvents = useMemo(() => {
    if (!events || events.length === 0) {
      console.log("No events to filter")
      return []
    }
    
    console.log("Filtering events:", events.length, "total events")
    console.log("Search query:", searchQuery, "Location query:", locationQuery)
    console.log("Raw events data:", events)
    
    const filtered = events.filter((event) => {
      // If no search query, match all
      const matchesSearch = !searchQuery || 
        (event.title && event.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (event.description && event.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (event.category && event.category.toLowerCase().includes(searchQuery.toLowerCase()))
      
      // If no location query, match all
      const matchesLocation = !locationQuery || 
        (event.location && event.location.toLowerCase().includes(locationQuery.toLowerCase()))
      
      // Show ALL events for now - remove date filtering to debug
      const isFutureEvent = true // Temporarily show all events
      
      const passes = matchesSearch && matchesLocation && isFutureEvent
      console.log(`Event ${event.title}: Search=${matchesSearch}, Location=${matchesLocation}, Future=${isFutureEvent}, Passes=${passes}`)
      
      return passes
    })
    
    console.log("Filtered events:", filtered.length, filtered)
    return filtered
  }, [events, searchQuery, locationQuery])

  const eventsByCategory = useMemo(() => {
    return categories.reduce(
      (acc, category) => {
        acc[category.name] = filteredEvents.filter((event) => event.category === category.name)
        return acc
      },
      {} as Record<string, Event[]>,
    )
  }, [filteredEvents])

  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
  }, [])

  const handleLocationChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setLocationQuery(e.target.value)
  }, [])

  const handleRetry = () => {
    loadEvents()
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="sticky top-0 z-50 bg-background border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Link href="/">
                <h1 className="text-xl font-semibold text-foreground cursor-pointer">EventFinder</h1>
              </Link>
            </div>

            <div className="hidden md:flex items-center space-x-4 flex-1 max-w-xl mx-8">
              <div className="relative flex-1">
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                  <SearchIcon />
                </div>
                <Input
                  placeholder="Search events..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="pl-10"
                />
              </div>
              <div className="relative flex-1">
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                  <MapPinIcon />
                </div>
                <Input
                  placeholder="Location..."
                  value={locationQuery}
                  onChange={handleLocationChange}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {user?.role === "organizer" && (
                <Link href="/organizer">
                  <Button variant="outline" size="sm" className="bg-transparent">
                    Dashboard
                  </Button>
                </Link>
              )}
              {user ? (
                <UserProfileDropdown />
              ) : (
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
              )}
            </div>
          </div>

          <div className="md:hidden pb-4 space-y-3">
            <div className="relative">
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                <SearchIcon />
              </div>
              <Input
                placeholder="Search events..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="pl-10"
              />
            </div>
            <div className="relative">
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                <MapPinIcon />
              </div>
              <Input
                placeholder="Location..."
                value={locationQuery}
                onChange={handleLocationChange}
                className="pl-10"
              />
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className={`transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
            <h2 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">Discover Amazing Events</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Find and attend the best events in your area. From music festivals to theater shows, we have something for
              everyone.
            </p>
          </div>
        </div>
      </section>

      {/* Loading State */}
      {loading && (
        <section className="py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading events...</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <div className="aspect-[4/3] bg-gray-300"></div>
                  <CardHeader className="p-4">
                    <div className="h-4 bg-gray-300 rounded mb-2"></div>
                    <div className="h-3 bg-gray-300 rounded w-2/3"></div>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    <div className="h-3 bg-gray-300 rounded mb-4"></div>
                    <div className="h-8 bg-gray-300 rounded"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Error State */}
      {error && !loading && (
        <section className="py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto text-center">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
              <p className="text-red-700 mb-4">{error}</p>
              <Button onClick={handleRetry} variant="outline">
                Try Again
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Events Display */}
      {!loading && !error && (
        <>
          {/* DEBUG: Show events count and raw data */}
          {!loading && !error && events.length > 0 && (
            <section className="py-4 px-4 sm:px-6 lg:px-8 bg-yellow-50 border-y border-yellow-200">
              <div className="max-w-6xl mx-auto text-center">
                <p className="text-sm text-yellow-800">
                  DEBUG: Fetched {events.length} events, Filtered {filteredEvents.length} events
                </p>
              </div>
            </section>
          )}

          {/* Simple Events Display - Show all filtered events */}
          {!loading && !error && filteredEvents.length > 0 && (
            <section className="py-12 px-4 sm:px-6 lg:px-8">
              <div className="max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-2xl font-semibold text-foreground">Available Events</h3>
                    <p className="text-muted-foreground text-sm">{filteredEvents.length} events found</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredEvents.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Show events by category only if no search/location filter */}
          {!loading && !error && filteredEvents.length > 0 && !searchQuery && !locationQuery && (
            categories.map((category) => {
              const categoryEvents = eventsByCategory[category.name]
              if (categoryEvents.length === 0) return null

              const IconComponent = category.icon

              return (
                <section key={category.name} className="py-12 px-4 sm:px-6 lg:px-8">
                  <div className="max-w-6xl mx-auto">
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center space-x-3">
                        <IconComponent />
                        <div>
                          <h3 className="text-2xl font-semibold text-foreground">{category.name}</h3>
                          <p className="text-muted-foreground text-sm">{categoryEvents.length} events available</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {categoryEvents.slice(0, 6).map((event) => (
                        <EventCard key={event.id} event={event} />
                      ))}
                    </div>
                  </div>
                </section>
              )
            })
          )}

          {/* No Events Found */}
          {filteredEvents.length === 0 && events.length > 0 && (
            <div className="text-center py-16">
              <div className="max-w-md mx-auto">
                <SearchIcon />
                <h3 className="text-lg font-medium text-foreground mb-2">No events found</h3>
                <p className="text-muted-foreground mb-4">Try adjusting your search criteria or location filter.</p>
                {(searchQuery || locationQuery) && (
                  <Button
                    onClick={() => {
                      setSearchQuery("")
                      setLocationQuery("")
                    }}
                    variant="outline"
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* No Events in Database */}
          {events.length === 0 && !loading && !error && (
            <div className="text-center py-16">
              <div className="max-w-md mx-auto">
                <CalendarIcon />
                <h3 className="text-lg font-medium text-foreground mb-2">No events available</h3>
                <p className="text-muted-foreground mb-6">
                  Be the first to create an event for the community!
                </p>
                {user?.role === "organizer" ? (
                  <Link href="/organizer">
                    <Button>Create Event</Button>
                  </Link>
                ) : (
                  <Link href="/login">
                    <Button>Become an Organizer</Button>
                  </Link>
                )}
              </div>
            </div>
          )}
        </>
      )}

      <footer className="bg-muted text-foreground py-12 px-4 sm:px-6 lg:px-8 mt-16">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold mb-2">EventFinder</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Your ultimate destination for discovering and attending amazing events in your city.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            <div className="space-y-3">
              <h4 className="font-medium">Event Categories</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {categories.map((category) => (
                  <li key={category.name}>
                    <a href="#" className="hover:text-foreground transition-colors">
                      {category.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium">Features</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Browse Events</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Search & Filter</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Event Details</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">User Profiles</a></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium">Support</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Terms of Service</a></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium">Company</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Press</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border pt-6 text-center">
            <p className="text-sm text-muted-foreground">© 2024 EventFinder. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
      