// Instamojo payment integration utilities
export interface InstamojoPaymentRequest {
  purpose: string
  amount: string
  buyer_name?: string
  email?: string
  phone?: string
  redirect_url?: string
  webhook?: string
  allow_repeated_payments?: boolean
}

export interface InstamojoPaymentResponse {
  success: boolean
  payment_request: {
    id: string
    phone: string
    email: string
    buyer_name: string
    amount: string
    purpose: string
    status: string
    longurl: string
    shorturl: string
    webhook: string
    redirect_url: string
    created_at: string
    modified_at: string
  }
  message?: string
}

export interface InstamojoPaymentStatus {
  success: boolean
  payment_request: {
    id: string
    purpose: string
    amount: string
    status: string
    buyer_name: string
    buyer_phone: string
    buyer_email: string
    mac: string
    fees: string
    payment_id: string
    payments: Array<{
      payment_id: string
      status: string
      amount: string
      fees: string
      buyer_name: string
      buyer_phone: string
      buyer_email: string
      currency: string
      unit_price: string
      quantity: number
      link_id: string
      link_title: string
      created_at: string
    }>
  }
}

const INSTAMOJO_CONFIG = {
  apiKey: process.env.INSTAMOJO_API_KEY || "1181185fd809f6d5c8d25ac1b1182f4e",
  authToken: process.env.INSTAMOJO_AUTH_TOKEN || "20b61130f2806be82f51a523c5c10624",
  salt: process.env.INSTAMOJO_SALT || "e8a058c6962e4d33879207e803813700",
  baseUrl: "https://test.instamojo.com/api/1.1", // Use https://www.instamojo.com/api/1.1 for production
}

export class InstamojoClient {
  private apiKey: string
  private authToken: string
  private baseUrl: string

  constructor() {
    this.apiKey = INSTAMOJO_CONFIG.apiKey
    this.authToken = INSTAMOJO_CONFIG.authToken
    this.baseUrl = INSTAMOJO_CONFIG.baseUrl
  }

  private getHeaders() {
    return {
      "X-Api-Key": this.apiKey,
      "X-Auth-Token": this.authToken,
      "Content-Type": "application/x-www-form-urlencoded",
    }
  }

  async createPaymentRequest(data: InstamojoPaymentRequest): Promise<InstamojoPaymentResponse> {
    try {
      const formData = new URLSearchParams()
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined) {
          formData.append(key, value.toString())
        }
      })

      const response = await fetch(`${this.baseUrl}/payment-requests/`, {
        method: "POST",
        headers: this.getHeaders(),
        body: formData,
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Payment request creation failed")
      }

      return result
    } catch (error) {
      console.error("Instamojo payment request error:", error)
      throw error
    }
  }

  async getPaymentStatus(paymentRequestId: string): Promise<InstamojoPaymentStatus> {
    try {
      const response = await fetch(`${this.baseUrl}/payment-requests/${paymentRequestId}/`, {
        method: "GET",
        headers: this.getHeaders(),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Failed to get payment status")
      }

      return result
    } catch (error) {
      console.error("Instamojo payment status error:", error)
      throw error
    }
  }

  verifyPayment(paymentId: string, mac: string): boolean {
    // Implement MAC verification logic here
    // This is a simplified version - implement proper HMAC verification in production
    return true
  }
}

export const instamojo = new InstamojoClient()
