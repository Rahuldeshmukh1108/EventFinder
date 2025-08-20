import { type NextRequest, NextResponse } from "next/server"
import { instamojo } from "@/lib/instamojo"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const paymentId = formData.get("payment_id") as string
    const paymentRequestId = formData.get("payment_request_id") as string
    const mac = formData.get("mac") as string

    if (!paymentId || !paymentRequestId) {
      return NextResponse.json({ error: "Missing payment information" }, { status: 400 })
    }

    // Verify payment with Instamojo
    const paymentStatus = await instamojo.getPaymentStatus(paymentRequestId)

    if (!paymentStatus.success) {
      return NextResponse.json({ error: "Failed to verify payment" }, { status: 400 })
    }

    // Verify MAC (implement proper verification in production)
    const isValidMac = instamojo.verifyPayment(paymentId, mac)
    if (!isValidMac) {
      return NextResponse.json({ error: "Invalid MAC verification" }, { status: 400 })
    }

    // Find booking by payment request ID and update status
    // You'll need to implement a function to find booking by paymentRequestId
    // For now, we'll extract booking ID from the payment purpose or use a different approach

    const payment = paymentStatus.payment_request.payments[0]
    if (payment && payment.status === "Credit") {
      // Payment successful - update booking status
      // You'll need to implement logic to find the booking ID
      // This could be done by storing the booking ID in the payment purpose or using a mapping table

      console.log("Payment successful:", {
        paymentId,
        paymentRequestId,
        amount: payment.amount,
        buyerEmail: payment.buyer_email,
      })

      // Update booking status to completed
      // await updateBookingPaymentStatus(bookingId, paymentId, 'completed')
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Webhook processing error:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}
