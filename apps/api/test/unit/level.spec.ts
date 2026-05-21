import { calculateLevel, DEFAULT_LEVELS } from '@edupulse/shared';

describe('calculateLevel', () => {
  it('returns Bronze for 0 coins', () => {
    const { current, next, progress, coinsToNext } = calculateLevel(0);
    expect(current.name).toBe('Bronze');
    expect(next?.name).toBe('Silver');
    expect(progress).toBe(0);
    expect(coinsToNext).toBe(100);
  });

  it('returns Silver for 100 coins (exact threshold)', () => {
    const { current, next } = calculateLevel(100);
    expect(current.name).toBe('Silver');
    expect(next?.name).toBe('Gold');
  });

  it('returns Gold for 300 coins', () => {
    const { current, progress, coinsToNext } = calculateLevel(300);
    expect(current.name).toBe('Gold');
    expect(progress).toBe(0);
    expect(coinsToNext).toBe(300);
  });

  it('returns Gold at 50% progress (450 coins)', () => {
    const { current, progress } = calculateLevel(450);
    expect(current.name).toBe('Gold');
    expect(progress).toBe(50);
  });

  it('returns Legend for 2000+ coins (max)', () => {
    const { current, next, progress, coinsToNext } = calculateLevel(2500);
    expect(current.name).toBe('Legend');
    expect(next).toBeNull();
    expect(progress).toBe(100);
    expect(coinsToNext).toBe(0);
  });

  it('has 6 default levels', () => {
    expect(DEFAULT_LEVELS).toHaveLength(6);
  });

  it('level minCoins is monotonically increasing', () => {
    for (let i = 1; i < DEFAULT_LEVELS.length; i++) {
      expect(DEFAULT_LEVELS[i]!.minCoins).toBeGreaterThan(DEFAULT_LEVELS[i - 1]!.minCoins);
    }
  });
});
