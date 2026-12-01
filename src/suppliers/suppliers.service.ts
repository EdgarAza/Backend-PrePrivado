import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SuppliersRepository } from './suppliers.repository.js';
import type { PublicSupplier, SupplierRow } from './suppliers.types.js';
import {
  parseCreateSupplier,
  parseEstadoInput,
  parseUpdateSupplier,
} from './suppliers.validation.js';

@Injectable()
export class SuppliersService {
  constructor(private readonly repository: SuppliersRepository) {}

  async list(): Promise<PublicSupplier[]> {
    const suppliers = await this.repository.findAll();
    return suppliers.map((supplier) => this.toPublicSupplier(supplier));
  }

  findOne(id: number): Promise<PublicSupplier> {
    return this.findByIdOrFail(id);
  }

  async create(payload: unknown): Promise<PublicSupplier> {
    const input = parseCreateSupplier(payload);
    const id = await this.repository.create(input);

    return this.findByIdOrFail(id);
  }

  async update(id: number, payload: unknown): Promise<PublicSupplier> {
    const input = parseUpdateSupplier(payload);
    await this.findByIdOrFail(id);

    await this.repository.update(id, input);

    return this.findByIdOrFail(id);
  }

  async setStatus(id: number, payload: unknown): Promise<PublicSupplier> {
    const estado = parseEstadoInput(payload);
    await this.findByIdOrFail(id);

    const updated = await this.repository.updateStatus(id, estado);

    if (!updated) {
      throw new NotFoundException('El proveedor no existe.');
    }

    return this.findByIdOrFail(id);
  }

  async remove(id: number): Promise<void> {
    await this.findByIdOrFail(id);

    const products = await this.repository.countProducts(id);

    if (products > 0) {
      throw new ConflictException(
        'No se puede eliminar el proveedor porque tiene productos asociados. Reasigna primero sus productos.',
      );
    }

    const removed = await this.repository.remove(id);

    if (!removed) {
      throw new NotFoundException('El proveedor no existe.');
    }
  }

  private async findByIdOrFail(id: number): Promise<PublicSupplier> {
    const supplier = await this.repository.findById(id);

    if (!supplier) {
      throw new NotFoundException('El proveedor no existe.');
    }

    return this.toPublicSupplier(supplier);
  }

  private toPublicSupplier(supplier: SupplierRow): PublicSupplier {
    return {
      id_proveedor: supplier.id_proveedor,
      nombre: supplier.nombre,
      telefono: supplier.telefono ?? '',
      correo: supplier.correo ?? '',
      direccion: supplier.direccion ?? '',
      estado: supplier.estado,
    };
  }
}
