import { type NextRequest, NextResponse } from "next/server"
import { instamojo } from "@/lib/instamojo"
import { createBooking, calculateRevenueSplit } from "@/lib/bookings"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      eventId,
      eventTitle,
      eventDate,
      eventLocation,
      ticketPrice,
      ticketQuantity,
      userId,
      userName,
      userEmail,
      userPhone,
    } = body

    // Validate required fields
    if (!eventId || !userId || !userName || !userEmail || !ticketQuantity || !ticketPrice) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const totalAmount = ticketPrice * ticketQuantity
    const revenueSplit = calculateRevenueSplit(totalAmount)

    // Create booking record
    const bookingId = await createBooking({
      eventId,
      userId,
      userName,
      userEmail,
      userPhone: userPhone || "",
      ticketQuantity,
      totalAmount: revenueSplit.totalAmount,
      platformFee: revenueSplit.platformFee,
      organizerAmount: revenueSplit.organizerNet,
      adminCut: revenueSplit.adminCut,
      paymentStatus: "pending",
      eventTitle,
      eventDate: new Date(eventDate),
      eventLocation,
    })

    // Create Instamojo payment request
    const paymentRequest = await instamojo.createPaymentRequest({
      purpose: `${eventTitle} - ${ticketQuantity} ticket(s)`,
      amount: totalAmount.toString(),
      buyer_name: userName,
      email: userEmail,
      phone: userPhone,
      redirect_url: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/payment/success?booking_id=${bookingId}`,
      webhook: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/payment-webhook`,
      allow_repeated_payments: false,
    })

    if (!paymentRequest.success) {
      return NextResponse.json({ error: "Failed to create payment request" }, { status: 500 })
    }

    // Update booking with payment request ID
    // You'll need to implement updateBooking function or use updateDoc directly

    return NextResponse.json({
      success: true,
      bookingId,
      paymentUrl: paymentRequest.payment_request.longurl,
      paymentRequestId: paymentRequest.payment_request.id,
      amount: totalAmount,
      revenueSplit,
    })
  } catch (error) {
    console.error("Payment creation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
