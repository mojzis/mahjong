import { describe, it, expect } from 'vitest';
import { generateLevelLayout } from './gridLayout';

describe('generateLevelLayout', () => {
  it('level 1 produces tile count divisible by 3', () => {
    const layout = generateLevelLayout(1);
    expect(layout.length % 3).toBe(0);
    expect(layout.length).toBeGreaterThan(0);
  });

  it('tile count is always multiple of 3', () => {
    for (let level = 1; level <= 30; level++) {
      const layout = generateLevelLayout(level);
      expect(layout.length % 3).toBe(0);
    }
  });

  it('higher levels produce more tiles', () => {
    const level1 = generateLevelLayout(1);
    const level15 = generateLevelLayout(15);
    const level30 = generateLevelLayout(30);

    expect(level15.length).toBeGreaterThan(level1.length);
    expect(level30.length).toBeGreaterThan(level15.length);
  });

  it('z-layers form pyramid (layer 0 largest)', () => {
    const layout = generateLevelLayout(10);

    const byLayer: Record<number, number> = {};
    layout.forEach(tile => {
      byLayer[tile.z] = (byLayer[tile.z] || 0) + 1;
    });

    const layers = Object.keys(byLayer)
      .map(Number)
      .sort((a, b) => a - b);

    for (let i = 1; i < layers.length; i++) {
      expect(byLayer[layers[i]]).toBeLessThanOrEqual(byLayer[layers[i - 1]]);
    }
  });

  it('all tiles have unique ids', () => {
    const layout = generateLevelLayout(15);
    const ids = layout.map(t => t.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it('all tiles have valid positions', () => {
    const layout = generateLevelLayout(20);
    layout.forEach(tile => {
      expect(tile.col).toBeGreaterThanOrEqual(0);
      expect(tile.row).toBeGreaterThanOrEqual(0);
      expect(tile.z).toBeGreaterThanOrEqual(0);
    });
  });
});
