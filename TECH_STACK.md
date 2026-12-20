# LEVEL UP — Tech Stack

> **Current Stage:** Level 2.5 — Personal Growth RPG with AI Companion (Nova)
> **Version:** 1.0.0 · **Last Updated:** November 2026

---

## 1. Runtime & Build

| Layer | Technology | Version | Role |
|---|---|---|---|
| **JS Runtime** | Node.js | v24.19.0 | Local development & build tooling |
| **Bundler** | Vite | ^6.1.0 | Dev server (HMR), production build, asset fingerprinting |
| **Module System** | ES Modules (`"type": "module"`) | — | Native ESM throughout; no CommonJS |
| **Build Output** | Static files in `dist/` | — | Deployable to any static host (Netlify, Vercel, GitHub Pages) |

---

## 2. Frontend Framework

| Technology | Version | Usage |
|---|---|---|
| **React** | ^19.0.0 | UI component tree, hooks, context |
| **React DOM** | ^19.0.0 | DOM rendering |
| **JSX** | via `@vitejs/plugin-react` ^4.3.4 | Transpilation via Babel fast-refresh |

> [!NOTE]
> React 19 is used — no legacy class components. All state is managed via hooks and Context API.

---

## 3. Styling

| Technology | Version | Usage |
|---|---|---|
| **Tailwind CSS** | ^4.0.7 | Utility-first CSS; dark theme tokens; custom `font-heading`, `font-cyber` classes |
| **@tailwindcss/vite** | ^4.0.7 | Tailwind v4 Vite plugin (replaces PostCSS config) |
| **tailwind-merge** | ^3.0.1 | Safe conditional className merging (`twMerge`) |
| **clsx** | ^2.1.1 | Conditional className composition |
| **Custom CSS** | `src/styles/index.css` | RPG-specific classes: `.game-hud-panel`, `.cyber-card`, `.rarity-*`, `font-cyber` font-face, neon glow animations |

**Design tokens in use:**
- Colour palette: deep navy (`#070a12`), charcoal (`#0c1224`), cyan (`#22d3ee`), purple (`#8b5cf6`), amber (`#f59e0b`)
- Typography: `font-heading` (display), `font-cyber` (monospace HUD), `font-sans` (body)

---

## 4. Animation & Motion

| Technology | Version | Usage |
|---|---|---|
| **Framer Motion** | ^12.4.7 | Page transitions, modal enter/exit, floating avatar, XP particle arcs, hover states, `AnimatePresence` for unmount animations |
| **canvas-confetti** | ^1.9.4 | Burst confetti on quest completion and level-up events |
| **CSS Animations** | `index.css` | `animate-pulse`, custom `@keyframes` glow effects, scanline overlays |

---

## 5. Icons

| Technology | Version | Usage |
|---|---|---|
| **Lucide React** | ^0.475.0 | All UI icons — navigation, quest types, attributes, HUD elements, modals |

---

## 6. AI / Verification

| Component | Type | Description |
|---|---|---|
| **Nova AI Coach** | Rule-based context engine | Reads player state (level, XP, completed quests, energy mode, skill progress) and returns contextually relevant advice strings. No external API — fully client-side. |
| **Python Code Verifier** | Regex pattern matcher | `src/utils/aiVerifier.js` — validates that submitted text contains genuine Python syntax (`def`, `import`, `for`, `class`, etc.) before awarding quest XP |
| **Reading Summary Verifier** | NLP heuristic | Checks word count ≥ 8, unique word count ≥ 4, minimum length ≥ 40 chars to prevent spam submission |
| **AI Coach Prompts** | Static data | `AI_COACH_PROMPTS` in `initialMockData.js` — context-aware prompt templates keyed by player state |

> [!IMPORTANT]
> Nova is currently a **Stage 1–2 AI** (context-aware rule engine). No LLM API is connected. Stage 3 (adaptive growth coach via Gemini API) is a planned future enhancement.

---

## 7. Audio

