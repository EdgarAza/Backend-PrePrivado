import type { RowDataPacket } from 'mysql2/promise';

export const SUPPLIER_STATUSES = ['ACTIVO', 'INACTIVO'] as const;

export type SupplierStatus = (typeof SUPPLIER_STATUSES)[number];

export interface SupplierRow extends RowDataPacket {
  id_proveedor: number;
  nombre: string;
  telefono: string | null;
  correo: string | null;
  direccion: string | null;
  estado: SupplierStatus;
}

export interface PublicSupplier {
  id_proveedor: number;
  nombre: string;
  telefono: string;
  correo: string;
  direccion: string;
  estado: SupplierStatus;
}

export interface CreateSupplierInput {
  nombre: string;
  telefono: string;
  correo: string;
  direccion: string;
  estado: SupplierStatus;
}

export interface UpdateSupplierInput {
  nombre: string;
  telefono: string;
  correo: string;
  direccion: string;
}
