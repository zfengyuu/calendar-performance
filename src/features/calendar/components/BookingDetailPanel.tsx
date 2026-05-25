import { CircleDollarSign, UserRound } from "lucide-react"

import { Button } from "@/components/ui/button"
import { bookingStateLabels } from "@/features/calendar/lib/booking"
import { convertMinutesToHourMinutes } from "@/features/calendar/lib/time"
import { useMemo } from "react"

import { useCalendarStore } from "@/features/calendar/store"
import type { BookingState } from "@/features/calendar/types"

const editableStates: BookingState[] = [
  "confirmed",
  "waiting",
  "serving",
  "done",
  "noshow",
  "canceled",
]

export function BookingDetailPanel() {
  const selectedBookingId = useCalendarStore((state) => state.selectedBookingId)
  const bookings = useCalendarStore((state) => state.bookings)
  const booking = useMemo(
    () =>
      bookings.find((currentBooking) => currentBooking.id === selectedBookingId) ??
      null,
    [bookings, selectedBookingId]
  )
  const serviceMapping = useCalendarStore((state) => state.serviceMapping)
  const staff = useCalendarStore((state) => state.staff)
  const selectBooking = useCalendarStore((state) => state.selectBooking)
  const updateBookingState = useCalendarStore(
    (state) => state.updateBookingState
  )

  if (!booking) {
    return (
      <aside className="bg-card border-l p-5 lg:w-[360px]">
        <div className="flex h-full min-h-[240px] flex-col items-center justify-center text-center">
          <UserRound className="text-muted-foreground size-10" />
          <p className="mt-3 font-semibold">Select a booking</p>
          <p className="text-muted-foreground mt-1 text-sm">
            Click a service block to inspect local booking details.
          </p>
        </div>
      </aside>
    )
  }

  const total = booking.bookingServices.reduce(
    (sum, bookingService) => sum + bookingService.price,
    0
  )

  return (
    <aside className="bg-card border-l p-5 lg:w-[360px]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-xs uppercase tracking-wide">
            Booking detail
          </p>
          <h2 className="mt-1 text-xl font-semibold">{booking.name}</h2>
          <p className="text-muted-foreground text-sm">
            {booking.date} at {convertMinutesToHourMinutes(booking.beginAt)}
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={() => selectBooking(null)}>
          Close
        </Button>
      </div>

      <div className="mt-5 grid gap-3">
        <label className="grid gap-1 text-sm">
          <span className="text-muted-foreground">Local state</span>
          <select
            className="border-border bg-background h-9 rounded-lg border px-2 outline-none"
            value={booking.state}
            onChange={(event) =>
              updateBookingState(booking.id, event.target.value as BookingState)
            }
          >
            {editableStates.map((state) => (
              <option key={state} value={state}>
                {bookingStateLabels[state]}
              </option>
            ))}
          </select>
        </label>

        <div className="border-border rounded-lg border">
          {booking.bookingServices.map((bookingService) => {
            const service = serviceMapping.get(bookingService.serviceId)
            const staffMember = staff.find(
              (item) => item.id === bookingService.staffId
            )

            return (
              <div
                key={bookingService.id}
                className="border-border flex gap-3 border-b p-3 last:border-b-0"
              >
                <span
                  className="mt-1 size-3 rounded-full"
                  style={{ backgroundColor: service?.color ?? "#d4d4d8" }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {service?.name ?? "Unknown service"}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {convertMinutesToHourMinutes(bookingService.beginAt)} -{" "}
                    {convertMinutesToHourMinutes(
                      bookingService.beginAt + bookingService.duration
                    )}{" "}
                    with {staffMember?.name ?? "Unknown staff"}
                  </p>
                </div>
                <p className="text-sm font-medium">${bookingService.price}</p>
              </div>
            )
          })}
        </div>

        <div className="bg-background border-border flex items-center justify-between rounded-lg border p-3">
          <span className="flex items-center gap-2 text-sm font-medium">
            <CircleDollarSign className="size-4" />
            Demo total
          </span>
          <strong>${total}</strong>
        </div>
      </div>
    </aside>
  )
}
