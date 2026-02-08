import type { GameMode, Lang } from '../types';
import { t } from '../constants/translations';
import { LangSelector } from '../components/LangSelector';
import { fullScreen, cardStyle, menuBtn, labelStyle } from '../styles';

interface MenuScreenProps {
  lang: Lang;
  mode: GameMode;
  onChangeLang: (lang: Lang) => void;
  onChangeMode: (mode: GameMode) => void;
  onChooseLevel: () => void;
}

const modes: [GameMode, string][] = [
  ['tray', 'trayMatch'],
  ['scattered', 'scattered'],
  ['pairs', 'pairs'],
  ['triplets', 'triplets'],
];

export function MenuScreen({
  lang,
  mode,
  onChangeLang,
  onChangeMode,
  onChooseLevel,
}: MenuScreenProps) {
  const getModeDescription = () => {
    switch (mode) {
      case 'tray':
        return t(lang, 'trayDesc');
      case 'scattered':
        return t(lang, 'scatteredDesc');
      case 'pairs':
        return t(lang, 'pairsDesc');
      case 'triplets':
        return t(lang, 'tripletsDesc');
    }
  };

  return (
    <div style={fullScreen}>
      <div style={cardStyle}>
        <div style={{ fontSize: 52, marginBottom: 8 }}>{'\u{1F004}'}</div>
        <h1
          style={{
            color: '#f0e6d2',
            fontSize: 32,
            fontWeight: 700,
            margin: '0 0 4px',
          }}
        >
          {t(lang, 'title')}
        </h1>
        <p style={{ color: '#a8c4a0', fontSize: 16, margin: '0 0 24px' }}>
          {t(lang, 'subtitle')}
        </p>

        <LangSelector lang={lang} onChangeLang={onChangeLang} />

        <div style={{ marginBottom: 24 }}>
          <label style={labelStyle}>{t(lang, 'gameMode')}</label>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 10,
              marginTop: 10,
            }}
          >
            {modes.map(([modeValue, labelKey]) => (
              <button
                key={modeValue}
                onClick={() => onChangeMode(modeValue)}
                style={menuBtn(mode === modeValue)}
              >
                {t(lang, labelKey)}
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            background: 'rgba(255,255,255,0.04)',
            borderRadius: 14,
            padding: '14px 18px',
            marginBottom: 28,
            border: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <p style={{ color: '#c4d4b8', fontSize: 15, margin: 0, lineHeight: 1.7 }}>
            {getModeDescription()}
          </p>
        </div>

        <button
          onClick={onChooseLevel}
          style={{
            width: '100%',
            padding: '18px',
            borderRadius: 16,
            border: 'none',
            background: 'linear-gradient(135deg, #4a9a4a, #2d7a2d)',
            color: '#fff',
            fontSize: 22,
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(45,122,45,0.4)',
          }}
        >
          {'\u25B6'} {t(lang, 'chooseLevel')}
        </button>
      </div>
    </div>
  );
}
