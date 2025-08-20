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
import { Plus, Edit, Trash2, Users, Calendar, MapPin, BarChart3, DollarSign, Eye, Shield } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth"
import { db, type Event, type User, type Booking } from "@/lib/database"
import { LazyImage } from "@/components/lazy-image"

export default function AdminPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [bookings, setBookings] = useState<(Booking & { event: Event; user: User })[]>([])
  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    location: "",
    category: "",
    price: "",
    totalTickets: "",
    image: "",
  })
  const [editingEvent, setEditingEvent] = useState<string | null>(null)
  const { user, logout } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!user || (user.role !== "admin" && user.email !== "admin123@gmail.com")) {
      router.push("/login")
      return
    }

    // Load all data from database
    const allEvents = db.getEvents()
    const allUsers = db.getUsers()
    const allBookings = db.getBookings()

    setEvents(allEvents)
    setUsers(allUsers)

    // Enrich bookings with event and user data
    const enrichedBookings = allBookings.map((booking) => ({
      ...booking,
      event: db.getEventById(booking.eventId)!,
      user: db.getUserById(booking.userId)!,
    }))
    setBookings(enrichedBookings)
  }, [user, router])

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    const event: Event = {
      id: Date.now().toString(),
      title: newEvent.title,
      description: newEvent.description,
      image: newEvent.image || "/placeholder.svg?height=400&width=600",
      date: new Date(newEvent.date),
      time: newEvent.time,
      location: newEvent.location,
      category: newEvent.category,
      price: Number.parseFloat(newEvent.price),
      availableTickets: Number.parseInt(newEvent.totalTickets),
      totalTickets: Number.parseInt(newEvent.totalTickets),
      organizerId: user.id,
      organizerName: user.name,
      status: "active",
      createdAt: new Date(),
    }

    db.saveEvent(event)
    setEvents([...events, event])
    setNewEvent({
      title: "",
      description: "",
      date: "",
      time: "",
      location: "",
      category: "",
      price: "",
      totalTickets: "",
      image: "",
    })
  }

  const handleDeleteEvent = (id: string) => {
    const updatedEvents = events.filter((event) => event.id !== id)
    setEvents(updatedEvents)
  }

  const handleDeleteUser = (id: string) => {
    const updatedUsers = users.filter((user) => user.id !== id)
    setUsers(updatedUsers)
  }

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  if (!user || (user.role !== "admin" && user.email !== "admin123@gmail.com")) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <Card className="w-full max-w-sm sm:max-w-md">
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="text-lg sm:text-xl">Access Denied</CardTitle>
            <CardDescription className="text-sm sm:text-base">
              You need admin privileges to access this page.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-4 sm:px-6">
            <Alert>
              <AlertDescription className="text-sm">Please login with admin credentials to continue.</AlertDescription>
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

  const totalBookings = bookings.length
  const totalRevenue = bookings.reduce((sum, booking) => sum + booking.totalAmount, 0)
  const platformRevenue = bookings.reduce(
    (sum, booking) => sum + booking.userCommission + booking.organizerCommission,
    0,
  )
  const totalTicketsSold = bookings.reduce((sum, booking) => sum + booking.tickets, 0)
  const organizers = users.filter((u) => u.role === "organizer")
  const regularUsers = users.filter((u) => u.role === "user")

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Admin Header */}
      <header className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-white/10 rounded-lg">
                <Shield className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold font-serif">Admin Dashboard</h1>
                <p className="text-purple-100 text-sm sm:text-base mt-1">Platform Management & Analytics</p>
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
                  <p className="text-xs sm:text-sm text-gray-600 font-medium">Total Events</p>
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
                  <p className="text-xs sm:text-sm text-gray-600 font-medium">Total Users</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900">{users.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center space-x-3 sm:space-x-4">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <BarChart3 className="h-5 w-5 sm:h-6 sm:w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-gray-600 font-medium">Total Bookings</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900">{totalBookings}</p>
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
                  <p className="text-xs sm:text-sm text-gray-600 font-medium">Platform Revenue</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900">${platformRevenue.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-4 sm:space-y-6">
          <TabsList className="grid w-full grid-cols-5 bg-white shadow-sm">
            <TabsTrigger value="overview" className="text-xs sm:text-sm">
              Overview
            </TabsTrigger>
            <TabsTrigger value="events" className="text-xs sm:text-sm">
              Events
            </TabsTrigger>
            <TabsTrigger value="users" className="text-xs sm:text-sm">
              Users
            </TabsTrigger>
            <TabsTrigger value="bookings" className="text-xs sm:text-sm">
              Bookings
            </TabsTrigger>
            <TabsTrigger value="create" className="text-xs sm:text-sm">
              Create Event
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white shadow-lg">
                <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
                  <CardTitle className="text-lg text-gray-900 flex items-center">
                    <DollarSign className="h-5 w-5 mr-2" />
                    Revenue Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-3">Revenue Breakdown</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Total Gross Revenue:</span>
                          <span className="font-semibold">${totalRevenue.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">User Service Fees (5%):</span>
                          <span className="font-semibold text-green-600">
                            +${bookings.reduce((sum, b) => sum + b.userCommission, 0).toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Organizer Fees (10%):</span>
                          <span className="font-semibold text-green-600">
                            +${bookings.reduce((sum, b) => sum + b.organizerCommission, 0).toFixed(2)}
                          </span>
                        </div>
                        <div className="border-t pt-2 flex justify-between">
                          <span className="text-gray-900 font-bold">Platform Revenue:</span>
                          <span className="font-bold text-green-600">${platformRevenue.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-3">Performance Metrics</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Avg. Revenue per Event:</span>
                          <span className="font-semibold">
                            ${events.length > 0 ? (totalRevenue / events.length).toFixed(2) : "0.00"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Avg. Tickets per Booking:</span>
                          <span className="font-semibold">
                            {totalBookings > 0 ? (totalTicketsSold / totalBookings).toFixed(1) : "0"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Platform Commission Rate:</span>
                          <span className="font-semibold">15% total</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-lg">
                <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50">
                  <CardTitle className="text-lg sm:text-xl text-gray-900">Platform Statistics</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-6">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">User Distribution</h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                            <span className="text-gray-600">Regular Users</span>
                          </div>
                          <span className="font-semibold">{regularUsers.length}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                            <span className="text-gray-600">Event Organizers</span>
                          </div>
                          <span className="font-semibold">{organizers.length}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                            <span className="text-gray-600">Administrators</span>
                          </div>
                          <span className="font-semibold">1</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">Event Categories</h4>
                      <div className="space-y-2">
                        {["Music", "Technology", "Sports", "Theater", "Dining", "Art"].map((category) => {
                          const categoryEvents = events.filter((e) => e.category === category)
                          return (
                            <div key={category} className="flex justify-between">
                              <span className="text-gray-600">{category}:</span>
                              <span className="font-semibold">{categoryEvents.length}</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">Recent Activity</h4>
                      <div className="space-y-2 text-sm">
                        <p className="text-gray-600">
                          {
                            bookings.filter((b) => new Date(b.bookedAt).toDateString() === new Date().toDateString())
                              .length
                          }{" "}
                          bookings today
                        </p>
                        <p className="text-gray-600">
                          {events.filter((e) => e.createdAt.toDateString() === new Date().toDateString()).length} events
                          created today
                        </p>
                        <p className="text-gray-600">
                          {users.filter((u) => u.createdAt.toDateString() === new Date().toDateString()).length} new
                          users today
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="events">
            <Card className="bg-white shadow-lg">
              <CardHeader className="px-4 sm:px-6 bg-gradient-to-r from-blue-50 to-indigo-50">
                <CardTitle className="text-lg sm:text-xl text-gray-900">Event Management</CardTitle>
                <CardDescription className="text-sm sm:text-base text-gray-600">
                  View and manage all events on the platform
                </CardDescription>
              </CardHeader>
              <CardContent className="px-4 sm:px-6">
                <div className="space-y-4">
                  {events.map((event) => {
                    const eventBookings = bookings.filter((b) => b.eventId === event.id)
                    const ticketsSold = eventBookings.reduce((sum, b) => sum + b.tickets, 0)
                    const revenue = eventBookings.reduce((sum, b) => sum + b.totalAmount, 0)

                    return (
                      <div
                        key={event.id}
                        className="flex flex-col lg:flex-row items-start lg:items-center justify-between p-4 sm:p-6 border border-gray-200 rounded-lg hover:shadow-md transition-shadow space-y-4 lg:space-y-0"
                      >
                        <div className="flex items-start space-x-4 flex-1">
                          <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                            <LazyImage src={event.image} alt={event.title} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1 space-y-2">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4">
                              <h3 className="font-semibold text-base sm:text-lg text-gray-900">{event.title}</h3>
                              <div className="flex items-center space-x-2">
                                <Badge variant="secondary" className="text-xs">
                                  {event.category}
                                </Badge>
                                <Badge
                                  variant={event.status === "active" ? "default" : "outline"}
                                  className={`text-xs ${event.status === "active" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}
                                >
                                  {event.status}
                                </Badge>
                              </div>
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
                                  {ticketsSold}/{event.totalTickets} sold
                                </span>
                              </span>
                              <span className="flex items-center space-x-1">
                                <DollarSign className="h-3 w-3" />
                                <span>
                                  ${event.price} • ${revenue.toFixed(2)} revenue
                                </span>
                              </span>
                            </div>
                            <p className="text-xs text-gray-500">Organized by: {event.organizerName}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 w-full lg:w-auto justify-end">
                          <Link href={`/events/${event.id}`}>
                            <Button variant="outline" size="sm" className="bg-transparent">
                              <Eye className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                              View
                            </Button>
                          </Link>
                          <Button variant="outline" size="sm" className="hover:bg-blue-50 bg-transparent">
                            <Edit className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                            Edit
                          </Button>
                          <Button variant="destructive" size="sm" onClick={() => handleDeleteEvent(event.id)}>
                            <Trash2 className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <Card className="bg-white shadow-lg">
              <CardHeader className="px-4 sm:px-6 bg-gradient-to-r from-green-50 to-emerald-50">
                <CardTitle className="text-lg sm:text-xl text-gray-900">User Management</CardTitle>
                <CardDescription className="text-sm sm:text-base text-gray-600">
                  View and manage all registered users
                </CardDescription>
              </CardHeader>
              <CardContent className="px-4 sm:px-6">
                <div className="space-y-4">
                  {users.map((user) => {
                    const userBookings = bookings.filter((b) => b.userId === user.id)
                    const userEvents = user.role === "organizer" ? events.filter((e) => e.organizerId === user.id) : []

                    return (
                      <div
                        key={user.id}
                        className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-6 border border-gray-200 rounded-lg hover:shadow-md transition-shadow space-y-4 sm:space-y-0"
                      >
                        <div className="flex items-start space-x-4 flex-1">
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={user.profileImage || "/placeholder.svg"} alt={user.name} />
                            <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center space-x-2">
                              <h3 className="font-semibold text-base sm:text-lg text-gray-900">{user.name}</h3>
                              <Badge
                                variant={user.role === "admin" ? "default" : "outline"}
                                className={`text-xs ${
                                  user.role === "admin"
                                    ? "bg-purple-100 text-purple-800"
                                    : user.role === "organizer"
                                      ? "bg-blue-100 text-blue-800"
                                      : "bg-gray-100 text-gray-800"
                                }`}
                              >
                                {user.role}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600">{user.email}</p>
                            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-gray-500">
                              <span>Joined {user.createdAt.toLocaleDateString()}</span>
                              {user.role === "organizer" && <span>{userEvents.length} events created</span>}
                              {user.role === "user" && <span>{userBookings.length} bookings made</span>}
                              {user.phone && <span>Phone: {user.phone}</span>}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                          <Button variant="outline" size="sm" className="hover:bg-green-50 bg-transparent">
                            <Edit className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                            Edit
                          </Button>
                          {user.role !== "admin" && (
                            <Button variant="destructive" size="sm" onClick={() => handleDeleteUser(user.id)}>
                              <Trash2 className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                              Delete
                            </Button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bookings">
            <Card className="bg-white shadow-lg">
              <CardHeader className="px-4 sm:px-6 bg-gradient-to-r from-orange-50 to-red-50">
                <CardTitle className="text-lg sm:text-xl text-gray-900">Booking Management</CardTitle>
                <CardDescription className="text-sm sm:text-base text-gray-600">
                  View all platform bookings and transactions
                </CardDescription>
              </CardHeader>
              <CardContent className="px-4 sm:px-6">
                <div className="space-y-4">
                  {bookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="flex flex-col lg:flex-row items-start lg:items-center justify-between p-4 sm:p-6 border border-gray-200 rounded-lg hover:shadow-md transition-shadow space-y-4 lg:space-y-0"
                    >
                      <div className="flex items-start space-x-4 flex-1">
                        <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                          <LazyImage
                            src={booking.event.image}
                            alt={booking.event.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 space-y-2">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4">
                            <h3 className="font-semibold text-base text-gray-900">{booking.event.title}</h3>
                            <div className="flex items-center space-x-2">
                              <Badge
                                variant={booking.status === "confirmed" ? "default" : "secondary"}
                                className={`text-xs ${booking.status === "confirmed" ? "bg-green-100 text-green-800" : ""}`}
                              >
                                {booking.status}
                              </Badge>
                              <Badge
                                variant={booking.paymentStatus === "completed" ? "default" : "outline"}
                                className={`text-xs ${booking.paymentStatus === "completed" ? "bg-blue-100 text-blue-800" : ""}`}
                              >
                                {booking.paymentStatus}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-gray-500">
                            <span>Customer: {booking.user.name}</span>
                            <span>Tickets: {booking.tickets}</span>
                            <span>Total: ${booking.totalAmount.toFixed(2)}</span>
                            <span>
                              Platform Fee: ${(booking.userCommission + booking.organizerCommission).toFixed(2)}
                            </span>
                            <span>Booked: {booking.bookedAt.toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 w-full lg:w-auto justify-end">
                        <Link href={`/events/${booking.event.id}`}>
                          <Button variant="outline" size="sm" className="bg-transparent">
                            <Eye className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                            View Event
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                  {bookings.length === 0 && (
                    <div className="text-center py-12">
                      <BarChart3 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-xl font-semibold mb-2">No bookings yet</h3>
                      <p className="text-muted-foreground">Bookings will appear here as users purchase tickets.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="create">
            <Card className="bg-white shadow-lg">
              <CardHeader className="px-4 sm:px-6 bg-gradient-to-r from-purple-50 to-pink-50">
                <CardTitle className="text-lg sm:text-xl text-gray-900">Create New Event</CardTitle>
                <CardDescription className="text-sm sm:text-base text-gray-600">
                  Add a new event to the platform as admin
                </CardDescription>
              </CardHeader>
              <CardContent className="px-4 sm:px-6">
                <form onSubmit={handleCreateEvent} className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-sm sm:text-base font-medium">
                        Event Title
                      </Label>
                      <Input
                        id="title"
                        value={newEvent.title}
                        onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                        placeholder="Enter event title"
                        required
                        className="text-sm sm:text-base"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category" className="text-sm sm:text-base font-medium">
                        Category
                      </Label>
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
                    <Label htmlFor="description" className="text-sm sm:text-base font-medium">
                      Description
                    </Label>
                    <Textarea
                      id="description"
                      value={newEvent.description}
                      onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                      placeholder="Describe the event"
                      required
                      className="text-sm sm:text-base min-h-[100px]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="date" className="text-sm sm:text-base font-medium">
                        Date
                      </Label>
                      <Input
                        id="date"
                        type="date"
                        value={newEvent.date}
                        onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                        required
                        className="text-sm sm:text-base"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="time" className="text-sm sm:text-base font-medium">
                        Time
                      </Label>
                      <Input
                        id="time"
                        type="time"
                        value={newEvent.time}
                        onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                        required
                        className="text-sm sm:text-base"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="price" className="text-sm sm:text-base font-medium">
                        Price ($)
                      </Label>
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        min="0"
                        value={newEvent.price}
                        onChange={(e) => setNewEvent({ ...newEvent, price: e.target.value })}
                        placeholder="0.00"
                        required
                        className="text-sm sm:text-base"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="totalTickets" className="text-sm sm:text-base font-medium">
                        Total Tickets
                      </Label>
                      <Input
                        id="totalTickets"
                        type="number"
                        min="1"
                        value={newEvent.totalTickets}
                        onChange={(e) => setNewEvent({ ...newEvent, totalTickets: e.target.value })}
                        placeholder="100"
                        required
                        className="text-sm sm:text-base"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location" className="text-sm sm:text-base font-medium">
                      Location
                    </Label>
                    <Input
                      id="location"
                      value={newEvent.location}
                      onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                      placeholder="Enter event location"
                      required
                      className="text-sm sm:text-base"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="image" className="text-sm sm:text-base font-medium">
                      Image URL (optional)
                    </Label>
                    <Input
                      id="image"
                      value={newEvent.image}
                      onChange={(e) => setNewEvent({ ...newEvent, image: e.target.value })}
                      placeholder="https://example.com/image.jpg"
                      className="text-sm sm:text-base"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white text-sm sm:text-base py-3"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Event
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
