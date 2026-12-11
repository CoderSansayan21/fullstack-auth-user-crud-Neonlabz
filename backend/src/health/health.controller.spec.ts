import { ServiceUnavailableException } from '@nestjs/common';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('returns ok when the database is connected', () => {
    const controller = new HealthController({ readyState: 1 } as never);

    expect(controller.getHealth()).toEqual({ status: 'ok', database: 'up' });
  });

  it('throws 503 when the database is not connected', () => {
    const controller = new HealthController({ readyState: 0 } as never);

    expect(() => controller.getHealth()).toThrow(ServiceUnavailableException);
    try {
      controller.getHealth();
    } catch (error) {
      expect(error).toBeInstanceOf(ServiceUnavailableException);
      expect((error as ServiceUnavailableException).getStatus()).toBe(503);
      expect((error as ServiceUnavailableException).getResponse()).toEqual({
        status: 'error',
        database: 'down',
      });
    }
  });
});
