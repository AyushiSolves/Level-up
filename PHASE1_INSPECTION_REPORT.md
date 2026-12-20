# LEVEL UP — Phase 1 Codebase Inspection Report

> **Inspection Date:** November 2026  
> **Scope:** Read-only analysis. No code has been changed.  
> **Rule:** Every finding is based on actual file contents, not prior documentation.

---

## A. Current Architecture Overview

The application is a single-page React app. Navigation is fully in-memory via a string `activeTab` state value stored in `GameStateContext`. There is no URL routing, no backend, and no persistence.

```
main.jsx
└── App (GameStateProvider)
    └── MainContent
        ├── GameHUD          ← always rendered; hides itself on 'home' tab
        ├── [Active Page]    ← switched by activeTab string in a switch()
        └── 7 modal overlays ← always mounted in the DOM
```

The global store is a single React Context (`GameStateContext.jsx`) of 417 lines. It holds all game data, all UI state, all actions, and all side-effect logic in one file.

Data is seeded from `initialMockData.js` (771 lines) and lives entirely in memory. It resets on every page refresh.

---

## B. Project Structure and Its Problems

### Current folder layout

```
src/
├── App.jsx
├── main.jsx
├── assets/        sanctuary-bg.jpg
├── components/    17 files  ← mix of UI, modals, games, layout
├── context/       GameStateContext.jsx
├── data/          initialMockData.js
├── pages/         7 files
├── styles/        index.css
└── utils/         audioFX.js, aiVerifier.js
```

### Structural problems

**1. `components/` is a dumping ground**

It currently contains:
- Layout components (`GameHUD`, `Navigation`, `TopHeader`, `XPBar`)
- Modal dialogs (`AICoachModal`, `AddQuestModal`, `FrictionCrusherModal`, `LevelUpModal`, `ProofVerificationModal`, `WorldItemModal`)
- Reusable UI atoms (`Avatar`, `FlyingXP`, `ToastNotification`, `QuestCard`, `InventoryItemArt`)
- Interactive mini-games (`CyberRunnerGame`, `HackingPuzzleGame`, `ArcadeHallModal`)
- Full environment views (`WorldEnvironment`, `SanctuaryWorld`)
- Orphaned/legacy components (`Navigation`, `WorldEnvironment`, `BossRaidSection`, `NPCNova`, `EnergySelector`)

This makes it hard to find anything or understand what is active versus legacy.

**2. No `hooks/` directory**

There are no custom hooks. Logic that belongs in a hook (like the energy label formatter, XP percentage calc, or modal state management) is repeated inline in multiple components.

**3. No `constants/` or `config/` separation**

Tab IDs (`'home'`, `'quests'`, etc.) are raw strings scattered across 8+ files. If a tab ID changes, it must be found and replaced everywhere manually.

**4. `initialMockData.js` is 771 lines of mixed concerns**

It contains player state, quest data, skill tree data, world station data, inventory, achievements, and AI prompts — all in one flat file. Finding and changing any section requires scrolling through the entire file.

---

## C. Critical Bugs and Technical Weaknesses

### BUG 1 — Level-up logic is hardcoded and broken for general use

**File:** `GameStateContext.jsx` lines 136–196

```js
const newTitle = "Focused Builder"; // ← hardcoded string
// ...
currentXP: newXP - prevPlayer.maxXP + 100, // ← arbitrary +100 offset
maxXP: 3200, // ← hardcoded next-level XP requirement
```

**What is wrong:** The game sets the new title to "Focused Builder" for every level-up, regardless of what level the player reaches. The next maxXP is always hardcoded to 3200. The XP carry-over formula (`newXP - prevPlayer.maxXP + 100`) adds a magic `+100` with no explanation.

**Why it matters:** A second level-up will always set title to "Focused Builder" and maxXP to 3200 again. The progression system is broken beyond the first level-up event.

**Risk of fixing:** Medium. Requires defining a level progression table. Must not be changed until the data model is agreed on.

---

### BUG 2 — `addToast` is called inside a `setPlayer` state updater function

**File:** `GameStateContext.jsx` lines 123–124

```js
setPlayer(prevPlayer => {
  // ...
  addToast(`ATTRIBUTE LEVEL UP! ...`, 'xp'); // ← side effect inside state updater
  // ...
});
```

**What is wrong:** React can call state updater functions more than once in Strict Mode (which is enabled in `main.jsx`). Calling `addToast` inside `setPlayer`'s callback means the toast can fire twice in development.

