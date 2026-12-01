import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SuppliersRepository } from '../suppliers/suppliers.repository.js';
import { ProductsRepository } from './products.repository.js';
import type { ProductRow, PublicProduct } from './products.types.js';
import {
  parseCreateProduct,
  parseEstadoInput,
  parseUpdateProduct,
} from './products.validation.js';

@Injectable()
export class ProductsService {
  constructor(
    private readonly repository: ProductsRepository,
    private readonly suppliers: SuppliersRepository,
  ) {}

  async list(): Promise<PublicProduct[]> {
    const products = await this.repository.findAll();
    return products.map((product) => this.toPublicProduct(product));
  }

  findOne(id: number): Promise<PublicProduct> {
    return this.findByIdOrFail(id);
  }

  async create(payload: unknown): Promise<PublicProduct> {
    const input = parseCreateProduct(payload);
    await this.assertSupplierAssignable(input.id_proveedor);

    const id = await this.repository.create(input);

    return this.findByIdOrFail(id);
  }

  async update(id: number, payload: unknown): Promise<PublicProduct> {
    const input = parseUpdateProduct(payload);
    await this.findByIdOrFail(id);
    await this.assertSupplierAssignable(input.id_proveedor);

    await this.repository.update(id, input);

    return this.findByIdOrFail(id);
  }

  async setStatus(id: number, payload: unknown): Promise<PublicProduct> {
    const estado = parseEstadoInput(payload);
    await this.findByIdOrFail(id);

    const updated = await this.repository.updateStatus(id, estado);

    if (!updated) {
      throw new NotFoundException('El producto no existe.');
    }

    return this.findByIdOrFail(id);
  }

  async remove(id: number): Promise<void> {
    const removed = await this.repository.remove(id);

    if (!removed) {
      throw new NotFoundException('El producto no existe.');
    }
  }

  private async assertSupplierAssignable(
    id: number | null,
  ): Promise<void> {
    if (id === null) {
      return;
    }

    const supplier = await this.suppliers.findById(id);

    if (!supplier) {
      throw new BadRequestException(
        'El proveedor seleccionado no existe.',
      );
    }

    if (supplier.estado !== 'ACTIVO') {
      throw new BadRequestException(
        'El proveedor seleccionado está inactivo.',
      );
    }
  }

  private async findByIdOrFail(id: number): Promise<PublicProduct> {
    const product = await this.repository.findById(id);

    if (!product) {
      throw new NotFoundException('El producto no existe.');
    }

    return this.toPublicProduct(product);
  }

  private toPublicProduct(product: ProductRow): PublicProduct {
    return {
      id_producto: product.id_producto,
      nombre: product.nombre,
      descripcion: product.descripcion ?? '',
      precio: Number(product.precio),
      stock: product.stock,
      fecha_creacion: product.fecha_creacion,
      estado: product.estado,
      id_proveedor:
        product.id_proveedor === null ? null : Number(product.id_proveedor),
      proveedor_nombre: product.proveedor_nombre ?? null,
    };
  }
}
