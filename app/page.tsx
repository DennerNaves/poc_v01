"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import { OperationalSidebar } from "@/components/operational-sidebar"
import { AlertsPanel, AlertsToggleButton } from "@/components/alerts-panel"
import { mockFronts, mockAlerts } from "@/lib/mock-data"

const OperationsMap = dynamic(
  () => import("@/components/operations-map").then((mod) => mod.OperationsMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-card/70">
        <div className="text-muted-foreground">Carregando mapa...</div>
      </div>
    ),
  }
)

export default function Page() {
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null)
  const [isLeftSidebarCollapsed, setIsLeftSidebarCollapsed] = useState(false)
  const [isAlertsPanelOpen, setIsAlertsPanelOpen] = useState(true)
  const [alerts, setAlerts] = useState(mockAlerts)

  const criticalCount = alerts.filter((a) => a.type === "critico").length

  const handleDismissAlert = (alertId: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== alertId))
  }

  const handleReleaseVehicle = (alertId: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== alertId))
  }

  return (
    <div className="relative h-screen overflow-hidden bg-background">
      <div className="absolute inset-0">
        <OperationsMap
          fronts={mockFronts}
          selectedVehicleId={selectedVehicleId}
          onSelectVehicle={setSelectedVehicleId}
          leftOverlayWidth={isLeftSidebarCollapsed ? 88 : 340}
          rightOverlayWidth={isAlertsPanelOpen ? 340 : 0}
        />
      </div>

      <div className="pointer-events-none absolute inset-0 z-[1100]">
        <OperationalSidebar
          fronts={mockFronts}
          selectedVehicleId={selectedVehicleId}
          onSelectVehicle={setSelectedVehicleId}
          isCollapsed={isLeftSidebarCollapsed}
          onToggleCollapse={() => setIsLeftSidebarCollapsed((prev) => !prev)}
          className="pointer-events-auto absolute left-4 top-4 bottom-4"
        />

        <AlertsPanel
          alerts={alerts}
          isOpen={isAlertsPanelOpen}
          onClose={() => setIsAlertsPanelOpen(false)}
          onDismissAlert={handleDismissAlert}
          onReleaseVehicle={handleReleaseVehicle}
          className="pointer-events-auto absolute right-4 top-4 bottom-4"
        />

        {!isAlertsPanelOpen && (
          <AlertsToggleButton
            alertCount={alerts.length}
            criticalCount={criticalCount}
            onClick={() => setIsAlertsPanelOpen(true)}
          />
        )}
      </div>
    </div>
  )
}
