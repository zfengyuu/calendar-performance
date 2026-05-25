import { useMemo, useRef, useState } from "react"
import Draggable from "react-draggable"
import { Resizable } from "re-resizable"
import { AlertTriangle, GripHorizontal } from "lucide-react"

import {
  bookingStateLabels,
  getBookingServiceColorByState,
} from "@/features/calendar/lib/booking"
import {
  clampMinutes,
  convertMinutesToHourMinutes,
  generateSnap,
  getHeight,
  getTop,
} from "@/features/calendar/lib/time"
import {
  getBookingServiceLayout,
  useCalendarStore,
} from "@/features/calendar/store"
import type { BookingService, Staff } from "@/features/calendar/types"

const DAY_START = 360
const DAY_END = 1320
const MIN_RESIZE_SLOT = 1

type BookingCardProps = {
  bookingService: BookingService
  bookingServices: BookingService[]
  staff: Staff
  staffIndex: number
  staffList: Staff[]
}

export function BookingCard({
  bookingService,
  bookingServices,
  staff,
  staffIndex,
  staffList,
}: BookingCardProps) {
  const nodeRef = useRef<HTMLDivElement | null>(null)
  const setting = useCalendarStore((state) => state.setting)
  const service = useCalendarStore((state) =>
    state.serviceMapping.get(bookingService.serviceId)
  )
  const selectedBookingId = useCalendarStore((state) => state.selectedBookingId)
  const selectBooking = useCalendarStore((state) => state.selectBooking)
  const moveBookingService = useCalendarStore(
    (state) => state.moveBookingService
  )
  const resizeBookingService = useCalendarStore(
    (state) => state.resizeBookingService
  )
  const layout = getBookingServiceLayout(bookingServices, bookingService)
  const booking = bookingService.booking
  const isSelected = selectedBookingId === bookingService.bookingId
  const [isDragging, setIsDragging] = useState(false)
  const [isResizing, setIsResizing] = useState(false)
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 })
  const [dragBeginAt, setDragBeginAt] = useState(bookingService.beginAt)
  const [dragStaffName, setDragStaffName] = useState(staff.name)
  const [resizeDuration, setResizeDuration] = useState(bookingService.duration)
  const isCanDoService = staff.serviceStaffs.some(
    (staffService) => staffService.serviceId === bookingService.serviceId
  )

  const top = getTop({
    minutes: bookingService.beginAt,
    offset: DAY_START,
    slotInterval: setting.slotInterval,
    rowHeight: setting.rowHeight,
  })
  const height = getHeight({
    duration: bookingService.duration,
    slotInterval: setting.slotInterval,
    rowHeight: setting.rowHeight,
  })
  const maxTop = getTop({
    minutes: DAY_END,
    offset: DAY_START,
    slotInterval: setting.slotInterval,
    rowHeight: setting.rowHeight,
  })
  const width = `${100 / Math.max(1, layout.length)}%`
  const left = `${(layout.index * 100) / Math.max(1, layout.length)}%`
  const maxBeginAt = DAY_END - bookingService.duration
  const maxDuration = Math.min(
    setting.maxServiceDuration,
    DAY_END - bookingService.beginAt
  )
  const minDuration = setting.slotInterval * MIN_RESIZE_SLOT
  const snapY = useMemo(
    () =>
      generateSnap({
        start: 5,
        end: setting.maxServiceDuration,
        slotInterval: setting.slotInterval,
        rowHeight: setting.rowHeight,
        gap: 5,
      }),
    [setting.maxServiceDuration, setting.rowHeight, setting.slotInterval]
  )
  const background =
    booking?.type === "block"
      ? "repeating-linear-gradient(135deg, #525252, #525252 6px, #737373 6px, #737373 12px)"
      : service?.color || getBookingServiceColorByState(bookingService.state)
  const displayBeginAt = isDragging ? dragBeginAt : bookingService.beginAt
  const displayDuration = isResizing ? resizeDuration : bookingService.duration

  function getPreviewBeginAt(deltaY: number) {
    const nextBeginAt =
      (deltaY * setting.slotInterval) / setting.rowHeight +
      bookingService.beginAt

    return clampMinutes(nextBeginAt, DAY_START, maxBeginAt)
  }

  function getPreviewStaff(deltaX: number) {
    const moveIndex = Math.round(deltaX / setting.columnWidth)
    const nextIndex = Math.min(
      staffList.length - 1,
      Math.max(0, staffIndex + moveIndex)
    )

    return staffList[nextIndex] ?? staff
  }

  return (
    <Draggable
      axis="both"
      bounds={{
        top: 0 - top,
        left: 0 - staffIndex * setting.columnWidth,
        bottom: maxTop - (top + height),
        right: (staffList.length - staffIndex - 1) * setting.columnWidth,
      }}
      disabled={isResizing}
      grid={[setting.columnWidth, (5 * setting.rowHeight) / setting.slotInterval]}
      nodeRef={nodeRef}
      position={dragPosition}
      onDrag={(_, data) => {
        setIsDragging(true)
        setDragPosition({ x: data.x, y: data.y })
        setDragBeginAt(getPreviewBeginAt(data.y))
        setDragStaffName(getPreviewStaff(data.x).name)
      }}
      onStop={(_, data) => {
        if (!isDragging && data.x === 0 && data.y === 0) {
          selectBooking(bookingService.bookingId)
          return
        }

        const nextStaff = getPreviewStaff(data.x)
        const nextBeginAt = Math.round(getPreviewBeginAt(data.y))

        setIsDragging(false)
        setDragPosition({ x: 0, y: 0 })
        setDragStaffName(nextStaff.name)

        if (
          nextBeginAt !== bookingService.beginAt ||
          nextStaff.id !== bookingService.staffId
        ) {
          moveBookingService({
            bookingServiceId: bookingService.id,
            staffId: nextStaff.id,
            beginAt: nextBeginAt,
          })
        }
      }}
    >
      <div
        ref={nodeRef}
        className="absolute px-0.5 text-left"
        style={{
          top,
          height,
          left: isDragging ? 0 : left,
          width: isDragging ? "100%" : width,
          zIndex: isDragging || isResizing ? 25 : 5,
        }}
      >
        <Resizable
          enable={{
            top: false,
            right: false,
            bottom: true,
            left: false,
            topRight: false,
            bottomRight: false,
            bottomLeft: false,
            topLeft: false,
          }}
          maxHeight={getHeight({
            duration: maxDuration,
            slotInterval: setting.slotInterval,
            rowHeight: setting.rowHeight,
          })}
          minHeight={getHeight({
            duration: minDuration,
            slotInterval: setting.slotInterval,
            rowHeight: setting.rowHeight,
          })}
          onResizeStart={(event) => {
            event.preventDefault()
            event.stopPropagation()
            setIsResizing(true)
          }}
          onResize={(event, _direction, _elementRef, delta) => {
            event.preventDefault()
            event.stopPropagation()
            const nextDuration =
              (delta.height * setting.slotInterval) / setting.rowHeight +
              bookingService.duration
            setResizeDuration(clampMinutes(nextDuration, minDuration, maxDuration))
          }}
          onResizeStop={(event, _direction, _elementRef, delta) => {
            event.preventDefault()
            event.stopPropagation()
            const nextDuration = Math.round(
              clampMinutes(
                (delta.height * setting.slotInterval) / setting.rowHeight +
                  bookingService.duration,
                minDuration,
                maxDuration
              )
            )

            setIsResizing(false)
            setResizeDuration(nextDuration)

            if (nextDuration !== bookingService.duration) {
              resizeBookingService({
                bookingServiceId: bookingService.id,
                duration: nextDuration,
              })
            }
          }}
          size={{
            width: "100%",
            height: isResizing
              ? getHeight({
                  duration: resizeDuration,
                  slotInterval: setting.slotInterval,
                  rowHeight: setting.rowHeight,
                })
              : height,
          }}
          snap={{ y: snapY }}
        >
          <div
            className="border-background/80 group flex h-full cursor-grab flex-col overflow-hidden rounded-md border p-2 text-xs text-neutral-950 shadow-sm transition active:cursor-grabbing"
            style={{
              background,
              outline: isSelected ? "2px solid var(--primary)" : undefined,
              boxShadow:
                isDragging || isResizing
                  ? "0 14px 30px rgb(0 0 0 / 0.22)"
                  : undefined,
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                selectBooking(bookingService.bookingId)
              }
            }}
          >
            <span className="flex items-center justify-between gap-2">
              <span className="font-medium">
                {convertMinutesToHourMinutes(displayBeginAt)} -{" "}
                {convertMinutesToHourMinutes(displayBeginAt + displayDuration)}
              </span>
              <GripHorizontal className="size-3 opacity-70" />
            </span>
            <span className="mt-1 block truncate text-sm font-semibold">
              {booking?.name || "Missing name"}
            </span>
            <span className="mt-0.5 block truncate uppercase">
              {booking?.type === "block" ? "Blocked time" : service?.name}
            </span>
            <span className="mt-1 flex min-w-0 items-center gap-1">
              {!isCanDoService && (
                <AlertTriangle className="size-3 flex-none text-amber-700" />
              )}
              <span className="truncate rounded bg-white/55 px-1.5 py-0.5 text-[10px] font-medium">
                {isDragging
                  ? dragStaffName
                  : bookingStateLabels[bookingService.state]}
              </span>
            </span>
          </div>
        </Resizable>
      </div>
    </Draggable>
  )
}
