import { create } from "zustand"

import { bookingStateLabels } from "@/features/calendar/lib/booking"
import { generateSlot, getFormattedDate } from "@/features/calendar/lib/time"
import type {
  Booking,
  BookingRecord,
  BookingService,
  BookingState,
  CalendarApiPayload,
  CalendarSetting,
  HydratedCalendarData,
  Service,
  Staff,
  StaffFilter,
} from "@/features/calendar/types"

const defaultSetting: CalendarSetting = {
  rowHeight: 44,
  headerHeight: 72,
  indexWidth: 88,
  columnWidth: 240,
  slotInterval: 30,
  maxServiceDuration: 240,
  showStaffServiceIndicator: true,
}

type BookingStatistics = {
  state: BookingState
  label: string
  value: number
}

type CalendarStore = {
  date: string
  setting: CalendarSetting
  slots: number[]
  staffFilter: StaffFilter
  services: Service[]
  staff: Staff[]
  bookings: Booking[]
  serviceMapping: Map<string, Service>
  bookingServiceMapping: Map<string, BookingService>
  staffBookingServicesMapping: Map<string, BookingService[]>
  selectedBookingId: string | null
  setDate: (date: string) => void
  hydrateCalendarData: (payload: CalendarApiPayload) => void
  changeStaffFilter: (filter: StaffFilter) => void
  updateSetting: (setting: Partial<CalendarSetting>) => void
  selectBooking: (bookingId: string | null) => void
  updateBookingState: (bookingId: string, state: BookingState) => void
  moveBookingService: (input: {
    bookingServiceId: string
    staffId: string
    beginAt: number
  }) => void
  resizeBookingService: (input: {
    bookingServiceId: string
    duration: number
  }) => void
}

function hydrateBookings(
  bookingRecords: BookingRecord[],
  bookingServices: BookingService[]
): HydratedCalendarData["bookings"] {
  const servicesByBooking = new Map<string, BookingService[]>()

  for (const bookingService of bookingServices) {
    const items = servicesByBooking.get(bookingService.bookingId) ?? []
    servicesByBooking.set(bookingService.bookingId, [...items, bookingService])
  }

  return bookingRecords.map((booking) => ({
    ...booking,
    bookingServices: servicesByBooking.get(booking.id) ?? [],
  }))
}

function createMappings(bookings: Booking[]) {
  const bookingServiceMapping = new Map<string, BookingService>()
  const staffBookingServicesMapping = new Map<string, BookingService[]>()

  for (const booking of bookings) {
    for (const bookingService of booking.bookingServices) {
      const hydratedBookingService = {
        ...bookingService,
        booking,
      }

      bookingServiceMapping.set(bookingService.id, hydratedBookingService)

      const staffItems =
        staffBookingServicesMapping.get(bookingService.staffId) ?? []
      staffBookingServicesMapping.set(bookingService.staffId, [
        ...staffItems,
        hydratedBookingService,
      ])
    }
  }

  return {
    bookingServiceMapping,
    staffBookingServicesMapping,
  }
}

function rebuildBookingState(bookings: Booking[]) {
  const { bookingServiceMapping, staffBookingServicesMapping } =
    createMappings(bookings)

  return {
    bookings,
    bookingServiceMapping,
    staffBookingServicesMapping,
  }
}

function createServiceMapping(services: Service[]) {
  const serviceMapping = new Map<string, Service>()

  for (const service of services) {
    serviceMapping.set(service.id, service)
  }

  return serviceMapping
}

