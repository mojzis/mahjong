import type { ReactNode } from 'react';

interface OverlayProps {
  children: ReactNode;
  color?: 'green' | 'red' | 'amber';
}

export function Overlay({ children, color = 'green' }: OverlayProps) {
  const bg =
    color === 'red' ? '#3a1a1a' : color === 'amber' ? '#3a2a1a' : '#1a3a1a';
  const bdr =
    color === 'red' ? '#9a3a3a' : color === 'amber' ? '#9a6a3a' : '#4a9a4a';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
    >
      <div
        style={{
          background: `linear-gradient(135deg, ${bg}, ${bg}ee)`,
          borderRadius: 24,
          padding: '44px 40px',
          textAlign: 'center',
          border: `2px solid ${bdr}`,
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          maxWidth: 460,
          width: '92%',
        }}
      >
        {children}
      </div>
    </div>
  );
}
