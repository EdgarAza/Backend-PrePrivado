import { BadRequestException } from '@nestjs/common';
import {
  SUPPLIER_STATUSES,
  type CreateSupplierInput,
  type SupplierStatus,
  type UpdateSupplierInput,
} from './suppliers.types.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LENGTH = 150;
const MAX_PHONE_LENGTH = 20;
const MAX_EMAIL_LENGTH = 150;
const MAX_ADDRESS_LENGTH = 255;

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

  if (nombre.length > MAX_NAME_LENGTH) {
    throw new BadRequestException(
      `El nombre no puede superar ${MAX_NAME_LENGTH} caracteres.`,
    );
  }

  return nombre;
}

function readOptionalString(
  body: Record<string, unknown>,
  field: string,
  label: string,
  maxLength: number,
): string {
  const value = body[field];

  if (value === undefined || value === null) {
    return '';
  }

  if (typeof value !== 'string') {
    throw new BadRequestException(`${label} no es válido.`);
  }

  const text = value.trim();

  if (text.length > maxLength) {
    throw new BadRequestException(
      `${label} no puede superar ${maxLength} caracteres.`,
    );
  }

  return text;
}

function readCorreo(body: Record<string, unknown>): string {
  const correo = readOptionalString(
    body,
    'correo',
    'El correo',
    MAX_EMAIL_LENGTH,
  ).toLowerCase();

  if (!correo) {
    return '';
  }

  if (!EMAIL_PATTERN.test(correo)) {
    throw new BadRequestException('El correo no es válido.');
  }

  return correo;
}

function parseEstado(value: unknown): SupplierStatus {
  if (value === undefined) {
    return 'ACTIVO';
  }

  if (
    typeof value !== 'string' ||
    !SUPPLIER_STATUSES.includes(value as SupplierStatus)
  ) {
    throw new BadRequestException('El estado debe ser ACTIVO o INACTIVO.');
  }

  return value as SupplierStatus;
}

export function parseCreateSupplier(value: unknown): CreateSupplierInput {
  if (!isRecord(value)) {
    throw new BadRequestException('Los datos del proveedor no son válidos.');
  }

  return {
    nombre: readNombre(value),
    telefono: readOptionalString(
      value,
      'telefono',
      'El teléfono',
      MAX_PHONE_LENGTH,
    ),
    correo: readCorreo(value),
    direccion: readOptionalString(
      value,
      'direccion',
      'La dirección',
      MAX_ADDRESS_LENGTH,
    ),
    estado: parseEstado(value.estado),
  };
}

export function parseUpdateSupplier(value: unknown): UpdateSupplierInput {
  if (!isRecord(value)) {
    throw new BadRequestException('Los datos del proveedor no son válidos.');
  }

  return {
    nombre: readNombre(value),
    telefono: readOptionalString(
      value,
      'telefono',
      'El teléfono',
      MAX_PHONE_LENGTH,
    ),
    correo: readCorreo(value),
    direccion: readOptionalString(
      value,
      'direccion',
      'La dirección',
      MAX_ADDRESS_LENGTH,
    ),
  };
}

export function parseEstadoInput(value: unknown): SupplierStatus {
  if (!isRecord(value)) {
    throw new BadRequestException('El estado no es válido.');
  }

  return parseEstado(value.estado);
}
