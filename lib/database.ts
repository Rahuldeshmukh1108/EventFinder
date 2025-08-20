export interface User {
  id: string
  email: string
  password: string
  name: string
  role: "user" | "organizer" | "admin"
  profileImage?: string
  phone?: string
  accountDetails?: {
    bankName: string
    accountNumber: string
    routingNumber: string
  }
  createdAt: Date
}

export interface Event {
  id: string
  title: string
  description: string
  image: string
  date: Date
  time: string
  location: string
  category: string
  price: number
  availableTickets: number
  totalTickets: number
  organizerId: string
  organizerName: string
  status: "active" | "cancelled" | "completed"
  createdAt: Date
}

export interface Booking {
  id: string
  userId: string
  eventId: string
  tickets: number
  totalAmount: number
  userCommission: number // 5% of booking
  organizerCommission: number // 10% of organizer earnings
  status: "pending" | "confirmed" | "cancelled"
  paymentStatus: "pending" | "completed" | "failed"
  bookedAt: Date
}

export interface Wishlist {
  id: string
  userId: string
  eventId: string
  addedAt: Date
}

// Mock database using localStorage
class MockDatabase {
  private getFromStorage<T>(key: string): T[] {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : []
  }

  private saveToStorage<T>(key: string, data: T[]): void {
    if (typeof window === "undefined") return
    localStorage.setItem(key, JSON.stringify(data))
  }

  // Users
  getUsers(): User[] {
    return this.getFromStorage<User>("users")
  }

  saveUser(user: User): void {
    const users = this.getUsers()
    const existingIndex = users.findIndex((u) => u.id === user.id)
    if (existingIndex >= 0) {
      users[existingIndex] = user
    } else {
      users.push(user)
    }
    this.saveToStorage("users", users)
  }

  getUserByEmail(email: string): User | null {
    const users = this.getUsers()
    return users.find((u) => u.email === email) || null
  }

  getUserById(id: string): User | null {
    const users = this.getUsers()
    return users.find((u) => u.id === id) || null
  }

  // Events
  getEvents(): Event[] {
    return this.getFromStorage<Event>("events")
  }

  saveEvent(event: Event): void {
    const events = this.getEvents()
    const existingIndex = events.findIndex((e) => e.id === event.id)
    if (existingIndex >= 0) {
      events[existingIndex] = event
    } else {
      events.push(event)
    }
    this.saveToStorage("events", events)
  }

  getEventById(id: string): Event | null {
    const events = this.getEvents()
    return events.find((e) => e.id === id) || null
  }

  getEventsByOrganizer(organizerId: string): Event[] {
    const events = this.getEvents()
    return events.filter((e) => e.organizerId === organizerId)
  }

  // Bookings
  getBookings(): Booking[] {
    return this.getFromStorage<Booking>("bookings")
  }

  saveBooking(booking: Booking): void {
    const bookings = this.getBookings()
    bookings.push(booking)
    this.saveToStorage("bookings", bookings)
  }

  getBookingsByUser(userId: string): Booking[] {
    const bookings = this.getBookings()
    return bookings.filter((b) => b.userId === userId)
  }

  getBookingsByEvent(eventId: string): Booking[] {
    const bookings = this.getBookings()
    return bookings.filter((b) => b.eventId === eventId)
  }

  getBookingsByOrganizer(organizerId: string): Booking[] {
    const events = this.getEventsByOrganizer(organizerId)
    const eventIds = events.map((e) => e.id)
    const bookings = this.getBookings()
    return bookings.filter((b) => eventIds.includes(b.eventId))
  }

  // Wishlist
  getWishlist(): Wishlist[] {
    return this.getFromStorage<Wishlist>("wishlist")
  }

  addToWishlist(userId: string, eventId: string): void {
    const wishlist = this.getWishlist()
    const existing = wishlist.find((w) => w.userId === userId && w.eventId === eventId)
    if (!existing) {
      wishlist.push({
        id: Date.now().toString(),
        userId,
        eventId,
        addedAt: new Date(),
      })
      this.saveToStorage("wishlist", wishlist)
    }
  }

  removeFromWishlist(userId: string, eventId: string): void {
    const wishlist = this.getWishlist()
    const filtered = wishlist.filter((w) => !(w.userId === userId && w.eventId === eventId))
    this.saveToStorage("wishlist", filtered)
  }

  getUserWishlist(userId: string): Wishlist[] {
    const wishlist = this.getWishlist()
    return wishlist.filter((w) => w.userId === userId)
  }

