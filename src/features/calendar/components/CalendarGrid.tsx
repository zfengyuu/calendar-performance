/* eslint-disable react-hooks/incompatible-library */
import { useVirtualizer } from "@tanstack/react-virtual"
import { useMemo, useRef } from "react"

import { BookingCard } from "@/features/calendar/components/BookingCard"
import { convertMinutesToHourMinutes } from "@/features/calendar/lib/time"
import {
  getBookingServicesByStaffAndDate,
  useCalendarStore,
} from "@/features/calendar/store"
import type { Staff } from "@/features/calendar/types"

function StaffServiceIndicator({ staff }: { staff: Staff }) {
  const show = useCalendarStore(
    (state) => state.setting.showStaffServiceIndicator
  )
  const serviceMapping = useCalendarStore((state) => state.serviceMapping)

  if (!show) {
    return null
  }

  return (
    <div className="absolute bottom-0 left-0 flex h-1 w-full">
      {staff.serviceStaffs.map((staffService) => {
        const service = serviceMapping.get(staffService.serviceId)

        return (
          <span
            key={staffService.serviceId}
            className="h-full flex-1"
            style={{ backgroundColor: service?.color ?? "#d4d4d8" }}
          />
        )
      })}
    </div>
  )
}

export function CalendarGrid() {
  const parentRef = useRef<HTMLDivElement | null>(null)
  const slots = useCalendarStore((state) => state.slots)
  const setting = useCalendarStore((state) => state.setting)
  const allStaff = useCalendarStore((state) => state.staff)
  const staffFilter = useCalendarStore((state) => state.staffFilter)
  const bookings = useCalendarStore((state) => state.bookings)
  const staffBookingServicesMapping = useCalendarStore(
    (state) => state.staffBookingServicesMapping
  )
  const date = useCalendarStore((state) => state.date)
  const staff = useMemo(() => {
    if (staffFilter === "withWorkingSchedules") {
      return allStaff.filter((staffMember) => staffMember.shifts.length > 0)
    }

    if (staffFilter === "withBookings") {
      return allStaff.filter(
        (staffMember) =>
          (staffBookingServicesMapping.get(staffMember.id) ?? []).filter(
            (bookingService) =>
              bookingService.state !== "canceled" &&
              bookingService.booking?.date === date
          ).length > 0
      )
    }

    return allStaff
  }, [allStaff, date, staffBookingServicesMapping, staffFilter])
  const columnCount = staff.length
  const rowVirtualizer = useVirtualizer({
    count: slots.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => setting.rowHeight,
    overscan: 8,
  })
  const columnVirtualizer = useVirtualizer({
    horizontal: true,
    count: columnCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => setting.columnWidth,
    overscan: 2,
    paddingStart: setting.indexWidth,
  })
  const visibleRows = rowVirtualizer.getVirtualItems()
  const visibleColumns = columnVirtualizer.getVirtualItems()
  const totalWidth =
    setting.indexWidth + Math.max(columnCount, 1) * setting.columnWidth
  const rowsHeight = rowVirtualizer.getTotalSize()
  const totalHeight = setting.headerHeight + rowsHeight
  const visibleDateBookings = useMemo(
    () => bookings.filter((booking) => booking.date === date),
    [bookings, date]
  )
  const empty = visibleDateBookings.length === 0

  const currentTimeTop = useMemo(() => {
    const now = new Date()
    const totalMinutes = now.getHours() * 60 + now.getMinutes()

    if (totalMinutes < 360 || totalMinutes > 1320) {
      return null
    }

    return (
      setting.headerHeight +
      ((totalMinutes - 360) / setting.slotInterval) * setting.rowHeight
    )
  }, [setting.headerHeight, setting.rowHeight, setting.slotInterval])

  return (
    <div className="relative min-h-0 flex-1">
      {empty && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <div className="bg-card/95 border-border rounded-lg border px-5 py-4 text-center shadow-sm">
            <p className="text-base font-semibold">No bookings for this date</p>
            <p className="text-muted-foreground mt-1 text-sm">
              Try another day or use the demo data on 2026-05-24.
            </p>
          </div>
        </div>
      )}
      <div
        ref={parentRef}
        className="scrollbar-thin h-full overflow-auto bg-white dark:bg-neutral-950"
        data-testid="calendar-grid"
      >
        <div
          className="relative"
          style={{
            height: totalHeight,
            width: totalWidth,
          }}
        >
          <div
            className="sticky top-0 z-30 border-b bg-white dark:bg-neutral-950"
            style={{
              height: setting.headerHeight,
              width: "100%",
              borderColor: "var(--calendar-grid-border)",
            }}
          >
            <div
              className="sticky left-0 z-40 flex h-full items-center justify-center border-r bg-white text-xs font-medium uppercase tracking-wide text-muted-foreground dark:bg-neutral-950"
              style={{
                width: setting.indexWidth,
                borderColor: "var(--calendar-grid-border)",
              }}
            >
              Time
            </div>
            {visibleColumns.map((virtualColumn) => {
              const staffMember = staff[virtualColumn.index]

              if (!staffMember) {
                return null
              }

              return (
                <div
                  key={virtualColumn.key}
                  className="absolute top-0 flex h-full flex-col items-center justify-center border-r bg-white px-3 dark:bg-neutral-950"
                  style={{
                    left: 0,
                    width: virtualColumn.size,
                    borderColor: "var(--calendar-grid-border)",
                    transform: `translateX(${virtualColumn.start}px)`,
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span className="bg-primary/15 text-primary flex size-9 items-center justify-center rounded-full text-sm font-semibold">
                      {staffMember.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">
                        {staffMember.name}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {staffMember.shifts.length
                          ? "Working schedule"
                          : "No schedule"}
                      </p>
                    </div>
                  </div>
                  <StaffServiceIndicator staff={staffMember} />
                </div>
              )
            })}
          </div>

          <div
            className="sticky left-0 z-20"
            style={{
              width: setting.indexWidth,
              height: rowsHeight,
              top: setting.headerHeight,
            }}
          >
            {visibleRows.map((virtualRow) => {
              const slot = slots[virtualRow.index]

              return (
                <div
                  key={virtualRow.key}
                  className="absolute left-0 flex items-center justify-center border-r border-b bg-white text-xs text-muted-foreground dark:bg-neutral-950"
                  style={{
                    width: setting.indexWidth,
                    height: virtualRow.size,
                    borderColor: "var(--calendar-grid-border)",
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  {convertMinutesToHourMinutes(slot, true)}
                </div>
              )
            })}
          </div>

          {visibleRows.map((virtualRow) =>
            visibleColumns.map((virtualColumn) => {
              return (
                <div
                  key={`${virtualRow.key}-${virtualColumn.key}`}
                  className="absolute border-r border-b"
                  style={{
                    width: virtualColumn.size,
                    height: virtualRow.size,
                    borderColor: "var(--calendar-grid-border)",
                    transform: `translateX(${virtualColumn.start}px) translateY(${
                      setting.headerHeight + virtualRow.start
                    }px)`,
                    background: "var(--calendar-cell-bg)",
                  }}
                />
              )
            })
          )}

          {visibleColumns.map((virtualColumn) => {
            const staffMember = staff[virtualColumn.index]

            if (!staffMember) {
              return null
            }

            const bookingServices = useCalendarStore
              .getState()
              ? getBookingServicesByStaffAndDate(
                  useCalendarStore.getState(),
                  staffMember.id
                )
              : []

            return (
              <div
                key={`bookings-${virtualColumn.key}`}
                className="absolute"
                style={{
                  left: 0,
                  top: setting.headerHeight,
                  width: virtualColumn.size,
                  height: 0,
                  transform: `translateX(${virtualColumn.start}px)`,
                }}
              >
                {bookingServices.map((bookingService) => (
                  <BookingCard
                    key={bookingService.id}
                    bookingService={bookingService}
                    bookingServices={bookingServices}
                    staff={staffMember}
                    staffIndex={virtualColumn.index}
                    staffList={staff}
                  />
                ))}
              </div>
            )
          })}

          {currentTimeTop && (
            <div
              className="bg-primary pointer-events-none absolute z-20 h-px"
              style={{
                top: currentTimeTop,
                left: setting.indexWidth,
                width: totalWidth - setting.indexWidth,
              }}
            >
              <span className="bg-primary text-primary-foreground absolute -top-2 -left-14 rounded px-1.5 py-0.5 text-[10px] shadow">
                Now
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
