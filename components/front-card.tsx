"use client"

import { useState } from "react"
import { ChevronDown, ChevronRight, Truck } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Front, VehicleStatus } from "@/lib/types"
import { statusConfig, frontStatusConfig } from "@/lib/types"
import { VehicleGroup } from "./vehicle-group"

interface FrontCardProps {
  front: Front
  fronts: Front[]
  selectedVehicleId: string | null
  onSelectVehicle: (id: string) => void
}

export function FrontCard({ front, fronts, selectedVehicleId, onSelectVehicle }: FrontCardProps) {
  const [isExpanded, setIsExpanded] = useState(front.status === "critica")
  const frontConfig = frontStatusConfig[front.status]

  const vehiclesByStatus = front.vehicles.reduce(
    (acc, vehicle) => {
      if (!acc[vehicle.status]) {
        acc[vehicle.status] = []
      }
      acc[vehicle.status].push(vehicle)
      return acc
    },
    {} as Record<VehicleStatus, typeof front.vehicles>
  )

  const sortedStatuses = (Object.keys(vehiclesByStatus) as VehicleStatus[]).sort(
    (a, b) => statusConfig[a].order - statusConfig[b].order
  )

  const summary = sortedStatuses
    .map((status) => `${vehiclesByStatus[status].length} ${statusConfig[status].label.toLowerCase()}`)
    .slice(0, 3)
    .join(", ")

  return (
    <div
      className="overflow-hidden rounded-[24px] border border-white/10 bg-white/[0.03] shadow-[0_18px_40px_rgba(3,8,20,0.24)]"
      style={{
        boxShadow: `0 20px 50px ${front.areaColor}18`,
      }}
    >
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-start gap-3 p-5 text-left transition-colors hover:bg-white/[0.03]"
        style={{
          background: `linear-gradient(135deg, ${front.areaColor}20 0%, rgba(255,255,255,0.02) 100%)`,
        }}
      >
        <div className="mt-0.5">
          {isExpanded ? (
            <ChevronDown className="h-5 w-5" style={{ color: front.areaColor }} />
          ) : (
            <ChevronRight className="h-5 w-5" style={{ color: front.areaColor }} />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <div
                className="h-3.5 w-3.5 flex-shrink-0 rounded-full shadow-[0_0_18px_currentColor]"
                style={{ backgroundColor: front.areaColor, color: front.areaColor }}
              />
              <h3 className="font-semibold tracking-tight text-foreground">{front.name}</h3>
            </div>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]",
                frontConfig.bgColor,
                frontConfig.color
              )}
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", frontConfig.dotColor)} />
              {frontConfig.label}
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Truck className="h-4 w-4" />
            <span>{front.vehicles.length} veiculos</span>
          </div>
          {!isExpanded && (
            <p className="mt-2 truncate text-xs leading-5 text-muted-foreground">{summary}</p>
          )}
        </div>
      </button>

      {isExpanded && (
        <div
          className="border-t border-white/10 px-5 pb-5"
          style={{
            background: `linear-gradient(180deg, rgba(255,255,255,0.02) 0%, ${front.areaColor}10 100%)`,
          }}
        >
          <div className="space-y-4 pt-4">
            {sortedStatuses.map((status) => (
              <VehicleGroup
                key={status}
                status={status}
                vehicles={vehiclesByStatus[status]}
                fronts={fronts}
                selectedVehicleId={selectedVehicleId}
                onSelectVehicle={onSelectVehicle}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
