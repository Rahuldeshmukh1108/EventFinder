import { db } from "./firebase"
import { collection, addDoc, updateDoc, doc, getDoc, getDocs, query, where, orderBy } from "firebase/firestore"

export interface Booking {
  id?: string
  eventId: string
  userId: string
  userName: string
  userEmail: string
  userPhone: string
  ticketQuantity: number
  totalAmount: number
  platformFee: number
  organizerAmount: number
  adminCut: number
  paymentRequestId?: string
  paymentId?: string
  paymentStatus: "pending" | "completed" | "failed" | "cancelled"
  bookingDate: Date
  eventTitle: string
  eventDate: Date
  eventLocation: string
}

export interface Transaction {
  id?: string
  bookingId: string
  eventId: string
  organizerId: string
  type: "booking" | "platform_fee" | "admin_cut"
  amount: number
  status: "pending" | "completed" | "failed"
  createdAt: Date
  description: string
}

// Calculate revenue split (5% platform fee + 10% admin cut from organizer's share)
export function calculateRevenueSplit(totalAmount: number) {
  const platformFee = totalAmount * 0.05 // 5% platform fee
  const organizerGross = totalAmount - platformFee // 95% goes to organizer initially
  const adminCut = organizerGross * 0.1 // 10% admin cut from organizer's share
  const organizerNet = organizerGross - adminCut // Final organizer amount (85.5% of total)

  return {
    totalAmount,
    platformFee: Math.round(platformFee * 100) / 100,
    organizerGross: Math.round(organizerGross * 100) / 100,
    adminCut: Math.round(adminCut * 100) / 100,
    organizerNet: Math.round(organizerNet * 100) / 100,
  }
}

export async function createBooking(bookingData: Omit<Booking, "id" | "bookingDate">): Promise<string> {
  try {
    const booking: Omit<Booking, "id"> = {
      ...bookingData,
      bookingDate: new Date(),
    }

    const docRef = await addDoc(collection(db, "bookings"), booking)
    return docRef.id
  } catch (error) {
    console.error("Error creating booking:", error)
    throw error
  }
}

export async function updateBookingPaymentStatus(
  bookingId: string,
  paymentId: string,
  status: "completed" | "failed",
): Promise<void> {
  try {
    const bookingRef = doc(db, "bookings", bookingId)
    await updateDoc(bookingRef, {
      paymentId,
      paymentStatus: status,
    })

    // If payment completed, create transaction records
    if (status === "completed") {
      const bookingDoc = await getDoc(bookingRef)
      const booking = { id: bookingId, ...bookingDoc.data() } as Booking

      // Create transaction records for revenue tracking
      const transactions: Omit<Transaction, "id">[] = [
        {
          bookingId,
          eventId: booking.eventId,
          organizerId: "", // You'll need to get this from the event
          type: "platform_fee",
          amount: booking.platformFee,
          status: "completed",
          createdAt: new Date(),
          description: `Platform fee for booking ${bookingId}`,
        },
        {
          bookingId,
          eventId: booking.eventId,
          organizerId: "", // You'll need to get this from the event
          type: "admin_cut",
          amount: booking.adminCut,
          status: "completed",
          createdAt: new Date(),
          description: `Admin cut for booking ${bookingId}`,
        },
      ]

      // Add transaction records
      for (const transaction of transactions) {
        await addDoc(collection(db, "transactions"), transaction)
      }
    }
  } catch (error) {
    console.error("Error updating booking payment status:", error)
    throw error
  }
}

export async function getUserBookings(userId: string): Promise<Booking[]> {
  try {
    const q = query(collection(db, "bookings"), where("userId", "==", userId), orderBy("bookingDate", "desc"))

    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      bookingDate: doc.data().bookingDate?.toDate(),
      eventDate: doc.data().eventDate?.toDate(),
    })) as Booking[]
  } catch (error) {
    console.error("Error getting user bookings:", error)
    throw error
  }
}

export async function getEventBookings(eventId: string): Promise<Booking[]> {
  try {
    const q = query(
      collection(db, "bookings"),
      where("eventId", "==", eventId),
      where("paymentStatus", "==", "completed"),
      orderBy("bookingDate", "desc"),
    )

    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      bookingDate: doc.data().bookingDate?.toDate(),
      eventDate: doc.data().eventDate?.toDate(),
    })) as Booking[]
  } catch (error) {
    console.error("Error getting event bookings:", error)
    throw error
  }
}
