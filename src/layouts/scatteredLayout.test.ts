import { describe, it, expect } from 'vitest';
import { generateScatteredLayout } from './scatteredLayout';
import { getScatteredConfig } from '../config/scatteredConfig';

describe('generateScatteredLayout', () => {
  it('produces tile count divisible by 3 and reasonable size', () => {
    for (let level = 1; level <= 10; level++) {
      const layout = generateScatteredLayout(level);
      const config = getScatteredConfig(level);

      // Must be divisible by 3
      expect(layout.length % 3).toBe(0);
      // Should have a reasonable number of tiles (at least 30% of target)
      expect(layout.length).toBeGreaterThanOrEqual(config.target * 0.3);
    }
  });

  it('tile count is always multiple of 3', () => {
    for (let level = 1; level <= 15; level++) {
      const layout = generateScatteredLayout(level);
      expect(layout.length % 3).toBe(0);
    }
  });

  it('all positions are snapped to 0.5 units', () => {
    const layout = generateScatteredLayout(10);
    layout.forEach(tile => {
      expect(tile.col * 2 % 1).toBe(0);
      expect(tile.row * 2 % 1).toBe(0);
    });
  });

  it('no duplicate positions', () => {
    const layout = generateScatteredLayout(15);
    const positionKeys = layout.map(t => `${t.col},${t.row},${t.z}`);
    const uniqueKeys = new Set(positionKeys);
    expect(uniqueKeys.size).toBe(positionKeys.length);
  });

  it('all tiles have unique ids', () => {
    const layout = generateScatteredLayout(20);
    const ids = layout.map(t => t.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it('tiles have angle property', () => {
    const layout = generateScatteredLayout(5);
    layout.forEach(tile => {
      expect(tile.angle).toBeDefined();
      expect(typeof tile.angle).toBe('number');
      expect(tile.angle).toBeGreaterThanOrEqual(-4);
      expect(tile.angle).toBeLessThanOrEqual(4);
    });
  });

  it('higher levels produce more tiles', () => {
    const level1 = generateScatteredLayout(1);
    const level15 = generateScatteredLayout(15);
    const level30 = generateScatteredLayout(30);

    expect(level15.length).toBeGreaterThan(level1.length);
    expect(level30.length).toBeGreaterThan(level15.length);
  });
});
