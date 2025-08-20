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
    return docRef.id
  } catch (error) {
    console.error("Error creating event:", error)
    throw new Error("Failed to create event")
  }
}

export const updateEvent = async (eventId: string, eventData: Partial<Event>): Promise<void> => {
  try {
    const eventRef = doc(db, "events", eventId)
    const updateData = {
      ...eventData,
      updatedAt: Timestamp.now(),
    }

    if (eventData.date) {
      updateData.date = Timestamp.fromDate(eventData.date)
    }

    await updateDoc(eventRef, updateData)
  } catch (error) {
    console.error("Error updating event:", error)
    throw new Error("Failed to update event")
  }
}

export const deleteEvent = async (eventId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, "events", eventId))
  } catch (error) {
    console.error("Error deleting event:", error)
    throw new Error("Failed to delete event")
  }
}

export const getEvents = async (): Promise<Event[]> => {
  try {
    const querySnapshot = await getDocs(query(collection(db, "events"), orderBy("date", "asc")))

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      date: doc.data().date.toDate(),
      createdAt: doc.data().createdAt.toDate(),
      updatedAt: doc.data().updatedAt.toDate(),
    })) as Event[]
  } catch (error) {
    console.error("Error fetching events:", error)
    throw new Error("Failed to fetch events")
  }
}

export const getEventsByOrganizer = async (organizerId: string): Promise<Event[]> => {
  try {
    const querySnapshot = await getDocs(
      query(collection(db, "events"), where("organizerId", "==", organizerId), orderBy("date", "asc")),
    )

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      date: doc.data().date.toDate(),
      createdAt: doc.data().createdAt.toDate(),
      updatedAt: doc.data().updatedAt.toDate(),
    })) as Event[]
  } catch (error) {
    console.error("Error fetching organizer events:", error)
    throw new Error("Failed to fetch organizer events")
  }
}

export const getEventById = async (eventId: string): Promise<Event | null> => {
  try {
    const docSnap = await getDoc(doc(db, "events", eventId))

    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data(),
        date: docSnap.data().date.toDate(),
        createdAt: docSnap.data().createdAt.toDate(),
        updatedAt: docSnap.data().updatedAt.toDate(),
      } as Event
    }

    return null
  } catch (error) {
    console.error("Error fetching event:", error)
    throw new Error("Failed to fetch event")
  }
}
