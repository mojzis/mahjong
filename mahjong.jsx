import { useState, useEffect, useCallback, useMemo, useRef } from "react";

// ═══ TRANSLATIONS ═══
const translations = {
  en: {
    title: 'Mahjong Solitaire',
    subtitle: 'Ad-free tile matching',
    gameMode: 'Game Mode',
    trayMatch: 'Tray Match',
    pairs: 'Pairs',
    triplets: 'Triplets',
    trayDesc: "Tap tiles into the drawer (7 slots). 3 matching tiles vanish! But tiles underneath are hidden \u2014 you must uncover them first. Don\u2019t let the drawer overflow!",
    pairsDesc: 'Match pairs of identical uncovered tiles to clear the board.',
    tripletsDesc: 'Match triplets of identical uncovered tiles. Hidden layers add risk!',
    chooseLevel: 'Choose Level',
    selectLevel: 'Select Level',
    back: 'Back',
    unlockAll: 'unlock all',
    levels: 'Levels',
    hiddenTilesHint: 'Hidden tiles are revealed as you clear what\u2019s on top',
    matchTwo: 'Match 2 identical uncovered tiles',
    matchThree: 'Match 3 identical uncovered tiles',
    selected: 'Selected',
    drawer: 'Drawer',
    oneSlotLeft: 'One slot left!',
    slotsFree: '{free} of {total} slots free',
    levelComplete: 'Level {level} Complete!',
    score: 'Score',
    moves: 'moves',
    nextLevel: 'Level {level}',
    replay: 'Replay',
    drawerFull: 'Drawer Full!',
    useUndo: 'Use an undo or try again!',
    betterLuck: 'Better luck next time!',
    undo: 'Undo',
    retry: 'Retry',
    noMovesLeft: 'No Moves Left',
    shuffle: 'Shuffle',
    language: 'Language',
    scattered: 'Scattered',
    scatteredDesc: 'Tiles are scattered in messy piles across the board. Many are buried \u2014 you must dig them out. Same tray rules, but more tiles, more chaos, and fewer second chances. Only for the brave!',
    scatteredHint: 'Dig through the chaos \u2014 tiles are buried in scattered piles!',
  },
  cs: {
    title: 'Mahjong Solitaire',
    subtitle: 'Hra s kamenky bez reklam',
    gameMode: 'Herní režim',
    trayMatch: 'Zásobník',
    pairs: 'Páry',
    triplets: 'Trojice',
    trayDesc: 'Poklepejte na kameny a přesuňte je do zásobníku (7 míst). 3 stejné kameny zmizí! Kameny pod nimi jsou skryté \u2014 nejprve je musíte odkrýt. Nenechte zásobník přetéct!',
    pairsDesc: 'Spojte páry stejných odkrytých kamenů a vyčistěte hrací plochu.',
    tripletsDesc: 'Spojte trojice stejných odkrytých kamenů. Skryté vrstvy přidávají riziko!',
    chooseLevel: 'Vybrat úroveň',
    selectLevel: 'Výběr úrovně',
    back: 'Zpět',
    unlockAll: 'odemknout vše',
    levels: 'Úrovně',
    hiddenTilesHint: 'Skryté kameny se odkryjí, když odstraníte kameny nad nimi',
    matchTwo: 'Spojte 2 stejné odkryté kameny',
    matchThree: 'Spojte 3 stejné odkryté kameny',
    selected: 'Vybráno',
    drawer: 'Zásobník',
    oneSlotLeft: 'Zbývá jedno místo!',
    slotsFree: '{free} ze {total} míst volných',
    levelComplete: 'Úroveň {level} dokončena!',
    score: 'Skóre',
    moves: 'tahů',
    nextLevel: 'Úroveň {level}',
    replay: 'Znovu',
    drawerFull: 'Zásobník plný!',
    useUndo: 'Použijte zpět nebo to zkuste znovu!',
    betterLuck: 'Příště se bude dařit lépe!',
    undo: 'Zpět',
    retry: 'Zkusit znovu',
    noMovesLeft: 'Žádné tahy',
    shuffle: 'Zamíchat',
    language: 'Jazyk',
    scattered: 'Rozházené',
    scatteredDesc: 'Kameny jsou rozházené v chaotických hromadách po celé ploše. Mnoho z nich je pohřbeno \u2014 musíte je odkrýt. Stejná pravidla zásobníku, ale více kamenů, větší chaos a méně šancí na opravu. Jen pro odvážné!',
    scatteredHint: 'Prokopejte se chaosem \u2014 kameny jsou pohřbené v hromadách!',
  },
};

const ALL_SYMBOLS = [
  '🌸','🌺','🌻','🌷','🌹','🍀','🍁','🌿','🎋','🌴',
  '🐉','🐦','🦋','🐢','🐟','🦊','🐼','🐨',
  '⭐','🌙','☀️','🌈','❤️','♠️','♦️','♣️',
  '🍎','🍊','🍋','🍇','🍒','🍓','💎','🔔','🏮','🎵',
  '🧊','🔥','🌊','🍄','🪻','🦜','🐙','🎲',
];

