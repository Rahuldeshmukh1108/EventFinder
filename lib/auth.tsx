"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail as firebaseSendPasswordResetEmail,
  onAuthStateChanged,
  type User as FirebaseUser,
} from "firebase/auth"
import { doc, setDoc, getDoc } from "firebase/firestore"
import { auth, googleProvider, db } from "./firebase"
import { sendVerificationEmail } from "./emailjs"


export const AUTH_ROLES = {
  USER: "user" as const,
  ORGANIZER: "organizer" as const,
  ADMIN: "admin" as const,
} as const

export type AuthRole = (typeof AUTH_ROLES)[keyof typeof AUTH_ROLES]

interface User {
  id: string
  email: string
  name: string
  role: AuthRole
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  signup: (
    email: string,
    password: string,
    name: string,
    role: AuthRole,
  ) => Promise<{ success: boolean; error?: string }>
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>
  sendPasswordResetEmail: (email: string) => Promise<{ success: boolean; error?: string }>
  logout: () => Promise<void>
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userProfile = await getUserProfile(firebaseUser)
        setUser(userProfile)
      } else {
        setUser(null)
      }
      setIsLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const getUserProfile = async (firebaseUser: FirebaseUser): Promise<User> => {
    const userDocRef = doc(db, "users", firebaseUser.uid)
    const userDoc = await getDoc(userDocRef)

    if (userDoc.exists()) {
      const userData = userDoc.data()
      return {
        id: firebaseUser.uid,
        email: firebaseUser.email!,
        name: userData.name || firebaseUser.displayName || firebaseUser.email!.split("@")[0],
        role: userData.role || AUTH_ROLES.USER,
      }
    } else {
      // Determine role based on email
      let role: AuthRole = AUTH_ROLES.USER
      if (firebaseUser.email === "admin123@gmail.com") {
        role = AUTH_ROLES.ADMIN
      }

      const newUser: User = {
        id: firebaseUser.uid,
        email: firebaseUser.email!,
        name: firebaseUser.displayName || firebaseUser.email!.split("@")[0],
        role,
      }

      // Save user profile to Firestore
      await setDoc(userDocRef, {
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        createdAt: new Date(),
      })

      return newUser
    }
  }

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true)

      // Verify email exists using EmailJS
      const verificationLink = ""; // Provide the appropriate verification link here
      const emailExists = await sendVerificationEmail(email, verificationLink)
      if (!emailExists) {
        return { success: false, error: "Email address does not exist or is invalid." }
      }

      await signInWithEmailAndPassword(auth, email, password)
      return { success: true }
    } catch (error: any) {
      console.error("Login failed:", error)
      let errorMessage = "Login failed. Please try again."

      if (error.code === "auth/user-not-found") {
        errorMessage = "No account found with this email address."
      } else if (error.code === "auth/wrong-password") {
        errorMessage = "Incorrect password."
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Invalid email address."
      } else if (error.code === "auth/too-many-requests") {
        errorMessage = "Too many failed attempts. Please try again later."
      }

      return { success: false, error: errorMessage }
    } finally {
      setIsLoading(false)
    }
  }

  const signup = async (
    email: string,
    password: string,
    name: string,
    role: AuthRole,
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true)

      // Verify email exists using EmailJS
      const verificationLink = ""; // Provide the appropriate verification link here
      const emailExists = await sendVerificationEmail(email, verificationLink)
      if (!emailExists) {
        return { success: false, error: "Email address does not exist or is invalid." }
      }

      const userCredential = await createUserWithEmailAndPassword(auth, email, password)

      // Override role for admin email
      const finalRole = email === "admin123@gmail.com" ? AUTH_ROLES.ADMIN : role

      // Save user profile to Firestore
      await setDoc(doc(db, "users", userCredential.user.uid), {
        name,
        email,
        role: finalRole,
        createdAt: new Date(),
      })

      return { success: true }
    } catch (error: any) {
      console.error("Signup failed:", error)
      let errorMessage = "Signup failed. Please try again."

      if (error.code === "auth/email-already-in-use") {
        errorMessage = "An account with this email already exists."
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Invalid email address."
      } else if (error.code === "auth/weak-password") {
        errorMessage = "Password should be at least 6 characters."
      }

      return { success: false, error: errorMessage }
    } finally {
      setIsLoading(false)
    }
  }

  const signInWithGoogle = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true)
      await signInWithPopup(auth, googleProvider)
      return { success: true }
    } catch (error: any) {
      console.error("Google sign-in failed:", error)
      let errorMessage = "Google sign-in failed. Please try again."

      if (error.code === "auth/popup-closed-by-user") {
        errorMessage = "Sign-in was cancelled."
      } else if (error.code === "auth/popup-blocked") {
        errorMessage = "Popup was blocked. Please allow popups and try again."
      }

      return { success: false, error: errorMessage }
    } finally {
      setIsLoading(false)
    }
  }

  const sendPasswordResetEmail = async (email: string): Promise<{ success: boolean; error?: string }> => {
    try {
      await firebaseSendPasswordResetEmail(auth, email)
      return { success: true }
    } catch (error: any) {
      console.error("Password reset failed:", error)
      let errorMessage = "Failed to send password reset email."

      if (error.code === "auth/user-not-found") {
        errorMessage = "No account found with this email address."
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Invalid email address."
      }

      return { success: false, error: errorMessage }
    }
  }

  const logout = async (): Promise<void> => {
    try {
      await signOut(auth)
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

  const value: AuthContextType = {
    user,
    login,
    signup,
    signInWithGoogle,
    sendPasswordResetEmail,
    logout,
    isLoading,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
