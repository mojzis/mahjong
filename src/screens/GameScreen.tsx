import { useMemo } from 'react';
import type { Tile, GameMode, Lang } from '../types';
import { t } from '../constants/translations';
import { TILE_W, TILE_H, GAP, Z_OX, EDGE } from '../constants/symbols';
import { TileComponent } from '../components/TileComponent';
import { Tray } from '../components/Tray';
import { Overlay } from '../components/Overlay';
import { btnStyle, statStyle } from '../styles';

interface GameScreenProps {
  lang: Lang;
  mode: GameMode;
  level: number;
  tiles: Tile[];
  tray: Tile[];
  matched: Set<number>;
  selected: number[];
  visibleIds: Set<number>;
  hintIds: Set<number>;
  shakeIds: Set<number>;
  removing: Set<number>;
  trayRemoving: Set<number>;
  score: number;
  timer: number;
  activeTileCount: number;
  hintsLeft: number;
  undosLeft: number;
  shufflesLeft: number;
  undoStackLength: number;
  gameWon: boolean;
  gameOver: boolean;
  gameStuck: boolean;
  onTileClick: (tile: Tile) => void;
  onHint: () => void;
  onUndo: () => void;
  onShuffle: () => void;
  onRestart: () => void;
  onNextLevel: () => void;
  onBackToLevels: () => void;
  moves: number;
}