**Why it matters:** In production this is not visible, but in development it creates duplicate notifications. It is also an architectural problem — state updater functions should be pure and must not have side effects.

**Risk of fixing:** Low. The fix is to move the toast call outside the `setPlayer` call, based on a flag set before calling setPlayer.

---

### BUG 3 — `Skull` icon is imported but no longer used in `GameHUD.jsx`

**File:** `GameHUD.jsx` line 9

```js
import { ..., Skull, ... } from 'lucide-react';
```

`Skull` was imported for Boss Raid navigation which has been removed. It is never used. This is a warning in builds and clutters the import.

**Risk of fixing:** None. Remove the import.

---

### BUG 4 — Notifications popover contains hardcoded static data

**File:** `GameHUD.jsx` lines 260–268

```jsx
<p>Consistency King: 14-day daily quest streak achieved!</p>
<p>Level Up Your Skills: Reach Level 25 (+300 XP)</p>
```

**What is wrong:** These notifications are always the same static strings regardless of actual player state. The bell icon always shows a red pulsing badge as if there are always new unread notifications.

**Why it matters:** This creates false information. A user who reads these notifications will see the same stale text every time they open the app. The red badge never clears.

**Risk of fixing:** Low for cleanup; medium if real dynamic notifications are added later.

---

### BUG 5 — `equipItem` category key derivation is unreliable

**File:** `GameStateContext.jsx` lines 334

```js
const categoryKey = item.category.toLowerCase().replace(/s$/, '');
```

**What is wrong:** This strips a trailing "s" to convert "Outfits" → "outfit", "Accessories" → "accessorie" (not "accessory"), "Pets" → "pet", "Backgrounds" → "background".

"Accessories" becomes "accessorie" which does not match the `player.equipped` key `"accessory"`. The `player.equipped` object is never correctly updated when equipping an accessory.

**Why it matters:** Equipping an accessory updates `inventory` correctly but sets `player.equipped.accessorie` (a non-existent key) instead of `player.equipped.accessory`. The character avatar reads `player.equipped.accessory` and will not reflect the change.

**Risk of fixing:** Low. Replace the regex with an explicit map object.

---

### BUG 6 — `WorldItemModal` is imported and mounted in `App.jsx` but `setSelectedWorldItem` is never called from active components

**File:** `App.jsx` line 8, `GameStateContext.jsx` line 32

`WorldItemModal` relies on `selectedWorldItem` state. `setSelectedWorldItem` exists in context but is not called by `SanctuaryWorld.jsx` (which uses its own local `stationModal` state instead). `WorldItemModal` is always rendered but can never be opened by the user.

**Why it matters:** Dead component in the render tree. Wastes a small amount of memory and obscures which modal system is actually active.

**Risk of fixing:** Low. Either wire it up or remove it. Do not remove without verifying `WorldItemModal.jsx` content first.

---

### BUG 7 — `AICoachModal` initial greeting has a hardcoded streak value

**File:** `AICoachModal.jsx` line 22

```js
text: `...You are Level ${player.level} with a 14-day streak...`
```

The streak is hardcoded to `14` instead of reading `player.streak`. If the player's streak changes, the greeting will be wrong.

**Risk of fixing:** None. Replace `14` with `player.streak`.

---

### WEAKNESS 1 — All state is in a single 417-line context file

`GameStateContext.jsx` manages: player data, quest state, skill trees, world stations, inventory, achievements, all UI modal flags, energy mode, toast queue, flying particle queue, Nova speech, and 6 action functions.

This is too much for one file. A bug in quest completion can crash the inventory. Adding a new feature requires editing a file that touches everything. It is difficult to test any single piece in isolation.

This is not a critical bug but it is the most important architectural problem to address.

---

### WEAKNESS 2 — No persistence whatsoever

There is no `localStorage` save. Every page refresh resets all progress, completed quests, equipped items, and XP. This is acceptable for a prototype but means the app cannot be used as an actual productivity tool.

This is noted here for documentation. It is a Phase 2 concern.

---

### WEAKNESS 3 — XP values are inconsistent and vary significantly

XP per quest across energy modes:

| Quest | Low XP | Balanced XP | High XP |
|---|---|---|---|
| Python problems | 40 | 100 | 140 |
| Workout | 30 | 80 | 120 |
| Read article | 25 | 60 | 95 |
| Meditation | 15 | 25 | 45 |
| Deep Focus | 25 | 55 | 85 |
| Momentum Spark | 15 | 15 | 15 |

