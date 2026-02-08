import type { ScatteredConfig } from '../types';

export function getScatteredConfig(level: number): ScatteredConfig {
  if (level <= 3) return { areaW: 7, areaH: 5, maxZ: 3, target: 42 };
  if (level <= 6) return { areaW: 8, areaH: 6, maxZ: 3, target: 54 };
  if (level <= 9) return { areaW: 9, areaH: 6, maxZ: 4, target: 66 };
  if (level <= 12) return { areaW: 10, areaH: 7, maxZ: 4, target: 78 };
  if (level <= 15) return { areaW: 10, areaH: 8, maxZ: 5, target: 90 };
  if (level <= 18) return { areaW: 11, areaH: 8, maxZ: 5, target: 102 };
  if (level <= 21) return { areaW: 12, areaH: 9, maxZ: 5, target: 114 };
  if (level <= 24) return { areaW: 12, areaH: 9, maxZ: 6, target: 126 };
  if (level <= 27) return { areaW: 13, areaH: 10, maxZ: 6, target: 141 };
  return { areaW: 14, areaH: 10, maxZ: 6, target: 156 };
}

export function getScatteredSymbolCount(level: number): number {
  if (level <= 3) return 10;
  if (level <= 6) return 14;
  if (level <= 9) return 16;
  if (level <= 12) return 18;
  if (level <= 18) return 22;
  if (level <= 24) return 26;
  return 30;
}
