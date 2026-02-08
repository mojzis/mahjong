# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Mahjong Solitaire is a mobile-first tile matching game **targeting older users on mobile phones**. Performance and UX are critical priorities.

## Commands

```bash
bun install          # Install dependencies
bun run dev          # Start dev server
bun test             # Run all tests
bun test src/utils   # Run tests in a specific directory
bun run build        # Production build (outputs to dist/)
```

## Architecture

**State Management**: All game state lives in `App.tsx` using React hooks. No external state library.

**Screen Flow**: `App.tsx` renders one of three screens based on `screen` state:
- `MenuScreen` → `LevelsScreen` → `GameScreen`

**Game Modes** (`GameMode` type):
- `tray` / `scattered`: Tiles go to a 7-slot tray; 3 matching tiles vanish
- `pairs` / `triplets`: Classic matching on the board

**Key Game Logic**:
- `isTileFree()` in `utils/tiles.ts`: Determines if a tile can be clicked (not blocked by tiles above at z+1)
- `assignSymbols()`: Distributes symbols in groups of 3 across tile positions
- `generateLevelLayout()` / `generateScatteredLayout()`: Create tile positions for each mode

## Testing Requirements

All pure functions in `utils/`, `config/`, and `layouts/` must have tests. Run `bun test` before committing.

## Localization (Critical)

The app supports English (`en`) and Czech (`cs`). **All user-facing text must be translated to Czech.**

Translations are in `src/constants/translations.ts`. When adding new strings:
1. Add the English key to `translations.en`
2. Add the Czech translation to `translations.cs`
3. Use `t(lang, 'keyName')` in components

Czech translations should be reviewed for:
- Natural phrasing (not literal translation)
- Appropriate formality for older users
- Clarity on mobile screens (short text preferred)

## Performance Considerations

Target audience uses older mobile phones. Keep in mind:
- Minimize re-renders (use `useMemo` for computed values like `activeTiles`, `visibleIds`)
- CSS-in-JS styles are defined inline; avoid creating new style objects on each render
- Layout generators run once per level start, not per frame

## Deployment

Build outputs to `dist/` with base path `/mahjong/` for GitHub Pages.
