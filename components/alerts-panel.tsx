"use client"

import { Bell, AlertTriangle, ChevronRight, Settings, X, XCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import type { OperationalAlert } from "@/lib/types"

interface AlertsPanelProps {
  alerts: OperationalAlert[]
  isOpen: boolean
  onClose: () => void
  onDismissAlert?: (alertId: string) => void
  onReleaseVehicle?: (alertId: string) => void
  className?: string
}

export function AlertsPanel({
  alerts,
  isOpen,
  onClose,
  onDismissAlert,
  onReleaseVehicle,
  className,
}: AlertsPanelProps) {
  const criticalAlerts = alerts.filter((a) => a.type === "critico")
  const warningAlerts = alerts.filter((a) => a.type === "atencao")
  const sortedAlerts = [...criticalAlerts, ...warningAlerts]

  if (!isOpen) return null

  return (
    <div className={cn("relative flex w-[340px] shrink-0 overflow-hidden rounded-[28px] border border-white/10 bg-card/82 shadow-[0_24px_80px_rgba(2,6,23,0.42)] backdrop-blur-xl", className)}>
      <div className="flex h-full flex-col">
        <div className="border-b border-white/10 bg-white/[0.03] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-2">
              <Bell className="h-5 w-5 text-foreground" />
            </div>
            <div>
              <h2 className="font-semibold uppercase tracking-[0.18em] text-foreground">Notificacoes</h2>
              <p className="text-xs text-muted-foreground">Fila operacional priorizada por severidade</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="absolute right-5 top-5 rounded-full p-1.5 transition-colors hover:bg-white/10"
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 border-b border-white/10 p-4">
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-3">
            <div className="mb-1 flex items-center gap-2 text-red-300">
              <div className="h-2.5 w-2.5 rounded-full bg-red-400" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em]">Criticos</span>
            </div>
            <div className="text-2xl font-semibold text-white">{criticalAlerts.length}</div>
          </div>
          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-3">
            <div className="mb-1 flex items-center gap-2 text-amber-300">
              <div className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em]">Atencao</span>
            </div>
            <div className="text-2xl font-semibold text-white">{warningAlerts.length}</div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-3">
            {sortedAlerts.map((alert) => (
              <AlertCard
                key={alert.id}
                alert={alert}
                onDismiss={() => onDismissAlert?.(alert.id)}
                onRelease={() => onReleaseVehicle?.(alert.id)}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 bg-white/[0.03] p-4">
          <span className="text-sm text-muted-foreground">Total: {alerts.length} alertas</span>
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-primary text-sm font-bold text-primary-foreground">
            {alerts.length}
          </div>
        </div>
      </div>
    </div>
  )
}

interface AlertCardProps {
  alert: OperationalAlert
  onDismiss: () => void
  onRelease: () => void
}

function AlertCard({ alert, onDismiss, onRelease }: AlertCardProps) {
  const isCritical = alert.type === "critico"

  return (
    <div
      className={cn(
        "rounded-[22px] border p-4 shadow-[0_16px_32px_rgba(0,0,0,0.16)]",
        isCritical
          ? "border-red-500/20 bg-gradient-to-br from-red-500/12 to-red-950/20"
          : "border-amber-500/20 bg-gradient-to-br from-amber-500/12 to-amber-950/20"
      )}
    >
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={onDismiss}
            className={cn(
              "rounded-full p-1.5 transition-colors",
              isCritical ? "hover:bg-red-200/10" : "hover:bg-amber-200/10"
            )}
          >
            <XCircle className={cn("h-4 w-4", isCritical ? "text-red-400" : "text-amber-400")} />
          </button>
          <button
            className={cn(
              "rounded-full p-1.5 transition-colors",
              isCritical ? "hover:bg-red-200/10" : "hover:bg-amber-200/10"
            )}
          >
            <Settings className={cn("h-4 w-4", isCritical ? "text-red-400" : "text-amber-400")} />
          </button>
        </div>

        {alert.canRelease && (
          <button
            onClick={onRelease}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors",
              isCritical ? "bg-red-500 hover:bg-red-600 text-white" : "bg-amber-500 hover:bg-amber-600 text-slate-950"
            )}
          >
            Liberar
          </button>
        )}
      </div>

      <div className="mb-1 flex items-start gap-2">
        <AlertTriangle className={cn("mt-0.5 h-4 w-4 flex-shrink-0", isCritical ? "text-red-400" : "text-amber-400")} />
        <span className={cn("text-sm font-bold tracking-wide", isCritical ? "text-red-100" : "text-amber-100")}>
          {alert.title}
        </span>
      </div>

      <p className={cn("mb-3 ml-6 text-xs leading-5", isCritical ? "text-red-200/80" : "text-amber-200/80")}>
        {alert.description}
      </p>

      {alert.location && (
        <p className={cn("mb-1 ml-6 text-xs", isCritical ? "text-red-300/80" : "text-amber-300/80")}>
          <span className="font-medium">LOCAL:</span> {alert.location}
        </p>
      )}

      <p className={cn("ml-6 text-xs", isCritical ? "text-red-400/80" : "text-amber-400/80")}>
        <span className="font-medium">NOTIFICADO EM:</span> {alert.timestamp}
      </p>
    </div>
  )
}

interface AlertsToggleButtonProps {
  alertCount: number
  criticalCount: number
  onClick: () => void
}

export function AlertsToggleButton({ alertCount, criticalCount, onClick }: AlertsToggleButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "pointer-events-auto absolute right-4 top-4 z-[1200] flex items-center gap-2 rounded-2xl border border-white/10 px-4 py-3 shadow-[0_20px_50px_rgba(0,0,0,0.3)] backdrop-blur-xl transition-all",
        criticalCount > 0 ? "bg-red-500/90 text-white hover:bg-red-500" : "bg-amber-500/90 text-white hover:bg-amber-500"
      )}
    >
      <Bell className="h-5 w-5" />
      <span className="font-semibold">Alertas</span>
      <div className="rounded-full bg-white/20 px-2 py-0.5 text-sm font-bold">{alertCount}</div>
      <ChevronRight className="h-4 w-4" />
    </button>
  )
}
