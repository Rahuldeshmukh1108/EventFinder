import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from "firebase/firestore"
import { db } from "./firebase"

export interface Event {
  id?: string
  title: string
  description: string
  date: Date
  time: string
  location: string
  category: string
  price: number
  maxAttendees: number
  currentAttendees: number
  imageUrl: string
  organizerId: string
  organizerName: string
  createdAt: Date
  updatedAt: Date
}

export const createEvent = async (eventData: Omit<Event, "id" | "createdAt" | "updatedAt">): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, "events"), {
      ...eventData,
      date: Timestamp.fromDate(eventData.date),
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    })
    console.log("Event created successfully with ID:", docRef.id)
    return docRef.id
  } catch (error) {
    console.error("Error creating event:", error)
    throw new Error("Failed to create event")
  }
}

export const updateEvent = async (eventId: string, eventData: Partial<Event>): Promise<void> => {
  try {
    const eventRef = doc(db, "events", eventId)
    const updateData: any = {
      ...eventData,
      updatedAt: Timestamp.now(),
    }

    // Handle date conversion if provided
    if (eventData.date) {
      updateData.date = Timestamp.fromDate(eventData.date)
    }

    await updateDoc(eventRef, updateData)
    console.log("Event updated successfully:", eventId)
  } catch (error) {
    console.error("Error updating event:", error)
    throw new Error("Failed to update event")
  }
}

export const deleteEvent = async (eventId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, "events", eventId))
    console.log("Event deleted successfully:", eventId)
  } catch (error) {
    console.error("Error deleting event:", error)
    throw new Error("Failed to delete event")
  }
}

export const getEvents = async (): Promise<Event[]> => {
  try {
    console.log("Fetching all events from Firestore...")
    const querySnapshot = await getDocs(
      query(collection(db, "events"), orderBy("date", "asc"))
    )

    if (querySnapshot.empty) {
      console.log("No events found in Firestore")
      return []
    }

    const events = querySnapshot.docs.map((doc) => {
      const data = doc.data()
      
      // Validate required fields
      if (!data.title || !data.organizerId) {
        console.warn("Event missing required fields:", doc.id, data)
        return null
      }

      return {
        id: doc.id,
        title: data.title,
        description: data.description || "",
        date: data.date?.toDate() || new Date(),
        time: data.time || "",
        location: data.location || "",
        category: data.category || "Other",
        price: typeof data.price === 'number' ? data.price : 0,
        maxAttendees: typeof data.maxAttendees === 'number' ? data.maxAttendees : 0,
        currentAttendees: typeof data.currentAttendees === 'number' ? data.currentAttendees : 0,
        imageUrl: data.imageUrl || "/placeholder.svg",
        organizerId: data.organizerId,
        organizerName: data.organizerName || "Unknown Organizer",
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as Event
    }).filter(Boolean) as Event[]

    console.log(`Successfully fetched ${events.length} events`)
    return events
  } catch (error) {
    console.error("Error fetching events:", error)
    throw new Error("Failed to fetch events")
  }
}

// FIXED: Remove orderBy to avoid composite index requirement
export const getEventsByOrganizer = async (organizerId: string): Promise<Event[]> => {
  try {
    console.log("Fetching events for organizer:", organizerId)
    
    if (!organizerId) {
      throw new Error("Organizer ID is required")
    }

    // Remove orderBy to avoid composite index requirement
    const querySnapshot = await getDocs(
      query(collection(db, "events"), where("organizerId", "==", organizerId))
    )

    if (querySnapshot.empty) {
      console.log("No events found for organizer:", organizerId)
      return []
    }

    const events = querySnapshot.docs.map((doc) => {
      const data = doc.data()
      
      return {
        id: doc.id,
        title: data.title,
        description: data.description || "",
        date: data.date?.toDate() || new Date(),
        time: data.time || "",
        location: data.location || "",
        category: data.category || "Other",
        price: typeof data.price === 'number' ? data.price : 0,
        maxAttendees: typeof data.maxAttendees === 'number' ? data.maxAttendees : 0,
        currentAttendees: typeof data.currentAttendees === 'number' ? data.currentAttendees : 0,
        imageUrl: data.imageUrl || "/placeholder.svg",
        organizerId: data.organizerId,
        organizerName: data.organizerName || "Unknown Organizer",
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as Event
    })

    // Sort in memory instead of Firestore query to avoid index requirement
    const sortedEvents = events.sort((a, b) => a.date.getTime() - b.date.getTime())

    console.log(`Successfully fetched ${events.length} events for organizer`)
    return sortedEvents
  } catch (error) {
    console.error("Error fetching organizer events:", error)
    throw new Error("Failed to fetch organizer events")
  }
}

export const getEventById = async (eventId: string): Promise<Event | null> => {
  try {
    console.log("Fetching event by ID:", eventId)
    
    if (!eventId) {
      throw new Error("Event ID is required")
    }

    const docSnap = await getDoc(doc(db, "events", eventId))

    if (docSnap.exists()) {
      const data = docSnap.data()
      
      const event = {
        id: docSnap.id,
        title: data.title,
        description: data.description || "",
        date: data.date?.toDate() || new Date(),
        time: data.time || "",
        location: data.location || "",
        category: data.category || "Other",
        price: typeof data.price === 'number' ? data.price : 0,
        maxAttendees: typeof data.maxAttendees === 'number' ? data.maxAttendees : 0,
        currentAttendees: typeof data.currentAttendees === 'number' ? data.currentAttendees : 0,
        imageUrl: data.imageUrl || "/placeholder.svg",
        organizerId: data.organizerId,
        organizerName: data.organizerName || "Unknown Organizer",
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as Event

      console.log("Successfully fetched event:", event.title)
      return event
    }

    console.log("Event not found:", eventId)
    return null
  } catch (error) {
    console.error("Error fetching event:", error)
    throw new Error("Failed to fetch event")
  }
}

// Additional utility functions
export const getUpcomingEvents = async (limit?: number): Promise<Event[]> => {
  try {
    const now = Timestamp.now()
    let q = query(
      collection(db, "events"),
      where("date", ">=", now),
      orderBy("date", "asc")
    )

    if (limit) {
      const { limit: firestoreLimit } = await import("firebase/firestore")
      q = query(q, firestoreLimit(limit))
    }

    const querySnapshot = await getDocs(q)
    
    return querySnapshot.docs.map((doc) => {
      const data = doc.data()
      return {
        id: doc.id,
        ...data,
        date: data.date?.toDate() || new Date(),
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as Event
    })
  } catch (error) {
    console.error("Error fetching upcoming events:", error)
    throw new Error("Failed to fetch upcoming events")
  }
}

export const getEventsByCategory = async (category: string): Promise<Event[]> => {
  try {
    // Remove orderBy to avoid potential index issues
    const querySnapshot = await getDocs(
      query(collection(db, "events"), where("category", "==", category))
    )

    const events = querySnapshot.docs.map((doc) => {
      const data = doc.data()
      return {
        id: doc.id,
        ...data,
        date: data.date?.toDate() || new Date(),
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as Event
    })

    // Sort in memory
    return events.sort((a, b) => a.date.getTime() - b.date.getTime())
  } catch (error) {
    console.error("Error fetching events by category:", error)
    throw new Error("Failed to fetch events by category")
  }
}