import type { LevelConfig } from '../types';

export function getLevelConfig(level: number): LevelConfig {
  if (level <= 3) return { cols: 4, rows: 4, layers: 2, targetTiles: 30 };
  if (level <= 6) return { cols: 5, rows: 4, layers: 2, targetTiles: 36 };
  if (level <= 9) return { cols: 5, rows: 5, layers: 3, targetTiles: 45 };
  if (level <= 12) return { cols: 6, rows: 5, layers: 3, targetTiles: 54 };
  if (level <= 15) return { cols: 6, rows: 5, layers: 4, targetTiles: 63 };
  if (level <= 18) return { cols: 7, rows: 5, layers: 4, targetTiles: 72 };
  if (level <= 21) return { cols: 7, rows: 6, layers: 4, targetTiles: 84 };
  if (level <= 24) return { cols: 7, rows: 6, layers: 5, targetTiles: 96 };
  if (level <= 27) return { cols: 8, rows: 6, layers: 5, targetTiles: 108 };
  return { cols: 8, rows: 7, layers: 5, targetTiles: 120 };
}

export function getSymbolCount(level: number): number {
  if (level <= 3) return 8;
  if (level <= 6) return 10;
  if (level <= 9) return 12;
  if (level <= 12) return 14;
  if (level <= 18) return 16;
  if (level <= 24) return 20;
  return 24;
}
