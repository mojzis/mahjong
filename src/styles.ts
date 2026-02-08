import type { CSSProperties } from 'react';

export const fullScreen: CSSProperties = {
  minHeight: '100vh',
  background:
    'linear-gradient(135deg, #0d3320 0%, #1a5c2a 50%, #0d3320 100%)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
};

export const cardStyle: CSSProperties = {
  background: 'rgba(255,255,255,0.07)',
  backdropFilter: 'blur(20px)',
  borderRadius: 24,
  padding: '48px 40px',
  maxWidth: 500,
  width: '94%',
  textAlign: 'center',
  border: '1px solid rgba(255,255,255,0.12)',
  boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
  position: 'relative',
};

export const btnStyle = (bg: string): CSSProperties => ({
  padding: '12px 16px',
  borderRadius: 12,
  border: '1px solid rgba(255,255,255,0.15)',
  background: bg,
  color: '#e8e0d4',
  fontSize: 16,
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'all 0.15s',
  whiteSpace: 'nowrap',
});

export const statStyle: CSSProperties = {
  padding: '8px 14px',
  borderRadius: 10,
  background: 'rgba(255,255,255,0.07)',
  color: '#c4d4b8',
  fontSize: 15,
  fontWeight: 600,
  border: '1px solid rgba(255,255,255,0.08)',
};

export const labelStyle: CSSProperties = {
  color: '#c4d4b8',
  fontSize: 15,
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: 1,
};

export const menuBtn = (active: boolean): CSSProperties => ({
  flex: 1,
  padding: '14px 10px',
  borderRadius: 14,
  border: active
    ? '2px solid #6aad6a'
    : '2px solid rgba(255,255,255,0.1)',
  background: active
    ? 'rgba(106,173,106,0.15)'
    : 'rgba(255,255,255,0.04)',
  color: active ? '#a8e6a8' : '#8a9a82',
  fontSize: 16,
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'all 0.2s',
});
