import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type { Tile, GameMode, Screen, Lang, UndoState } from './types';
import { TRAY_MAX } from './constants/symbols';
import { getSymbolCount } from './config/levelConfig';
import { getScatteredSymbolCount } from './config/scatteredConfig';
import { generateLevelLayout } from './layouts/gridLayout';
import { generateScatteredLayout } from './layouts/scatteredLayout';
import { isTileFree, assignSymbols, shuffle } from './utils';
import { MenuScreen } from './screens/MenuScreen';
import { LevelsScreen } from './screens/LevelsScreen';
import { GameScreen } from './screens/GameScreen';

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return (localStorage.getItem('mahjong_lang') as Lang) || 'en';
    } catch {
      return 'en';
    }
  });
  const [screen, setScreen] = useState<Screen>('menu');
  const [mode, setMode] = useState<GameMode>('tray');
  const [level, setLevel] = useState(1);
  const [maxLevel, setMaxLevel] = useState(1);
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [tray, setTray] = useState<Tile[]>([]);
  const [trayRemoving, setTrayRemoving] = useState<Set<number>>(new Set());
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [selected, setSelected] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [gameWon, setGameWon] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [gameStuck, setGameStuck] = useState(false);
  const [hintIds, setHintIds] = useState<Set<number>>(new Set());
  const [shakeIds, setShakeIds] = useState<Set<number>>(new Set());
  const [removing, setRemoving] = useState<Set<number>>(new Set());
  const [timer, setTimer] = useState(0);
  const [running, setRunning] = useState(false);
  const [undoStack, setUndoStack] = useState<UndoState[]>([]);
  const [hintsLeft, setHintsLeft] = useState(3);
  const [undosLeft, setUndosLeft] = useState(3);
  const [shufflesLeft, setShufflesLeft] = useState(1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const changeLang = useCallback((newLang: Lang) => {
    setLang(newLang);
    try {
      localStorage.setItem('mahjong_lang', newLang);
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  const matchSize = mode === 'pairs' ? 2 : 3;
  const isScattered = mode === 'scattered';
  const isTrayMode = mode === 'tray' || isScattered;

  // Timer effect
  useEffect(() => {
    if (running) {
      timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [running]);

  const startGame = useCallback(
    (lvl?: number) => {
      const l = lvl || level;
      const scattered = mode === 'scattered';
      const layout = scattered
        ? generateScatteredLayout(l)
        : generateLevelLayout(l);
      const symbolCount = scattered
        ? getScatteredSymbolCount(l)
        : getSymbolCount(l);
      const newTiles = assignSymbols(layout, symbolCount);

      setTiles(newTiles);
      setTray([]);
      setTrayRemoving(new Set());
      setMatched(new Set());
      setSelected([]);
      setScore(0);
      setMoves(0);
      setGameWon(false);
      setGameOver(false);
      setGameStuck(false);
      setHintIds(new Set());
      setShakeIds(new Set());
      setRemoving(new Set());
      setTimer(0);
      setRunning(true);
      setScreen('game');
      setUndoStack([]);
      setHintsLeft(scattered ? 1 : 3);
      setUndosLeft(scattered ? 2 : 3);
      setShufflesLeft(1);
      setLevel(l);
    },
    [level, mode]
  );

  const activeTiles = useMemo(
    () => tiles.filter(t => !matched.has(t.id)),
    [tiles, matched]
  );

  const visibleIds = useMemo(() => {
    const vis = new Set<number>();
    activeTiles.forEach(t => {
      if (isTileFree(t, activeTiles)) vis.add(t.id);
    });
    return vis;
  }, [activeTiles]);

  // Check for stuck state in non-tray modes
  useEffect(() => {
    if (!isTrayMode && activeTiles.length > 0 && !gameWon && !gameStuck) {
      const free = activeTiles.filter(t => visibleIds.has(t.id));
      const byS: Record<string, Tile[]> = {};
      free.forEach(t => {
        if (!byS[t.symbolKey]) byS[t.symbolKey] = [];
        byS[t.symbolKey].push(t);
      });
      if (!Object.values(byS).some(g => g.length >= matchSize)) {
        setGameStuck(true);
        setRunning(false);
      }
    }
  }, [activeTiles, visibleIds, matchSize, gameWon, gameStuck, isTrayMode]);

  // Check win condition for tray mode
  useEffect(() => {
    if (isTrayMode && !gameWon && !gameOver && tiles.length > 0) {
      if (activeTiles.length === 0 && tray.length === 0) {
        setGameWon(true);
        setRunning(false);
        setMaxLevel(ml => Math.max(ml, level + 1));
      }
    }
  }, [isTrayMode, activeTiles.length, tray.length, tiles.length, gameWon, gameOver, level]);

  const handleClassicClick = useCallback(
    (tile: Tile) => {
      if (gameWon || gameStuck || matched.has(tile.id) || removing.has(tile.id))
        return;
      if (!visibleIds.has(tile.id)) {
        setShakeIds(new Set([tile.id]));
        setTimeout(() => setShakeIds(new Set()), 400);
        return;
      }
      setHintIds(new Set());
      setSelected(prev => {
        if (prev.includes(tile.id)) return prev.filter(id => id !== tile.id);
        const ns = [...prev, tile.id];
        if (ns.length === matchSize) {
          const st = ns.map(id => tiles.find(t => t.id === id)!);
          if (st.every(t => t.symbolKey === st[0].symbolKey)) {
            setRemoving(new Set(ns));
            setTimeout(() => {
              setMatched(p => {
                const n = new Set(p);
                ns.forEach(id => n.add(id));
                return n;
              });
              setRemoving(new Set());
              setScore(s => s + matchSize * 10);
              setMoves(m => m + 1);
              if (activeTiles.length - matchSize === 0) {
                setGameWon(true);
                setRunning(false);
                setMaxLevel(ml => Math.max(ml, level + 1));
              }
            }, 350);
            return [];
          } else {
            setShakeIds(new Set(ns));
            setTimeout(() => setShakeIds(new Set()), 400);
            return [];
          }
        }
        return ns;
      });
    },
    [tiles, activeTiles, matchSize, matched, removing, visibleIds, gameWon, gameStuck, level]
  );

  const handleTrayClick = useCallback(
    (tile: Tile) => {
      if (gameWon || gameOver || matched.has(tile.id)) return;
      if (!visibleIds.has(tile.id)) {
        setShakeIds(new Set([tile.id]));
        setTimeout(() => setShakeIds(new Set()), 400);
        return;
      }
      setHintIds(new Set());
      setUndoStack(prev => [
        ...prev,
        { tray: [...tray], matchedIds: [...matched], score, moves },
      ]);

      const nm = new Set(matched);
      nm.add(tile.id);
      setMatched(nm);

      const ins = { ...tile, trayId: Date.now() + Math.random() };
      const nt = [...tray];
      const si = nt.findIndex(t => t.symbolKey === tile.symbolKey);
      if (si !== -1) {
        let ls = si;
        while (ls + 1 < nt.length && nt[ls + 1].symbolKey === tile.symbolKey)
          ls++;
        nt.splice(ls + 1, 0, ins);
      } else {
        nt.push(ins);
      }

      const sc: Record<string, number[]> = {};
      nt.forEach(t => {
        if (!sc[t.symbolKey]) sc[t.symbolKey] = [];
        sc[t.symbolKey].push(t.trayId!);
      });

      const mtIds = new Set<number>();
      for (const s in sc) {
        if (sc[s].length >= 3) {
          sc[s].slice(0, 3).forEach(id => mtIds.add(id));
        }
      }

      setTray(nt);
      setMoves(m => m + 1);

      if (mtIds.size > 0) {
        setTrayRemoving(mtIds);
        setTimeout(() => {
          setTray(c => c.filter(t => !mtIds.has(t.trayId!)));
          setTrayRemoving(new Set());
          setScore(s => s + 30);
        }, 400);
      } else if (nt.length >= TRAY_MAX) {
        setTimeout(() => {
          setGameOver(true);
          setRunning(false);
        }, 300);
      }
    },
    [tray, matched, visibleIds, gameWon, gameOver, score, moves]
  );

  const handleTileClick = isTrayMode ? handleTrayClick : handleClassicClick;

  const handleUndo = useCallback(() => {
    if (!undoStack.length || undosLeft <= 0) return;
    const p = undoStack[undoStack.length - 1];
    setTray(p.tray);
    setMatched(new Set(p.matchedIds));
    setScore(p.score);
    setMoves(p.moves);
    setGameOver(false);
    setRunning(true);
    setUndoStack(s => s.slice(0, -1));
    setUndosLeft(u => u - 1);
  }, [undoStack, undosLeft]);

  const showHint = useCallback(() => {
    if (hintsLeft <= 0) return;
    setHintsLeft(h => h - 1);
    if (isTrayMode) {
      const free = activeTiles.filter(t => visibleIds.has(t.id));
      const ts: Record<string, number> = {};
      tray.forEach(t => {
        ts[t.symbolKey] = (ts[t.symbolKey] || 0) + 1;
      });
      const ht =
        free.find(t => ts[t.symbolKey] >= 2) ||
        free.find(t => ts[t.symbolKey] >= 1) ||
        free[0];
      if (ht) setHintIds(new Set([ht.id]));
    } else {
      const free = activeTiles.filter(t => visibleIds.has(t.id));
      const byS: Record<string, Tile[]> = {};
      free.forEach(t => {
        if (!byS[t.symbolKey]) byS[t.symbolKey] = [];
        byS[t.symbolKey].push(t);
      });
      for (const s in byS) {
        if (byS[s].length >= matchSize) {
          setHintIds(new Set(byS[s].slice(0, matchSize).map(t => t.id)));
          break;
        }
      }
    }
    setTimeout(() => setHintIds(new Set()), 2500);
  }, [activeTiles, visibleIds, matchSize, isTrayMode, tray, hintsLeft]);

  const doShuffle = useCallback(() => {
    if (shufflesLeft <= 0) return;
    setShufflesLeft(s => s - 1);
    const ids = activeTiles.map(t => t.id);
    const syms = shuffle(
      activeTiles.map(t => ({ s: t.symbol, k: t.symbolKey }))
    );
    setTiles(prev => {
      const next = [...prev];
      ids.forEach((aid, i) => {
        const idx = next.findIndex(t => t.id === aid);
        if (idx !== -1) {
          next[idx] = { ...next[idx], symbol: syms[i].s, symbolKey: syms[i].k };
        }
      });
      return next;
    });
    setScore(s => Math.max(0, s - 30));
    setGameStuck(false);
    setRunning(true);
  }, [activeTiles, shufflesLeft]);

  // Render screens
  if (screen === 'menu') {
    return (
      <MenuScreen
        lang={lang}
        mode={mode}
        onChangeLang={changeLang}
        onChangeMode={setMode}
        onChooseLevel={() => setScreen('levels')}
      />
    );
  }

  if (screen === 'levels') {
    return (
      <LevelsScreen
        lang={lang}
        mode={mode}
        maxLevel={maxLevel}
        onBack={() => setScreen('menu')}
        onSelectLevel={startGame}
        onUnlockAll={() => setMaxLevel(30)}
      />
    );
  }

  return (
    <GameScreen
      lang={lang}
      mode={mode}
      level={level}
      tiles={tiles}
      tray={tray}
      matched={matched}
      selected={selected}
      visibleIds={visibleIds}
      hintIds={hintIds}
      shakeIds={shakeIds}
      removing={removing}
      trayRemoving={trayRemoving}
      score={score}
      timer={timer}
      activeTileCount={activeTiles.length}
      hintsLeft={hintsLeft}
      undosLeft={undosLeft}
      shufflesLeft={shufflesLeft}
      undoStackLength={undoStack.length}
      gameWon={gameWon}
      gameOver={gameOver}
      gameStuck={gameStuck}
      onTileClick={handleTileClick}
      onHint={showHint}
      onUndo={handleUndo}
      onShuffle={doShuffle}
      onRestart={() => startGame(level)}
      onNextLevel={() => startGame(level + 1)}
      onBackToLevels={() => {
        setRunning(false);
        setScreen('levels');
      }}
      moves={moves}
    />
  );
}
