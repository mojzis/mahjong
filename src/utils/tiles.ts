import type { Tile, TilePosition } from '../types';
import { ALL_SYMBOLS } from '../constants/symbols';
import { shuffle } from './shuffle';

/**
 * Checks if a tile is free (not blocked by tiles above).
 * A tile is blocked if there's another tile at z+1 that overlaps within 1 unit.
 */
export function isTileFree(tile: TilePosition, activeTiles: readonly TilePosition[]): boolean {
  return !activeTiles.some(t =>
    t.id !== tile.id &&
    t.z === tile.z + 1 &&
    Math.abs(t.col - tile.col) < 1 &&
    Math.abs(t.row - tile.row) < 1
  );
}

/**
 * Assigns symbols to tile positions.
 * All symbols are assigned in groups of 3.
 */
export function assignSymbols(
  layout: readonly TilePosition[],
  symbolCount: number
): Tile[] {
  const numGroups = layout.length / 3;
  const symCount = Math.min(symbolCount, ALL_SYMBOLS.length);
  const symbols = shuffle([...ALL_SYMBOLS]).slice(0, symCount);

  const assignments: string[] = [];
  for (let g = 0; g < numGroups; g++) {
    const sym = symbols[g % symbols.length];
    assignments.push(sym, sym, sym);
  }

  const shuffled = shuffle(assignments);
  return layout.map((pos, i) => ({
    ...pos,
    symbol: shuffled[i],
    symbolKey: shuffled[i],
  }));
}
