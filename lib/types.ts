export type AlertType = "atencao" | "critico";

export interface OperationalAlert {
  id: string;
  type: AlertType;
  title: string;
  description: string;
  location?: string;
  vehicleId?: string;
  frontId?: string;
  timestamp: string;
  canRelease?: boolean;
}

export type VehicleStatus =
  | "carregado-transito"
  | "em-trabalho"
  | "ocioso-fila"
  | "transito-vazio"
  | "fora-operacao";

export type FrontStatus = "critica" | "atencao" | "estavel";

export interface Vehicle {
  id: string;
  identifier: string;
  driverName: string;
  capacity: number;
  status: VehicleStatus;
  type: "caminhao" | "trator";
  coordinates: [number, number]; // [lat, lng]
  speed?: number;
  lastUpdate?: string;
}

export interface Front {
  id: string;
  name: string;
  status: FrontStatus;
  vehicles: Vehicle[];
  areaColor: string;
  areaCoordinates: [number, number][]; // polygon coordinates
}

export const statusConfig: Record<
  VehicleStatus,
  {
    label: string;
    color: string;
    bgColor: string;
    borderColor: string;
    order: number;
  }
> = {
  "carregado-transito": {
    label: "Carregados em trânsito",
    color: "text-emerald-700",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-500",
    order: 1,
  },
  "em-trabalho": {
    label: "Em trabalho",
    color: "text-amber-700",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-500",
    order: 2,
  },
  "ocioso-fila": {
    label: "Ociosos em fila",
    color: "text-orange-700",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-500",
    order: 3,
  },
  "transito-vazio": {
    label: "Em trânsito vazio",
    color: "text-violet-700",
    bgColor: "bg-violet-50",
    borderColor: "border-violet-500",
    order: 4,
  },
  "fora-operacao": {
    label: "Fora de operação",
    color: "text-red-700",
    bgColor: "bg-red-50",
    borderColor: "border-red-500",
    order: 5,
  },
};

export const frontStatusConfig: Record<
  FrontStatus,
  { label: string; color: string; bgColor: string; dotColor: string }
> = {
  critica: {
    label: "Crítica",
    color: "text-red-700",
    bgColor: "bg-red-100",
    dotColor: "bg-red-500",
  },
  atencao: {
    label: "Atenção",
    color: "text-amber-700",
    bgColor: "bg-amber-100",
    dotColor: "bg-amber-500",
  },
  estavel: {
    label: "Estável",
    color: "text-emerald-700",
    bgColor: "bg-emerald-100",
    dotColor: "bg-emerald-500",
  },
};
