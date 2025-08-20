import { collection, addDoc, deleteDoc, getDocs, query, where, orderBy, Timestamp } from "firebase/firestore"
import { db } from "./firebase"
import { getEventById, type Event } from "./events"

export interface WishlistItem {
  id?: string
  userId: string
  eventId: string
  addedAt: Date
}

export const addToWishlist = async (userId: string, eventId: string): Promise<void> => {
  try {
    // Check if already in wishlist
    const existingItems = await getDocs(
      query(collection(db, "wishlist"), where("userId", "==", userId), where("eventId", "==", eventId)),
    )

    if (!existingItems.empty) {
      throw new Error("Event is already in your wishlist")
    }

    await addDoc(collection(db, "wishlist"), {
      userId,
      eventId,
      addedAt: Timestamp.now(),
    })
  } catch (error) {
    console.error("Error adding to wishlist:", error)
    throw error
  }
}

export const removeFromWishlist = async (userId: string, eventId: string): Promise<void> => {
  try {
    const querySnapshot = await getDocs(
      query(collection(db, "wishlist"), where("userId", "==", userId), where("eventId", "==", eventId)),
    )

    if (querySnapshot.empty) {
      throw new Error("Event not found in wishlist")
    }

    // Delete all matching documents (should be only one)
    const deletePromises = querySnapshot.docs.map((doc) => deleteDoc(doc.ref))
    await Promise.all(deletePromises)
  } catch (error) {
    console.error("Error removing from wishlist:", error)
    throw error
  }
}

export const getUserWishlist = async (userId: string): Promise<(WishlistItem & { event: Event })[]> => {
  try {
    const querySnapshot = await getDocs(
      query(collection(db, "wishlist"), where("userId", "==", userId), orderBy("addedAt", "desc")),
    )

    const wishlistItems = await Promise.all(
      querySnapshot.docs.map(async (doc) => {
        const data = doc.data()
        const event = await getEventById(data.eventId)

        if (!event) {
          // Remove invalid wishlist item
          await deleteDoc(doc.ref)
          return null
        }

        return {
          id: doc.id,
          userId: data.userId,
          eventId: data.eventId,
          addedAt: data.addedAt.toDate(),
          event,
        }
      }),
    )

    // Filter out null values (invalid events)
    return wishlistItems.filter((item) => item !== null) as (WishlistItem & { event: Event })[]
  } catch (error) {
    console.error("Error fetching wishlist:", error)
    throw new Error("Failed to fetch wishlist")
  }
}

export const isInWishlist = async (userId: string, eventId: string): Promise<boolean> => {
  try {
    const querySnapshot = await getDocs(
      query(collection(db, "wishlist"), where("userId", "==", userId), where("eventId", "==", eventId)),
    )

    return !querySnapshot.empty
  } catch (error) {
    console.error("Error checking wishlist:", error)
    return false
  }
}
