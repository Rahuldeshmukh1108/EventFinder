import { type NextRequest, NextResponse } from "next/server"
import { instamojo } from "@/lib/instamojo"
import { updateBookingPaymentStatus } from "@/lib/bookings"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const paymentRequestId = searchParams.get("payment_request_id")
    const bookingId = searchParams.get("booking_id")

    if (!paymentRequestId || !bookingId) {
      return NextResponse.json({ error: "Missing payment request ID or booking ID" }, { status: 400 })
    }

    // Get payment status from Instamojo
    const paymentStatus = await instamojo.getPaymentStatus(paymentRequestId)

    if (!paymentStatus.success) {
      return NextResponse.json({ error: "Failed to get payment status" }, { status: 400 })
    }

    const payment = paymentStatus.payment_request.payments[0]
    let status = "pending"

    if (payment) {
      if (payment.status === "Credit") {
        status = "completed"
        // Update booking status
        await updateBookingPaymentStatus(bookingId, payment.payment_id, "completed")
      } else if (payment.status === "Failed") {
        status = "failed"
        await updateBookingPaymentStatus(bookingId, payment.payment_id, "failed")
      }
    }

    return NextResponse.json({
      success: true,
      status,
      payment: payment || null,
      paymentRequest: paymentStatus.payment_request,
    })
  } catch (error) {
    console.error("Payment status check error:", error)
    return NextResponse.json({ error: "Failed to check payment status" }, { status: 500 })
  }
}
