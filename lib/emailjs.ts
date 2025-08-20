import emailjs from "@emailjs/browser"

const EMAILJS_PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "0wv7ksu0f7OHG21cx"
const EMAILJS_PRIVATE_KEY = process.env.NEXT_PUBLIC_EMAILJS_PRIVATE_KEY || "ApSK-mhFf5UV5xWIGeGxA"

// Initialize EmailJS
emailjs.init(EMAILJS_PUBLIC_KEY)

export const verifyEmailExists = async (email: string): Promise<boolean> => {
  try {
    // Send verification email using EmailJS
    const templateParams = {
      to_email: email,
      message: "Email verification check",
    }

    await emailjs.send("default_service", "template_verification", templateParams, EMAILJS_PUBLIC_KEY)
    return true
  } catch (error) {
    console.error("Email verification failed:", error)
    return false
  }
}

export const sendPasswordResetEmail = async (email: string, resetLink: string): Promise<boolean> => {
  try {
    const templateParams = {
      to_email: email,
      reset_link: resetLink,
      message: "Password reset request",
    }

    await emailjs.send("default_service", "template_password_reset", templateParams, EMAILJS_PUBLIC_KEY)
    return true
  } catch (error) {
    console.error("Failed to send password reset email:", error)
    return false
  }
}
