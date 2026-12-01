import { ConflictException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import type { SuppliersRepository } from './suppliers.repository.js';
import { SuppliersService } from './suppliers.service.js';
import type { SupplierRow } from './suppliers.types.js';

const supplier: SupplierRow = {
  id_proveedor: 1,
  nombre: 'Distribuidora Central',
  telefono: '5555-1234',
  correo: 'ventas@proveedor.com',
  direccion: 'Zona 1',
  estado: 'ACTIVO',
} as SupplierRow;

function createRepository(
  overrides: Partial<SuppliersRepository> = {},
): SuppliersRepository {
  return {
    findAll: vi.fn().mockResolvedValue([supplier]),
    findById: vi.fn().mockResolvedValue(supplier),
    create: vi.fn().mockResolvedValue(1),
    update: vi.fn().mockResolvedValue(undefined),
    updateStatus: vi.fn().mockResolvedValue(true),
    countProducts: vi.fn().mockResolvedValue(0),
    remove: vi.fn().mockResolvedValue(true),
    ...overrides,
  } as unknown as SuppliersRepository;
}

describe('SuppliersService', () => {
  it('maps empty optional columns to empty strings', async () => {
    const repository = createRepository({
      findAll: vi.fn().mockResolvedValue([
        {
          ...supplier,
          telefono: null,
          correo: null,
          direccion: null,
        },
      ]),
    });

    const service = new SuppliersService(repository);

    await expect(service.list()).resolves.toEqual([
      {
        id_proveedor: 1,
        nombre: 'Distribuidora Central',
        telefono: '',
        correo: '',
        direccion: '',
        estado: 'ACTIVO',
      },
    ]);
  });

  it('blocks deleting a supplier with associated products', async () => {
    const remove = vi.fn().mockResolvedValue(true);
    const repository = createRepository({
      countProducts: vi.fn().mockResolvedValue(2),
      remove,
    });

    const service = new SuppliersService(repository);

    await expect(service.remove(1)).rejects.toBeInstanceOf(ConflictException);
    await expect(service.remove(1)).rejects.toThrow(
      'No se puede eliminar el proveedor porque tiene productos asociados. Reasigna primero sus productos.',
    );
    expect(remove).not.toHaveBeenCalled();
  });

  it('deletes a supplier without associated products', async () => {
    const remove = vi.fn().mockResolvedValue(true);
    const repository = createRepository({ remove });

    const service = new SuppliersService(repository);

    await service.remove(1);

    expect(remove).toHaveBeenCalledWith(1);
  });

  it('reports a missing supplier before deleting', async () => {
    const repository = createRepository({
      findById: vi.fn().mockResolvedValue(null),
    });

    const service = new SuppliersService(repository);

    await expect(service.remove(99)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('reports a missing supplier when changing status', async () => {
    const repository = createRepository({
      findById: vi.fn().mockResolvedValue(null),
    });

    const service = new SuppliersService(repository);

    await expect(
      service.setStatus(99, { estado: 'INACTIVO' }),
    ).rejects.toThrow('El proveedor no existe.');
  });
});
