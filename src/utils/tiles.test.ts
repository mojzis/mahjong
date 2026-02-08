import { describe, it, expect } from 'vitest';
import { isTileFree, assignSymbols } from './tiles';
import type { TilePosition } from '../types';

describe('isTileFree', () => {
  it('returns true when nothing is above', () => {
    const tile: TilePosition = { col: 0, row: 0, z: 0, id: 0 };
    const tiles: TilePosition[] = [tile];
    expect(isTileFree(tile, tiles)).toBe(true);
  });

  it('returns false when tile is directly above (z+1, same col/row)', () => {
    const tile: TilePosition = { col: 1, row: 1, z: 0, id: 0 };
    const aboveTile: TilePosition = { col: 1, row: 1, z: 1, id: 1 };
    expect(isTileFree(tile, [tile, aboveTile])).toBe(false);
  });

  it('returns false when tile is offset less than 1 unit above', () => {
    const tile: TilePosition = { col: 1, row: 1, z: 0, id: 0 };
    const aboveTile: TilePosition = { col: 1.5, row: 1.5, z: 1, id: 1 };
    expect(isTileFree(tile, [tile, aboveTile])).toBe(false);
  });

  it('returns true when tile is exactly 1 unit away (boundary)', () => {
    const tile: TilePosition = { col: 1, row: 1, z: 0, id: 0 };
    const aboveTile: TilePosition = { col: 2, row: 1, z: 1, id: 1 };
    expect(isTileFree(tile, [tile, aboveTile])).toBe(true);
  });

  it('returns true when tile above is at different z level (z+2)', () => {
    const tile: TilePosition = { col: 1, row: 1, z: 0, id: 0 };
    const aboveTile: TilePosition = { col: 1, row: 1, z: 2, id: 1 };
    expect(isTileFree(tile, [tile, aboveTile])).toBe(true);
  });

  it('returns false when blocked by any overlapping tile', () => {
    const tile: TilePosition = { col: 2, row: 2, z: 0, id: 0 };
    const blockers: TilePosition[] = [
      tile,
      { col: 2.9, row: 2.9, z: 1, id: 1 },
    ];
    expect(isTileFree(tile, blockers)).toBe(false);
  });
});

describe('assignSymbols', () => {
  it('returns tiles with symbols assigned', () => {
    const layout: TilePosition[] = [
      { col: 0, row: 0, z: 0, id: 0 },
      { col: 1, row: 0, z: 0, id: 1 },
      { col: 2, row: 0, z: 0, id: 2 },
    ];

    const result = assignSymbols(layout, 8);

    expect(result.length).toBe(3);
    result.forEach(tile => {
      expect(tile.symbol).toBeDefined();
      expect(tile.symbolKey).toBeDefined();
      expect(tile.symbol).toBe(tile.symbolKey);
    });
  });

  it('assigns all symbols in groups of 3', () => {
    const layout: TilePosition[] = Array.from({ length: 9 }, (_, i) => ({
      col: i % 3,
      row: Math.floor(i / 3),
      z: 0,
      id: i,
    }));

    const result = assignSymbols(layout, 3);

    const symbolCounts: Record<string, number> = {};
    result.forEach(tile => {
      symbolCounts[tile.symbol] = (symbolCounts[tile.symbol] || 0) + 1;
    });

    Object.values(symbolCounts).forEach(count => {
      expect(count % 3).toBe(0);
    });
  });

  it('preserves original tile position data', () => {
    const layout: TilePosition[] = [
      { col: 1, row: 2, z: 3, id: 42 },
      { col: 4, row: 5, z: 6, id: 43 },
      { col: 7, row: 8, z: 9, id: 44 },
    ];

    const result = assignSymbols(layout, 8);

    expect(result[0].col).toBe(1);
    expect(result[0].row).toBe(2);
    expect(result[0].z).toBe(3);
    expect(result[0].id).toBe(42);
  });

  it('preserves angle from scattered tiles', () => {
    const layout: TilePosition[] = [
      { col: 0, row: 0, z: 0, id: 0, angle: 5 },
      { col: 1, row: 0, z: 0, id: 1, angle: -3 },
      { col: 2, row: 0, z: 0, id: 2, angle: 2 },
    ];

    const result = assignSymbols(layout, 8);

    expect(result[0].angle).toBe(5);
    expect(result[1].angle).toBe(-3);
    expect(result[2].angle).toBe(2);
  });
});
