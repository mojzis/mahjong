import { describe, it, expect } from 'vitest';
import { getScatteredConfig, getScatteredSymbolCount } from './scatteredConfig';

describe('getScatteredConfig', () => {
  it('level 1 returns correct config', () => {
    const config = getScatteredConfig(1);
    expect(config.areaW).toBe(7);
    expect(config.areaH).toBe(5);
    expect(config.maxZ).toBe(3);
    expect(config.target).toBe(42);
  });

  it('level 30+ caps at max dimensions', () => {
    const config = getScatteredConfig(30);
    expect(config.areaW).toBe(14);
    expect(config.areaH).toBe(10);
    expect(config.maxZ).toBe(6);
    expect(config.target).toBe(156);
  });

  it('higher levels have larger targets', () => {
    const level5 = getScatteredConfig(5);
    const level15 = getScatteredConfig(15);
    const level25 = getScatteredConfig(25);

    expect(level15.target).toBeGreaterThan(level5.target);
    expect(level25.target).toBeGreaterThan(level15.target);
  });

  it('target is always divisible by 3', () => {
    for (let level = 1; level <= 30; level++) {
      const config = getScatteredConfig(level);
      expect(config.target % 3).toBe(0);
    }
  });
});

describe('getScatteredSymbolCount', () => {
  it('level 1 returns 10 symbols', () => {
    expect(getScatteredSymbolCount(1)).toBe(10);
  });

  it('symbol count scales correctly', () => {
    expect(getScatteredSymbolCount(1)).toBe(10);
    expect(getScatteredSymbolCount(5)).toBe(14);
    expect(getScatteredSymbolCount(8)).toBe(16);
    expect(getScatteredSymbolCount(11)).toBe(18);
    expect(getScatteredSymbolCount(15)).toBe(22);
    expect(getScatteredSymbolCount(20)).toBe(26);
    expect(getScatteredSymbolCount(30)).toBe(30);
  });
});
