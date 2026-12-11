import { describe, expect, it } from 'vitest';
import {
  validateEmail,
  validateLoginForm,
  validateLoginPassword,
  validateName,
  validateRegisterForm,
  validateRegisterPassword,
} from './validation';

describe('validation', () => {
  it('validates names at trimmed length boundaries', () => {
    expect(validateName(' ')).not.toBeNull();
    expect(validateName('A')).not.toBeNull();
    expect(validateName('AB')).toBeNull();
    expect(validateName('A'.repeat(50))).toBeNull();
    expect(validateName('A'.repeat(51))).not.toBeNull();
    expect(validateName('  Ada  ')).toBeNull();
  });

  it('validates pragmatic email rules', () => {
    expect(validateEmail(' ')).not.toBeNull();
    expect(validateEmail('person@example.com')).toBeNull();
    expect(validateEmail('person@example')).not.toBeNull();
    expect(validateEmail('person @example.com')).not.toBeNull();
    expect(validateEmail(`a${'b'.repeat(253)}@x.com`)).not.toBeNull();
    expect(validateEmail(' person@example.com ')).toBeNull();
  });

  it('validates register passwords', () => {
    expect(validateRegisterPassword('')).not.toBeNull();
    expect(validateRegisterPassword('Abc1234')).not.toBeNull();
    expect(validateRegisterPassword('Abcdefgh')).not.toBeNull();
    expect(validateRegisterPassword('12345678')).not.toBeNull();
    expect(validateRegisterPassword('Abcd1234')).toBeNull();
    expect(validateRegisterPassword('é'.repeat(36) + 'A1')).not.toBeNull();
  });

  it('validates login passwords', () => {
    expect(validateLoginPassword('')).not.toBeNull();
    expect(validateLoginPassword('a'.repeat(72))).toBeNull();
    expect(validateLoginPassword('é'.repeat(37))).not.toBeNull();
  });

  it('returns only failing fields from form helpers', () => {
    expect(
      validateRegisterForm({ name: '', email: 'bad', password: 'weak' }),
    ).toEqual({
      name: 'Name is required.',
      email: 'Email must be a valid email address.',
      password: 'Password must be at least 8 characters.',
    });
    expect(validateLoginForm({ email: 'person@example.com', password: 'ok' })).toEqual({});
    expect(validateLoginForm({ email: '', password: '' })).toEqual({
      email: 'Email is required.',
      password: 'Password is required.',
    });
  });
});
