import { queryOptions } from "@tanstack/react-query"

import type {
  BookingRecord,
  BookingService,
  CalendarApiPayload,
  Service,
  Staff,
} from "@/features/calendar/types"

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`)
  }

  return response.json() as Promise<T>
}

export async function fetchCalendarApiPayload(): Promise<CalendarApiPayload> {
  const [services, staff, bookings, bookingServices] = await Promise.all([
    fetchJson<Service[]>("/api/services.json"),
    fetchJson<Staff[]>("/api/staff.json"),
    fetchJson<BookingRecord[]>("/api/bookings.json"),
    fetchJson<BookingService[]>("/api/booking-services.json"),
  ])

  return {
    services,
    staff,
    bookings,
    bookingServices,
  }
}

export const calendarQueryOptions = () =>
  queryOptions({
  queryKey: ["calendar-demo-api"],
  queryFn: fetchCalendarApiPayload,
  })