const TRAY_MAX = 7;

function getLevelConfig(level) {
  if (level <= 3) return { cols: 4, rows: 4, layers: 2, targetTiles: 30 };
  if (level <= 6) return { cols: 5, rows: 4, layers: 2, targetTiles: 36 };
  if (level <= 9) return { cols: 5, rows: 5, layers: 3, targetTiles: 45 };
  if (level <= 12) return { cols: 6, rows: 5, layers: 3, targetTiles: 54 };
  if (level <= 15) return { cols: 6, rows: 5, layers: 4, targetTiles: 63 };
  if (level <= 18) return { cols: 7, rows: 5, layers: 4, targetTiles: 72 };
  if (level <= 21) return { cols: 7, rows: 6, layers: 4, targetTiles: 84 };
  if (level <= 24) return { cols: 7, rows: 6, layers: 5, targetTiles: 96 };
  if (level <= 27) return { cols: 8, rows: 6, layers: 5, targetTiles: 108 };
  return { cols: 8, rows: 7, layers: 5, targetTiles: 120 };
}

function getSymbolCount(level) {
  if (level <= 3) return 8;
  if (level <= 6) return 10;
  if (level <= 9) return 12;
  if (level <= 12) return 14;
  if (level <= 18) return 16;
  if (level <= 24) return 20;
  return 24;
}

function getScatteredConfig(level) {
  if (level <= 3)  return { areaW: 7,  areaH: 5,  maxZ: 3, target: 42 };
  if (level <= 6)  return { areaW: 8,  areaH: 6,  maxZ: 3, target: 54 };
  if (level <= 9)  return { areaW: 9,  areaH: 6,  maxZ: 4, target: 66 };
  if (level <= 12) return { areaW: 10, areaH: 7,  maxZ: 4, target: 78 };
  if (level <= 15) return { areaW: 10, areaH: 8,  maxZ: 5, target: 90 };
  if (level <= 18) return { areaW: 11, areaH: 8,  maxZ: 5, target: 102 };
  if (level <= 21) return { areaW: 12, areaH: 9,  maxZ: 5, target: 114 };
  if (level <= 24) return { areaW: 12, areaH: 9,  maxZ: 6, target: 126 };
  if (level <= 27) return { areaW: 13, areaH: 10, maxZ: 6, target: 141 };
  return                   { areaW: 14, areaH: 10, maxZ: 6, target: 156 };
}

function getScatteredSymbolCount(level) {
  if (level <= 3) return 10;
  if (level <= 6) return 14;
  if (level <= 9) return 16;
  if (level <= 12) return 18;
  if (level <= 18) return 22;
  if (level <= 24) return 26;
  return 30;
}

function generateScatteredLayout(level) {
  const { areaW, areaH, maxZ, target } = getScatteredConfig(level);
  const positions = [];
  let id = 0;
  const taken = new Set();
  const snap = v => Math.round(v * 2) / 2;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function place(col, row, z) {
    col = snap(clamp(col, 0, areaW));
    row = snap(clamp(row, 0, areaH));
    const k = col + ',' + row + ',' + z;
    if (taken.has(k)) return false;
    taken.add(k);
    positions.push({ col, row, z, id: id++, angle: (Math.random() - 0.5) * 8 });
    return true;
  }

  // Spread cluster centers across the area with good spacing
  const nClusters = Math.min(10, 4 + Math.floor(level / 3));
  const centers = [];
  for (let i = 0; i < nClusters; i++) {
    let best, bestD = -1;
    for (let a = 0; a < 30; a++) {
      const cx = 1 + Math.random() * (areaW - 2);
      const cy = 1 + Math.random() * (areaH - 2);
      const d = centers.length ? Math.min(...centers.map(c => Math.hypot(c[0] - cx, c[1] - cy))) : 999;
      if (d > bestD) { bestD = d; best = [cx, cy]; }
    }
    centers.push(best);
  }

  // Build piles at each cluster, bottom-up, shrinking per layer
  for (const [cx, cy] of centers) {
    const depth = 2 + Math.floor(Math.random() * (maxZ - 1));
    for (let z = 0; z < depth; z++) {
      const n = Math.max(1, Math.floor((4 - z * 0.8) + Math.random() * 2));
      const spread = Math.max(0.5, 2.5 - z * 0.4);
      for (let i = 0; i < n; i++) {
        place(cx + (Math.random() - 0.5) * spread * 2, cy + (Math.random() - 0.5) * spread * 1.5, z);
      }
    }
  }

  // Fill remaining with scattered tiles, weighted toward lower layers
  let safety = 0;
  while (positions.length < target && safety < 500) {
    safety++;
    const z = Math.floor(Math.pow(Math.random(), 2) * maxZ);
    place(Math.random() * areaW, Math.random() * areaH, z);
  }

  while (positions.length % 3 !== 0) positions.pop();
  return positions;
}

