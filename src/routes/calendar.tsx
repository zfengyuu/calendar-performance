import { createFileRoute } from "@tanstack/react-router"

import { calendarQueryOptions } from "@/features/calendar/api"
import { CalendarRouteComponent } from "@/routes/-calendar-route-component"

export const Route = createFileRoute("/calendar")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(calendarQueryOptions()),
  component: CalendarRouteComponent,
})
