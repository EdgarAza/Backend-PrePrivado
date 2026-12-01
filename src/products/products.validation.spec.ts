import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import {
  parseCreateProduct,
  parseEstadoInput,
  parseUpdateProduct,
} from './products.validation.js';

const validProduct = {
  nombre: 'Café molido',
  descripcion: 'Bolsa de 500 gramos',
  precio: 45.5,
  stock: 12,
  estado: 'ACTIVO',
};

describe('products validation', () => {
  it('accepts a valid product and defaults missing fields', () => {
    expect(parseCreateProduct(validProduct)).toEqual({
      nombre: 'Café molido',
      descripcion: 'Bolsa de 500 gramos',
      precio: 45.5,
      stock: 12,
      estado: 'ACTIVO',
      id_proveedor: null,
    });

    expect(
      parseCreateProduct({
        nombre: 'Producto sin descripción ni estado',
        precio: '10.00',
        stock: '0',
      }),
    ).toEqual({
      nombre: 'Producto sin descripción ni estado',
      descripcion: '',
      precio: 10,
      stock: 0,
      estado: 'ACTIVO',
      id_proveedor: null,
    });
  });

  it('accepts a valid supplier and rejects invalid ones', () => {
    expect(
      parseCreateProduct({ ...validProduct, id_proveedor: '3' }),
    ).toMatchObject({ id_proveedor: 3 });

    expect(
      parseCreateProduct({ ...validProduct, id_proveedor: null }),
    ).toMatchObject({ id_proveedor: null });

    expect(() =>
      parseCreateProduct({ ...validProduct, id_proveedor: 0 }),
    ).toThrow('El proveedor seleccionado no es válido.');

    expect(() =>
      parseCreateProduct({ ...validProduct, id_proveedor: 'abc' }),
    ).toThrow('El proveedor seleccionado no es válido.');
  });

  it('rejects a missing name', () => {
    expect(() =>
      parseCreateProduct({ ...validProduct, nombre: '   ' }),
    ).toThrow(BadRequestException);
  });

  it('rejects negative or invalid prices', () => {
    expect(() =>
      parseCreateProduct({ ...validProduct, precio: -1 }),
    ).toThrow('El precio no puede ser negativo.');

    expect(() =>
      parseCreateProduct({ ...validProduct, precio: 'abc' }),
    ).toThrow('El precio debe ser un número válido.');

    expect(() =>
      parseCreateProduct({ ...validProduct, precio: 100000000 }),
    ).toThrow(BadRequestException);
  });

  it('rejects negative or decimal stock', () => {
    expect(() =>
      parseCreateProduct({ ...validProduct, stock: -5 }),
    ).toThrow('Las existencias no pueden ser negativas.');

    expect(() =>
      parseCreateProduct({ ...validProduct, stock: 2.5 }),
    ).toThrow('Las existencias deben ser un número entero válido.');
  });

  it('validates update payloads and status values', () => {
    expect(parseUpdateProduct(validProduct)).toEqual({
      nombre: 'Café molido',
      descripcion: 'Bolsa de 500 gramos',
      precio: 45.5,
      stock: 12,
      id_proveedor: null,
    });

    expect(parseEstadoInput({ estado: 'INACTIVO' })).toBe('INACTIVO');
    expect(() => parseEstadoInput({ estado: 'OTRO' })).toThrow(
      'El estado debe ser ACTIVO o INACTIVO.',
    );
  });
});