function generateLevelLayout(level) {
  const config = getLevelConfig(level);
  const { cols, rows, layers } = config;
  const positions = [];
  let id = 0;
  for (let z = 0; z < layers; z++) {
    const oC = z;
    const oR = z;
    const lC = Math.max(2, cols - z * 2);
    const lR = Math.max(2, rows - z * 2);
    for (let r = 0; r < lR; r++) {
      for (let c = 0; c < lC; c++) {
        positions.push({ col: oC + c, row: oR + r, z, id: id++ });
      }
    }
  }
  while (positions.length % 3 !== 0) positions.pop();
  const target = config.targetTiles;
  while (positions.length > target && positions.length - 3 >= 6) {
    positions.pop(); positions.pop(); positions.pop();
  }
  while (positions.length % 3 !== 0) positions.pop();
  return positions;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function isTileFree(tile, activeTiles) {
  return !activeTiles.some(t =>
    t.id !== tile.id && t.z === tile.z + 1 &&
    Math.abs(t.col - tile.col) < 1 && Math.abs(t.row - tile.row) < 1
  );
}

function assignSymbols(layout, level, overrideSymCount) {
  const numGroups = layout.length / 3;
  const symCount = Math.min(overrideSymCount || getSymbolCount(level), ALL_SYMBOLS.length);
  const symbols = shuffle([...ALL_SYMBOLS]).slice(0, symCount);
  const assignments = [];
  for (let g = 0; g < numGroups; g++) {
    const sym = symbols[g % symbols.length];
    assignments.push(sym, sym, sym);
  }
  const shuffled = shuffle(assignments);
  return layout.map((pos, i) => ({ ...pos, symbol: shuffled[i], symbolKey: shuffled[i] }));
}

const TILE_W = 52, TILE_H = 60, GAP = 4, Z_OX = 3, Z_OY = 3, EDGE = 4;

export default function MahjongTrayMatch() {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem('mahjong_lang') || 'en'; } catch { return 'en'; }
  });
  const [screen, setScreen] = useState('menu');
  const [mode, setMode] = useState('tray');
  const [level, setLevel] = useState(1);
  const [maxLevel, setMaxLevel] = useState(1);
  const [tiles, setTiles] = useState([]);
  const [tray, setTray] = useState([]);
  const [trayRemoving, setTrayRemoving] = useState(new Set());
  const [matched, setMatched] = useState(new Set());
  const [selected, setSelected] = useState([]);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [gameWon, setGameWon] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [gameStuck, setGameStuck] = useState(false);
  const [hintIds, setHintIds] = useState(new Set());
  const [shakeIds, setShakeIds] = useState(new Set());
  const [removing, setRemoving] = useState(new Set());
  const [timer, setTimer] = useState(0);
  const [running, setRunning] = useState(false);
  const [undoStack, setUndoStack] = useState([]);
  const [hintsLeft, setHintsLeft] = useState(3);
  const [undosLeft, setUndosLeft] = useState(3);
  const [shufflesLeft, setShufflesLeft] = useState(1);
  const timerRef = useRef(null);

  const t = useCallback((key, params) => {
    let str = (translations[lang] && translations[lang][key]) || translations.en[key] || key;
    if (params) {
      Object.entries(params).forEach(([k, v]) => { str = str.replace(`{${k}}`, v); });
    }
    return str;
  }, [lang]);

  const changeLang = useCallback((newLang) => {
    setLang(newLang);
    try { localStorage.setItem('mahjong_lang', newLang); } catch {}
  }, []);

  const matchSize = mode === 'pairs' ? 2 : 3;
  const isScattered = mode === 'scattered';
  const isTrayMode = mode === 'tray' || isScattered;

  useEffect(() => {
    if (running) { timerRef.current = setInterval(() => setTimer(t => t + 1), 1000); }
    return () => clearInterval(timerRef.current);
  }, [running]);

  const formatTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  const startGame = useCallback((lvl) => {
    const l = lvl || level;
    const scattered = mode === 'scattered';
    const layout = scattered ? generateScatteredLayout(l) : generateLevelLayout(l);
    const t = assignSymbols(layout, l, scattered ? getScatteredSymbolCount(l) : undefined);
    setTiles(t); setTray([]); setTrayRemoving(new Set()); setMatched(new Set());
    setSelected([]); setScore(0); setMoves(0); setGameWon(false); setGameOver(false);
    setGameStuck(false); setHintIds(new Set()); setShakeIds(new Set());
    setRemoving(new Set()); setTimer(0); setRunning(true); setScreen('game');
    setUndoStack([]); setHintsLeft(scattered ? 1 : 3); setUndosLeft(scattered ? 2 : 3); setShufflesLeft(1); setLevel(l);
  }, [level, mode]);

  const activeTiles = useMemo(() => tiles.filter(t => !matched.has(t.id)), [tiles, matched]);

  const visibleIds = useMemo(() => {
    const vis = new Set();
    activeTiles.forEach(t => { if (isTileFree(t, activeTiles)) vis.add(t.id); });
    return vis;
  }, [activeTiles]);

  useEffect(() => {
    if (!isTrayMode && activeTiles.length > 0 && !gameWon && !gameStuck) {
      const free = activeTiles.filter(t => visibleIds.has(t.id));
      const byS = {};
      free.forEach(t => { if (!byS[t.symbolKey]) byS[t.symbolKey] = []; byS[t.symbolKey].push(t); });
      if (!Object.values(byS).some(g => g.length >= matchSize)) {
        setGameStuck(true); setRunning(false);
      }
    }
  }, [activeTiles, visibleIds, matchSize, gameWon, gameStuck, isTrayMode]);

  const handleClassicClick = useCallback((tile) => {
    if (gameWon || gameStuck || matched.has(tile.id) || removing.has(tile.id)) return;
    if (!visibleIds.has(tile.id)) {
      setShakeIds(new Set([tile.id])); setTimeout(() => setShakeIds(new Set()), 400); return;
    }
    setHintIds(new Set());
    setSelected(prev => {
      if (prev.includes(tile.id)) return prev.filter(id => id !== tile.id);
      const ns = [...prev, tile.id];
      if (ns.length === matchSize) {
        const st = ns.map(id => tiles.find(t => t.id === id));
        if (st.every(t => t.symbolKey === st[0].symbolKey)) {
          setRemoving(new Set(ns));
          setTimeout(() => {
            setMatched(p => { const n = new Set(p); ns.forEach(id => n.add(id)); return n; });
            setRemoving(new Set()); setScore(s => s + matchSize * 10); setMoves(m => m + 1);
            if (activeTiles.length - matchSize === 0) {
              setGameWon(true); setRunning(false); setMaxLevel(ml => Math.max(ml, level + 1));
            }
          }, 350);
          return [];
        } else {
          setShakeIds(new Set(ns)); setTimeout(() => setShakeIds(new Set()), 400); return [];
        }
      }
      return ns;
    });
  }, [tiles, activeTiles, matchSize, matched, removing, visibleIds, gameWon, gameStuck, level]);

  const handleTrayClick = useCallback((tile) => {
    if (gameWon || gameOver || matched.has(tile.id)) return;
    if (!visibleIds.has(tile.id)) {
      setShakeIds(new Set([tile.id])); setTimeout(() => setShakeIds(new Set()), 400); return;
    }
    setHintIds(new Set());
    setUndoStack(prev => [...prev, { tray: [...tray], matchedIds: [...matched], score, moves }]);
    const nm = new Set(matched); nm.add(tile.id); setMatched(nm);
    const ins = { ...tile, trayId: Date.now() + Math.random() };
    let nt = [...tray];
    const si = nt.findIndex(t => t.symbolKey === tile.symbolKey);
    if (si !== -1) {
      let ls = si;
      while (ls + 1 < nt.length && nt[ls + 1].symbolKey === tile.symbolKey) ls++;
      nt.splice(ls + 1, 0, ins);
    } else { nt.push(ins); }
    const sc = {};
    nt.forEach(t => { if (!sc[t.symbolKey]) sc[t.symbolKey] = []; sc[t.symbolKey].push(t.trayId); });
    let mtIds = new Set();
    for (const s in sc) { if (sc[s].length >= 3) sc[s].slice(0, 3).forEach(id => mtIds.add(id)); }
    setTray(nt); setMoves(m => m + 1);
    if (mtIds.size > 0) {
      setTrayRemoving(mtIds);
      setTimeout(() => {
        setTray(c => c.filter(t => !mtIds.has(t.trayId)));
        setTrayRemoving(new Set()); setScore(s => s + 30);
      }, 400);
    } else if (nt.length >= TRAY_MAX) {
      setTimeout(() => { setGameOver(true); setRunning(false); }, 300);
    }
  }, [tiles, tray, matched, visibleIds, gameWon, gameOver, score, moves]);

  useEffect(() => {
    if (isTrayMode && !gameWon && !gameOver && tiles.length > 0) {
      if (tiles.filter(t => !matched.has(t.id)).length === 0 && tray.length === 0) {
        setGameWon(true); setRunning(false); setMaxLevel(ml => Math.max(ml, level + 1));
      }
    }
  }, [isTrayMode, matched, tray, tiles, gameWon, gameOver, level]);

  const handleClick = isTrayMode ? handleTrayClick : handleClassicClick;

  const handleUndo = useCallback(() => {
    if (!undoStack.length || undosLeft <= 0) return;
    const p = undoStack[undoStack.length - 1];
    setTray(p.tray); setMatched(new Set(p.matchedIds)); setScore(p.score); setMoves(p.moves);
    setGameOver(false); setRunning(true); setUndoStack(s => s.slice(0, -1)); setUndosLeft(u => u - 1);
  }, [undoStack, undosLeft]);

  const showHint = useCallback(() => {
    if (hintsLeft <= 0) return;
    setHintsLeft(h => h - 1);
    if (isTrayMode) {
      const free = activeTiles.filter(t => visibleIds.has(t.id));
      const ts = {}; tray.forEach(t => { ts[t.symbolKey] = (ts[t.symbolKey] || 0) + 1; });
      let ht = free.find(t => ts[t.symbolKey] >= 2) || free.find(t => ts[t.symbolKey] >= 1) || free[0];
      if (ht) setHintIds(new Set([ht.id]));
    } else {
      const free = activeTiles.filter(t => visibleIds.has(t.id));
      const byS = {};
      free.forEach(t => { if (!byS[t.symbolKey]) byS[t.symbolKey] = []; byS[t.symbolKey].push(t); });
      for (const s in byS) {
        if (byS[s].length >= matchSize) {
          setHintIds(new Set(byS[s].slice(0, matchSize).map(t => t.id))); break;
        }
      }
    }
    setTimeout(() => setHintIds(new Set()), 2500);
  }, [activeTiles, visibleIds, matchSize, isTrayMode, tray, hintsLeft]);

  const doShuffle = useCallback(() => {
    if (shufflesLeft <= 0) return;
    setShufflesLeft(s => s - 1);
    const ids = activeTiles.map(t => t.id);
    const syms = shuffle(activeTiles.map(t => ({ s: t.symbol, k: t.symbolKey })));
    setTiles(prev => {
      const next = [...prev];
      ids.forEach((aid, i) => {
        const idx = next.findIndex(t => t.id === aid);
        if (idx !== -1) next[idx] = { ...next[idx], symbol: syms[i].s, symbolKey: syms[i].k };
      });
      return next;
    });
    setScore(s => Math.max(0, s - 30)); setGameStuck(false); setRunning(true);
  }, [activeTiles, shufflesLeft]);

  const boardBounds = useMemo(() => {
    if (!tiles.length) return { width: 400, height: 300 };
    let mC = 0, mR = 0, mZ = 0;
    tiles.forEach(t => { if (t.col > mC) mC = t.col; if (t.row > mR) mR = t.row; if (t.z > mZ) mZ = t.z; });
    return {
      width: (mC + 1) * (TILE_W + GAP) + mZ * Z_OX + EDGE + 20,
      height: (mR + 1) * (TILE_H + GAP) + EDGE + 20,
    };
  }, [tiles]);

  const sortedTiles = useMemo(() => [...tiles].sort((a, b) => a.z - b.z || a.row - b.row || a.col - b.col), [tiles]);

  // Language selector component
  const LangSelector = () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center', marginBottom: 20 }}>
      <span style={{ color: '#a8c4a0', fontSize: 15, fontWeight: 600 }}>{t('language')}:</span>
      <div style={{ display: 'flex', gap: 8 }}>
        {[['en', 'English', '🇬🇧'], ['cs', 'Čeština', '🇨🇿']].map(([code, label, flag]) => (
          <button key={code} onClick={() => changeLang(code)} style={{
            padding: '10px 18px', borderRadius: 12, fontSize: 16, fontWeight: 600, cursor: 'pointer',
            border: lang === code ? '2px solid #6aad6a' : '2px solid rgba(255,255,255,0.15)',
            background: lang === code ? 'rgba(106,173,106,0.2)' : 'rgba(255,255,255,0.06)',
            color: lang === code ? '#a8e6a8' : '#8a9a82',
            transition: 'all 0.2s', minWidth: 120,
          }}>{flag} {label}</button>
        ))}
      </div>
    </div>
  );

  // ═══ MENU ═══
  if (screen === 'menu') {
    return (
      <div style={fullScreen}>
        <div style={cardStyle}>
          <div style={{ fontSize: 52, marginBottom: 8 }}>🀄</div>
          <h1 style={{ color: '#f0e6d2', fontSize: 32, fontWeight: 700, margin: '0 0 4px' }}>{t('title')}</h1>
          <p style={{ color: '#a8c4a0', fontSize: 16, margin: '0 0 24px' }}>{t('subtitle')}</p>
          <LangSelector />
          <div style={{ marginBottom: 24 }}>
            <label style={labelStyle}>{t('gameMode')}</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
              {[['tray', t('trayMatch')], ['scattered', t('scattered')], ['pairs', t('pairs')], ['triplets', t('triplets')]].map(([v, l]) => (
                <button key={v} onClick={() => setMode(v)} style={menuBtn(mode === v)}>{l}</button>
              ))}
            </div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 14, padding: '14px 18px', marginBottom: 28, border: '1px solid rgba(255,255,255,0.06)' }}>
            <p style={{ color: '#c4d4b8', fontSize: 15, margin: 0, lineHeight: 1.7 }}>
              {mode === 'tray' ? t('trayDesc')
                : mode === 'scattered' ? t('scatteredDesc')
                  : mode === 'pairs' ? t('pairsDesc')
                    : t('tripletsDesc')}
            </p>
          </div>
          <button onClick={() => setScreen('levels')} style={{
            width: '100%', padding: '18px', borderRadius: 16, border: 'none',
            background: 'linear-gradient(135deg, #4a9a4a, #2d7a2d)', color: '#fff',
            fontSize: 22, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 16px rgba(45,122,45,0.4)',
          }}>▶ {t('chooseLevel')}</button>
        </div>
      </div>
    );
  }

  // ═══ LEVELS ═══
  if (screen === 'levels') {
    return (
      <div style={fullScreen}>
        <div style={{ ...cardStyle, maxWidth: 540, padding: '40px 36px' }}>
          <button onClick={() => setScreen('menu')} style={{ ...btnStyle('#5a4a3a'), position: 'absolute', top: 18, left: 18 }}>← {t('back')}</button>
          <h2 style={{ color: '#f0e6d2', fontSize: 26, margin: '0 0 6px' }}>{t('selectLevel')}</h2>
          <p style={{ color: '#8aaa82', fontSize: 15, margin: '0 0 24px' }}>
            {mode === 'tray' ? t('trayMatch') : mode === 'scattered' ? t('scattered') : mode === 'pairs' ? t('pairs') : t('triplets')}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, maxWidth: 420, margin: '0 auto' }}>
            {Array.from({ length: 30 }).map((_, i) => {
              const lvl = i + 1;
              const unlocked = lvl <= maxLevel;
              const cfg = mode === 'scattered' ? getScatteredConfig(lvl) : getLevelConfig(lvl);
              return (
                <button key={lvl} onClick={() => unlocked && startGame(lvl)} disabled={!unlocked}
                  style={{
                    width: '100%', aspectRatio: '1', borderRadius: 14,
                    border: unlocked ? '2px solid rgba(106,173,106,0.4)' : '2px solid rgba(255,255,255,0.06)',
                    background: unlocked ? 'rgba(106,173,106,0.15)' : 'rgba(255,255,255,0.03)',
                    color: unlocked ? '#a8e6a8' : '#4a5a44', fontSize: 22, fontWeight: 700,
                    cursor: unlocked ? 'pointer' : 'default',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    minHeight: 56,
                  }}>
                  {unlocked ? lvl : '🔒'}
                  {unlocked && <span style={{ fontSize: 10, color: '#6a8a62', marginTop: 3 }}>{cfg.targetTiles || cfg.target}</span>}
                </button>
              );
            })}
          </div>
          <button onClick={() => setMaxLevel(30)} style={{ ...btnStyle('transparent'), marginTop: 18, fontSize: 13, color: '#4a5a44', border: 'none' }}>{t('unlockAll')}</button>
        </div>
      </div>
    );
  }

  // ═══ GAME ═══
  return (
    <div style={{
      minHeight: '100vh', background: 'linear-gradient(135deg, #0d3320 0%, #1a5c2a 50%, #0d3320 100%)',
      fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
      display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px 8px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 8, width: '100%', maxWidth: 800 }}>
        <button onClick={() => { setRunning(false); setScreen('levels'); }} style={btnStyle('#5a4a3a')}>← {t('levels')}</button>
        <div style={statStyle}>Lv.{level}</div>
        <div style={statStyle}>🏆 {score}</div>
        <div style={statStyle}>⏱ {formatTime(timer)}</div>
        <div style={statStyle}>🀄 {activeTiles.length}</div>
        <button onClick={showHint} disabled={hintsLeft <= 0} style={{ ...btnStyle(hintsLeft > 0 ? '#2a5a7a' : '#3a3a3a'), opacity: hintsLeft > 0 ? 1 : 0.4 }}>💡{hintsLeft}</button>
        {isTrayMode ? (
          <>
            <button onClick={handleUndo} disabled={undosLeft <= 0 || !undoStack.length}
              style={{ ...btnStyle(undosLeft > 0 && undoStack.length ? '#7a5a2a' : '#3a3a3a'), opacity: undosLeft > 0 && undoStack.length ? 1 : 0.4 }}>↩{undosLeft}</button>
            <button onClick={doShuffle} disabled={shufflesLeft <= 0}
              style={{ ...btnStyle(shufflesLeft > 0 ? '#6a4a6a' : '#3a3a3a'), opacity: shufflesLeft > 0 ? 1 : 0.4 }}>🔀{shufflesLeft}</button>
          </>
        ) : (
          <button onClick={doShuffle} style={btnStyle('#7a5a2a')}>🔀</button>
        )}
        <button onClick={() => startGame(level)} style={btnStyle('#2d7a2d')}>🔄</button>
      </div>

      <div style={{ color: '#8aaa82', fontSize: 14, marginBottom: 8, textAlign: 'center' }}>
        {isScattered ? t('scatteredHint')
          : isTrayMode ? t('hiddenTilesHint')
            : mode === 'pairs' ? t('matchTwo') : t('matchThree')}
        {!isTrayMode && selected.length > 0 && <span style={{ color: '#c4d488', marginLeft: 12 }}>{t('selected')}: {selected.length}/{matchSize}</span>}
      </div>

      {/* Board */}
      <div style={{ position: 'relative', width: boardBounds.width, height: boardBounds.height, margin: '0 auto', userSelect: 'none', flexShrink: 0 }}>
        {sortedTiles.map(tile => {
          const isMatched = matched.has(tile.id);
          const isRemoving = removing.has(tile.id);
          if (isMatched && !isRemoving) return null;
          const isVisible = visibleIds.has(tile.id);
          const isSelected = selected.includes(tile.id);
          const isHinted = hintIds.has(tile.id);
          const isShaking = shakeIds.has(tile.id);
          const left = tile.col * (TILE_W + GAP) + tile.z * Z_OX;
          const top = tile.row * (TILE_H + GAP) - tile.z * Z_OY;
          const hidden = !isVisible;
          return (
            <div key={tile.id} onClick={() => !hidden && handleClick(tile)} style={{
              position: 'absolute', left, top, width: TILE_W, height: TILE_H,
              zIndex: tile.z * 100 + tile.row * 2 + (isSelected ? 50 : 0),
              cursor: isVisible ? 'pointer' : 'default',
              transition: 'transform 0.2s, opacity 0.3s',
              transform: `${isRemoving ? 'scale(0.5)' : isSelected ? 'scale(1.08)' : 'scale(1)'} rotate(${tile.angle || 0}deg)`,
              opacity: isRemoving ? 0 : 1,
              animation: isShaking ? 'shake 0.3s ease-in-out' : 'none',
            }}>
              <div style={{
                position: 'absolute', left: EDGE, top: EDGE, width: TILE_W, height: TILE_H,
                borderRadius: 8, background: hidden ? '#3a5a32' : '#8a7a5a',
              }} />
              <div style={{
                position: 'absolute', left: 0, top: 0, width: TILE_W, height: TILE_H, borderRadius: 8,
                background: hidden ? 'linear-gradient(135deg, #3a6a3a, #2a5a2a)'
                  : isSelected ? '#fff8e0' : isHinted ? '#e0f0ff' : '#f5f0e1',
                border: hidden ? '2px solid #4a7a4a'
                  : isSelected ? '3px solid #d4a020' : isHinted ? '3px solid #4a90d9' : '2px solid #c4b898',
                boxShadow: isSelected ? '0 0 12px rgba(212,160,32,0.6)' : isHinted ? '0 0 12px rgba(74,144,217,0.5)' : 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: hidden ? 18 : 26, lineHeight: 1, transition: 'all 0.2s',
              }}>
                {hidden ? '🀄' : tile.symbol}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tray */}
      {isTrayMode && (
        <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ color: '#5a7a52', fontSize: 13, fontWeight: 600, marginBottom: 5, textTransform: 'uppercase', letterSpacing: 1.5 }}>{t('drawer')}</div>
          <div style={{
            display: 'flex', gap: 4, padding: '8px 14px',
            background: 'rgba(0,0,0,0.4)', borderRadius: 16,
            border: `2px solid ${tray.length >= TRAY_MAX - 1 ? 'rgba(220,80,60,0.5)' : 'rgba(255,255,255,0.1)'}`,
            minWidth: (TILE_W + 8) * TRAY_MAX + 24,
            justifyContent: 'center', alignItems: 'center',
            boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.3), 0 4px 16px rgba(0,0,0,0.3)',
            transition: 'border-color 0.3s',
          }}>
            {Array.from({ length: TRAY_MAX }).map((_, i) => {
              const tt = tray[i];
              const isRm = tt && trayRemoving.has(tt.trayId);
              return (
                <div key={i} style={{
                  width: TILE_W + 2, height: TILE_H + 2, borderRadius: 10,
                  border: tt ? 'none' : '2px dashed rgba(255,255,255,0.1)',
                  background: tt ? 'transparent' : 'rgba(255,255,255,0.02)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {tt && (
                    <div style={{
                      width: TILE_W, height: TILE_H, borderRadius: 8,
                      background: isRm ? '#90d890' : '#f5f0e1',
                      border: isRm ? '2px solid #4a9a4a' : '2px solid #c4b898',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 26, lineHeight: 1, transition: 'all 0.35s',
                      transform: isRm ? 'scale(0) rotate(20deg)' : 'scale(1)',
                      opacity: isRm ? 0 : 1,
                      boxShadow: isRm ? '0 0 20px rgba(74,154,74,0.6)' : '0 2px 6px rgba(0,0,0,0.2)',
                    }}>{tt.symbol}</div>
                  )}
                </div>
              );
            })}
          </div>
          <div style={{ color: tray.length >= TRAY_MAX - 1 ? '#e8a080' : '#5a7a52', fontSize: 13, marginTop: 5, fontWeight: 600 }}>
            {tray.length >= TRAY_MAX - 1 && tray.length < TRAY_MAX ? `⚠️ ${t('oneSlotLeft')}` : t('slotsFree', { free: TRAY_MAX - tray.length, total: TRAY_MAX })}
          </div>
        </div>
      )}

      {/* ═══ OVERLAYS ═══ */}
      {gameWon && (
        <Overlay>
          <div style={{ fontSize: 52, marginBottom: 8 }}>⭐</div>
          <h2 style={{ color: '#f0e6d2', fontSize: 28, margin: '0 0 6px' }}>{t('levelComplete', { level })}</h2>
          <p style={{ color: '#a8c4a0', fontSize: 17, margin: '0 0 6px' }}>{t('score')}: {score} • {formatTime(timer)}</p>
          <p style={{ color: '#8aaa82', fontSize: 15, margin: '0 0 22px' }}>{moves} {t('moves')}</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            {level < 30 && <button onClick={() => startGame(level + 1)} style={{ ...btnStyle('#2d7a2d'), padding: '14px 22px', fontSize: 17 }}>{t('nextLevel', { level: level + 1 })} →</button>}
            <button onClick={() => startGame(level)} style={{ ...btnStyle('#5a4a3a'), padding: '14px 22px', fontSize: 17 }}>🔄 {t('replay')}</button>
            <button onClick={() => { setRunning(false); setScreen('levels'); }} style={{ ...btnStyle('#3a3a5a'), padding: '14px 22px', fontSize: 17 }}>📋 {t('levels')}</button>
          </div>
        </Overlay>
      )}
      {gameOver && !gameWon && (
        <Overlay color="red">
          <div style={{ fontSize: 52, marginBottom: 12 }}>😔</div>
          <h2 style={{ color: '#f0e6d2', fontSize: 26, margin: '0 0 10px' }}>{t('drawerFull')}</h2>
          <p style={{ color: '#c4a888', fontSize: 16, margin: '0 0 22px' }}>{undosLeft > 0 ? t('useUndo') : t('betterLuck')}</p>
          <div style={{ display: 'flex', gap: 12 }}>
            {undosLeft > 0 && undoStack.length > 0 && <button onClick={handleUndo} style={{ ...btnStyle('#7a5a2a'), flex: 1, padding: 16, fontSize: 18 }}>↩ {t('undo')} ({undosLeft})</button>}
            <button onClick={() => startGame(level)} style={{ ...btnStyle('#2d7a2d'), flex: 1, padding: 16, fontSize: 18 }}>🔄 {t('retry')}</button>
          </div>
        </Overlay>
      )}
      {gameStuck && !gameWon && !isTrayMode && (
        <Overlay color="amber">
          <div style={{ fontSize: 52, marginBottom: 12 }}>🤔</div>
          <h2 style={{ color: '#f0e6d2', fontSize: 26, margin: '0 0 10px' }}>{t('noMovesLeft')}</h2>
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={doShuffle} style={{ ...btnStyle('#7a5a2a'), flex: 1, padding: 16, fontSize: 18 }}>🔀 {t('shuffle')}</button>
            <button onClick={() => startGame(level)} style={{ ...btnStyle('#2d7a2d'), flex: 1, padding: 16, fontSize: 18 }}>🔄 {t('retry')}</button>
          </div>
        </Overlay>
      )}
      <style>{`@keyframes shake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-4px)} 40%{transform:translateX(4px)} 60%{transform:translateX(-3px)} 80%{transform:translateX(3px)} }`}</style>
    </div>
  );
}

