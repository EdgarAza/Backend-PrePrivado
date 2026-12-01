import type { RowDataPacket } from 'mysql2/promise';

export const USER_STATUSES = ['ACTIVO', 'INACTIVO'] as const;

export type UserStatus = (typeof USER_STATUSES)[number];

export interface UserRow extends RowDataPacket {
  id_usuario: number;
  nombre: string;
  correo: string;
  password: string;
  fecha_creacion: string;
  estado: UserStatus;
}

export interface PublicUserRow extends RowDataPacket {
  id_usuario: number;
  nombre: string;
  correo: string;
  fecha_creacion: string;
  estado: UserStatus;
}

export interface PublicUser {
  id_usuario: number;
  nombre: string;
  correo: string;
  fecha_creacion: string;
  estado: UserStatus;
}

export interface CreateUserInput {
  nombre: string;
  correo: string;
  password: string;
  estado: UserStatus;
}

export interface UpdateUserInput {
  nombre: string;
  correo: string;
  password?: string;
}

export interface LoginInput {
  correo: string;
  password: string;
}
