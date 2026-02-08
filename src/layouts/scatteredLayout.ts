import type { TilePosition } from '../types';
import { getScatteredConfig } from '../config/scatteredConfig';

export function generateScatteredLayout(level: number): TilePosition[] {
  const { areaW, areaH, maxZ, target } = getScatteredConfig(level);
  const positions: TilePosition[] = [];
  let id = 0;
  const taken = new Set<string>();

  const snap = (v: number): number => Math.round(v * 2) / 2;
  const clamp = (v: number, lo: number, hi: number): number =>
    Math.max(lo, Math.min(hi, v));

  function place(col: number, row: number, z: number): boolean {
    col = snap(clamp(col, 0, areaW));
    row = snap(clamp(row, 0, areaH));
    const k = `${col},${row},${z}`;
    if (taken.has(k)) return false;
    taken.add(k);
    positions.push({
      col,
      row,
      z,
      id: id++,
      angle: (Math.random() - 0.5) * 8,
    });
    return true;
  }

  // Spread cluster centers across the area with good spacing
  const nClusters = Math.min(10, 4 + Math.floor(level / 3));
  const centers: [number, number][] = [];

  for (let i = 0; i < nClusters; i++) {
    let best: [number, number] | undefined;
    let bestD = -1;

    for (let a = 0; a < 30; a++) {
      const cx = 1 + Math.random() * (areaW - 2);
      const cy = 1 + Math.random() * (areaH - 2);
      const d = centers.length
        ? Math.min(...centers.map(c => Math.hypot(c[0] - cx, c[1] - cy)))
        : 999;
      if (d > bestD) {
        bestD = d;
        best = [cx, cy];
      }
    }

    if (best) {
      centers.push(best);
    }
  }

  // Build piles at each cluster, bottom-up, shrinking per layer
  for (const [cx, cy] of centers) {
    const depth = 2 + Math.floor(Math.random() * (maxZ - 1));
    for (let z = 0; z < depth; z++) {
      const n = Math.max(1, Math.floor(4 - z * 0.8 + Math.random() * 2));
      const spread = Math.max(0.5, 2.5 - z * 0.4);
      for (let i = 0; i < n; i++) {
        place(
          cx + (Math.random() - 0.5) * spread * 2,
          cy + (Math.random() - 0.5) * spread * 1.5,
          z
        );
      }
    }
  }

  // Fill remaining with scattered tiles, weighted toward lower layers
  let safety = 0;
  while (positions.length < target && safety < 500) {
    safety++;
    const z = Math.floor(Math.pow(Math.random(), 2) * maxZ);
    place(Math.random() * areaW, Math.random() * areaH, z);
  }

  // Ensure divisible by 3
  while (positions.length % 3 !== 0) {
    positions.pop();
  }

  return positions;
}
