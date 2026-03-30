"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { ChevronRight, CornerDownLeft, MoreHorizontal, Truck, Tractor, Waypoints } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Front, Vehicle } from "@/lib/types"
import { statusConfig } from "@/lib/types"

interface VehicleCardProps {
  vehicle: Vehicle
  fronts: Front[]
  isSelected: boolean
  onSelect: (id: string) => void
}

interface MenuPosition {
  top: number
  left: number
}

export function VehicleCard({ vehicle, fronts, isSelected, onSelect }: VehicleCardProps) {
  const config = statusConfig[vehicle.status]
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isMoveSubmenuOpen, setIsMoveSubmenuOpen] = useState(false)
  const [menuPosition, setMenuPosition] = useState<MenuPosition>({ top: 0, left: 0 })

  useEffect(() => {
    if (!isMenuOpen) return

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (
        menuRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return
      }
      setIsMenuOpen(false)
      setIsMoveSubmenuOpen(false)
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false)
        setIsMoveSubmenuOpen(false)
      }
    }

    window.addEventListener("mousedown", handlePointerDown)
    window.addEventListener("keydown", handleEscape)

    return () => {
      window.removeEventListener("mousedown", handlePointerDown)
      window.removeEventListener("keydown", handleEscape)
    }
  }, [isMenuOpen])

  const toggleMenu = () => {
    if (!triggerRef.current) return

    const rect = triggerRef.current.getBoundingClientRect()
    setMenuPosition({
      top: rect.bottom + 8,
      left: rect.right - 224,
    })
    setIsMenuOpen((prev) => !prev)
    setIsMoveSubmenuOpen(false)
  }

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(vehicle.id)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault()
            onSelect(vehicle.id)
          }
        }}
      className={cn(
        "w-full cursor-pointer rounded-2xl border p-3.5 text-left transition-all duration-200",
        "border-white/10 bg-black/10 hover:-translate-y-0.5 hover:bg-white/[0.06]",
        isSelected && "border-primary/50 bg-white/[0.09] shadow-[0_0_0_1px_rgba(107,255,178,0.2)]"
      )}
    >
      <div className="flex items-center justify-between gap-3">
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

      <div className="mt-2 flex items-center justify-between gap-3">
        <div className="text-sm text-muted-foreground">{vehicle.driverName}</div>
        <button
          ref={triggerRef}
          type="button"
          onMouseDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation()
            toggleMenu()
          }}
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
          aria-label="Opcoes do veiculo"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>{vehicle.capacity > 0 ? `Capacidade ${vehicle.capacity} t` : "Sem carga"}</span>
        <span>{vehicle.speed ?? 0} km/h</span>
      </div>
      </div>

      {isMenuOpen &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed z-[4000] w-56 rounded-2xl border border-white/10 bg-slate-950/96 p-1 shadow-[0_18px_40px_rgba(2,6,23,0.45)] backdrop-blur-xl"
            style={{ top: menuPosition.top, left: menuPosition.left }}
            onMouseLeave={() => setIsMoveSubmenuOpen(false)}
          >
            <button
              type="button"
              onMouseEnter={() => setIsMoveSubmenuOpen(true)}
              className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-slate-100 transition-colors hover:bg-white/8"
            >
              <Waypoints className="h-4 w-4 text-slate-300" />
              <span>Mover para frente</span>
              <ChevronRight className="ml-auto h-4 w-4 text-slate-400" />
            </button>

            <button
              type="button"
              className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-slate-100 transition-colors hover:bg-white/8"
            >
              <CornerDownLeft className="h-4 w-4 text-slate-300" />
              <span>Retornar ao CCO</span>
            </button>

            {isMoveSubmenuOpen && (
              <div className="absolute left-[calc(100%+8px)] top-0 w-44 rounded-2xl border border-white/10 bg-slate-950/96 p-1 shadow-[0_18px_40px_rgba(2,6,23,0.45)] backdrop-blur-xl">
                {fronts.map((front) => (
                  <button
                    key={front.id}
                    type="button"
                    className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-slate-100 transition-colors hover:bg-white/8"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: front.areaColor }}
                    />
                    <span>{front.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>,
          document.body
        )}
    </>
  )
}
