"use client"

import { useEffect, useRef, useState } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import type { Front, Vehicle } from "@/lib/types"
import { statusConfig } from "@/lib/types"
import { Plus, Minus, PanelLeftClose, PanelLeftOpen } from "lucide-react"

const statusHexColors: Record<string, string> = {
  "carregado-transito": "#10b981",
  "em-trabalho": "#f59e0b",
  "ocioso-fila": "#f97316",
  "transito-vazio": "#8b5cf6",
  "fora-operacao": "#ef4444",
}

interface OperationsMapProps {
  fronts: Front[]
  selectedVehicleId: string | null
  onSelectVehicle: (id: string | null) => void
  leftOverlayWidth?: number
  rightOverlayWidth?: number
}

function createVehicleIcon(vehicle: Vehicle, isSelected: boolean): L.DivIcon {
  const color = statusHexColors[vehicle.status]
  const size = isSelected ? 40 : 32
  const borderWidth = isSelected ? 3 : 2
  const labelFontSize = isSelected ? 12 : 10

  const iconSvg =
    vehicle.type === "caminhao"
      ? `<svg xmlns="http://www.w3.org/2000/svg" width="${size * 0.45}" height="${size * 0.45}" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18h-2"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>`
      : `<svg xmlns="http://www.w3.org/2000/svg" width="${size * 0.45}" height="${size * 0.45}" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h9l1 7"/><path d="M4 11V4"/><path d="M8 10V4"/><path d="M18 5c-.6 0-1 .4-1 1v5.6"/><path d="m10 11 11 .9c.6 0 .9.5.8 1.1l-.8 5h-1"/><circle cx="7" cy="15" r=".5"/><circle cx="7" cy="15" r="5"/><path d="M16 18h-5"/><circle cx="18" cy="18" r="2"/></svg>`

  const html = `
    <div class="vehicle-marker-container" style="display:flex;flex-direction:column;align-items:center;gap:3px;pointer-events:auto;">
      <div style="width:${size}px;height:${size}px;background-color:${color};border:${borderWidth}px solid white;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 22px rgba(0,0,0,0.35);cursor:pointer;${isSelected ? "transform: scale(1.1);" : ""}">
        ${iconSvg}
      </div>
      <div style="background-color:rgba(2, 6, 23, 0.84);color:white;font-size:${labelFontSize}px;font-weight:700;padding:4px 8px;border-radius:999px;white-space:nowrap;box-shadow:0 10px 24px rgba(2, 6, 23, 0.28);letter-spacing:0.3px;border:1px solid rgba(255,255,255,0.1);">
        ${vehicle.identifier}
      </div>
    </div>
  `

  return L.divIcon({
    html,
    className: "custom-vehicle-marker",
    iconSize: [size + 40, size + 30],
    iconAnchor: [(size + 40) / 2, size / 2],
  })
}

