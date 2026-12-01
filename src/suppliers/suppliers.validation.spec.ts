import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import {
  parseCreateSupplier,
  parseEstadoInput,
  parseUpdateSupplier,
} from './suppliers.validation.js';

const validSupplier = {
  nombre: 'Distribuidora Central',
  telefono: '5555-1234',
  correo: 'Ventas@Proveedor.com',
  direccion: 'Zona 1, Ciudad',
  estado: 'ACTIVO',
};

describe('suppliers validation', () => {
  it('accepts a valid supplier', () => {
    expect(parseCreateSupplier(validSupplier)).toEqual({
      nombre: 'Distribuidora Central',
      telefono: '5555-1234',
      correo: 'ventas@proveedor.com',
      direccion: 'Zona 1, Ciudad',
      estado: 'ACTIVO',
    });
  });

  it('defaults optional fields and estado', () => {
    expect(parseCreateSupplier({ nombre: 'Proveedor mínimo' })).toEqual({
      nombre: 'Proveedor mínimo',
      telefono: '',
      correo: '',
      direccion: '',
      estado: 'ACTIVO',
    });
  });

  it('requires a name', () => {
    expect(() => parseCreateSupplier({ nombre: '   ' })).toThrow(
      'El nombre es obligatorio.',
    );

    expect(() => parseCreateSupplier({})).toThrow(
      'El nombre es obligatorio.',
    );
  });

  it('validates the email only when provided', () => {
    expect(
      parseCreateSupplier({ ...validSupplier, correo: '' }),
    ).toMatchObject({ correo: '' });

    expect(() =>
      parseCreateSupplier({ ...validSupplier, correo: 'sin-arroba' }),
    ).toThrow('El correo no es válido.');
  });

  it('limits optional field lengths', () => {
    expect(() =>
      parseCreateSupplier({ ...validSupplier, telefono: '1'.repeat(21) }),
    ).toThrow(BadRequestException);

    expect(() =>
      parseCreateSupplier({ ...validSupplier, direccion: 'x'.repeat(256) }),
    ).toThrow(BadRequestException);
  });

  it('validates update payloads and status values', () => {
    expect(parseUpdateSupplier(validSupplier)).toEqual({
      nombre: 'Distribuidora Central',
      telefono: '5555-1234',
      correo: 'ventas@proveedor.com',
      direccion: 'Zona 1, Ciudad',
    });

    expect(parseEstadoInput({ estado: 'INACTIVO' })).toBe('INACTIVO');

    expect(() => parseEstadoInput({ estado: 'OTRO' })).toThrow(
      'El estado debe ser ACTIVO o INACTIVO.',
    );

    expect(() => parseCreateSupplier({ nombre: 'X', estado: 'OTRO' })).toThrow(
      'El estado debe ser ACTIVO o INACTIVO.',
    );
  });
});
