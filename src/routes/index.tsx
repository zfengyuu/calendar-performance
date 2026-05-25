import { createFileRoute } from "@tanstack/react-router"

import { IndexRouteComponent } from "@/routes/-index-route-component"

export const Route = createFileRoute("/")({
  component: IndexRouteComponent,
})
