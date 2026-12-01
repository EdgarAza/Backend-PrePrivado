import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import type {
  CreateProductInput,
  ProductRow,
  ProductStatus,
  UpdateProductInput,
} from './products.types.js';

const PUBLIC_FIELDS = `p.id_producto, p.nombre,
  COALESCE(p.descripcion, '') AS descripcion,
  p.precio, p.stock, p.fecha_creacion,
  COALESCE(p.estado, 'ACTIVO') AS estado,
  p.id_proveedor,
  pr.nombre AS proveedor_nombre`;

@Injectable()
export class ProductsRepository {
  constructor(private readonly database: DatabaseService) {}

  findAll(): Promise<ProductRow[]> {
    return this.database.select<ProductRow>(
      `SELECT ${PUBLIC_FIELDS}
       FROM productos p
       LEFT JOIN proveedores pr ON pr.id_proveedor = p.id_proveedor
       ORDER BY p.id_producto DESC`,
    );
  }

  async findById(id: number): Promise<ProductRow | null> {
    const rows = await this.database.select<ProductRow>(
      `SELECT ${PUBLIC_FIELDS}
       FROM productos p
       LEFT JOIN proveedores pr ON pr.id_proveedor = p.id_proveedor
       WHERE p.id_producto = ?`,
      [id],
    );

    return rows[0] ?? null;
  }

  async create(input: CreateProductInput): Promise<number> {
    const result = await this.database.mutate(
      `INSERT INTO productos
         (nombre, descripcion, precio, stock, estado, id_proveedor)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        input.nombre,
        input.descripcion,
        input.precio,
        input.stock,
        input.estado,
        input.id_proveedor,
      ],
    );

    return result.insertId;
  }

  async update(id: number, input: UpdateProductInput): Promise<void> {
    await this.database.mutate(
      `UPDATE productos
       SET nombre = ?, descripcion = ?, precio = ?, stock = ?, id_proveedor = ?
       WHERE id_producto = ?`,
      [
        input.nombre,
        input.descripcion,
        input.precio,
        input.stock,
        input.id_proveedor,
        id,
      ],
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
