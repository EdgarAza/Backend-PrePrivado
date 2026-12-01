import { Injectable } from '@nestjs/common';
import type { RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import type {
  CreateSupplierInput,
  SupplierRow,
  SupplierStatus,
  UpdateSupplierInput,
} from './suppliers.types.js';

const PUBLIC_FIELDS = `id_proveedor, nombre,
  COALESCE(telefono, '') AS telefono,
  COALESCE(correo, '') AS correo,
  COALESCE(direccion, '') AS direccion,
  COALESCE(estado, 'ACTIVO') AS estado`;

@Injectable()
export class SuppliersRepository {
  constructor(private readonly database: DatabaseService) {}

  findAll(): Promise<SupplierRow[]> {
    return this.database.select<SupplierRow>(
      `SELECT ${PUBLIC_FIELDS}
       FROM proveedores
       ORDER BY id_proveedor DESC`,
    );
  }

  async findById(id: number): Promise<SupplierRow | null> {
    const rows = await this.database.select<SupplierRow>(
      `SELECT ${PUBLIC_FIELDS}
       FROM proveedores
       WHERE id_proveedor = ?`,
      [id],
    );

    return rows[0] ?? null;
  }

  async create(input: CreateSupplierInput): Promise<number> {
    const result = await this.database.mutate(
      `INSERT INTO proveedores (nombre, telefono, correo, direccion, estado)
       VALUES (?, ?, ?, ?, ?)`,
      [
        input.nombre,
        input.telefono || null,
        input.correo || null,
        input.direccion || null,
        input.estado,
      ],
    );

    return result.insertId;
  }

  async update(id: number, input: UpdateSupplierInput): Promise<void> {
    await this.database.mutate(
      `UPDATE proveedores
       SET nombre = ?, telefono = ?, correo = ?, direccion = ?
       WHERE id_proveedor = ?`,
      [
        input.nombre,
        input.telefono || null,
        input.correo || null,
        input.direccion || null,
        id,
      ],
    );
  }

  async updateStatus(id: number, estado: SupplierStatus): Promise<boolean> {
    const result = await this.database.mutate(
      `UPDATE proveedores SET estado = ? WHERE id_proveedor = ?`,
      [estado, id],
    );

    return result.affectedRows > 0;
  }

  async countProducts(id: number): Promise<number> {
    const rows = await this.database.select<RowDataPacket & { total: number }>(
      `SELECT COUNT(*) AS total
       FROM productos
       WHERE id_proveedor = ?`,
      [id],
    );

    return Number(rows[0]?.total ?? 0);
  }

  async remove(id: number): Promise<boolean> {
    const result = await this.database.mutate(
      `DELETE FROM proveedores WHERE id_proveedor = ?`,
      [id],
    );

    return result.affectedRows > 0;
  }
}
