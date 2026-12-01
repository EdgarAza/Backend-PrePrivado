import { BadRequestException } from '@nestjs/common';
import {
  USER_STATUSES,
  type CreateUserInput,
  type LoginInput,
  type UpdateUserInput,
  type UserStatus,
} from './users.types.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(
  body: Record<string, unknown>,
  field: string,
  label: string,
): string {
  const value = body[field];

  if (typeof value !== 'string') {
    throw new BadRequestException(`${label} es obligatorio.`);
  }

  return value.trim();
}

function validateNombre(nombre: string): string {
  if (!nombre) {
    throw new BadRequestException('El nombre es obligatorio.');
  }

  if (nombre.length < 2) {
    throw new BadRequestException(
      'El nombre debe tener al menos 2 caracteres.',
    );
  }

  if (nombre.length > 100) {
    throw new BadRequestException('El nombre no puede superar 100 caracteres.');
  }

  return nombre;
}

function validateCorreo(correo: string): string {
  const value = correo.toLowerCase();

  if (!value) {
    throw new BadRequestException('El correo es obligatorio.');
  }

  if (value.length > 150) {
    throw new BadRequestException(
      'El correo no puede superar 150 caracteres.',
    );
  }

  if (!EMAIL_PATTERN.test(value)) {
    throw new BadRequestException('El correo no es válido.');
  }

  return value;
}

function validatePassword(password: string): string {
  if (!password) {
    throw new BadRequestException('La contraseña es obligatoria.');
  }

  if (password.length < 6) {
    throw new BadRequestException(
      'La contraseña debe tener al menos 6 caracteres.',
    );
  }

  return password;
}

function parseEstado(value: unknown): UserStatus {
  if (value === undefined) {
    return 'ACTIVO';
  }

  if (
    typeof value !== 'string' ||
    !USER_STATUSES.includes(value as UserStatus)
  ) {
    throw new BadRequestException(
      'El estado debe ser ACTIVO o INACTIVO.',
    );
  }

  return value as UserStatus;
}

export function parseCreateUser(value: unknown): CreateUserInput {
  if (!isRecord(value)) {
    throw new BadRequestException('Los datos del usuario no son válidos.');
  }

  return {
    nombre: validateNombre(
      readString(value, 'nombre', 'El nombre'),
    ),
    correo: validateCorreo(readString(value, 'correo', 'El correo')),
    password: validatePassword(
      readString(value, 'password', 'La contraseña'),
    ),
    estado: parseEstado(value.estado),
  };
}

export function parseUpdateUser(value: unknown): UpdateUserInput {
  if (!isRecord(value)) {
    throw new BadRequestException('Los datos del usuario no son válidos.');
  }

  const passwordValue = value.password;

  if (
    passwordValue !== undefined &&
    typeof passwordValue !== 'string'
  ) {
    throw new BadRequestException('La contraseña no es válida.');
  }

  const password = passwordValue?.trim();

  return {
    nombre: validateNombre(
      readString(value, 'nombre', 'El nombre'),
    ),
    correo: validateCorreo(readString(value, 'correo', 'El correo')),
    ...(password ? { password: validatePassword(password) } : {}),
  };
}

export function parseLogin(value: unknown): LoginInput {
  if (!isRecord(value)) {
    throw new BadRequestException('Los datos de acceso no son válidos.');
  }

  return {
    correo: validateCorreo(readString(value, 'correo', 'El correo')),
    password: readString(value, 'password', 'La contraseña'),
  };
}

export function parseEstadoInput(value: unknown): UserStatus {
  if (!isRecord(value)) {
    throw new BadRequestException('El estado no es válido.');
  }

  const estado = value.estado;

  if (
    typeof estado !== 'string' ||
    !USER_STATUSES.includes(estado as UserStatus)
  ) {
    throw new BadRequestException('El estado debe ser ACTIVO o INACTIVO.');
  }

  return estado as UserStatus;
}