function createPopupContent(vehicle: Vehicle, front: Front): string {
  const color = statusHexColors[vehicle.status]
  return `
    <div style="min-width:260px;font-family:system-ui,-apple-system,sans-serif;color:#e2e8f0;">
      <div style="display:flex;align-items:center;gap:12px;padding:14px 14px 12px 14px;background:linear-gradient(135deg, ${color}20 0%, rgba(15,23,42,0.94) 100%);border-bottom:1px solid rgba(255,255,255,0.08);margin:-14px -14px 12px -14px;">
        <div style="width:44px;height:44px;background:${color};border-radius:14px;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 24px ${color}35;">
          ${vehicle.type === "caminhao"
            ? `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18h-2"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>`
            : `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h9l1 7"/><path d="M4 11V4"/><path d="M8 10V4"/><path d="M18 5c-.6 0-1 .4-1 1v5.6"/><path d="m10 11 11 .9c.6 0 .9.5.8 1.1l-.8 5h-1"/><circle cx="7" cy="15" r=".5"/><circle cx="7" cy="15" r="5"/><path d="M16 18h-5"/><circle cx="18" cy="18" r="2"/></svg>`
          }
        </div>
        <div>
          <div style="font-weight:700;font-size:18px;letter-spacing:-0.03em;color:#f8fafc;">${vehicle.identifier}</div>
          <span style="font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;background:${color}24;color:${color};display:inline-block;margin-top:4px;">${statusConfig[vehicle.status].label}</span>
        </div>
        <button
          type="button"
          onclick="this.closest('.leaflet-popup')?.querySelector('.leaflet-popup-close-button')?.click()"
          style="margin-left:auto;display:flex;align-items:center;justify-content:center;width:32px;height:32px;border:none;border-radius:999px;background:rgba(255,255,255,0.06);color:#cbd5e1;cursor:pointer;"
          aria-label="Fechar"
        >
          &#10005;
        </button>
      </div>
      <div style="padding:2px 4px 2px 4px;font-size:13px;">
        <div style="display:grid;grid-template-columns:92px 1fr;gap:10px;margin-bottom:10px;align-items:center;"><span style="color:#94a3b8;">Motorista</span><span style="font-weight:600;color:#f8fafc;">${vehicle.driverName}</span></div>
        <div style="display:grid;grid-template-columns:92px 1fr;gap:10px;margin-bottom:10px;align-items:center;"><span style="color:#94a3b8;">Capacidade</span><span style="font-weight:600;color:#f8fafc;">${vehicle.capacity > 0 ? `${vehicle.capacity} ton` : "N/A"}</span></div>
        <div style="display:grid;grid-template-columns:92px 1fr;gap:10px;margin-bottom:10px;align-items:center;"><span style="color:#94a3b8;">Velocidade</span><span style="font-weight:600;color:#f8fafc;">${vehicle.speed} km/h</span></div>
        <div style="display:grid;grid-template-columns:92px 1fr;gap:10px;margin-bottom:12px;align-items:center;"><span style="color:#94a3b8;">Atualizacao</span><span style="font-weight:600;color:#f8fafc;">${vehicle.lastUpdate}</span></div>
        <div style="padding-top:12px;border-top:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;gap:8px;position:relative;">
          <div style="width:12px;height:12px;border-radius:4px;background:${front.areaColor};box-shadow:0 0 0 3px rgba(255,255,255,0.04);"></div>
          <span style="font-weight:600;color:#f8fafc;">${front.name}</span>
          <button
            type="button"
            onclick="event.stopPropagation(); const menu = this.nextElementSibling; if (menu) { menu.style.display = menu.style.display === 'block' ? 'none' : 'block'; }"
            style="margin-left:auto;display:flex;align-items:center;justify-content:center;width:28px;height:28px;border:1px solid rgba(255,255,255,0.08);border-radius:999px;background:rgba(255,255,255,0.06);color:#cbd5e1;cursor:pointer;"
            aria-label="Opcoes"
          >
            &#8226;&#8226;&#8226;
          </button>
          <div style="display:none;position:absolute;right:0;bottom:36px;width:220px;padding:4px;background:rgba(2,6,23,0.98);border:1px solid rgba(255,255,255,0.1);border-radius:16px;box-shadow:0 18px 40px rgba(2,6,23,0.45);z-index:9999;">
            <div style="position:relative;" onmouseenter="const sub = this.querySelector('[data-submenu]'); if (sub) sub.style.display = 'block';" onmouseleave="const sub = this.querySelector('[data-submenu]'); if (sub) sub.style.display = 'none';">
              <button type="button" style="width:100%;display:flex;align-items:center;gap:8px;padding:10px 12px;border:none;background:transparent;color:#f8fafc;border-radius:12px;cursor:pointer;text-align:left;">
                <span style="font-size:14px;">↗</span>
                <span>Mover para frente</span>
                <span style="margin-left:auto;color:#94a3b8;">›</span>
              </button>
              <div data-submenu style="display:none;position:absolute;right:calc(100% + 8px);top:0;width:170px;padding:4px;background:rgba(2,6,23,0.98);border:1px solid rgba(255,255,255,0.1);border-radius:16px;box-shadow:0 18px 40px rgba(2,6,23,0.45);">
                <button type="button" style="width:100%;display:flex;align-items:center;gap:8px;padding:10px 12px;border:none;background:transparent;color:#f8fafc;border-radius:12px;cursor:pointer;text-align:left;">
                  <span style="width:10px;height:10px;border-radius:999px;background:#0ea5e9;"></span>
                  <span>Frente 05</span>
                </button>
                <button type="button" style="width:100%;display:flex;align-items:center;gap:8px;padding:10px 12px;border:none;background:transparent;color:#f8fafc;border-radius:12px;cursor:pointer;text-align:left;">
                  <span style="width:10px;height:10px;border-radius:999px;background:#ec4899;"></span>
                  <span>Frente 02</span>
                </button>
                <button type="button" style="width:100%;display:flex;align-items:center;gap:8px;padding:10px 12px;border:none;background:transparent;color:#f8fafc;border-radius:12px;cursor:pointer;text-align:left;">
                  <span style="width:10px;height:10px;border-radius:999px;background:#06b6d4;"></span>
                  <span>Frente 08</span>
                </button>
                <button type="button" style="width:100%;display:flex;align-items:center;gap:8px;padding:10px 12px;border:none;background:transparent;color:#f8fafc;border-radius:12px;cursor:pointer;text-align:left;">
                  <span style="width:10px;height:10px;border-radius:999px;background:#a855f7;"></span>
                  <span>Frente 11</span>
                </button>
              </div>
            </div>
            <button type="button" style="width:100%;display:flex;align-items:center;gap:8px;padding:10px 12px;border:none;background:transparent;color:#f8fafc;border-radius:12px;cursor:pointer;text-align:left;">
              <span style="font-size:14px;">↩</span>
              <span>Retornar ao CCO</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `
}

export function OperationsMap({
  fronts,
  selectedVehicleId,
  onSelectVehicle,
  leftOverlayWidth = 0,
  rightOverlayWidth = 0,
}: OperationsMapProps) {
  const mapRef = useRef<L.Map | null>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const markersRef = useRef<Map<string, L.Marker>>(new Map())
  const polygonsRef = useRef<L.Polygon[]>([])
  const labelsRef = useRef<L.Marker[]>([])
  const [isMapReady, setIsMapReady] = useState(false)
  const [isLegendCollapsed, setIsLegendCollapsed] = useState(false)

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    const map = L.map(mapContainerRef.current, {
      center: [-20.58, -47.86],
      zoom: 10,
      zoomControl: false,
    })

    const tileLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      crossOrigin: true,
      maxZoom: 19,
      updateWhenIdle: false,
      keepBuffer: 2,
    })

    tileLayer.addTo(map)

    mapRef.current = map
    setIsMapReady(true)

    requestAnimationFrame(() => {
      map.invalidateSize()
    })

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize(false)
    })
    resizeObserver.observe(mapContainerRef.current)

    return () => {
      resizeObserver.disconnect()
      map.remove()
      mapRef.current = null
      setIsMapReady(false)
    }
  }, [])

  useEffect(() => {
    if (!mapRef.current || !isMapReady) return

    const timeoutId = window.setTimeout(() => {
      mapRef.current?.invalidateSize()
    }, 320)

    return () => window.clearTimeout(timeoutId)
  }, [isMapReady, leftOverlayWidth, rightOverlayWidth])

  useEffect(() => {
    if (!mapRef.current || !isMapReady) return

    const map = mapRef.current
    polygonsRef.current.forEach((p) => p.remove())
    polygonsRef.current = []
    labelsRef.current.forEach((l) => l.remove())
    labelsRef.current = []

    fronts.forEach((front) => {
      const polygon = L.polygon(front.areaCoordinates as L.LatLngExpression[], {
        color: front.areaColor,
        weight: 2,
        opacity: 0.85,
        fillColor: front.areaColor,
        fillOpacity: 0.18,
        smoothFactor: 1.5,
      }).addTo(map)

      polygonsRef.current.push(polygon)

      const center = polygon.getBounds().getCenter()
      const label = L.divIcon({
        html: `<div style="background:rgba(2, 6, 23, 0.78);border:1px solid ${front.areaColor};padding:6px 10px;border-radius:999px;font-size:12px;font-weight:700;color:white;white-space:nowrap;backdrop-filter:blur(10px);box-shadow:0 10px 22px rgba(0,0,0,0.22);">${front.name}</div>`,
        className: "front-label",
        iconSize: [110, 32],
        iconAnchor: [55, 16],
      })
      const labelMarker = L.marker(center, { icon: label, interactive: false }).addTo(map)
      labelsRef.current.push(labelMarker)
    })

    markersRef.current.forEach((marker) => marker.remove())
    markersRef.current.clear()

    fronts.forEach((front) => {
      front.vehicles.forEach((vehicle) => {
        const isSelected = vehicle.id === selectedVehicleId
        const marker = L.marker(vehicle.coordinates as L.LatLngExpression, {
          icon: createVehicleIcon(vehicle, isSelected),
          zIndexOffset: isSelected ? 1000 : 0,
        }).addTo(map)

        const popup = L.popup({
          closeOnClick: false,
          autoClose: false,
          closeButton: true,
          className: "vehicle-auto-popup",
          offset: [0, -20],
        }).setContent(createPopupContent(vehicle, front))

        marker.bindPopup(popup)

        marker.on("click", () => {
          onSelectVehicle(vehicle.id)
          marker.openPopup()
        })

        marker.on("popupclose", () => {
          if (selectedVehicleId === vehicle.id) {
            onSelectVehicle(null)
          }
        })

        markersRef.current.set(vehicle.id, marker)
      })
    })
  }, [fronts, isMapReady, onSelectVehicle])

  useEffect(() => {
    if (!mapRef.current || !selectedVehicleId || !isMapReady) return

    const vehicle = fronts.flatMap((f) => f.vehicles).find((v) => v.id === selectedVehicleId)
    if (!vehicle) return

    mapRef.current.setView(vehicle.coordinates as L.LatLngExpression, 11, {
      animate: true,
      duration: 0.5,
    })
    markersRef.current.get(selectedVehicleId)?.openPopup()
  }, [selectedVehicleId, fronts, isMapReady])

  const handleZoomIn = () => {
    mapRef.current?.zoomIn()
  }

  const handleZoomOut = () => {
    mapRef.current?.zoomOut()
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-card">
      <div ref={mapContainerRef} className="h-full w-full" />

      <div
        className="absolute bottom-24 z-[1000] flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-950/90 shadow-[0_12px_30px_rgba(15,23,42,0.35)] backdrop-blur-xl"
        style={{ right: `${Math.max(rightOverlayWidth + 24, 24)}px` }}
      >
        <button
          type="button"
          onClick={handleZoomIn}
          className="flex h-12 w-12 items-center justify-center text-white transition-colors hover:bg-white/10"
          aria-label="Aumentar zoom"
        >
          <Plus className="h-5 w-5" />
        </button>
        <div className="h-px bg-white/10" />
        <button
          type="button"
          onClick={handleZoomOut}
          className="flex h-12 w-12 items-center justify-center text-white transition-colors hover:bg-white/10"
          aria-label="Diminuir zoom"
        >
          <Minus className="h-5 w-5" />
        </button>
      </div>

      <div
        className="absolute bottom-6 z-[1000] overflow-hidden rounded-[24px] border border-white/10 bg-slate-950/84 shadow-[0_18px_40px_rgba(15,23,42,0.38)] backdrop-blur-xl transition-[left,width] duration-300"
        style={{ left: `${Math.max(leftOverlayWidth + 24, 24)}px` }}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
          {!isLegendCollapsed && (
            <div>
              <h4 className="text-sm font-semibold text-white">Legenda</h4>
              <p className="text-xs text-slate-300">Status dos veiculos e areas das frentes</p>
            </div>
          )}
          <button
            type="button"
            onClick={() => setIsLegendCollapsed((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-white transition-colors hover:bg-white/10"
            aria-label={isLegendCollapsed ? "Expandir legenda" : "Recolher legenda"}
          >
            {isLegendCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        {!isLegendCollapsed && (
          <div className="w-[280px] space-y-4 p-4">
            <div>
              <h5 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-200">
                Status dos veiculos
              </h5>
              <div className="space-y-2.5">
                {Object.entries(statusConfig).map(([key, config]) => (
                  <div key={key} className="flex items-center gap-3 text-sm">
                    <div className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: statusHexColors[key] }} />
                    <span className="text-slate-300">{config.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-white/10 pt-4">
              <h5 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-200">
                Areas das frentes
              </h5>
              <div className="space-y-2.5">
                {fronts.map((front) => (
                  <div key={front.id} className="flex items-center gap-3 text-sm">
                    <div className="h-3.5 w-3.5 rounded-md" style={{ backgroundColor: front.areaColor }} />
                    <span className="text-slate-300">{front.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx global>{`
        .custom-vehicle-marker {
          background: transparent !important;
          border: none !important;
        }
        .front-label {
          background: transparent !important;
          border: none !important;
        }
        .leaflet-container {
          background: #dbe7ef !important;
        }
        .leaflet-popup-pane {
          z-index: 900 !important;
        }
        .leaflet-popup {
          z-index: 950 !important;
        }
        .leaflet-tile-pane {
          opacity: 1 !important;
          visibility: visible !important;
        }
        .leaflet-tile {
          opacity: 1 !important;
          visibility: visible !important;
          filter: none !important;
          image-rendering: auto !important;
          mix-blend-mode: normal !important;
        }
        .leaflet-tile-loaded {
          opacity: 1 !important;
        }
        .vehicle-auto-popup .leaflet-popup-content-wrapper {
          background: rgba(2, 6, 23, 0.92) !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          border-radius: 22px !important;
          box-shadow: 0 18px 40px rgba(2, 6, 23, 0.35) !important;
          padding: 0 !important;
          overflow: visible !important;
          backdrop-filter: blur(18px) !important;
        }
        .vehicle-auto-popup .leaflet-popup-content {
          margin: 14px !important;
          overflow: visible !important;
        }
        .vehicle-auto-popup .leaflet-popup-tip {
          background: rgba(2, 6, 23, 0.92) !important;
          box-shadow: 0 18px 40px rgba(2, 6, 23, 0.35) !important;
        }
        .vehicle-auto-popup .leaflet-popup {
          overflow: visible !important;
        }
        .vehicle-auto-popup .leaflet-popup-close-button {
          color: #94a3b8 !important;
          font-size: 20px !important;
          padding: 10px !important;
          top: 2px !important;
          right: 2px !important;
          display: none !important;
        }
        .vehicle-auto-popup .leaflet-popup-close-button:hover {
          color: white !important;
        }
        .vehicle-auto-popup .leaflet-popup-tip-container {
          margin-top: -1px !important;
        }
      `}</style>
    </div>
  )
}