function Overlay({ children, color = 'green' }) {
  const bg = color === 'red' ? '#3a1a1a' : color === 'amber' ? '#3a2a1a' : '#1a3a1a';
  const bdr = color === 'red' ? '#9a3a3a' : color === 'amber' ? '#9a6a3a' : '#4a9a4a';
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: `linear-gradient(135deg, ${bg}, ${bg}ee)`, borderRadius: 24, padding: '44px 40px', textAlign: 'center', border: `2px solid ${bdr}`, boxShadow: '0 20px 60px rgba(0,0,0,0.5)', maxWidth: 460, width: '92%' }}>{children}</div>
    </div>
  );
}

const fullScreen = { minHeight: '100vh', background: 'linear-gradient(135deg, #0d3320 0%, #1a5c2a 50%, #0d3320 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif" };
const cardStyle = { background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', borderRadius: 24, padding: '48px 40px', maxWidth: 500, width: '94%', textAlign: 'center', border: '1px solid rgba(255,255,255,0.12)', boxShadow: '0 20px 60px rgba(0,0,0,0.4)', position: 'relative' };
const btnStyle = (bg) => ({ padding: '12px 16px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.15)', background: bg, color: '#e8e0d4', fontSize: 16, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s', whiteSpace: 'nowrap' });
const statStyle = { padding: '8px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.07)', color: '#c4d4b8', fontSize: 15, fontWeight: 600, border: '1px solid rgba(255,255,255,0.08)' };
const labelStyle = { color: '#c4d4b8', fontSize: 15, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 };
const menuBtn = (active) => ({ flex: 1, padding: '14px 10px', borderRadius: 14, border: active ? '2px solid #6aad6a' : '2px solid rgba(255,255,255,0.1)', background: active ? 'rgba(106,173,106,0.15)' : 'rgba(255,255,255,0.04)', color: active ? '#a8e6a8' : '#8a9a82', fontSize: 16, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' });