There is no consistent XP formula. The future product rule (1 XP per completed task) is not yet reflected. Document these values now for Phase 2 redesign. **Do not change XP in Phase 1.**

---

### WEAKNESS 4 — `AnalyticsPage` weekly XP chart data is entirely hardcoded

**File:** `AnalyticsPage.jsx` lines 12–20

```js
const weeklyDays = [
  { day: 'MON', xp: 180, active: true },
  { day: 'TUE', xp: 220, active: true },
  ...
];
```

The "+18% vs last week" text is also a static string. The analytics page shows convincing-looking data that is completely fabricated and never changes. The only real data shown is `player.weeklyXP`, `player.streak`, `player.totalQuestsCompleted`, and quest completion rate.

---

### WEAKNESS 5 — `setTimeout`-based animation timers in context are not cleaned up

**File:** `GameStateContext.jsx` lines 89–92, 97–98, 174–186

```js
setTimeout(() => setFlyingParticles(...), 1000);
setTimeout(() => setCharacterReacting(false), 1200);
setTimeout(() => setNovaReacting(false), 2000);
setTimeout(() => { setLevelUpData(...); setLevelUpModalOpen(true); }, 800);
```

If a component unmounts before these timers fire (e.g., user navigates away rapidly), the setState calls will fire on an unmounted context, which can produce React warnings and unexpected state changes. These should use `useEffect` with cleanup.

---

## D. Components / Files That Need Attention

| File | Issue | Action |
|---|---|---|
| `GameStateContext.jsx` | Too large; mixed responsibilities | Split into logical sections (Phase 1) |
| `GameHUD.jsx` | Unused `Skull` import; hardcoded notifications | Remove import; note notification system for later |
| `AnalyticsPage.jsx` | Fully hardcoded chart data | Add clear "simulated data" comment; real data in Phase 2 |
| `AICoachModal.jsx` | Hardcoded streak value in greeting | Fix: use `player.streak` |
| `GameStateContext.jsx` (equipItem) | Category key derivation bug | Fix: use explicit map |
| `GameStateContext.jsx` (level-up) | Hardcoded title and maxXP | Document; fix in Phase 2 when progression table is defined |
| `initialMockData.js` | 771-line monolith | Split by domain into separate files |
| `WorldItemModal.jsx` | Mounted but unreachable | Investigate and either wire up or remove |
| `Navigation.jsx` | Fully superseded by `GameHUD.jsx` | Confirm unused, then remove |
| `WorldEnvironment.jsx` | Superseded by `SanctuaryWorld.jsx` | Confirm unused, then remove |
| `BossRaidPage.jsx` | Not routed; user confirmed removal | Confirm no references, then remove |
| `BossRaidSection.jsx` | Only used by BossRaidPage | Remove with BossRaidPage |
| `EnergySelector.jsx` | May be superseded by inline dropdowns | Verify usage before removing |
| `NPCNova.jsx` | Separate from AICoachModal; verify which is active | Investigate before removing |
| `TopHeader.jsx` | Verify if used by any page | Check, remove if orphaned |
| `XPBar.jsx` | Verify if used or if XPBar is inline in GameHUD | Check, remove if orphaned |

---

## E. Components / Files That Should Remain Untouched

These are working, well-structured, and directly used:

| File | Reason to keep |
|---|---|
| `SanctuaryWorld.jsx` | Core home screen; complex and functional |
| `Avatar.jsx` | Working; used by CharacterPage |
| `QuestCard.jsx` | Functional quest UI |
| `FrictionCrusherModal.jsx` | Anti-procrastination flow; core feature |
| `ProofVerificationModal.jsx` | Verification flow; core feature |
| `AICoachModal.jsx` | Core Nova interface; keep, just fix hardcoded streak |
| `AddQuestModal.jsx` | Custom quest creation; working |
| `ArcadeHallModal.jsx` | Mini-game launcher; keep |
| `CyberRunnerGame.jsx` | Mini-game; keep |
| `HackingPuzzleGame.jsx` | Mini-game; keep |
| `LevelUpModal.jsx` | Level-up celebration; keep |
| `FlyingXP.jsx` | XP particle animation; keep |
| `ToastNotification.jsx` | Notification display; keep |
| `InventoryItemArt.jsx` | SVG art for inventory; keep |
| `SkillsPage.jsx` | Functional skills page |
| `CharacterPage.jsx` | Functional character sheet |
| `InventoryPage.jsx` | Functional inventory |
| `AchievementsPage.jsx` | Functional trophy page |
| `QuestsPage.jsx` | Functional quest board |
| `HomePage.jsx` | Entry point for home |
| `audioFX.js` | Audio engine; working |
| `aiVerifier.js` | Verification logic; working |
| `styles/index.css` | RPG theme styles |
| `assets/sanctuary-bg.jpg` | Background image |

