import { BadRequestException } from '@nestjs/common';
import {
  PRODUCT_STATUSES,
  type CreateProductInput,
  type ProductStatus,
  type UpdateProductInput,
} from './products.types.js';

const MAX_DESCRIPTION_LENGTH = 1000;
const MAX_PRICE = 99999999.99;
const MAX_STOCK = 2147483647;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readNombre(body: Record<string, unknown>): string {
  const value = body.nombre;

  if (typeof value !== 'string') {
    throw new BadRequestException('El nombre es obligatorio.');
  }

  const nombre = value.trim();

  if (!nombre) {
    throw new BadRequestException('El nombre es obligatorio.');
  }

  if (nombre.length > 150) {
    throw new BadRequestException('El nombre no puede superar 150 caracteres.');
  }

  return nombre;
}

function readDescripcion(body: Record<string, unknown>): string {
  const value = body.descripcion;

  if (value === undefined || value === null) {
    return '';
  }

  if (typeof value !== 'string') {
    throw new BadRequestException('La descripción no es válida.');
  }

  const descripcion = value.trim();

  if (descripcion.length > MAX_DESCRIPTION_LENGTH) {
    throw new BadRequestException(
      `La descripción no puede superar ${MAX_DESCRIPTION_LENGTH} caracteres.`,
    );
  }

  return descripcion;
}

function toNumber(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value === 'string') {
    const text = value.trim();

    if (!text) {
      return null;
    }

    const parsed = Number(text);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function readPrecio(body: Record<string, unknown>): number {
  const value = body.precio;

  if (value === undefined || value === null || value === '') {
    throw new BadRequestException('El precio es obligatorio.');
  }

  const precio = toNumber(value);

  if (precio === null) {
    throw new BadRequestException(
      'El precio debe ser un número válido.',
    );
  }

  if (precio < 0) {
    throw new BadRequestException('El precio no puede ser negativo.');
  }

  if (precio > MAX_PRICE) {
    throw new BadRequestException(
      'El precio no puede superar Q 99,999,999.99.',
    );
  }

  return Math.round(precio * 100) / 100;
}

function readProveedorId(body: Record<string, unknown>): number | null {
  const value = body.id_proveedor;

  if (value === undefined || value === null || value === '') {
    return null;
  }

  const id = toNumber(value);

  if (id === null || !Number.isInteger(id) || id <= 0) {
    throw new BadRequestException(
      'El proveedor seleccionado no es válido.',
    );
  }

  return id;
}

function readStock(body: Record<string, unknown>): number {
  const value = body.stock;

  if (value === undefined || value === null || value === '') {
    throw new BadRequestException('Las existencias son obligatorias.');
  }

  const stock = toNumber(value);

  if (stock === null || !Number.isInteger(stock)) {
    throw new BadRequestException(
      'Las existencias deben ser un número entero válido.',
    );
  }

  if (stock < 0) {
    throw new BadRequestException(
      'Las existencias no pueden ser negativas.',
    );
  }

  if (stock > MAX_STOCK) {
    throw new BadRequestException(
      'Las existencias superan el límite permitido.',
    );
  }

  return stock;
}

function parseEstado(value: unknown): ProductStatus {
  if (value === undefined) {
    return 'ACTIVO';
  }

  if (
    typeof value !== 'string' ||
    !PRODUCT_STATUSES.includes(value as ProductStatus)
  ) {
    throw new BadRequestException('El estado debe ser ACTIVO o INACTIVO.');
  }

  return value as ProductStatus;
}

export function parseCreateProduct(value: unknown): CreateProductInput {
  if (!isRecord(value)) {
    throw new BadRequestException('Los datos del producto no son válidos.');
  }

  return {
    nombre: readNombre(value),
    descripcion: readDescripcion(value),
    precio: readPrecio(value),
    stock: readStock(value),
    estado: parseEstado(value.estado),
    id_proveedor: readProveedorId(value),
  };
}

export function parseUpdateProduct(value: unknown): UpdateProductInput {
  if (!isRecord(value)) {
    throw new BadRequestException('Los datos del producto no son válidos.');
  }

  return {
    nombre: readNombre(value),
    descripcion: readDescripcion(value),
    precio: readPrecio(value),
    stock: readStock(value),
    id_proveedor: readProveedorId(value),
  };
}

export function parseEstadoInput(value: unknown): ProductStatus {
  if (!isRecord(value)) {
    throw new BadRequestException('El estado no es válido.');
  }

  const estado = value.estado;

  if (
    typeof estado !== 'string' ||
    !PRODUCT_STATUSES.includes(estado as ProductStatus)
  ) {
    throw new BadRequestException('El estado debe ser ACTIVO o INACTIVO.');
  }

  return estado as ProductStatus;
}
