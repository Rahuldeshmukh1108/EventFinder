"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Plus, Edit, Trash2, Users, Calendar, MapPin, DollarSign, TrendingUp, Eye } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth"
import { createEvent, updateEvent, deleteEvent, getEventsByOrganizer, type Event } from "@/lib/events"
import { ImageUpload } from "@/components/image-upload"
import { LazyImage } from "@/components/lazy-image"

export default function OrganizerPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    location: "",
    category: "",
    price: "",
    maxAttendees: "",
    imageUrl: "",
  })
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const { user, logout } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!user || user.role !== "organizer") {
      router.push("/login")
      return
    }

    loadEvents()
  }, [user, router])

  const loadEvents = async () => {
    if (!user) return

    try {
      setLoading(true)
      const organizerEvents = await getEventsByOrganizer(user.id)
      setEvents(organizerEvents)
    } catch (error) {
      console.error("Failed to load events:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    try {
      setIsCreating(true)

      const eventData = {
        title: newEvent.title,
        description: newEvent.description,
        date: new Date(newEvent.date),
        time: newEvent.time,
        location: newEvent.location,
        category: newEvent.category,
        price: Number.parseFloat(newEvent.price),
        maxAttendees: Number.parseInt(newEvent.maxAttendees),
        currentAttendees: 0,
        imageUrl: newEvent.imageUrl || "/placeholder.svg?height=400&width=600",
        organizerId: user.id,
        organizerName: user.name,
      }

      await createEvent(eventData)
      await loadEvents() // Reload events

      // Reset form
      setNewEvent({
        title: "",
        description: "",
        date: "",
        time: "",
        location: "",
        category: "",
        price: "",
        maxAttendees: "",
        imageUrl: "",
      })
    } catch (error) {
      console.error("Failed to create event:", error)
      alert("Failed to create event. Please try again.")
    } finally {
      setIsCreating(false)
    }
  }

  const handleUpdateEvent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingEvent) return

    try {
      setIsUpdating(true)
      await updateEvent(editingEvent.id!, editingEvent)
      await loadEvents() // Reload events
      setEditingEvent(null)
    } catch (error) {
      console.error("Failed to update event:", error)
      alert("Failed to update event. Please try again.")
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDeleteEvent = async (id: string) => {
    if (!confirm("Are you sure you want to delete this event?")) return

    try {
      await deleteEvent(id)
      await loadEvents() // Reload events
    } catch (error) {
      console.error("Failed to delete event:", error)
      alert("Failed to delete event. Please try again.")
    }
  }

  const handleLogout = async () => {
    await logout()
    router.push("/")
  }

  if (!user || user.role !== "organizer") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <Card className="w-full max-w-sm sm:max-w-md">
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="text-lg sm:text-xl">Access Denied</CardTitle>
            <CardDescription className="text-sm sm:text-base">
              You need organizer privileges to access this page.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-4 sm:px-6">
            <Alert>
              <AlertDescription className="text-sm">
                Please login with organizer credentials to continue.
              </AlertDescription>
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

  const totalRevenue = 0
  const totalBookings = 0
  const totalTicketsSold = 0
  const organizerEarnings = 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-4">
              <Avatar className="h-12 w-12">
                <AvatarImage src={user.profileImage || "/placeholder.svg"} alt={user.name} />
                <AvatarFallback className="text-lg">{user.name.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold font-serif">Organizer Dashboard</h1>
                <p className="text-emerald-100 text-sm sm:text-base mt-1">Welcome back, {user.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2 sm:space-x-4">
              <Link href="/">
                <Button variant="secondary" size="sm" className="text-xs sm:text-sm">
                  View Site
                </Button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="border-white/20 text-white hover:bg-white/10 text-xs sm:text-sm bg-transparent"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3 sm:space-x-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Calendar className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-gray-600 font-medium">My Events</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900">{events.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3 sm:space-x-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <Users className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-gray-600 font-medium">Total Attendees</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900">
                    {events.reduce((sum, event) => sum + event.currentAttendees, 0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3 sm:space-x-4">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-gray-600 font-medium">Avg. Attendance</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900">
                    {events.length > 0
                      ? Math.round(events.reduce((sum, event) => sum + event.currentAttendees, 0) / events.length)
                      : 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3 sm:space-x-4">
                <div className="p-3 bg-orange-100 rounded-lg">
                  <DollarSign className="h-5 w-5 sm:h-6 sm:w-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-gray-600 font-medium">Total Revenue</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900">
                    ${events.reduce((sum, event) => sum + event.price * event.currentAttendees, 0).toFixed(2)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="events" className="space-y-4 sm:space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-white shadow-sm">
            <TabsTrigger value="events" className="text-xs sm:text-sm">
              My Events
            </TabsTrigger>
            <TabsTrigger value="create" className="text-xs sm:text-sm">
              Create Event
            </TabsTrigger>
            <TabsTrigger value="account" className="text-xs sm:text-sm">
              Account
            </TabsTrigger>
          </TabsList>

          <TabsContent value="events">
            <Card className="bg-white shadow-lg">
              <CardHeader className="px-4 sm:px-6 bg-gradient-to-r from-emerald-50 to-teal-50">
                <CardTitle className="text-lg sm:text-xl text-gray-900">My Events</CardTitle>
                <CardDescription className="text-sm sm:text-base text-gray-600">
                  Manage your created events
                </CardDescription>
              </CardHeader>
              <CardContent className="px-4 sm:px-6">
                {loading ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading events...</p>
                  </div>
                ) : events.length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No events yet</h3>
                    <p className="text-muted-foreground mb-4">Create your first event to get started!</p>
                    <Button onClick={() => document.querySelector('[value="create"]')?.click()}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create Event
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {events.map((event) => (
                      <div
                        key={event.id}
                        className="flex flex-col lg:flex-row items-start lg:items-center justify-between p-4 sm:p-6 border border-gray-200 rounded-lg hover:shadow-md transition-shadow space-y-4 lg:space-y-0"
                      >
                        <div className="flex items-start space-x-4 flex-1">
                          <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                            <LazyImage src={event.imageUrl} alt={event.title} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1 space-y-2">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4">
                              <h3 className="font-semibold text-base sm:text-lg text-gray-900">{event.title}</h3>
                              <Badge variant="secondary" className="text-xs w-fit">
                                {event.category}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600 line-clamp-2">{event.description}</p>
                            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-gray-500">
                              <span className="flex items-center space-x-1">
                                <Calendar className="h-3 w-3" />
                                <span>
                                  {event.date.toLocaleDateString()} at {event.time}
                                </span>
                              </span>
                              <span className="flex items-center space-x-1">
                                <MapPin className="h-3 w-3" />
                                <span>{event.location}</span>
                              </span>
                              <span className="flex items-center space-x-1">
                                <Users className="h-3 w-3" />
                                <span>
                                  {event.currentAttendees}/{event.maxAttendees} attendees
                                </span>
                              </span>
                              <span className="flex items-center space-x-1">
                                <DollarSign className="h-3 w-3" />
                                <span>${event.price}</span>
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 w-full lg:w-auto justify-end">
                          <Link href={`/events/${event.id}`}>
                            <Button variant="outline" size="sm" className="bg-transparent">
                              <Eye className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                              View
                            </Button>
                          </Link>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEditingEvent(event)}
                            className="bg-transparent"
                          >
                            <Edit className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                            Edit
                          </Button>
                          <Button variant="destructive" size="sm" onClick={() => handleDeleteEvent(event.id!)}>
                            <Trash2 className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Edit Event Modal */}
            {editingEvent && (
              <Card className="bg-white shadow-lg mt-6">
                <CardHeader className="px-4 sm:px-6 bg-gradient-to-r from-blue-50 to-indigo-50">
                  <CardTitle className="text-lg sm:text-xl text-gray-900">Edit Event</CardTitle>
                  <CardDescription className="text-sm sm:text-base text-gray-600">
                    Update your event details
                  </CardDescription>
                </CardHeader>
                <CardContent className="px-4 sm:px-6">
                  <form onSubmit={handleUpdateEvent} className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="edit-title">Event Title</Label>
                        <Input
                          id="edit-title"
                          value={editingEvent.title}
                          onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-category">Category</Label>
                        <Select
                          value={editingEvent.category}
                          onValueChange={(value) => setEditingEvent({ ...editingEvent, category: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Music">Music</SelectItem>
                            <SelectItem value="Technology">Technology</SelectItem>
                            <SelectItem value="Sports">Sports</SelectItem>
                            <SelectItem value="Theater">Theater</SelectItem>
                            <SelectItem value="Dining">Dining</SelectItem>
                            <SelectItem value="Art">Art</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="edit-description">Description</Label>
                      <Textarea
                        id="edit-description"
                        value={editingEvent.description}
                        onChange={(e) => setEditingEvent({ ...editingEvent, description: e.target.value })}
                        className="min-h-[100px]"
                        required
                      />
                    </div>

                    <ImageUpload
                      currentImage={editingEvent.imageUrl}
                      onImageUpload={(url) => setEditingEvent({ ...editingEvent, imageUrl: url })}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit-date">Date</Label>
                        <Input
                          id="edit-date"
                          type="date"
                          value={editingEvent.date.toISOString().split("T")[0]}
                          onChange={(e) => setEditingEvent({ ...editingEvent, date: new Date(e.target.value) })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-time">Time</Label>
                        <Input
                          id="edit-time"
                          type="time"
                          value={editingEvent.time}
                          onChange={(e) => setEditingEvent({ ...editingEvent, time: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-price">Price ($)</Label>
                        <Input
                          id="edit-price"
                          type="number"
                          step="0.01"
                          min="0"
                          value={editingEvent.price}
                          onChange={(e) =>
                            setEditingEvent({ ...editingEvent, price: Number.parseFloat(e.target.value) })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-maxAttendees">Max Attendees</Label>
                        <Input
                          id="edit-maxAttendees"
                          type="number"
                          min="1"
                          value={editingEvent.maxAttendees}
                          onChange={(e) =>
                            setEditingEvent({ ...editingEvent, maxAttendees: Number.parseInt(e.target.value) })
                          }
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="edit-location">Location</Label>
                      <Input
                        id="edit-location"
                        value={editingEvent.location}
                        onChange={(e) => setEditingEvent({ ...editingEvent, location: e.target.value })}
                        required
                      />
                    </div>

                    <div className="flex items-center space-x-4">
                      <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={isUpdating}>
                        {isUpdating ? "Updating..." : "Update Event"}
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setEditingEvent(null)}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="create">
            <Card className="bg-white shadow-lg">
              <CardHeader className="px-4 sm:px-6 bg-gradient-to-r from-purple-50 to-pink-50">
                <CardTitle className="text-lg sm:text-xl text-gray-900">Create New Event</CardTitle>
                <CardDescription className="text-sm sm:text-base text-gray-600">
                  Add a new event to your portfolio
                </CardDescription>
              </CardHeader>
              <CardContent className="px-4 sm:px-6">
                <form onSubmit={handleCreateEvent} className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="title">Event Title</Label>
                      <Input
                        id="title"
                        value={newEvent.title}
                        onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                        placeholder="Enter event title"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <Select
                        value={newEvent.category}
                        onValueChange={(value) => setNewEvent({ ...newEvent, category: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Music">Music</SelectItem>
                          <SelectItem value="Technology">Technology</SelectItem>
                          <SelectItem value="Sports">Sports</SelectItem>
                          <SelectItem value="Theater">Theater</SelectItem>
                          <SelectItem value="Dining">Dining</SelectItem>
                          <SelectItem value="Art">Art</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={newEvent.description}
                      onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                      placeholder="Describe your event"
                      className="min-h-[100px]"
                      required
                    />
                  </div>

                  <ImageUpload onImageUpload={(url) => setNewEvent({ ...newEvent, imageUrl: url })} />

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="date">Date</Label>
                      <Input
                        id="date"
                        type="date"
                        value={newEvent.date}
                        onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="time">Time</Label>
                      <Input
                        id="time"
                        type="time"
                        value={newEvent.time}
                        onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="price">Price ($)</Label>
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        min="0"
                        value={newEvent.price}
                        onChange={(e) => setNewEvent({ ...newEvent, price: e.target.value })}
                        placeholder="0.00"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="maxAttendees">Max Attendees</Label>
                      <Input
                        id="maxAttendees"
                        type="number"
                        min="1"
                        value={newEvent.maxAttendees}
                        onChange={(e) => setNewEvent({ ...newEvent, maxAttendees: e.target.value })}
                        placeholder="100"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={newEvent.location}
                      onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                      placeholder="Enter event location"
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white py-3"
                    disabled={isCreating}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    {isCreating ? "Creating Event..." : "Create Event"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="account">
            <Card className="bg-white shadow-lg">
              <CardHeader className="px-4 sm:px-6 bg-gradient-to-r from-orange-50 to-red-50">
                <CardTitle className="text-lg sm:text-xl text-gray-900">Account Settings</CardTitle>
                <CardDescription className="text-sm sm:text-base text-gray-600">
                  Manage your account information
                </CardDescription>
              </CardHeader>
              <CardContent className="px-4 sm:px-6">
                <div className="space-y-8">
                  <div className="flex items-center space-x-6">
                    <Avatar className="h-20 w-20">
                      <AvatarImage src={user.profileImage || "/placeholder.svg"} alt={user.name} />
                      <AvatarFallback className="text-2xl">{user.name.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="text-xl font-semibold">{user.name}</h3>
                      <p className="text-gray-600">{user.email}</p>
                      <Badge variant="outline" className="mt-2">
                        Event Organizer
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
