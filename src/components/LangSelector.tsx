import type { Lang } from '../types';
import { t } from '../constants/translations';

interface LangSelectorProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
}

const languages: [Lang, string, string][] = [
  ['en', 'English', '\u{1F1EC}\u{1F1E7}'],
  ['cs', '\u010Ce\u0161tina', '\u{1F1E8}\u{1F1FF}'],
];

export function LangSelector({ lang, onChangeLang }: LangSelectorProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        justifyContent: 'center',
        marginBottom: 20,
      }}
    >
      <span style={{ color: '#a8c4a0', fontSize: 15, fontWeight: 600 }}>
        {t(lang, 'language')}:
      </span>
      <div style={{ display: 'flex', gap: 8 }}>
        {languages.map(([code, label, flag]) => (
          <button
            key={code}
            onClick={() => onChangeLang(code)}
            style={{
              padding: '10px 18px',
              borderRadius: 12,
              fontSize: 16,
              fontWeight: 600,
              cursor: 'pointer',
              border:
                lang === code
                  ? '2px solid #6aad6a'
                  : '2px solid rgba(255,255,255,0.15)',
              background:
                lang === code
                  ? 'rgba(106,173,106,0.2)'
                  : 'rgba(255,255,255,0.06)',
              color: lang === code ? '#a8e6a8' : '#8a9a82',
              transition: 'all 0.2s',
              minWidth: 120,
            }}
          >
            {flag} {label}
          </button>
        ))}
      </div>
    </div>
  );
}
