import { describe, it, expect } from 'vitest';
import { getLevelConfig, getSymbolCount } from './levelConfig';

describe('getLevelConfig', () => {
  it('level 1 returns 4x4 grid with 2 layers', () => {
    const config = getLevelConfig(1);
    expect(config.cols).toBe(4);
    expect(config.rows).toBe(4);
    expect(config.layers).toBe(2);
    expect(config.targetTiles).toBe(30);
  });

  it('level 30+ caps at max dimensions', () => {
    const config = getLevelConfig(30);
    expect(config.cols).toBe(8);
    expect(config.rows).toBe(7);
    expect(config.layers).toBe(5);
    expect(config.targetTiles).toBe(120);
  });

  it('level 100 returns same as level 30', () => {
    const config100 = getLevelConfig(100);
    const config30 = getLevelConfig(30);
    expect(config100).toEqual(config30);
  });

  it('higher levels produce more target tiles', () => {
    const level5 = getLevelConfig(5);
    const level15 = getLevelConfig(15);
    const level25 = getLevelConfig(25);

    expect(level15.targetTiles).toBeGreaterThan(level5.targetTiles);
    expect(level25.targetTiles).toBeGreaterThan(level15.targetTiles);
  });

  it('all level boundaries are covered', () => {
    const boundaries = [1, 3, 4, 6, 7, 9, 10, 12, 13, 15, 16, 18, 19, 21, 22, 24, 25, 27, 28, 30];
    boundaries.forEach(level => {
      const config = getLevelConfig(level);
      expect(config.cols).toBeGreaterThanOrEqual(4);
      expect(config.rows).toBeGreaterThanOrEqual(4);
      expect(config.layers).toBeGreaterThanOrEqual(2);
      expect(config.targetTiles).toBeGreaterThanOrEqual(30);
    });
  });
});

describe('getSymbolCount', () => {
  it('level 1 returns 8 symbols', () => {
    expect(getSymbolCount(1)).toBe(8);
  });

  it('symbol count scales correctly', () => {
    expect(getSymbolCount(1)).toBe(8);
    expect(getSymbolCount(5)).toBe(10);
    expect(getSymbolCount(8)).toBe(12);
    expect(getSymbolCount(11)).toBe(14);
    expect(getSymbolCount(15)).toBe(16);
    expect(getSymbolCount(20)).toBe(20);
    expect(getSymbolCount(30)).toBe(24);
  });

  it('level 100 caps at 24 symbols', () => {
    expect(getSymbolCount(100)).toBe(24);
  });
});
