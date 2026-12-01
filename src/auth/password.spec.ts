import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from './password.js';

describe('password hashing', () => {
  it('stores a scrypt hash and validates the original password', () => {
    const stored = hashPassword('Charly2000');

    expect(stored).toMatch(/^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/);
    expect(verifyPassword('Charly2000', stored)).toBe(true);
  });

  it('rejects a different password or an invalid hash', () => {
    const stored = hashPassword('Charly2000');

    expect(verifyPassword('otra-clave', stored)).toBe(false);
    expect(verifyPassword('Charly2000', 'invalid')).toBe(false);
  });
});
