"use client"

import { Truck, Tractor } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Vehicle } from "@/lib/types"
import { statusConfig } from "@/lib/types"

interface VehicleCardProps {
  vehicle: Vehicle
  isSelected: boolean
  onSelect: (id: string) => void
}

export function VehicleCard({ vehicle, isSelected, onSelect }: VehicleCardProps) {
  const config = statusConfig[vehicle.status]

  return (
    <button
      onClick={() => onSelect(vehicle.id)}
      className={cn(
        "w-full cursor-pointer rounded-2xl border p-3.5 text-left transition-all duration-200",
        "border-white/10 bg-black/10 hover:-translate-y-0.5 hover:bg-white/[0.06]",
        isSelected && "border-primary/50 bg-white/[0.09] shadow-[0_0_0_1px_rgba(107,255,178,0.2)]"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {vehicle.type === "caminhao" ? (
            <Truck className={cn("h-4 w-4", config.color)} />
          ) : (
            <Tractor className={cn("h-4 w-4", config.color)} />
          )}
          <span className="text-sm font-semibold text-foreground">{vehicle.identifier}</span>
        </div>
        <span
          className={cn(
            "rounded-full border border-white/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em]",
            config.bgColor,
            config.color
          )}
        >
          {vehicle.type === "caminhao" ? "Caminhao" : "Trator"}
        </span>
      </div>
      <div className="mt-2 text-sm text-muted-foreground">{vehicle.driverName}</div>
      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>{vehicle.capacity > 0 ? `Capacidade ${vehicle.capacity} t` : "Sem carga"}</span>
        <span>{vehicle.speed ?? 0} km/h</span>
      </div>
    </button>
  )
}
