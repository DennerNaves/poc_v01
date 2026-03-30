"use client"

import { useMemo } from "react"
import { ChevronLeft, ChevronRight, CircleDot } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Front } from "@/lib/types"
import { frontStatusConfig } from "@/lib/types"
import { FrontCard } from "./front-card"

interface OperationalSidebarProps {
  fronts: Front[]
  selectedVehicleId: string | null
  onSelectVehicle: (id: string) => void
  isCollapsed: boolean
  onToggleCollapse: () => void
  className?: string
}

const frontStatusOrder = {
  critica: 1,
  atencao: 2,
  estavel: 3,
}

export function OperationalSidebar({
  fronts,
  selectedVehicleId,
  onSelectVehicle,
  isCollapsed,
  onToggleCollapse,
  className,
}: OperationalSidebarProps) {
  const sortedFronts = useMemo(() => {
    return [...fronts].sort(
      (a, b) => frontStatusOrder[a.status] - frontStatusOrder[b.status]
    )
  }, [fronts])

  const totalVehicles = fronts.reduce((acc, front) => acc + front.vehicles.length, 0)

  return (
    <aside
      className={cn(
        "flex max-h-[calc(100vh-2rem)] shrink-0 flex-col overflow-hidden rounded-[28px] border border-white/10 bg-sidebar/82 shadow-[0_24px_80px_rgba(2,6,23,0.42)] backdrop-blur-xl transition-[width] duration-300",
        isCollapsed ? "w-[88px]" : "w-[340px]",
        className
      )}
    >
      <div className={cn("border-b border-white/10", isCollapsed ? "p-3" : "p-5")}>
        <div className={cn("flex items-start", isCollapsed ? "justify-center" : "justify-between gap-3")}>
          {!isCollapsed && (
            <div>
              <div className="mb-2 inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-primary/90">
                Operacao em tempo real
              </div>
              <h2 className="text-xl font-semibold tracking-tight text-sidebar-foreground">
                Frentes Operacionais
              </h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {fronts.length} frentes • {totalVehicles} veiculos acompanhados com priorizacao por criticidade.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleCollapse}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-muted-foreground transition-colors hover:bg-white/10 hover:text-white"
            aria-label={isCollapsed ? "Expandir sidebar" : "Recolher sidebar"}
          >
            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div className={cn("flex-1 overflow-y-auto", isCollapsed ? "p-3" : "p-4")}>
        {isCollapsed ? (
          <div className="space-y-3">
            {sortedFronts.map((front) => {
              const status = frontStatusConfig[front.status]
              const isSelected = front.vehicles.some((vehicle) => vehicle.id === selectedVehicleId)

              return (
                <button
                  key={front.id}
                  type="button"
                  onClick={() => {
                    const firstVehicle = front.vehicles[0]
                    if (firstVehicle) onSelectVehicle(firstVehicle.id)
                  }}
                  className={cn(
                    "flex w-full flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-2 py-3 transition-colors hover:bg-white/[0.08]",
                    isSelected && "border-primary/50 bg-white/[0.1]"
                  )}
                  title={`${front.name} - ${front.vehicles.length} veiculos`}
                >
                  <div
                    className="h-3 w-3 rounded-full shadow-[0_0_16px_currentColor]"
                    style={{ backgroundColor: front.areaColor, color: front.areaColor }}
                  />
                  <CircleDot className={cn("h-4 w-4", status.color)} />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    {front.name.replace("Frente ", "")}
                  </span>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="space-y-4">
            {sortedFronts.map((front) => (
            <FrontCard
              key={front.id}
              front={front}
              fronts={fronts}
              selectedVehicleId={selectedVehicleId}
              onSelectVehicle={onSelectVehicle}
            />
            ))}
          </div>
        )}
      </div>
    </aside>
  )
}
