import emailjs from "@emailjs/browser"

// Load keys from .env.local
const EMAILJS_PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY!
const EMAILJS_SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID!
const EMAILJS_TEMPLATE_VERIFICATION = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_VERIFICATION!
const EMAILJS_TEMPLATE_PASSWORD_RESET = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_PASSWORD_RESET!

// Initialize EmailJS
emailjs.init(EMAILJS_PUBLIC_KEY)

// ✅ Send Verification Email
export const sendVerificationEmail = async (email: string, verificationLink: string): Promise<boolean> => {
  try {
    const templateParams = {
      to_email: email,
      verification_link: verificationLink,
      message: "Click the link below to verify your email.",
    }

    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_VERIFICATION, templateParams, EMAILJS_PUBLIC_KEY)
    return true
  } catch (error) {
    console.error("Email verification failed:", error)
    return false
  }
}

// ✅ Send Password Reset Email
export const sendPasswordResetEmail = async (email: string, resetLink: string): Promise<boolean> => {
  try {
    const templateParams = {
      to_email: email,
      reset_link: resetLink,
      message: "Click the link below to reset your password.",
    }

    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_PASSWORD_RESET, templateParams, EMAILJS_PUBLIC_KEY)
    return true
  } catch (error) {
    console.error("Failed to send password reset email:", error)
    return false
  }
}
