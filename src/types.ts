export type GameMode = 'tray' | 'pairs' | 'triplets' | 'scattered';
export type Screen = 'menu' | 'levels' | 'game';
export type Lang = 'en' | 'cs';

export interface Tile {
  col: number;
  row: number;
  z: number;
  id: number;
  symbol: string;
  symbolKey: string;
  angle?: number;
  trayId?: number;
}

export interface TilePosition {
  col: number;
  row: number;
  z: number;
  id: number;
  angle?: number;
}

export interface LevelConfig {
  cols: number;
  rows: number;
  layers: number;
  targetTiles: number;
}

export interface ScatteredConfig {
  areaW: number;
  areaH: number;
  maxZ: number;
  target: number;
}

export interface UndoState {
  tray: Tile[];
  matchedIds: number[];
  score: number;
  moves: number;
}

export interface TranslationParams {
  [key: string]: string | number;
}
