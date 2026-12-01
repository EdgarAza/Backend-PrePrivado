import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class AuthService {
  constructor(private readonly users: UsersService) {}

  login(payload: unknown) {
    return this.users.authenticate(payload);
  }
}
