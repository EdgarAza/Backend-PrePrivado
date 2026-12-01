import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import type { SuppliersRepository } from '../suppliers/suppliers.repository.js';
import type { SupplierStatus } from '../suppliers/suppliers.types.js';
import type { ProductsRepository } from './products.repository.js';
import { ProductsService } from './products.service.js';
import type { ProductRow } from './products.types.js';

const product: ProductRow = {
  id_producto: 7,
  nombre: 'Café molido',
  descripcion: 'Bolsa de 500 gramos',
  precio: '45.50',
  stock: 10,
  fecha_creacion: '2026-12-01 10:00:00',
  estado: 'ACTIVO',
  id_proveedor: null,
  proveedor_nombre: null,
} as ProductRow;

const payload = {
  nombre: 'Café molido',
  descripcion: 'Bolsa de 500 gramos',
  precio: 45.5,
  stock: 10,
};

function createService(options: {
  supplier?: { estado?: SupplierStatus } | null;
} = {}) {
  const repository = {
    findAll: vi.fn().mockResolvedValue([product]),
    findById: vi.fn().mockResolvedValue(product),
    create: vi.fn().mockResolvedValue(7),
    update: vi.fn().mockResolvedValue(undefined),
    updateStatus: vi.fn().mockResolvedValue(true),
    remove: vi.fn().mockResolvedValue(true),
  };

  const suppliers = {
    findById: vi.fn().mockResolvedValue(
      options.supplier === null
        ? null
        : {
            id_proveedor: 1,
            nombre: 'Distribuidora Central',
            telefono: '',
            correo: '',
            direccion: '',
            estado: 'ACTIVO',
            ...options.supplier,
          },
    ),
  };

  return {
    service: new ProductsService(
      repository as unknown as ProductsRepository,
      suppliers as unknown as SuppliersRepository,
    ),
    repository,
    suppliers,
  };
}

describe('ProductsService supplier integration', () => {
  it('creates a product without supplier', async () => {
    const { service, repository, suppliers } = createService();

    await service.create(payload);

    expect(suppliers.findById).not.toHaveBeenCalled();
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({ id_proveedor: null }),
    );
  });

  it('creates a product with an active supplier', async () => {
    const { service, repository, suppliers } = createService();

    await service.create({ ...payload, id_proveedor: 1 });

    expect(suppliers.findById).toHaveBeenCalledWith(1);
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({ id_proveedor: 1 }),
    );
  });

  it('rejects a supplier that does not exist', async () => {
    const { service } = createService({ supplier: null });

    await expect(
      service.create({ ...payload, id_proveedor: 99 }),
    ).rejects.toThrow('El proveedor seleccionado no existe.');
  });

  it('rejects an inactive supplier', async () => {
    const { service, repository } = createService({
      supplier: { estado: 'INACTIVO' },
    });

    await expect(
      service.create({ ...payload, id_proveedor: 1 }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('allows changing or removing the supplier on update', async () => {
    const { service, repository } = createService();

    await service.update(7, { ...payload, id_proveedor: 1 });
    expect(repository.update).toHaveBeenLastCalledWith(
      7,
      expect.objectContaining({ id_proveedor: 1 }),
    );

    await service.update(7, { ...payload, id_proveedor: null });
    expect(repository.update).toHaveBeenLastCalledWith(
      7,
      expect.objectContaining({ id_proveedor: null }),
    );
  });
});
