import type { RowDataPacket } from 'mysql2/promise';

export const PRODUCT_STATUSES = ['ACTIVO', 'INACTIVO'] as const;

export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export interface ProductRow extends RowDataPacket {
  id_producto: number;
  nombre: string;
  descripcion: string | null;
  precio: string;
  stock: number;
  fecha_creacion: string | null;
  estado: ProductStatus;
  id_proveedor: number | null;
  proveedor_nombre: string | null;
}

export interface PublicProduct {
  id_producto: number;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  fecha_creacion: string | null;
  estado: ProductStatus;
  id_proveedor: number | null;
  proveedor_nombre: string | null;
}

export interface CreateProductInput {
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  estado: ProductStatus;
  id_proveedor: number | null;
}

export interface UpdateProductInput {
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  id_proveedor: number | null;
}
