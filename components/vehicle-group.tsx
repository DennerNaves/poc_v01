"use client"

import { cn } from "@/lib/utils"
import type { Front, Vehicle, VehicleStatus } from "@/lib/types"
import { statusConfig } from "@/lib/types"
import { VehicleCard } from "./vehicle-card"

interface VehicleGroupProps {
  status: VehicleStatus
  vehicles: Vehicle[]
  fronts: Front[]
  selectedVehicleId: string | null
  onSelectVehicle: (id: string) => void
}

export function VehicleGroup({
  status,
  vehicles,
  fronts,
  selectedVehicleId,
  onSelectVehicle,
}: VehicleGroupProps) {
  const config = statusConfig[status]

  if (vehicles.length === 0) return null

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 px-1">
        <div className={cn("h-2 w-2 rounded-full", config.borderColor.replace("border-", "bg-"))} />
        <span className={cn("text-sm font-semibold", config.color)}>{config.label}</span>
        <span className="rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-muted-foreground">
          {vehicles.length}
        </span>
      </div>
      <div className="space-y-2">
        {vehicles.map((vehicle) => (
          <VehicleCard
            key={vehicle.id}
            vehicle={vehicle}
            fronts={fronts}
            isSelected={selectedVehicleId === vehicle.id}
            onSelect={onSelectVehicle}
          />
        ))}
      </div>
    </div>
  )
}