---

## F. Recommended Improvements

### CRITICAL — Fix before anything else

**F1. Fix `equipItem` accessory key bug**
- **What:** `"Accessories".toLowerCase().replace(/s$/, '')` produces `"accessorie"` not `"accessory"`
- **Why:** Equipping an accessory does not update the avatar appearance
- **Change:** Replace regex with an explicit category-to-key map: `{ Outfits: 'outfit', Accessories: 'accessory', Pets: 'pet', Backgrounds: 'background' }`
- **Risk:** None

**F2. Move side effects out of `setPlayer` updater**
- **What:** `addToast` is called inside `setPlayer(prevPlayer => { addToast(...) })`
- **Why:** React Strict Mode can invoke updaters twice, causing duplicate toasts
- **Change:** Set a local variable inside the updater, then call `addToast` after `setPlayer` returns
- **Risk:** Low

**F3. Fix hardcoded `player.streak` in AICoachModal greeting**
- **What:** `"with a 14-day streak"` is static text
- **Why:** Wrong for any user whose streak is not 14
- **Change:** Replace with `player.streak`
- **Risk:** None

---

### IMPORTANT — Do in Phase 1

**F4. Remove unused `Skull` import from `GameHUD.jsx`**
- **Risk:** None

**F5. Verify and remove orphaned components**

Before removing any file, run a project-wide search for its name to confirm it is not imported anywhere. The candidates are:
`Navigation.jsx`, `WorldEnvironment.jsx`, `BossRaidPage.jsx`, `BossRaidSection.jsx`, `TopHeader.jsx`, `XPBar.jsx`, `EnergySelector.jsx`, `NPCNova.jsx`

**F6. Add a comment block to `AnalyticsPage.jsx` marking simulated data**
- **Why:** Prevents future confusion about what is real vs mock
- **Risk:** None

**F7. Extract tab ID strings to a constants file**
- **What:** `'home'`, `'quests'`, `'skills'`, `'character'`, `'inventory'`, `'achievements'`, `'analytics'` appear as raw strings in `App.jsx`, `GameHUD.jsx`, `SanctuaryWorld.jsx`, and others
- **Why:** A single typo creates a silent bug (default fallback renders HomePage)
- **Change:** Create `src/constants/tabs.js` exporting `export const TABS = { HOME: 'home', QUESTS: 'quests', ... }`
- **Risk:** Low

**F8. Document level-up progression hardcoding**
- **What:** Add a TODO comment in `GameStateContext.jsx` at the level-up block noting the hardcoded title and maxXP
- **Why:** Prevents future developers from assuming it is a real progression system
- **Risk:** None

**F9. Add `useRef`-based timer cleanup for `setTimeout` calls in context**
- **What:** The 4 `setTimeout` calls in `completeQuest` and `activateQuestMomentum` are not cleaned up
- **Why:** Can cause setState-on-unmount warnings in edge cases
- **Risk:** Low

---

### OPTIONAL — Can wait

**F10. Split `initialMockData.js` into domain files**
- Suggested: `playerData.js`, `questData.js`, `skillData.js`, `worldData.js`, `inventoryData.js`, `achievementData.js`, `aiPrompts.js`
- **Risk:** Low if imports are updated carefully

**F11. Evaluate React Router**
- Current in-memory routing works for the current scope
- React Router would add: browser back/forward, shareable URLs, protected routes for Phase 2 auth
- **Recommendation:** Add React Router in Phase 2 when authentication requires protected routes. It is not urgent now and adds complexity without immediate benefit
- **Risk of adding now:** Low technically, but unnecessary for Phase 1

**F12. Consider splitting GameStateContext**
- Possible split: `PlayerContext` (player, attributes, XP), `QuestContext` (quests, actions), `UIContext` (modals, toasts, activeTab, energyLevel)
- **Risk:** Medium — many components destructure from `useGameState()`. Every component import stays the same but the Provider tree changes
- **Recommendation:** Only split if the context file keeps growing. It is currently manageable at 417 lines

---

## G. Step-by-Step Phase 1 Implementation Plan

Each step must be verified with a production build (`npm run build`) before moving to the next.

