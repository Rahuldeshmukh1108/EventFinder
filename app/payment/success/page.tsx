"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, XCircle, Clock, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams()
  const bookingId = searchParams.get("booking_id")
  const paymentRequestId = searchParams.get("payment_request_id")

  const [paymentStatus, setPaymentStatus] = useState<"checking" | "success" | "failed" | "pending">("checking")
  const [paymentDetails, setPaymentDetails] = useState<any>(null)

  useEffect(() => {
    if (bookingId && paymentRequestId) {
      checkPaymentStatus()
    }
  }, [bookingId, paymentRequestId])

  const checkPaymentStatus = async () => {
    try {
      const response = await fetch(`/api/payment-status?booking_id=${bookingId}&payment_request_id=${paymentRequestId}`)

      const result = await response.json()

      if (result.success) {
        setPaymentStatus(result.status)
        setPaymentDetails(result.payment)
      } else {
        setPaymentStatus("failed")
      }
    } catch (error) {
      console.error("Failed to check payment status:", error)
      setPaymentStatus("failed")
    }
  }

  const getStatusIcon = () => {
    switch (paymentStatus) {
      case "success":
      case "completed":
        return <CheckCircle className="h-16 w-16 text-green-500" />
      case "failed":
        return <XCircle className="h-16 w-16 text-red-500" />
      case "pending":
        return <Clock className="h-16 w-16 text-yellow-500" />
      default:
        return <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary" />
    }
  }

  const getStatusMessage = () => {
    switch (paymentStatus) {
      case "success":
      case "completed":
        return {
          title: "Payment Successful!",
          description: "Your booking has been confirmed. You will receive a confirmation email shortly.",
          color: "text-green-600",
        }
      case "failed":
        return {
          title: "Payment Failed",
          description: "Your payment could not be processed. Please try again or contact support.",
          color: "text-red-600",
        }
      case "pending":
        return {
          title: "Payment Pending",
          description: "Your payment is being processed. Please wait for confirmation.",
          color: "text-yellow-600",
        }
      default:
        return {
          title: "Checking Payment Status",
          description: "Please wait while we verify your payment...",
          color: "text-muted-foreground",
        }
    }
  }

  const statusMessage = getStatusMessage()

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">{getStatusIcon()}</div>
          <CardTitle className={`text-2xl font-semibold ${statusMessage.color}`}>{statusMessage.title}</CardTitle>
        </CardHeader>

        <CardContent className="text-center space-y-6">
          <p className="text-muted-foreground">{statusMessage.description}</p>

          {paymentDetails && (
            <div className="bg-muted p-4 rounded-lg text-left space-y-2">
              <h4 className="font-medium">Payment Details</h4>
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment ID:</span>
                  <span className="font-mono">{paymentDetails.payment_id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount:</span>
                  <span>${paymentDetails.amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <span className="capitalize">{paymentDetails.status}</span>
                </div>
              </div>
            </div>
          )}

          {bookingId && (
            <div className="bg-muted p-4 rounded-lg text-left">
              <h4 className="font-medium mb-2">Booking Information</h4>
              <p className="text-sm text-muted-foreground">
                Booking ID: <span className="font-mono">{bookingId}</span>
              </p>
            </div>
          )}

          <div className="flex flex-col space-y-3">
            {(paymentStatus === "success" || paymentStatus === "completed") && (
              <Link href="/profile/bookings">
                <Button className="w-full">View My Bookings</Button>
              </Link>
            )}

            {paymentStatus === "failed" && (
              <Button onClick={() => window.history.back()} className="w-full">
                Try Again
              </Button>
            )}

            {paymentStatus === "pending" && (
              <Button onClick={checkPaymentStatus} variant="outline" className="w-full bg-transparent">
                Refresh Status
              </Button>
            )}

            <Link href="/">
              <Button variant="outline" className="w-full bg-transparent">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Events
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
