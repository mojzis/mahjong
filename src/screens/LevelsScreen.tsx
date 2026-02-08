import type { GameMode, Lang } from '../types';
import { t } from '../constants/translations';
import { getLevelConfig } from '../config/levelConfig';
import { getScatteredConfig } from '../config/scatteredConfig';
import { fullScreen, cardStyle, btnStyle } from '../styles';

interface LevelsScreenProps {
  lang: Lang;
  mode: GameMode;
  maxLevel: number;
  onBack: () => void;
  onSelectLevel: (level: number) => void;
  onUnlockAll: () => void;
}

export function LevelsScreen({
  lang,
  mode,
  maxLevel,
  onBack,
  onSelectLevel,
  onUnlockAll,
}: LevelsScreenProps) {
  const getModeLabel = () => {
    switch (mode) {
      case 'tray':
        return t(lang, 'trayMatch');
      case 'scattered':
        return t(lang, 'scattered');
      case 'pairs':
        return t(lang, 'pairs');
      case 'triplets':
        return t(lang, 'triplets');
    }
  };

  return (
    <div style={fullScreen}>
      <div style={{ ...cardStyle, maxWidth: 540, padding: '40px 36px' }}>
        <button
          onClick={onBack}
          style={{
            ...btnStyle('#5a4a3a'),
            position: 'absolute',
            top: 18,
            left: 18,
          }}
        >
          {'\u2190'} {t(lang, 'back')}
        </button>

        <h2 style={{ color: '#f0e6d2', fontSize: 26, margin: '0 0 6px' }}>
          {t(lang, 'selectLevel')}
        </h2>
        <p style={{ color: '#8aaa82', fontSize: 15, margin: '0 0 24px' }}>
          {getModeLabel()}
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: 10,
            maxWidth: 420,
            margin: '0 auto',
          }}
        >
          {Array.from({ length: 30 }).map((_, i) => {
            const lvl = i + 1;
            const unlocked = lvl <= maxLevel;
            const cfg =
              mode === 'scattered'
                ? getScatteredConfig(lvl)
                : getLevelConfig(lvl);

            return (
              <button
                key={lvl}
                onClick={() => unlocked && onSelectLevel(lvl)}
                disabled={!unlocked}
                style={{
                  width: '100%',
                  aspectRatio: '1',
                  borderRadius: 14,
                  border: unlocked
                    ? '2px solid rgba(106,173,106,0.4)'
                    : '2px solid rgba(255,255,255,0.06)',
                  background: unlocked
                    ? 'rgba(106,173,106,0.15)'
                    : 'rgba(255,255,255,0.03)',
                  color: unlocked ? '#a8e6a8' : '#4a5a44',
                  fontSize: 22,
                  fontWeight: 700,
                  cursor: unlocked ? 'pointer' : 'default',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 56,
                }}
              >
                {unlocked ? lvl : '\u{1F512}'}
                {unlocked && (
                  <span style={{ fontSize: 10, color: '#6a8a62', marginTop: 3 }}>
                    {'targetTiles' in cfg ? cfg.targetTiles : cfg.target}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          onClick={onUnlockAll}
          style={{
            ...btnStyle('transparent'),
            marginTop: 18,
            fontSize: 13,
            color: '#4a5a44',
            border: 'none',
          }}
        >
          {t(lang, 'unlockAll')}
        </button>
      </div>
    </div>
  );
}
