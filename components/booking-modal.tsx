"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Minus, Plus, CreditCard, Users, Calendar, MapPin } from "lucide-react"
import { useAuth } from "@/lib/auth"
import { calculateRevenueSplit } from "@/lib/bookings"
import type { Event } from "@/lib/events"

interface BookingModalProps {
  event: Event
  isOpen: boolean
  onClose: () => void
}

export function BookingModal({ event, isOpen, onClose }: BookingModalProps) {
  const [ticketQuantity, setTicketQuantity] = useState(1)
  const [userPhone, setUserPhone] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const { user } = useAuth()

  const totalAmount = event.price * ticketQuantity
  const revenueSplit = calculateRevenueSplit(totalAmount)
  const availableTickets = event.maxAttendees - event.currentAttendees

  const handleQuantityChange = (change: number) => {
    const newQuantity = ticketQuantity + change
    if (newQuantity >= 1 && newQuantity <= Math.min(availableTickets, 10)) {
      setTicketQuantity(newQuantity)
    }
  }

  const handleBooking = async () => {
    if (!user) {
      alert("Please login to book tickets")
      return
    }

    if (!userPhone.trim()) {
      alert("Please enter your phone number")
      return
    }

    try {
      setIsProcessing(true)

      const response = await fetch("/api/create-payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          eventId: event.id,
          eventTitle: event.title,
          eventDate: event.date.toISOString(),
          eventLocation: event.location,
          ticketPrice: event.price,
          ticketQuantity,
          userId: user.id,
          userName: user.name || user.email,
          userEmail: user.email,
          userPhone: userPhone.trim(),
        }),
      })

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error || "Failed to create payment")
      }

      // Redirect to Instamojo payment page
      window.location.href = result.paymentUrl
    } catch (error: any) {
      console.error("Booking error:", error)
      alert(error.message || "Failed to process booking. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Book Tickets</DialogTitle>
          <DialogDescription>Complete your booking for {event.title}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Event Details */}
          <div className="bg-muted p-4 rounded-lg space-y-2">
            <h3 className="font-medium">{event.title}</h3>
            <div className="flex items-center text-sm text-muted-foreground">
              <Calendar className="h-4 w-4 mr-2" />
              {event.date.toLocaleDateString()} at {event.time}
            </div>
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 mr-2" />
              {event.location}
            </div>
            <div className="flex items-center text-sm text-muted-foreground">
              <Users className="h-4 w-4 mr-2" />
              {availableTickets} tickets available
            </div>
          </div>

          {/* Phone Number */}
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number *</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="Enter your phone number"
              value={userPhone}
              onChange={(e) => setUserPhone(e.target.value)}
              required
            />
          </div>

          {/* Ticket Quantity */}
          <div className="space-y-2">
            <Label>Number of Tickets</Label>
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuantityChange(-1)}
                disabled={ticketQuantity <= 1}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="text-lg font-medium w-8 text-center">{ticketQuantity}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuantityChange(1)}
                disabled={ticketQuantity >= Math.min(availableTickets, 10)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">Maximum 10 tickets per booking</p>
          </div>

          {/* Price Breakdown */}
          <div className="bg-muted p-4 rounded-lg space-y-2">
            <div className="flex justify-between">
              <span>Ticket Price (×{ticketQuantity})</span>
              <span>
                ${event.price} × {ticketQuantity}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Platform Fee (5%)</span>
              <span>${revenueSplit.platformFee}</span>
            </div>
            <div className="border-t pt-2 flex justify-between font-semibold">
              <span>Total Amount</span>
              <span>${totalAmount}</span>
            </div>
          </div>

          {/* Book Button */}
          <Button onClick={handleBooking} disabled={isProcessing || !userPhone.trim()} className="w-full" size="lg">
            <CreditCard className="h-4 w-4 mr-2" />
            {isProcessing ? "Processing..." : `Pay $${totalAmount}`}
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            You will be redirected to Instamojo for secure payment processing
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
