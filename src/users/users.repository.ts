import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import type {
  CreateUserInput,
  PublicUserRow,
  UpdateUserInput,
  UserRow,
  UserStatus,
} from './users.types.js';

const PUBLIC_FIELDS = 'id_usuario, nombre, correo, fecha_creacion, estado';

@Injectable()
export class UsersRepository {
  constructor(private readonly database: DatabaseService) {}

  findAll(): Promise<PublicUserRow[]> {
    return this.database.select<PublicUserRow>(
      `SELECT ${PUBLIC_FIELDS}
       FROM usuarios
       ORDER BY id_usuario DESC`,
    );
  }

  async findById(id: number): Promise<PublicUserRow | null> {
    const rows = await this.database.select<PublicUserRow>(
      `SELECT ${PUBLIC_FIELDS}
       FROM usuarios
       WHERE id_usuario = ?`,
      [id],
    );

    return rows[0] ?? null;
  }

  async findByEmail(correo: string): Promise<UserRow | null> {
    const rows = await this.database.select<UserRow>(
      `SELECT id_usuario, nombre, correo, password, fecha_creacion, estado
       FROM usuarios
       WHERE correo = ?
       LIMIT 1`,
      [correo],
    );

    return rows[0] ?? null;
  }

  async create(input: CreateUserInput): Promise<number> {
    const result = await this.database.mutate(
      `INSERT INTO usuarios (nombre, correo, password, estado)
       VALUES (?, ?, ?, ?)`,
      [input.nombre, input.correo, input.password, input.estado],
    );

    return result.insertId;
  }

  async update(id: number, input: UpdateUserInput): Promise<void> {
    if (input.password) {
      await this.database.mutate(
        `UPDATE usuarios
         SET nombre = ?, correo = ?, password = ?
         WHERE id_usuario = ?`,
        [input.nombre, input.correo, input.password, id],
      );
      return;
    }

    await this.database.mutate(
      `UPDATE usuarios
       SET nombre = ?, correo = ?
       WHERE id_usuario = ?`,
      [input.nombre, input.correo, id],
    );
  }

  async updateStatus(id: number, estado: UserStatus): Promise<boolean> {
    const result = await this.database.mutate(
      `UPDATE usuarios SET estado = ? WHERE id_usuario = ?`,
      [estado, id],
    );

    return result.affectedRows > 0;
  }

  async remove(id: number): Promise<boolean> {
    const result = await this.database.mutate(
      `DELETE FROM usuarios WHERE id_usuario = ?`,
      [id],
    );

    return result.affectedRows > 0;
  }
}
