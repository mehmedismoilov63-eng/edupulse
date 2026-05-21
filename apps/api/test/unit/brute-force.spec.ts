import { BruteForceService } from '../../src/modules/auth/brute-force.service';
import { ForbiddenException } from '@nestjs/common';

describe('BruteForceService', () => {
  let service: BruteForceService;
  const key = 'test:user@example.com:127.0.0.1';

  beforeEach(() => {
    service = new BruteForceService();
  });

  it('does not block initially', async () => {
    await expect(service.checkBeforeLogin(key)).resolves.not.toThrow();
  });

  it('records failures up to MAX_ATTEMPTS', async () => {
    for (let i = 0; i < 5; i++) {
      await service.recordFailure(key);
    }
    await expect(service.checkBeforeLogin(key)).rejects.toThrow(ForbiddenException);
  });

  it('resets counter on success', async () => {
    await service.recordFailure(key);
    await service.recordFailure(key);
    await service.recordSuccess(key);
    const status = service.getStatus(key);
    expect(status.attempts).toBe(0);
  });

  it('blocks for 15 minutes on first violation', async () => {
    for (let i = 0; i < 5; i++) {
      await service.recordFailure(key);
    }
    const status = service.getStatus(key);
    expect(status.blockedUntil).not.toBeNull();
    expect(status.blockLevel).toBe(1);
    const minutesUntil = Math.round(((status.blockedUntil ?? 0) - Date.now()) / 60_000);
    expect(minutesUntil).toBeGreaterThanOrEqual(14);
    expect(minutesUntil).toBeLessThanOrEqual(15);
  });

  it('throws with remaining minutes message', async () => {
    for (let i = 0; i < 5; i++) {
      await service.recordFailure(key);
    }
    await expect(service.checkBeforeLogin(key)).rejects.toThrow(/daqiqadan keyin/);
  });
});
