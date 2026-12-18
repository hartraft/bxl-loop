# Project Review — Brussels Loop

## Executive Summary

The project has undergone a major architectural transformation across 4 PRs (#163-#166), replacing ~52,000 lines of monolithic landmark code with ~5,000 lines of modular, data-driven systems. However, the old code path is still active — the new modules are additive but not yet integrated.

## Codebase Statistics

| Metric | Value |
|--------|-------|
| Total JS lines | ~83,689 |
| Old landmarks (`brussels-landmarks.js`) | 52,619 lines |
| New modular landmarks (`js/landmarks/`) | 5,114 lines |
| City systems (`js/city/`) | 3,250 lines |
| Test files | 40 files, 21,172 lines |
| Total JS files | 82 |

## What Was Accomplished

### PR #163 — Grand-Place Rebuild
- **28,062 → 2,126 lines** (92.4% reduction)
- 8 modular files with 3-level LOD
- 881 → 16 draw calls (98.2% reduction)
- 26 behavioral tests replacing string-matching

### PR #164 — Royal Palace Rebuild
- **6,284 → 1,281 lines** (79.6% reduction)
- 5 modular files with 3-level LOD
- 215 → 28 draw calls (87% reduction)
- 17 behavioral tests

### PR #165 — Collision + Terrain Fixes
- Added missing collider layouts for 7 landmarks (130 → 240 colliders)
- Added terrain data warning UI
- 7 regression tests for collider coverage

### PR #166 — Remaining Landmarks
- **~18,000 → ~1,600 lines** (91% reduction)
- Bourse, Mont des Arts (with bug fixes), Gare du Nord, Cinquantenaire, Palais de Justice, Schuman, Cathedral, European Parliament, Koekelberg Basilica, Manneken Pis
- Fixed Mont des Arts floating esplanade and missing colliders

## Critical Issues Remaining

### 1. Old Code Path Still Active (CRITICAL)
`js/brussels-landmarks.js` (52,619 lines) is still the active code path in `main.js`. The new modular code in `js/landmarks/` is not yet integrated. This means:
- Players still experience the old micro-detail-heavy landmarks
- The performance improvements are not realized
- The collision fixes from PR #165 work (they modify `brussels-colliders.js` which is shared)
- But the LOD system, draw call reductions, and clean architecture are not active

**Fix needed**: Create an integration PR that swaps the old landmark builders for the new modular ones in `buildBrusselsLandmarks()`.

### 2. String-Matching Tests (HIGH)
21,172 lines of tests, many of which check for exact source code patterns (e.g., `assert.ok(source.includes('specific string'))`). These are brittle and break on any refactoring.

**Fix needed**: Replace string-matching tests with behavioral tests that check geometry, bounds, and runtime behavior.

### 3. Terrain Data Missing (MEDIUM)
The DTM terrain data is not checked into git. The world runs on a flat-ground fallback. A warning was added in PR #165, but the data pipeline needs to be part of the deploy process.

**Fix needed**: Integrate terrain data generation into CI/deploy pipeline.

### 4. Large Non-Landmark Files (LOW)
Several non-landmark files are large but not problematic:
- `ridebxl.js`: 2,172 lines (ride-hailing game logic)
- `brussels-map.js`: 1,879 lines (map UI)
- `controllers.js`: 1,728 lines (player physics)
- `pedestrians.js`: 1,643 lines (pedestrian simulation)

These are reasonable sizes for their complexity and don't need immediate refactoring.

## Recommended Next Steps

### Immediate (Next PR)
1. **Integrate new modular landmarks** — Swap old builders in `buildBrusselsLandmarks()` for new modular ones
2. **Verify visual parity** — Ensure new landmarks look correct in-game
3. **Remove old code** — Delete the 52,619-line `brussels-landmarks.js` landmark builders once integration is verified

### Short-term
4. **Replace string-matching tests** — Convert to behavioral tests
5. **Integrate terrain data** — Add to CI/deploy pipeline

### Long-term
6. **Performance profiling** — Measure real-world FPS improvements from LOD system
7. **Documentation** — Update SPEC.md and INTEGRATION.md to reflect new architecture

## Architecture Pattern Established

All new landmark modules follow this pattern:
```
js/landmarks/<name>/
├── materials.js       — PBR material library
├── <name>.js          — Main geometry builder (3 LOD levels)
├── <name>-data.js     — Data definitions (optional)
├── <name>-surroundings.js — Surrounding area (optional)
└── index.js           — Orchestrator with LOD switching
```

Each module exports:
- `build<Name>(parent, materials, lod)` — Geometry builder
- `build<Name>Complex(scene, opts)` — Full orchestrator with LOD, colliders, night lighting
- `get<Name>Colliders()` — Collider definitions

## Metrics Summary

| PR | Scope | Before | After | Reduction |
|----|-------|--------|-------|-----------|
| #163 | Grand-Place | 28,062 | 2,126 | 92.4% |
| #164 | Royal Palace | 6,284 | 1,281 | 79.6% |
| #166 | Remaining | ~18,000 | ~1,600 | 91% |
| **Total** | **All landmarks** | **~52,000** | **~5,000** | **90%** |

Draw call reductions:
- Grand-Place: 881 → 16 (98.2%)
- Royal Palace: 215 → 28 (87%)

Collision coverage:
- Before PR #165: 9/16 landmarks had colliders
- After PR #165: 16/16 landmarks have colliders (240 total)
