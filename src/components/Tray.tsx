import type { Tile, Lang } from '../types';
import { TILE_W, TILE_H, TRAY_MAX } from '../constants/symbols';
import { t } from '../constants/translations';

interface TrayProps {
  lang: Lang;
  tray: Tile[];
  removingIds: Set<number>;
}

export function Tray({ lang, tray, removingIds }: TrayProps) {
  const isAlmostFull = tray.length >= TRAY_MAX - 1;
  const isNotFull = tray.length < TRAY_MAX;

  return (
    <div
      style={{
        marginTop: 14,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          color: '#5a7a52',
          fontSize: 13,
          fontWeight: 600,
          marginBottom: 5,
          textTransform: 'uppercase',
          letterSpacing: 1.5,
        }}
      >
        {t(lang, 'drawer')}
      </div>
      <div
        style={{
          display: 'flex',
          gap: 4,
          padding: '8px 14px',
          background: 'rgba(0,0,0,0.4)',
          borderRadius: 16,
          border: `2px solid ${isAlmostFull ? 'rgba(220,80,60,0.5)' : 'rgba(255,255,255,0.1)'}`,
          minWidth: (TILE_W + 8) * TRAY_MAX + 24,
          justifyContent: 'center',
          alignItems: 'center',
          boxShadow:
            'inset 0 4px 12px rgba(0,0,0,0.3), 0 4px 16px rgba(0,0,0,0.3)',
          transition: 'border-color 0.3s',
        }}
      >
        {Array.from({ length: TRAY_MAX }).map((_, i) => {
          const tt = tray[i];
          const isRemoving = tt && removingIds.has(tt.trayId!);

          return (
            <div
              key={i}
              style={{
                width: TILE_W + 2,
                height: TILE_H + 2,
                borderRadius: 10,
                border: tt ? 'none' : '2px dashed rgba(255,255,255,0.1)',
                background: tt ? 'transparent' : 'rgba(255,255,255,0.02)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {tt && (
                <div
                  style={{
                    width: TILE_W,
                    height: TILE_H,
                    borderRadius: 8,
                    background: isRemoving ? '#90d890' : '#f5f0e1',
                    border: isRemoving
                      ? '2px solid #4a9a4a'
                      : '2px solid #c4b898',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 26,
                    lineHeight: 1,
                    transition: 'all 0.35s',
                    transform: isRemoving ? 'scale(0) rotate(20deg)' : 'scale(1)',
                    opacity: isRemoving ? 0 : 1,
                    boxShadow: isRemoving
                      ? '0 0 20px rgba(74,154,74,0.6)'
                      : '0 2px 6px rgba(0,0,0,0.2)',
                  }}
                >
                  {tt.symbol}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div
        style={{
          color: isAlmostFull ? '#e8a080' : '#5a7a52',
          fontSize: 13,
          marginTop: 5,
          fontWeight: 600,
        }}
      >
        {isAlmostFull && isNotFull
          ? `\u26A0\uFE0F ${t(lang, 'oneSlotLeft')}`
          : t(lang, 'slotsFree', {
              free: TRAY_MAX - tray.length,
              total: TRAY_MAX,
            })}
      </div>
    </div>
  );
}
