export type BookingState =
  | "confirmed"
  | "unconfirm"
  | "waiting"
  | "serving"
  | "done"
  | "canceled"
  | "noshow"
  | "pending"

export type BookingType = "offline" | "online" | "no_preference" | "block"

export type Service = {
  id: string
  name: string
  duration: number
  price: number
  color: string
  categoryId: string
  categoryName: string
  state: "active" | "inactive" | "deleted" | "pending" | "ban"
}

export type StaffService = {
  serviceId: string
}

export type Shift = {
  start: number
  end: number
}

export type Staff = {
  id: string
  name: string
  email: string
  imageKey: string | null
  serviceStaffs: StaffService[]
  shifts: Shift[]
}

export type Booking = {
  id: string
  name: string
  date: string
  beginAt: number
  state: BookingState
  type: BookingType
  clientId: string | null
  products: unknown[]
  sales: unknown[]
  bookingServices: BookingService[]
}

export type BookingRecord = Omit<Booking, "bookingServices">

export type BookingService = {
  id: string
  bookingId: string
  serviceId: string
  staffId: string
  beginAt: number
  duration: number
  price: number
  state: BookingState
  booking?: Booking
}

export type CalendarApiPayload = {
  services: Service[]
  staff: Staff[]
  bookings: BookingRecord[]
  bookingServices: BookingService[]
}

export type HydratedCalendarData = {
  services: Service[]
  staff: Staff[]
  bookings: Booking[]
  bookingServices: BookingService[]
}

export type CalendarSetting = {
  rowHeight: number
  headerHeight: number
  indexWidth: number
  columnWidth: number
  slotInterval: 15 | 30 | 60
  maxServiceDuration: number
  showStaffServiceIndicator: boolean
}

export type StaffFilter = "all" | "withWorkingSchedules" | "withBookings"