| Component | File | Description |
|---|---|---|
| **audioFX** | `src/utils/audioFX.js` | Web Audio API synthesizer — generates all sound effects procedurally (no audio files). Includes: `playClick`, `playQuestComplete`, `playLevelUp`, `playPowerUp`, `playUnlock`. Respects global `soundEnabled` toggle. |

---

## 8. State Management

| Approach | File | Description |
|---|---|---|
| **React Context API** | `src/context/GameStateContext.jsx` | Single global store — no Redux or Zustand. All game state lives here. |
| **In-memory only** | — | No localStorage, no IndexedDB, no backend. State resets on page refresh. |

**State shape managed by GameStateContext:**

```
player          → level, XP, title, attributes (5), equipped items, streak
quests          → array with variants per energy mode, completion flags, momentum state
skillTrees      → hierarchical skill nodes with progress per branch
worldStations   → sanctuary locations with tier and unlock state
inventory       → outfits, accessories, pets, backgrounds with rarity & equip state
achievements    → unlock flags and progress counters
activeTab       → current page routing (string)
energyLevel     → 'low' | 'balanced' | 'high'
novaSpeech      → current Nova dialogue string
toasts          → queued notification messages
flyingParticles → animated XP particle data
modals          → levelUpModal, aiModal, addQuestModal, frictionModal, proofModal
soundEnabled    → global audio toggle
```

---

## 9. Data Layer

| Component | File | Description |
|---|---|---|
| **Mock Data** | `src/data/initialMockData.js` | Single source of truth for all initial game content. Exports: `INITIAL_PLAYER`, `INITIAL_QUESTS`, `HIERARCHICAL_SKILL_TREES`, `WORLD_STATIONS`, `INITIAL_INVENTORY`, `INITIAL_ACHIEVEMENTS`, `AI_COACH_PROMPTS` |
| **Quest Variants** | Inside `INITIAL_QUESTS` | Each quest has 3 variants (`low`, `balanced`, `high`) with different titles, durations, XP rewards, and attribute gains |
| **No Backend** | — | Fully client-side. No API calls, no database, no authentication |

---

## 10. Asset Pipeline

| Asset | Location | Notes |
|---|---|---|
| **Sanctuary Background** | `src/assets/sanctuary-bg.jpg` | High-resolution anime RPG scene (user-provided). Used as CSS `background-image` with `imageRendering: high-quality` and GPU compositing (`translateZ(0)`) to avoid upscaling artefacts |
| **Inventory Item Art** | `src/components/InventoryItemArt.jsx` | Handcrafted inline SVG illustrations for all 10 inventory items — no external image files |
| **Avatar / Hero** | `src/components/Avatar.jsx` | CSS crop of `sanctuary-bg.jpg` using scaled `img` with negative offsets to extract the anime heroine at native resolution |
| **Fonts** | Google Fonts (CDN) | Loaded via `index.html` `<link>` |

---

## 11. Development Tooling

| Tool | Purpose |
|---|---|
| **Vite HMR** | Instant hot module replacement during development |
| **ESLint** | (available via Vite template, not explicitly configured) |
| **npm** | Package manager |
| **Windows / PowerShell** | Development environment |

---

## 12. Deployment

| Method | Description |
|---|---|
| **Local Dev** | `npm run dev` → `http://localhost:3000/` |
| **Production Build** | `npm run build` → outputs to `dist/` (~530KB JS, ~530KB image, ~113KB CSS gzipped) |
| **Static Hosting** | Drag `dist/` to Netlify — zero config required. Also compatible with Vercel, GitHub Pages, Cloudflare Pages |
| **No SSR** | Pure SPA — no server-side rendering |

---

## 13. Browser Compatibility

| Browser | Support |
|---|---|
| Chrome / Edge (Chromium) | ✅ Full support |
| Firefox | ✅ Full support |
| Safari | ✅ Full support (Web Audio API available) |
| Mobile browsers | ✅ Responsive layout |

> [!NOTE]
> `imageRendering: high-quality` is a CSS hint and may fall back gracefully on older browsers without breaking layout.