### Step 1 — Verify orphaned files (read-only)
Search for imports of: `Navigation`, `WorldEnvironment`, `BossRaidPage`, `BossRaidSection`, `TopHeader`, `XPBar`, `EnergySelector`, `NPCNova` across all files. Confirm which are truly unused.

### Step 2 — Fix critical bug: `equipItem` category key
In `GameStateContext.jsx`, replace the regex with an explicit map. Verify by equipping an accessory and checking `player.equipped`.

### Step 3 — Fix `addToast` inside state updater
Restructure the attribute level-up toast to fire after `setPlayer`, not inside it.

### Step 4 — Fix hardcoded `player.streak` in `AICoachModal`
One-line change.

### Step 5 — Remove unused `Skull` import from `GameHUD.jsx`
One-line change.

### Step 6 — Remove confirmed orphaned files
Only remove files verified as unreferenced in Step 1. Do not remove anything that shows up in a search.

### Step 7 — Mark `WorldItemModal` state clearly
Either: (a) wire `setSelectedWorldItem` to `SanctuaryWorld.jsx` hotspots and remove local `stationModal` state, or (b) remove `WorldItemModal` from `App.jsx` and use only the local modal in `SanctuaryWorld.jsx`. Do not leave both systems running.

### Step 8 — Add tab ID constants
Create `src/constants/tabs.js`. Replace all string literals in `App.jsx`, `GameHUD.jsx`, `SanctuaryWorld.jsx` with constant references. Run build to verify no broken references.

### Step 9 — Add `// SIMULATED DATA` comments to AnalyticsPage
Two-minute documentation change.

### Step 10 — Add TODO comments to level-up hardcoding
In `GameStateContext.jsx`, add clear TODO comments at lines 137–196.

### Step 11 — Final build verification
Run `npm run build`. Confirm zero errors. Open `localhost:3000`, navigate all 6 tabs, complete a quest, equip an item, open Nova, open Arcade. Confirm nothing is broken.

---

## H. Testing Strategy

No testing framework is currently configured. The recommended approach for Phase 1 is **manual smoke testing** because:
- Adding Jest + React Testing Library is a non-trivial setup effort
- The codebase has no existing tests to build on
- The priority is stabilization, not test coverage

### Manual smoke test checklist (run after every Phase 1 step)

| Test | Expected result |
|---|---|
| Open app | Sanctuary home screen loads, no console errors |
| Navigate all 6 tabs | Each page renders without crash |
| Complete a quest (Fitness) | XP increases, toast appears, quest marked done |
| Complete a quest (Coding) | Proof modal opens, verify code, XP awarded |
| Activate Momentum | Spark XP awarded, quest not completed |
| Equip an item (Accessory) | `player.equipped.accessory` updates correctly |
| Open Nova (AI Coach) | Modal opens, prompts work, streak reads correctly |
| Open Arcade | Mini-game launcher opens |
| Switch energy mode | Quest variant labels change |
| Toggle audio | Sound stops/starts |
| Level-up (complete enough quests) | Level-up modal fires, confetti plays |
| `npm run build` | Exits with code 0, no errors |

### Recommended testing setup for Phase 2+
- **Vitest** (native Vite integration, no config overhead)
- **React Testing Library** for component tests
- **Priority test targets:** `equipItem`, `completeQuest`, `createCustomQuest`, XP calculation logic

---

## Summary Table

| Priority | Item | Effort | Risk |
|---|---|---|---|
| 🔴 Critical | Fix `equipItem` accessory key | Small | None |
| 🔴 Critical | Fix `addToast` in state updater | Small | Low |
| 🔴 Critical | Fix hardcoded streak in AICoachModal | Trivial | None |
| 🟡 Important | Remove `Skull` import | Trivial | None |
| 🟡 Important | Verify + remove orphaned files | Small | Low |
| 🟡 Important | Resolve dual modal system (WorldItemModal) | Small | Low |
| 🟡 Important | Add tab ID constants | Small | Low |
| 🟡 Important | Document simulated analytics data | Trivial | None |
| 🟡 Important | Document level-up hardcoding (TODO) | Trivial | None |
| 🟢 Optional | Split `initialMockData.js` | Medium | Low |
| 🟢 Optional | Split `GameStateContext.jsx` | Medium | Medium |
| 🟢 Optional | Add React Router | Medium | Low |
| 🟢 Optional | Add Vitest + RTL | Medium | None |

---

> **Awaiting your approval before any code is modified.**
