import type { TilePosition } from '../types';
import { getLevelConfig } from '../config/levelConfig';

export function generateLevelLayout(level: number): TilePosition[] {
  const config = getLevelConfig(level);
  const { cols, rows, layers } = config;
  const positions: TilePosition[] = [];
  let id = 0;

  for (let z = 0; z < layers; z++) {
    const oC = z;
    const oR = z;
    const lC = Math.max(2, cols - z * 2);
    const lR = Math.max(2, rows - z * 2);

    for (let r = 0; r < lR; r++) {
      for (let c = 0; c < lC; c++) {
        positions.push({ col: oC + c, row: oR + r, z, id: id++ });
      }
    }
  }

  // Ensure divisible by 3
  while (positions.length % 3 !== 0) {
    positions.pop();
  }

  // Trim to target
  const target = config.targetTiles;
  while (positions.length > target && positions.length - 3 >= 6) {
    positions.pop();
    positions.pop();
    positions.pop();
  }

  // Final check for divisibility by 3
  while (positions.length % 3 !== 0) {
    positions.pop();
  }

  return positions;
}
