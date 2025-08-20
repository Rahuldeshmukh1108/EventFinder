import { v2 as cloudinary } from "cloudinary"

// Cloudinary configuration
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "dwatjfh6f",
  api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY || "745277443396465",
  api_secret: process.env.CLOUDINARY_API_SECRET || "Km29OVdpY6TRH48I2SJ8DQe8-K4",
})

export const uploadImage = async (file: File): Promise<string> => {
  try {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("upload_preset", "eventfinder") // You'll need to create this preset in Cloudinary

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "dwatjfh6f"}/image/upload`,
      {
        method: "POST",
        body: formData,
      },
    )

    const data = await response.json()
    return data.secure_url
  } catch (error) {
    console.error("Image upload failed:", error)
    throw new Error("Failed to upload image")
  }
}

export default cloudinary
