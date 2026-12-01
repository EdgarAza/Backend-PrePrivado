import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import type {
  CreateProductInput,
  ProductRow,
  ProductStatus,
  UpdateProductInput,
} from './products.types.js';

const PUBLIC_FIELDS = `id_producto, nombre,
  COALESCE(descripcion, '') AS descripcion,
  precio, stock, fecha_creacion,
  COALESCE(estado, 'ACTIVO') AS estado`;

@Injectable()
export class ProductsRepository {
  constructor(private readonly database: DatabaseService) {}

  findAll(): Promise<ProductRow[]> {
    return this.database.select<ProductRow>(
      `SELECT ${PUBLIC_FIELDS}
       FROM productos
       ORDER BY id_producto DESC`,
    );
  }

  async findById(id: number): Promise<ProductRow | null> {
    const rows = await this.database.select<ProductRow>(
      `SELECT ${PUBLIC_FIELDS}
       FROM productos
       WHERE id_producto = ?`,
      [id],
    );

    return rows[0] ?? null;
  }

  async create(input: CreateProductInput): Promise<number> {
    const result = await this.database.mutate(
      `INSERT INTO productos (nombre, descripcion, precio, stock, estado)
       VALUES (?, ?, ?, ?, ?)`,
      [
        input.nombre,
        input.descripcion,
        input.precio,
        input.stock,
        input.estado,
      ],
    );

    return result.insertId;
  }

  async update(id: number, input: UpdateProductInput): Promise<void> {
    await this.database.mutate(
      `UPDATE productos
       SET nombre = ?, descripcion = ?, precio = ?, stock = ?
       WHERE id_producto = ?`,
      [input.nombre, input.descripcion, input.precio, input.stock, id],
    );
  }

  async updateStatus(id: number, estado: ProductStatus): Promise<boolean> {
    const result = await this.database.mutate(
      `UPDATE productos SET estado = ? WHERE id_producto = ?`,
      [estado, id],
    );

    return result.affectedRows > 0;
  }

  async remove(id: number): Promise<boolean> {
    const result = await this.database.mutate(
      `DELETE FROM productos WHERE id_producto = ?`,
      [id],
    );

    return result.affectedRows > 0;
  }
}
