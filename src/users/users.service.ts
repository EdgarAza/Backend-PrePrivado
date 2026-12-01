import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { hashPassword, verifyPassword } from '../auth/password.js';
import { UsersRepository } from './users.repository.js';
import type { PublicUser, PublicUserRow } from './users.types.js';
import {
  parseCreateUser,
  parseEstadoInput,
  parseLogin,
  parseUpdateUser,
} from './users.validation.js';

function isDuplicateEntry(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'ER_DUP_ENTRY'
  );
}

@Injectable()
export class UsersService {
  constructor(private readonly repository: UsersRepository) {}

  list(): Promise<PublicUserRow[]> {
    return this.repository.findAll();
  }

  async create(payload: unknown): Promise<PublicUser> {
    const input = parseCreateUser(payload);

    if (await this.repository.findByEmail(input.correo)) {
      throw new ConflictException('El correo ya está registrado.');
    }

    try {
      const id = await this.repository.create({
        ...input,
        password: hashPassword(input.password),
      });

      return this.findByIdOrFail(id);
    } catch (error) {
      if (isDuplicateEntry(error)) {
        throw new ConflictException('El correo ya está registrado.');
      }

      throw error;
    }
  }

  async update(id: number, payload: unknown): Promise<PublicUser> {
    const input = parseUpdateUser(payload);
    await this.findByIdOrFail(id);

    const existing = await this.repository.findByEmail(input.correo);

    if (existing && existing.id_usuario !== id) {
      throw new ConflictException('El correo ya está registrado.');
    }

    try {
      await this.repository.update(id, {
        ...input,
        ...(input.password ? { password: hashPassword(input.password) } : {}),
      });
    } catch (error) {
      if (isDuplicateEntry(error)) {
        throw new ConflictException('El correo ya está registrado.');
      }

      throw error;
    }

    return this.findByIdOrFail(id);
  }

  async setStatus(id: number, payload: unknown): Promise<PublicUser> {
    const estado = parseEstadoInput(payload);
    await this.findByIdOrFail(id);

    const updated = await this.repository.updateStatus(id, estado);

    if (!updated) {
      throw new NotFoundException('El usuario no existe.');
    }

    return this.findByIdOrFail(id);
  }

  async remove(id: number): Promise<void> {
    const removed = await this.repository.remove(id);

    if (!removed) {
      throw new NotFoundException('El usuario no existe.');
    }
  }

  async authenticate(payload: unknown): Promise<PublicUser> {
    const input = parseLogin(payload);
    const user = await this.repository.findByEmail(input.correo);

    if (!user || !verifyPassword(input.password, user.password)) {
      throw new UnauthorizedException('Correo o contraseña incorrectos.');
    }

    if (user.estado !== 'ACTIVO') {
      throw new UnauthorizedException('El usuario está inactivo.');
    }

    return this.toPublicUser(user);
  }

  private async findByIdOrFail(id: number): Promise<PublicUser> {
    const user = await this.repository.findById(id);

    if (!user) {
      throw new NotFoundException('El usuario no existe.');
    }

    return user;
  }

  private toPublicUser(user: PublicUserRow): PublicUser {
    return {
      id_usuario: user.id_usuario,
      nombre: user.nombre,
      correo: user.correo,
      fecha_creacion: user.fecha_creacion,
      estado: user.estado,
    };
  }
}
