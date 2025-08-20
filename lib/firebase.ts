import { initializeApp, type FirebaseApp } from "firebase/app"
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth"
import { getFirestore, type Firestore } from "firebase/firestore"
import { getAnalytics, type Analytics } from "firebase/analytics"

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyD4qgQaCERStdPii4YTR2BQYT6vXUElTAQ",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "eventfinder-534bc.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "eventfinder-534bc",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "eventfinder-534bc.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "585502705530",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:585502705530:web:c3e9ea307bb353f0fd78c3",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-Q8E0H44JEH",
}

const app: FirebaseApp = initializeApp(firebaseConfig)

const auth: Auth = getAuth(app)
const db: Firestore = getFirestore(app)
const googleProvider = new GoogleAuthProvider()

// Configure Google provider
googleProvider.setCustomParameters({
  prompt: "select_account",
})

let analytics: Analytics | null = null
export const getAnalyticsInstance = () => {
  if (typeof window !== "undefined" && !analytics) {
    try {
      analytics = getAnalytics(app)
    } catch (error) {
      console.error("Analytics initialization error:", error)
    }
  }
  return analytics
}

export { auth, db, googleProvider }
export default app