export function GameScreen({
  lang,
  mode,
  level,
  tiles,
  tray,
  matched,
  selected,
  visibleIds,
  hintIds,
  shakeIds,
  removing,
  trayRemoving,
  score,
  timer,
  activeTileCount,
  hintsLeft,
  undosLeft,
  shufflesLeft,
  undoStackLength,
  gameWon,
  gameOver,
  gameStuck,
  onTileClick,
  onHint,
  onUndo,
  onShuffle,
  onRestart,
  onNextLevel,
  onBackToLevels,
  moves,
}: GameScreenProps) {
  const isScattered = mode === 'scattered';
  const isTrayMode = mode === 'tray' || isScattered;
  const matchSize = mode === 'pairs' ? 2 : 3;

  const formatTime = (s: number) =>
    `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  const boardBounds = useMemo(() => {
    if (!tiles.length) return { width: 400, height: 300 };
    let mC = 0,
      mR = 0,
      mZ = 0;
    tiles.forEach(ti => {
      if (ti.col > mC) mC = ti.col;
      if (ti.row > mR) mR = ti.row;
      if (ti.z > mZ) mZ = ti.z;
    });
    return {
      width: (mC + 1) * (TILE_W + GAP) + mZ * Z_OX + EDGE + 20,
      height: (mR + 1) * (TILE_H + GAP) + EDGE + 20,
    };
  }, [tiles]);

  const sortedTiles = useMemo(
    () =>
      [...tiles].sort(
        (a, b) => a.z - b.z || a.row - b.row || a.col - b.col
      ),
    [tiles]
  );

  const getHintText = () => {
    if (isScattered) return t(lang, 'scatteredHint');
    if (isTrayMode) return t(lang, 'hiddenTilesHint');
    return mode === 'pairs' ? t(lang, 'matchTwo') : t(lang, 'matchThree');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          'linear-gradient(135deg, #0d3320 0%, #1a5c2a 50%, #0d3320 100%)',
        fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '10px 8px',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: 10,
          marginBottom: 8,
          width: '100%',
          maxWidth: 800,
        }}
      >
        <button onClick={onBackToLevels} style={btnStyle('#5a4a3a')}>
          {'\u2190'} {t(lang, 'levels')}
        </button>
        <div style={statStyle}>Lv.{level}</div>
        <div style={statStyle}>{'\u{1F3C6}'} {score}</div>
        <div style={statStyle}>{'\u23F1'} {formatTime(timer)}</div>
        <div style={statStyle}>{'\u{1F004}'} {activeTileCount}</div>
        <button
          onClick={onHint}
          disabled={hintsLeft <= 0}
          style={{
            ...btnStyle(hintsLeft > 0 ? '#2a5a7a' : '#3a3a3a'),
            opacity: hintsLeft > 0 ? 1 : 0.4,
          }}
        >
          {'\u{1F4A1}'}{hintsLeft}
        </button>
        {isTrayMode ? (
          <>
            <button
              onClick={onUndo}
              disabled={undosLeft <= 0 || undoStackLength === 0}
              style={{
                ...btnStyle(
                  undosLeft > 0 && undoStackLength > 0 ? '#7a5a2a' : '#3a3a3a'
                ),
                opacity: undosLeft > 0 && undoStackLength > 0 ? 1 : 0.4,
              }}
            >
              {'\u21A9'}{undosLeft}
            </button>
            <button
              onClick={onShuffle}
              disabled={shufflesLeft <= 0}
              style={{
                ...btnStyle(shufflesLeft > 0 ? '#6a4a6a' : '#3a3a3a'),
                opacity: shufflesLeft > 0 ? 1 : 0.4,
              }}
            >
              {'\u{1F500}'}{shufflesLeft}
            </button>
          </>
        ) : (
          <button onClick={onShuffle} style={btnStyle('#7a5a2a')}>
            {'\u{1F500}'}
          </button>
        )}
        <button onClick={onRestart} style={btnStyle('#2d7a2d')}>
          {'\u{1F504}'}
        </button>
      </div>

      {/* Hint text */}
      <div
        style={{
          color: '#8aaa82',
          fontSize: 14,
          marginBottom: 8,
          textAlign: 'center',
        }}
      >
        {getHintText()}
        {!isTrayMode && selected.length > 0 && (
          <span style={{ color: '#c4d488', marginLeft: 12 }}>
            {t(lang, 'selected')}: {selected.length}/{matchSize}
          </span>
        )}
      </div>

      {/* Board */}
      <div
        style={{
          position: 'relative',
          width: boardBounds.width,
          height: boardBounds.height,
          margin: '0 auto',
          userSelect: 'none',
          flexShrink: 0,
        }}
      >
        {sortedTiles.map(tile => {
          const isMatched = matched.has(tile.id);
          const isRemoving = removing.has(tile.id);
          if (isMatched && !isRemoving) return null;

          return (
            <TileComponent
              key={tile.id}
              tile={tile}
              isVisible={visibleIds.has(tile.id)}
              isSelected={selected.includes(tile.id)}
              isHinted={hintIds.has(tile.id)}
              isShaking={shakeIds.has(tile.id)}
              isRemoving={isRemoving}
              onClick={() => onTileClick(tile)}
            />
          );
        })}
      </div>

      {/* Tray */}
      {isTrayMode && (
        <Tray lang={lang} tray={tray} removingIds={trayRemoving} />
      )}

      {/* Win overlay */}
      {gameWon && (
        <Overlay>
          <div style={{ fontSize: 52, marginBottom: 8 }}>{'\u2B50'}</div>
          <h2 style={{ color: '#f0e6d2', fontSize: 28, margin: '0 0 6px' }}>
            {t(lang, 'levelComplete', { level })}
          </h2>
          <p style={{ color: '#a8c4a0', fontSize: 17, margin: '0 0 6px' }}>
            {t(lang, 'score')}: {score} {'\u2022'} {formatTime(timer)}
          </p>
          <p style={{ color: '#8aaa82', fontSize: 15, margin: '0 0 22px' }}>
            {moves} {t(lang, 'moves')}
          </p>
          <div
            style={{
              display: 'flex',
              gap: 12,
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            {level < 30 && (
              <button
                onClick={onNextLevel}
                style={{ ...btnStyle('#2d7a2d'), padding: '14px 22px', fontSize: 17 }}
              >
                {t(lang, 'nextLevel', { level: level + 1 })} {'\u2192'}
              </button>
            )}
            <button
              onClick={onRestart}
              style={{ ...btnStyle('#5a4a3a'), padding: '14px 22px', fontSize: 17 }}
            >
              {'\u{1F504}'} {t(lang, 'replay')}
            </button>
            <button
              onClick={onBackToLevels}
              style={{ ...btnStyle('#3a3a5a'), padding: '14px 22px', fontSize: 17 }}
            >
              {'\u{1F4CB}'} {t(lang, 'levels')}
            </button>
          </div>
        </Overlay>
      )}

      {/* Game over overlay */}
      {gameOver && !gameWon && (
        <Overlay color="red">
          <div style={{ fontSize: 52, marginBottom: 12 }}>{'\u{1F614}'}</div>
          <h2 style={{ color: '#f0e6d2', fontSize: 26, margin: '0 0 10px' }}>
            {t(lang, 'drawerFull')}
          </h2>
          <p style={{ color: '#c4a888', fontSize: 16, margin: '0 0 22px' }}>
            {undosLeft > 0 ? t(lang, 'useUndo') : t(lang, 'betterLuck')}
          </p>
          <div style={{ display: 'flex', gap: 12 }}>
            {undosLeft > 0 && undoStackLength > 0 && (
              <button
                onClick={onUndo}
                style={{ ...btnStyle('#7a5a2a'), flex: 1, padding: 16, fontSize: 18 }}
              >
                {'\u21A9'} {t(lang, 'undo')} ({undosLeft})
              </button>
            )}
            <button
              onClick={onRestart}
              style={{ ...btnStyle('#2d7a2d'), flex: 1, padding: 16, fontSize: 18 }}
            >
              {'\u{1F504}'} {t(lang, 'retry')}
            </button>
          </div>
        </Overlay>
      )}

      {/* Stuck overlay */}
      {gameStuck && !gameWon && !isTrayMode && (
        <Overlay color="amber">
          <div style={{ fontSize: 52, marginBottom: 12 }}>{'\u{1F914}'}</div>
          <h2 style={{ color: '#f0e6d2', fontSize: 26, margin: '0 0 10px' }}>
            {t(lang, 'noMovesLeft')}
          </h2>
          <div style={{ display: 'flex', gap: 12 }}>
            <button
              onClick={onShuffle}
              style={{ ...btnStyle('#7a5a2a'), flex: 1, padding: 16, fontSize: 18 }}
            >
              {'\u{1F500}'} {t(lang, 'shuffle')}
            </button>
            <button
              onClick={onRestart}
              style={{ ...btnStyle('#2d7a2d'), flex: 1, padding: 16, fontSize: 18 }}
            >
              {'\u{1F504}'} {t(lang, 'retry')}
            </button>
          </div>
        </Overlay>
      )}

      {/* Shake animation CSS */}
      <style>{`@keyframes shake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-4px)} 40%{transform:translateX(4px)} 60%{transform:translateX(-3px)} 80%{transform:translateX(3px)} }`}</style>
    </div>
  );
}
