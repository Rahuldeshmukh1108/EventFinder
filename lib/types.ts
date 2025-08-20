export interface User {
  uid: string
  email: string | null
  displayName: string | null
  photoURL: string | null
  role: "admin" | "organizer" | "user"
  emailVerified: boolean
}

export interface Event {
  id: string
  title: string
  description: string
  date: string
  time: string
  location: string
  category: string
  price: number
  imageUrl: string
  organizerId: string
  organizerName: string
  createdAt: string
  updatedAt: string
}

export interface WishlistItem {
  id: string
  userId: string
  eventId: string
  addedAt: string
}

export interface PaymentData {
  amount: number
  currency: string
  eventId: string
  eventTitle: string
  paymentMethod: string
  transactionId: string
}

export interface CloudinaryUploadResult {
  secure_url: string
  public_id: string
  width: number
  height: number
  format: string
}
