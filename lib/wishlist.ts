import { collection, addDoc, deleteDoc, getDocs, query, where, Timestamp } from "firebase/firestore"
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
    console.log("Adding to wishlist:", { userId, eventId })
    
    // Check if already in wishlist
    const existingItems = await getDocs(
      query(collection(db, "wishlist"), where("userId", "==", userId), where("eventId", "==", eventId)),
    )

    if (!existingItems.empty) {
      throw new Error("Event is already in your wishlist")
    }

    const docRef = await addDoc(collection(db, "wishlist"), {
      userId,
      eventId,
      addedAt: Timestamp.now(),
    })
    
    console.log("Successfully added to wishlist with ID:", docRef.id)
  } catch (error) {
    console.error("Error adding to wishlist:", error)
    throw error
  }
}

export const removeFromWishlist = async (userId: string, eventId: string): Promise<void> => {
  try {
    console.log("Removing from wishlist:", { userId, eventId })
    
    const querySnapshot = await getDocs(
      query(collection(db, "wishlist"), where("userId", "==", userId), where("eventId", "==", eventId)),
    )

    if (querySnapshot.empty) {
      throw new Error("Event not found in wishlist")
    }

    // Delete all matching documents (should be only one)
    const deletePromises = querySnapshot.docs.map((doc) => deleteDoc(doc.ref))
    await Promise.all(deletePromises)
    
    console.log("Successfully removed from wishlist")
  } catch (error) {
    console.error("Error removing from wishlist:", error)
    throw error
  }
}

// FIXED: Remove orderBy to avoid composite index requirement
export const getUserWishlist = async (userId: string): Promise<(WishlistItem & { event: Event })[]> => {
  try {
    console.log("Fetching wishlist for user:", userId)
    
    if (!userId) {
      throw new Error("User ID is required")
    }

    // Remove orderBy to avoid composite index requirement
    const querySnapshot = await getDocs(
      query(collection(db, "wishlist"), where("userId", "==", userId))
    )

    if (querySnapshot.empty) {
      console.log("No wishlist items found for user:", userId)
      return []
    }

    console.log(`Found ${querySnapshot.docs.length} wishlist items`)

    const wishlistItems = await Promise.all(
      querySnapshot.docs.map(async (doc) => {
        const data = doc.data()
        console.log("Processing wishlist item:", doc.id, data)
        
        try {
          const event = await getEventById(data.eventId)

          if (!event) {
            console.warn("Event not found, removing invalid wishlist item:", data.eventId)
            // Remove invalid wishlist item
            await deleteDoc(doc.ref)
            return null
          }

          return {
            id: doc.id,
            userId: data.userId,
            eventId: data.eventId,
            addedAt: data.addedAt?.toDate() || new Date(),
            event,
          }
        } catch (error) {
          console.error("Error processing wishlist item:", doc.id, error)
          return null
        }
      }),
    )

    // Filter out null values (invalid events) and sort in memory
    const validItems = wishlistItems.filter((item) => item !== null) as (WishlistItem & { event: Event })[]
    
    // Sort by addedAt in memory (newest first)
    const sortedItems = validItems.sort((a, b) => b.addedAt.getTime() - a.addedAt.getTime())
    
    console.log(`Successfully fetched ${sortedItems.length} valid wishlist items`)
    return sortedItems
  } catch (error) {
    console.error("Error fetching wishlist:", error)
    throw new Error("Failed to fetch wishlist")
  }
}

export const isInWishlist = async (userId: string, eventId: string): Promise<boolean> => {
  try {
    if (!userId || !eventId) {
      return false
    }

    const querySnapshot = await getDocs(
      query(collection(db, "wishlist"), where("userId", "==", userId), where("eventId", "==", eventId)),
    )

    const inWishlist = !querySnapshot.empty
    console.log(`Wishlist check for user ${userId}, event ${eventId}:`, inWishlist)
    return inWishlist
  } catch (error) {
    console.error("Error checking wishlist:", error)
    return false
  }
}