import 'reflect-metadata';
import { NodeEnvironment, validate } from './env.validation';

const validConfig = {
  MONGODB_URI: 'mongodb://localhost:27017/assessment',
  FRONTEND_URL: 'http://localhost:3000',
  JWT_SECRET: 'a'.repeat(32),
};

describe('environment validation', () => {
  it('accepts valid config and applies defaults', () => {
    const result = validate(validConfig);

    expect(result.NODE_ENV).toBe(NodeEnvironment.Development);
    expect(result.PORT).toBe(3001);
    expect(result.JWT_EXPIRES_IN_SECONDS).toBe(3600);
  });

  it.each([
    ['MONGODB_URI', { MONGODB_URI: '' }],
    ['FRONTEND_URL', { FRONTEND_URL: 'localhost:3000' }],
    ['JWT_SECRET', { JWT_SECRET: 'too-short' }],
    ['NODE_ENV', { NODE_ENV: 'staging' }],
    ['JWT_EXPIRES_IN_SECONDS', { JWT_EXPIRES_IN_SECONDS: 59 }],
    ['JWT_EXPIRES_IN_SECONDS', { JWT_EXPIRES_IN_SECONDS: 'not-a-number' }],
  ])('rejects invalid %s and names it in the error', (variable, override) => {
    expect(() => validate({ ...validConfig, ...override })).toThrow(variable);
  });
});