  // Wishlist management methods
  addEventToWishlist(userId: string, eventId: string): void {
    this.addToWishlist(userId, eventId)
  }

  removeEventFromWishlist(userId: string, eventId: string): void {
    this.removeFromWishlist(userId, eventId)
  }

  // Initialize with sample data
  initializeSampleData(): void {
    if (typeof window === "undefined") return

    console.log("[v0] Checking existing data...")
    const existingUsers = this.getUsers()
    const existingEvents = this.getEvents()
    console.log("[v0] Existing users:", existingUsers.length)
    console.log("[v0] Existing events:", existingEvents.length)

    console.log("[v0] Force reloading all events...")

    const sampleEvents: Event[] = [
      {
        id: "1",
        title: "Summer Jazz Festival",
        description:
          "Experience the smooth sounds of jazz under the stars with world-renowned musicians and local talent.",
        image: "/jazz-saxophone.png",
        date: new Date("2024-06-15"),
        time: "07:00 PM",
        location: "Central Park, New York",
        category: "Music",
        price: 85,
        availableTickets: 150,
        totalTickets: 200,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "2",
        title: "Electronic Dance Music Rave",
        description:
          "Dance the night away with top DJs spinning the hottest electronic beats and stunning light shows.",
        image: "/edm-neon-party.png",
        date: new Date("2024-07-20"),
        time: "09:00 PM",
        location: "Miami Beach, Florida",
        category: "Music",
        price: 120,
        availableTickets: 800,
        totalTickets: 1000,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "3",
        title: "Classical Symphony Night",
        description:
          "Immerse yourself in the timeless beauty of classical music performed by the city's premier orchestra.",
        image: "/colorful-music-stage.png",
        date: new Date("2024-05-25"),
        time: "08:00 PM",
        location: "Symphony Hall, Boston",
        category: "Music",
        price: 95,
        availableTickets: 250,
        totalTickets: 300,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "4",
        title: "Rock Concert Extravaganza",
        description: "Get ready to rock with legendary bands and emerging artists in an unforgettable night of music.",
        image: "/colorful-music-stage.png",
        date: new Date("2024-08-10"),
        time: "07:30 PM",
        location: "Madison Square Garden, NYC",
        category: "Music",
        price: 150,
        availableTickets: 500,
        totalTickets: 800,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },

      {
        id: "6",
        title: "Outdoor Cinema Under the Stars",
        description:
          "Watch classic and modern films under the beautiful night sky in a magical outdoor theater experience.",
        image: "/film-festival-premiere-red-carpet.png",
        date: new Date("2024-06-22"),
        time: "08:30 PM",
        location: "Griffith Observatory, Los Angeles",
        category: "Movies",
        price: 35,
        availableTickets: 200,
        totalTickets: 250,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "7",
        title: "Independent Film Festival",
        description:
          "Celebrate independent cinema with premieres, director Q&As, and exclusive screenings of award-winning films.",
        image: "/film-festival-premiere-red-carpet.png",
        date: new Date("2024-07-15"),
        time: "06:00 PM",
        location: "Sundance Theater, Park City",
        category: "Movies",
        price: 65,
        availableTickets: 120,
        totalTickets: 150,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "8",
        title: "Horror Movie Marathon",
        description:
          "A spine-chilling night featuring classic horror films and modern thrillers for the brave at heart.",
        image: "/horror-movie-marathon.png",
        date: new Date("2024-10-31"),
        time: "07:00 PM",
        location: "Historic Theater, Salem",
        category: "Movies",
        price: 45,
        availableTickets: 100,
        totalTickets: 150,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "9",
        title: "Sci-Fi Movie Night",
        description: "Journey to other worlds with a curated selection of the best science fiction films ever made.",
        image: "/film-festival-premiere-red-carpet.png",
        date: new Date("2024-08-18"),
        time: "07:30 PM",
        location: "IMAX Theater, Chicago",
        category: "Movies",
        price: 55,
        availableTickets: 180,
        totalTickets: 220,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },

      {
        id: "10",
        title: "City Marathon Championship",
        description:
          "Join thousands of runners in the annual city marathon featuring multiple race categories for all levels.",
        image: "/city-marathon.png",
        date: new Date("2024-05-12"),
        time: "07:00 AM",
        location: "Downtown Chicago",
        category: "Sports",
        price: 50,
        availableTickets: 2000,
        totalTickets: 3000,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "11",
        title: "Professional Tennis Tournament",
        description:
          "Watch world-class tennis players compete in this prestigious tournament with championship-level matches.",
        image: "/professional-tennis-court.png",
        date: new Date("2024-06-08"),
        time: "01:00 PM",
        location: "Wimbledon Courts, London",
        category: "Sports",
        price: 125,
        availableTickets: 300,
        totalTickets: 500,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "12",
        title: "Basketball Championship Finals",
        description: "Experience the excitement of professional basketball at its finest with playoff-level intensity.",
        image: "/placeholder-2wh3n.png",
        date: new Date("2024-07-03"),
        time: "08:00 PM",
        location: "Staples Center, Los Angeles",
        category: "Sports",
        price: 180,
        availableTickets: 400,
        totalTickets: 600,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "13",
        title: "Soccer World Cup Viewing Party",
        description:
          "Cheer for your favorite team with fellow fans in an electric atmosphere with big screens and great food.",
        image: "/placeholder-2wh3n.png",
        date: new Date("2024-06-30"),
        time: "03:00 PM",
        location: "Sports Bar Arena, Miami",
        category: "Sports",
        price: 25,
        availableTickets: 500,
        totalTickets: 800,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },

      {
        id: "14",
        title: "Wine Tasting & Gourmet Dinner",
        description: "Indulge in exquisite wines paired with gourmet dishes crafted by award-winning chefs.",
        image: "/elegant-food-wine-tasting.png",
        date: new Date("2024-05-18"),
        time: "07:00 PM",
        location: "Napa Valley Vineyard, California",
        category: "Dining",
        price: 150,
        availableTickets: 60,
        totalTickets: 80,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "15",
        title: "International Food Festival",
        description:
          "Taste authentic cuisines from around the world with over 50 food vendors and cooking demonstrations.",
        image: "/gourmet-food-festival-colorful-dishes.png",
        date: new Date("2024-06-12"),
        time: "11:00 AM",
        location: "Central Plaza, Austin",
        category: "Dining",
        price: 35,
        availableTickets: 800,
        totalTickets: 1200,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "16",
        title: "Street Food Night Market",
        description: "Explore diverse street food offerings from local vendors in a vibrant night market atmosphere.",
        image: "/vibrant-street-food-market.png",
        date: new Date("2024-07-08"),
        time: "06:00 PM",
        location: "Night Market Square, Portland",
        category: "Dining",
        price: 20,
        availableTickets: 1000,
        totalTickets: 1500,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "17",
        title: "Chef's Table Experience",
        description: "An intimate dining experience with a renowned chef preparing a multi-course tasting menu.",
        image: "/elegant-food-wine-tasting.png",
        date: new Date("2024-08-25"),
        time: "07:30 PM",
        location: "Michelin Star Restaurant, NYC",
        category: "Dining",
        price: 250,
        availableTickets: 20,
        totalTickets: 24,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },

      {
        id: "18",
        title: "Sunrise Beach Yoga Retreat",
        description: "Start your day with peaceful yoga sessions on the beach as the sun rises over the ocean.",
        image: "/beach-yoga-meditation.png",
        date: new Date("2024-05-20"),
        time: "06:30 AM",
        location: "Santa Monica Beach, California",
        category: "Yoga",
        price: 40,
        availableTickets: 80,
        totalTickets: 100,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "19",
        title: "Mountain Yoga & Meditation Retreat",
        description: "Find inner peace with yoga and meditation sessions surrounded by breathtaking mountain views.",
        image: "/peaceful-yoga-retreat.png",
        date: new Date("2024-06-28"),
        time: "08:00 AM",
        location: "Rocky Mountain National Park, Colorado",
        category: "Yoga",
        price: 75,
        availableTickets: 50,
        totalTickets: 60,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "20",
        title: "Hot Yoga Workshop Intensive",
        description:
          "Challenge yourself with intensive hot yoga sessions designed to improve flexibility and strength.",
        image: "/peaceful-hot-yoga.png",
        date: new Date("2024-07-14"),
        time: "10:00 AM",
        location: "Bikram Studio, Phoenix",
        category: "Yoga",
        price: 60,
        availableTickets: 30,
        totalTickets: 40,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "21",
        title: "Yoga & Wellness Festival",
        description: "A full day of yoga classes, wellness workshops, healthy food, and mindfulness activities.",
        image: "/beach-yoga-meditation.png",
        date: new Date("2024-08-17"),
        time: "09:00 AM",
        location: "Wellness Center, Sedona",
        category: "Yoga",
        price: 85,
        availableTickets: 150,
        totalTickets: 200,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },

      {
        id: "37",
        title: "Netflix Original Series Premiere",
        description: "Be among the first to watch the highly anticipated new Netflix series with cast Q&A session.",
        image: "/film-festival-premiere-red-carpet.png",
        date: new Date("2024-06-01"),
        time: "07:00 PM",
        location: "Netflix Theater, Los Angeles",
        category: "Trending Shows",
        price: 85,
        availableTickets: 200,
        totalTickets: 300,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "38",
        title: "Reality TV Show Live Finale",
        description: "Watch the dramatic finale of the season's hottest reality show with live audience voting.",
        image: "/colorful-music-stage.png",
        date: new Date("2024-07-18"),
        time: "08:00 PM",
        location: "CBS Studios, New York",
        category: "Trending Shows",
        price: 95,
        availableTickets: 150,
        totalTickets: 200,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "39",
        title: "Comedy Special Recording",
        description: "Be part of the live audience for a top comedian's new special being recorded for streaming.",
        image: "/jazz-saxophone.png",
        date: new Date("2024-08-05"),
        time: "09:00 PM",
        location: "Comedy Club, Chicago",
        category: "Trending Shows",
        price: 65,
        availableTickets: 100,
        totalTickets: 120,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "40",
        title: "Talk Show Live Taping",
        description: "Experience the energy of a live talk show taping with celebrity guests and musical performances.",
        image: "/colorful-music-stage.png",
        date: new Date("2024-06-25"),
        time: "04:00 PM",
        location: "Tonight Show Studio, NYC",
        category: "Trending Shows",
        price: 45,
        availableTickets: 250,
        totalTickets: 300,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },

      {
        id: "44",
        title: "Hollywood Movie World Premiere",
        description: "Walk the red carpet and be among the first to see the year's most anticipated blockbuster film.",
        image: "/film-festival-premiere-red-carpet.png",
        date: new Date("2024-05-30"),
        time: "07:00 PM",
        location: "TCL Chinese Theatre, Hollywood",
        category: "Premiere Shows",
        price: 300,
        availableTickets: 50,
        totalTickets: 100,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "45",
        title: "Broadway Musical Opening Night",
        description: "Experience the magic of opening night for the newest Broadway musical with cast celebration.",
        image: "/colorful-music-stage.png",
        date: new Date("2024-06-14"),
        time: "08:00 PM",
        location: "Broadway Theater, New York",
        category: "Premiere Shows",
        price: 250,
        availableTickets: 100,
        totalTickets: 150,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "46",
        title: "TV Series Season Premiere",
        description:
          "Join the cast and crew for the exclusive premiere of the new season of your favorite drama series.",
        image: "/horror-movie-marathon.png",
        date: new Date("2024-09-01"),
        time: "07:30 PM",
        location: "AMC Theater, Los Angeles",
        category: "Premiere Shows",
        price: 120,
        availableTickets: 200,
        totalTickets: 250,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
      {
        id: "47",
        title: "Independent Film Premiere",
        description: "Support independent cinema at this exclusive premiere featuring emerging filmmakers and artists.",
        image: "/film-festival-premiere-red-carpet.png",
        date: new Date("2024-07-28"),
        time: "06:30 PM",
        location: "Indie Cinema, Portland",
        category: "Premiere Shows",
        price: 75,
        availableTickets: 80,
        totalTickets: 100,
        organizerId: "2",
        organizerName: "Event Organizer",
        status: "active",
        createdAt: new Date(),
      },
    ]

    this.saveToStorage("events", [])
    sampleEvents.forEach((event) => this.saveEvent(event))
    console.log("[v0] Force added", sampleEvents.length, "sample events")

    // Add users only if they don't exist
    if (existingUsers.length === 0) {
      console.log("[v0] No users found, adding sample users...")

      // Sample users
      const sampleUsers: User[] = [
        {
          id: "1",
          email: "admin@eventfinder.com",
          password: "admin123",
          name: "Admin User",
          role: "admin",
          createdAt: new Date(),
        },
        {
          id: "2",
          email: "organizer@example.com",
          password: "organizer123",
          name: "Event Organizer",
          role: "organizer",
          accountDetails: {
            bankName: "Sample Bank",
            accountNumber: "1234567890",
            routingNumber: "123456789",
          },
          createdAt: new Date(),
        },
        {
          id: "3",
          email: "user@example.com",
          password: "user123",
          name: "Regular User",
          role: "user",
          createdAt: new Date(),
        },
      ]

      // Save sample users
      sampleUsers.forEach((user) => this.saveUser(user))
      console.log("[v0] Added", sampleUsers.length, "sample users")
    }
  }
}

export const db = new MockDatabase()

// Initialize sample data on first load
if (typeof window !== "undefined") {
  db.initializeSampleData()
}
