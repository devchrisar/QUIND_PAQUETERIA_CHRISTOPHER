export interface PackageData {
  id?: string;
  recipientName: string;
  address: string;
  status: "CREADO" | "EN_TRANSITO" | "ENTREGADO";
  createdAt?: string;
}
