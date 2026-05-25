import {
  Clock3,
  Eye,
  EyeOff,
  Filter,
  Moon,
  Settings,
  Sun,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { useTheme } from "@/components/theme-provider"
import { useCalendarStore } from "@/features/calendar/store"
import type { StaffFilter } from "@/features/calendar/types"

const staffFilterLabels: Record<StaffFilter, string> = {
  all: "All staff",
  withWorkingSchedules: "Working",
  withBookings: "Booked",
}

type CalendarToolbarProps = {
  showDetailPanel: boolean
  onToggleDetailPanel: () => void
}

export function CalendarToolbar({
  showDetailPanel,
  onToggleDetailPanel,
}: CalendarToolbarProps) {
  const { theme, setTheme } = useTheme()
  const setting = useCalendarStore((state) => state.setting)
  const staffFilter = useCalendarStore((state) => state.staffFilter)
  const updateSetting = useCalendarStore((state) => state.updateSetting)
  const changeStaffFilter = useCalendarStore(
    (state) => state.changeStaffFilter
  )
  const isDark = theme === "dark"

  return (
    <header className="border-border bg-card sticky top-0 z-30 flex min-h-16 flex-wrap items-center gap-3 border-b px-4 py-3">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-lg font-semibold tracking-tight">
              Calendar Performance
            </h1>
            <span className="border-primary/25 bg-primary/10 text-primary rounded-full border px-2 py-0.5 text-xs font-semibold">
              Demo
            </span>
          </div>
          <p className="text-muted-foreground hidden text-xs md:block">
            Drag bookings across staff columns and resize duration locally.
          </p>
        </div>
      </div>

      <div className="flex flex-none items-center gap-2 overflow-x-auto">
        <label className="border-border bg-background flex h-8 items-center gap-2 rounded-lg border px-2 text-sm">
          <Filter className="text-muted-foreground size-4" />
          <select
            className="bg-transparent outline-none"
            value={staffFilter}
            onChange={(event) =>
              changeStaffFilter(event.target.value as StaffFilter)
            }
          >
            {Object.entries(staffFilterLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="border-border bg-background flex h-8 items-center gap-2 rounded-lg border px-2 text-sm">
          <Clock3 className="text-muted-foreground size-4" />
          <select
            className="bg-transparent outline-none"
            value={setting.slotInterval}
            onChange={(event) =>
              updateSetting({
                slotInterval: Number(event.target.value) as 15 | 30 | 60,
              })
            }
          >
            <option value={15}>15m</option>
            <option value={30}>30m</option>
            <option value={60}>60m</option>
          </select>
        </label>
        <Button
          aria-label="Toggle staff service indicator"
          variant={setting.showStaffServiceIndicator ? "default" : "outline"}
          onClick={() =>
            updateSetting({
              showStaffServiceIndicator: !setting.showStaffServiceIndicator,
            })
          }
        >
          <Settings className="size-4" />
          <span className="hidden sm:inline">Services</span>
        </Button>
        <Button
          aria-label="Toggle booking detail panel"
          size="icon"
          variant={showDetailPanel ? "default" : "outline"}
          onClick={onToggleDetailPanel}
        >
          {showDetailPanel ? (
            <EyeOff className="size-4" />
          ) : (
            <Eye className="size-4" />
          )}
        </Button>
        <Button
          aria-label="Toggle light and dark mode"
          size="icon"
          variant="outline"
          onClick={() => setTheme(isDark ? "light" : "dark")}
        >
          {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </Button>
      </div>
    </header>
  )
}