export const useCalendarStore = create<CalendarStore>((set) => ({
  date: getFormattedDate(new Date()),
  setting: defaultSetting,
  slots: generateSlot(360, 1320, defaultSetting.slotInterval),
  staffFilter: "all",
  services: [],
  staff: [],
  bookings: [],
  serviceMapping: new Map(),
  bookingServiceMapping: new Map(),
  staffBookingServicesMapping: new Map(),
  selectedBookingId: null,
  setDate: (date) => set({ date, selectedBookingId: null }),
  hydrateCalendarData: (payload) =>
    set(() => {
      const bookings = hydrateBookings(payload.bookings, payload.bookingServices)
      const { bookingServiceMapping, staffBookingServicesMapping } =
        createMappings(bookings)

      return {
        services: payload.services,
        staff: payload.staff,
        bookings,
        serviceMapping: createServiceMapping(payload.services),
        bookingServiceMapping,
        staffBookingServicesMapping,
      }
    }),
  changeStaffFilter: (filter) => set({ staffFilter: filter }),
  updateSetting: (setting) =>
    set((state) => {
      const nextSetting = {
        ...state.setting,
        ...setting,
      }

      return {
        setting: nextSetting,
        slots: generateSlot(360, 1320, nextSetting.slotInterval),
      }
    }),
  selectBooking: (bookingId) => set({ selectedBookingId: bookingId }),
  updateBookingState: (bookingId, bookingState) =>
    set((state) => {
      const bookings = state.bookings.map((booking) => {
        if (booking.id !== bookingId) {
          return booking
        }

        return {
          ...booking,
          state: bookingState,
          bookingServices: booking.bookingServices.map((bookingService) => ({
            ...bookingService,
            state: bookingState,
          })),
        }
      })

      return rebuildBookingState(bookings)
    }),
  moveBookingService: ({ bookingServiceId, staffId, beginAt }) =>
    set((state) => {
      const bookings = state.bookings.map((booking) => ({
        ...booking,
        beginAt: booking.bookingServices.some(
          (bookingService) => bookingService.id === bookingServiceId
        )
          ? Math.min(
              ...booking.bookingServices.map((bookingService) =>
                bookingService.id === bookingServiceId
                  ? beginAt
                  : bookingService.beginAt
              )
            )
          : booking.beginAt,
        bookingServices: booking.bookingServices.map((bookingService) =>
          bookingService.id === bookingServiceId
            ? {
                ...bookingService,
                staffId,
                beginAt,
              }
            : bookingService
        ),
      }))

      return rebuildBookingState(bookings)
    }),
  resizeBookingService: ({ bookingServiceId, duration }) =>
    set((state) => {
      const bookings = state.bookings.map((booking) => ({
        ...booking,
        bookingServices: booking.bookingServices.map((bookingService) =>
          bookingService.id === bookingServiceId
            ? {
                ...bookingService,
                duration,
              }
            : bookingService
        ),
      }))

      return rebuildBookingState(bookings)
    }),
}))

export function getVisibleStaff(state: CalendarStore) {
  if (state.staffFilter === "withWorkingSchedules") {
    return state.staff.filter((staff) => staff.shifts.length > 0)
  }

  if (state.staffFilter === "withBookings") {
    return state.staff.filter(
      (staff) =>
        (state.staffBookingServicesMapping.get(staff.id) ?? []).filter(
          (bookingService) =>
            bookingService.state !== "canceled" &&
            bookingService.booking?.date === state.date
        ).length > 0
    )
  }

  return state.staff
}

export function getBookingServicesByStaffAndDate(
  state: CalendarStore,
  staffId: string
) {
  return (state.staffBookingServicesMapping.get(staffId) ?? [])
    .filter(
      (bookingService) =>
        bookingService.state !== "canceled" &&
        bookingService.booking?.date === state.date
    )
    .sort((a, b) => a.beginAt - b.beginAt)
}

export function getBookingStatistics(state: CalendarStore): BookingStatistics[] {
  const statistics = new Map<BookingState, number>()

  for (const booking of state.bookings) {
    if (booking.date !== state.date) {
      continue
    }

    statistics.set(booking.state, (statistics.get(booking.state) ?? 0) + 1)
  }

  return Array.from(statistics.entries()).map(([bookingState, value]) => ({
    state: bookingState,
    value,
    label: bookingStateLabels[bookingState],
  }))
}

export function getSelectedBooking(state: CalendarStore) {
  if (!state.selectedBookingId) {
    return null
  }

  return (
    state.bookings.find((booking) => booking.id === state.selectedBookingId) ??
    null
  )
}

function isOverlapping(a: BookingService, b: BookingService) {
  return a.beginAt < b.beginAt + b.duration && b.beginAt < a.beginAt + a.duration
}

export function getBookingServiceLayout(
  bookingServices: BookingService[],
  bookingService: BookingService
) {
  const overlapping = bookingServices
    .filter((item) => isOverlapping(item, bookingService))
    .sort((a, b) => a.beginAt - b.beginAt || a.id.localeCompare(b.id))

  const length = Math.max(1, overlapping.length)
  const index = Math.max(
    0,
    overlapping.findIndex((item) => item.id === bookingService.id)
  )

  return {
    index,
    length,
  }
}
