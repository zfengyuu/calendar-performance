import type { BookingState } from "@/features/calendar/types"

export const bookingStateLabels: Record<BookingState, string> = {
  confirmed: "Confirmed",
  unconfirm: "Unconfirmed",
  waiting: "Waiting",
  serving: "Serving",
  done: "Done",
  canceled: "Canceled",
  noshow: "No show",
  pending: "Pending",
}

export function getBookingServiceColorByState(state: BookingState) {
  const colors: Record<BookingState, string> = {
    confirmed: "#bae6fd",
    unconfirm: "#e5e7eb",
    waiting: "#fde68a",
    serving: "#bbf7d0",
    done: "#ddd6fe",
    canceled: "#fecaca",
    noshow: "#fed7aa",
    pending: "#c7d2fe",
  }

  return colors[state]
}
