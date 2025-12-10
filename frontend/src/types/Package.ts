export type PackageStatus = "CREATED" | "EN_TRANSITO" | "ENTREGADO";

export interface PackageData {
  id: string;
  recipientName: string;
  address: string;
  status: PackageStatus;
  createdAt: string;
  updatedAt?: string;
  estimatedDelivery?: string;
  currentLocation?: string;
}

export interface TrackingEvent {
  id: string;
  packageId: string;
  status: PackageStatus;
  location?: string;
  notes?: string;
  timestamp: string;
}

// DTOs para la API
export interface CreatePackageRequest {
  recipientName: string;
  address: string;
}

export interface UpdateStatusRequest {
  status: PackageStatus;
  location?: string;
  notes?: string;
}
