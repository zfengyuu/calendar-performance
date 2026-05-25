import { format, parse } from "date-fns"

export function getFormattedDate(date: Date | string): string {
  const value = typeof date === "string" ? new Date(date) : date
  return format(value, "yyyy-MM-dd")
}

export function parseCalendarDate(date: string): Date {
  return parse(date, "yyyy-MM-dd", new Date())
}

export function convertMinutesToHourMinutes(minutes: number, time12 = false) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60

  if (time12) {
    const ampm = hours >= 12 ? "PM" : "AM"
    const hours12 = hours % 12 || 12
    return `${hours12}:${mins < 10 ? "0" : ""}${mins} ${ampm}`
  }

  return `${hours < 10 ? "0" : ""}${hours}:${mins < 10 ? "0" : ""}${mins}`
}

export function generateSlot(start: number, end: number, slotInterval: number) {
  const slots: number[] = []

  for (let i = start; i < end; i += slotInterval) {
    slots.push(i)
  }

  return slots
}

export function getTop({
  minutes,
  slotInterval,
  offset,
  rowHeight,
}: {
  minutes: number
  slotInterval: number
  offset: number
  rowHeight: number
}) {
  return Math.max(
    0,
    minutes * (rowHeight / slotInterval) -
      offset * (rowHeight / slotInterval)
  )
}

export function getHeight({
  duration,
  slotInterval,
  rowHeight,
}: {
  duration: number
  slotInterval: number
  rowHeight: number
}) {
  return Math.max(0, duration * (rowHeight / slotInterval))
}

export function generateSnap({
  start,
  end,
  gap,
  slotInterval,
  rowHeight,
}: {
  start: number
  end: number
  gap: number
  slotInterval: number
  rowHeight: number
}) {
  const pxPerMin = rowHeight / slotInterval
  const slots: number[] = []

  for (let i = start; i <= end; i += gap) {
    slots.push(i * pxPerMin)
  }

  return slots
}

export function clampMinutes(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}
