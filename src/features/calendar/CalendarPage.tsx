import { useEffect, useState } from "react"

import { CalendarGrid } from "@/features/calendar/components/CalendarGrid"
import { BookingDetailPanel } from "@/features/calendar/components/BookingDetailPanel"
import { CalendarToolbar } from "@/features/calendar/components/CalendarToolbar"
import { useCalendarStore } from "@/features/calendar/store"
import type { CalendarApiPayload } from "@/features/calendar/types"

type CalendarPageProps = {
  payload: CalendarApiPayload
}

export function CalendarPage({ payload }: CalendarPageProps) {
  const [showDetailPanel, setShowDetailPanel] = useState(false)
  const hydrateCalendarData = useCalendarStore(
    (state) => state.hydrateCalendarData
  )

  useEffect(() => {
    hydrateCalendarData(payload)
  }, [hydrateCalendarData, payload])

  return (
    <main className="bg-background text-foreground flex h-dvh flex-col overflow-hidden">
      <CalendarToolbar
        showDetailPanel={showDetailPanel}
        onToggleDetailPanel={() => setShowDetailPanel((show) => !show)}
      />
      <section className="flex min-h-0 flex-1">
        <CalendarGrid />
        {showDetailPanel && <BookingDetailPanel />}
      </section>
    </main>
  )
}
