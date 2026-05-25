import { useLoaderData } from "@tanstack/react-router"

import { CalendarPage } from "@/features/calendar/CalendarPage"

export function CalendarRouteComponent() {
  const payload = useLoaderData({ from: "/calendar" })

  return <CalendarPage payload={payload} />
}
