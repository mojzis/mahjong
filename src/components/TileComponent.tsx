import type { Tile } from '../types';
import { TILE_W, TILE_H, GAP, Z_OX, Z_OY, EDGE } from '../constants/symbols';

interface TileComponentProps {
  tile: Tile;
  isVisible: boolean;
  isSelected: boolean;
  isHinted: boolean;
  isShaking: boolean;
  isRemoving: boolean;
  onClick: () => void;
}

export function TileComponent({
  tile,
  isVisible,
  isSelected,
  isHinted,
  isShaking,
  isRemoving,
  onClick,
}: TileComponentProps) {
  const left = tile.col * (TILE_W + GAP) + tile.z * Z_OX;
  const top = tile.row * (TILE_H + GAP) - tile.z * Z_OY;
  const hidden = !isVisible;

  return (
    <div
      onClick={() => !hidden && onClick()}
      style={{
        position: 'absolute',
        left,
        top,
        width: TILE_W,
        height: TILE_H,
        zIndex: tile.z * 100 + tile.row * 2 + (isSelected ? 50 : 0),
        cursor: isVisible ? 'pointer' : 'default',
        transition: 'transform 0.2s, opacity 0.3s',
        transform: `${isRemoving ? 'scale(0.5)' : isSelected ? 'scale(1.08)' : 'scale(1)'} rotate(${tile.angle || 0}deg)`,
        opacity: isRemoving ? 0 : 1,
        animation: isShaking ? 'shake 0.3s ease-in-out' : 'none',
      }}
    >
      {/* Shadow layer */}
      <div
        style={{
          position: 'absolute',
          left: EDGE,
          top: EDGE,
          width: TILE_W,
          height: TILE_H,
          borderRadius: 8,
          background: hidden ? '#3a5a32' : '#8a7a5a',
        }}
      />
      {/* Face layer */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: TILE_W,
          height: TILE_H,
          borderRadius: 8,
          background: hidden
            ? 'linear-gradient(135deg, #3a6a3a, #2a5a2a)'
            : isSelected
              ? '#fff8e0'
              : isHinted
                ? '#e0f0ff'
                : '#f5f0e1',
          border: hidden
            ? '2px solid #4a7a4a'
            : isSelected
              ? '3px solid #d4a020'
              : isHinted
                ? '3px solid #4a90d9'
                : '2px solid #c4b898',
          boxShadow: isSelected
            ? '0 0 12px rgba(212,160,32,0.6)'
            : isHinted
              ? '0 0 12px rgba(74,144,217,0.5)'
              : 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: hidden ? 18 : 26,
          lineHeight: 1,
          transition: 'all 0.2s',
        }}
      >
        {hidden ? '\u{1F004}' : tile.symbol}
      </div>
    </div>
  );
}
