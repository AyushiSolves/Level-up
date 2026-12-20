# LEVEL UP — Architecture

> **Current Stage:** Level 2.5 — Personal Growth RPG with AI Companion (Nova)
> **Version:** 1.0.0 · **Last Updated:** November 2026

---

## 1. High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    BROWSER (SPA)                         │
│                                                         │
│  ┌─────────────┐    ┌──────────────────────────────┐   │
│  │  main.jsx   │───▶│  GameStateProvider (Context)  │   │
│  │  (entry)    │    │  Single global state store    │   │
│  └─────────────┘    └──────────┬───────────────────┘   │
│                                │ provides state         │
│                       ┌────────▼────────┐              │
│                       │    App.jsx      │              │
│                       │  (Shell + HUD)  │              │
│                       └────────┬────────┘              │
│                                │ renders active tab     │
│           ┌────────────────────┼────────────────────┐  │
│           ▼                    ▼                    ▼  │
│      HomePage           QuestsPage         SkillsPage  │
│      CharacterPage      InventoryPage    Achievements  │
│      AnalyticsPage                                     │
│                                                        │
│  ┌─────────────────────────────────────────────────┐  │
│  │              Shared Components Layer             │  │
│  │  GameHUD · Avatar · Nova · Modals · Toasts      │  │
│  └─────────────────────────────────────────────────┘  │
│                                                        │
│  ┌────────────────┐   ┌────────────────┐              │
│  │  initialMock   │   │  Utils Layer   │              │
│  │  Data.js       │   │  audioFX.js    │              │
│  │  (seed data)   │   │  aiVerifier.js │              │
│  └────────────────┘   └────────────────┘              │
└─────────────────────────────────────────────────────────┘
```

> [!NOTE]
> **No backend.** No API server, no database, no authentication service. All state is in-memory React state. Data resets on page refresh.

---

## 2. Folder Structure

```
level-up-app/
├── public/
│   └── sanctuary-bg.jpg          # Static asset fallback
├── src/
│   ├── main.jsx                  # App entry point, React root
│   ├── App.jsx                   # Shell: HUD + tab router + global modals
│   │
│   ├── assets/
│   │   └── sanctuary-bg.jpg      # High-res sanctuary background (bundled)
│   │
│   ├── context/
│   │   └── GameStateContext.jsx  # 🧠 Global state store (single source of truth)
│   │
│   ├── data/
│   │   └── initialMockData.js    # 📦 All seed data: player, quests, skills,
│   │                             #    inventory, achievements, AI prompts
│   ├── pages/
│   │   ├── HomePage.jsx          # Sanctuary world entry point
│   │   ├── QuestsPage.jsx        # Mission Terminal (RPG quest board)
│   │   ├── SkillsPage.jsx        # Skill tree visualiser
│   │   ├── CharacterPage.jsx     # Hero sheet + 5 attributes + milestone track
│   │   ├── InventoryPage.jsx     # Equipment vault + equip/inspect UI
│   │   ├── AchievementsPage.jsx  # Trophy Sanctuary
│   │   └── AnalyticsPage.jsx     # Progress analytics & weekly stats
│   │
│   ├── components/
│   │   ├── GameHUD.jsx           # Persistent bottom nav + XP bar overlay
│   │   ├── SanctuaryWorld.jsx    # 🗺️ Immersive RPG home scene + hotspots
│   │   ├── Avatar.jsx            # Hero character (cropped from sanctuary image)
│   │   ├── NPCNova.jsx           # Nova AI companion display
│   │   ├── InventoryItemArt.jsx  # SVG illustrations for all inventory items
│   │   ├── QuestCard.jsx         # Individual quest card with momentum system
│   │   ├── TopHeader.jsx         # Page-level header component
│   │   ├── XPBar.jsx             # XP progress bar widget
│   │   ├── FlyingXP.jsx          # Animated XP particle on quest complete
│   │   ├── ToastNotification.jsx # Floating notification toasts
│   │   ├── LevelUpModal.jsx      # Full-screen level-up celebration modal
│   │   ├── AICoachModal.jsx      # Nova chat modal (Stage 1–2 AI)
│   │   ├── AddQuestModal.jsx     # Custom quest creation form
│   │   ├── FrictionCrusherModal.jsx # Anti-procrastination quest flow
│   │   ├── ProofVerificationModal.jsx # Code/reading submission & verification
│   │   ├── ArcadeHallModal.jsx   # Mini-game launcher modal
│   │   ├── CyberRunnerGame.jsx   # Cyber Runner 2099 mini-game (canvas)
│   │   ├── HackingPuzzleGame.jsx # Neural Hack puzzle mini-game
│   │   ├── EnergySelector.jsx    # Energy mode picker widget
│   │   ├── Navigation.jsx        # (Legacy nav component)
│   │   ├── WorldEnvironment.jsx  # (World station renderer, alternate view)
│   │   └── WorldItemModal.jsx    # Station lore / evolution inspector
│   │
│   ├── utils/
│   │   ├── audioFX.js            # 🔊 Web Audio API procedural sound engine
│   │   └── aiVerifier.js         # 🤖 Python + reading submission verifier
│   │
│   └── styles/
│       └── index.css             # Global styles, Tailwind directives,
│                                 # custom RPG classes, font-face
├── package.json
├── vite.config.js
└── index.html
```

---

## 3. Component Hierarchy

```
main.jsx
└── GameStateProvider
    └── App.jsx
        ├── GameHUD.jsx                    ← always rendered (bottom nav + XP)
        ├── ToastNotification.jsx          ← always rendered (toast queue)
        ├── FlyingXP.jsx                   ← always rendered (XP particles)
        ├── LevelUpModal.jsx               ← conditional (on level-up)
        ├── AICoachModal.jsx               ← conditional (Nova chat open)
        ├── AddQuestModal.jsx              ← conditional (add quest open)
        ├── FrictionCrusherModal.jsx       ← conditional (non-proof quest flow)
        ├── ProofVerificationModal.jsx     ← conditional (code/reading quest)
        │
        └── [Active Page — based on activeTab]
            │
            ├── home        → HomePage.jsx
            │                 └── SanctuaryWorld.jsx
            │                     ├── Hotspot overlays (clickable regions)
            │                     ├── Energy dropdown
            │                     └── ArcadeHallModal.jsx (lazy)
            │
            ├── quests      → QuestsPage.jsx
            │                 └── QuestCard.jsx (×N)
            │
            ├── skills      → SkillsPage.jsx
            │
            ├── character   → CharacterPage.jsx
            │                 └── Avatar.jsx
            │
            ├── inventory   → InventoryPage.jsx
            │                 └── InventoryItemArt.jsx (×N)
            │
            ├── achievements → AchievementsPage.jsx
            │
            └── analytics   → AnalyticsPage.jsx
```

---

## 4. State Management & Data Flow

```
initialMockData.js
       │  seed data on first render
       ▼
GameStateContext.jsx  (React Context + useState)
       │
       │  exposes via useGameState() hook:
       │
       ├── player         { level, currentXP, maxXP, title, attributes,
       │                    equipped, streak, weeklyXP, totalQuestsCompleted }
       ├── quests         [{ id, name, variants, completed, momentum, ... }]
       ├── skillTrees     [{ id, name, nodes: [{ id, level, maxLevel, ... }] }]
       ├── worldStations  [{ id, name, tier, description, aesthetic, ... }]
       ├── inventory      [{ id, name, category, rarity, unlocked, equipped }]
       ├── achievements   [{ id, name, unlocked, progress, ... }]
       │
       ├── activeTab      string — drives page routing
       ├── energyLevel    'low' | 'balanced' | 'high'
       ├── novaSpeech     string — current Nova dialogue
       ├── soundEnabled   boolean
       │
       └── Actions (functions):
           ├── completeQuest(questId, event)
           ├── activateQuestMomentum(questId)
           ├── equipItem(itemId)
           ├── addToast(message, type, xpAmount)
           ├── setActiveTab(tab)
           ├── setEnergyLevel(mode)
           ├── toggleSound()
           ├── setAiModalOpen(bool)
           ├── setProofModalQuest(quest)
           └── setFrictionModalQuest(quest)
```

**Data flow pattern:**
```
User Action → Component calls action from useGameState()
           → GameStateContext mutates state via setState
           → React re-renders affected components
           → Side effects: soundFX, toast, confetti, Nova speech update
```

---

## 5. Routing

LEVEL UP uses **tab-based in-memory routing** — no React Router, no URL changes.

```
activeTab string    →    Rendered Page
─────────────────────────────────────
'home'              →    HomePage (Sanctuary World)
'quests'            →    QuestsPage (Mission Terminal)
'skills'            →    SkillsPage (Skill Trees)
'character'         →    CharacterPage (Hero Sheet)
'inventory'         →    InventoryPage (Equipment Vault)
'achievements'      →    AchievementsPage (Trophy Sanctuary)
'analytics'         →    AnalyticsPage (Progress Dashboard)
[any other]         →    HomePage (default fallback)
```

Tab switching happens via:
- `GameHUD.jsx` bottom nav buttons
- `SanctuaryWorld.jsx` hotspot overlays (interactive sanctuary objects)
- `setActiveTab()` calls from any component

---

## 6. Quest Engine

The quest system is the core game loop:

```
Quest Object
│
├── id, name, category, type (Daily/Main/Side/Challenge)
├── variants:
│   ├── low      { title, duration, xp, attributes: { key: value } }
│   ├── balanced { title, duration, xp, attributes: { key: value } }
│   └── high     { title, duration, xp, attributes: { key: value } }
├── completed   boolean
├── momentum    boolean  (2-min starter activated)
└── requiresProof boolean

Quest Flow:
                    ┌──────────────┐
                    │  User clicks  │
                    │  quest card   │
                    └──────┬───────┘
                           │
              ┌────────────▼────────────┐
              │  requiresProof?          │
              └───┬──────────────────┬──┘
                 YES                NO
                  │                  │
                  ▼                  ▼
        ProofVerification     FrictionCrusher
           Modal.jsx             Modal.jsx
         (code/reading)      (reflection + 2-min)
                  │                  │
                  ▼                  ▼
           aiVerifier.js      Momentum System
           validates input    activateQuestMomentum()
                  │            → awards spark XP only
                  │                  │
                  └────────┬─────────┘
                           ▼
                    completeQuest()
                           │
                    ┌──────▼──────────────────────────┐
                    │  1. Mark quest completed         │
                    │  2. Calculate XP (+ energy bonus)│
                    │  3. Update 5 attributes          │
                    │  4. Animate flying XP particle   │
                    │  5. Play audio FX                │
                    │  6. Show toast notification      │
                    │  7. Update Nova speech           │
                    │  8. Check level-up               │
                    │  9. Fire confetti (level-up)     │
                    │  10. Unlock achievements         │
                    └─────────────────────────────────┘
```

---

## 7. The 5 Character Attributes

Each quest awards specific attribute points based on category:

| Attribute | Improved By | Icon |
|---|---|---|
| **Intelligence** | Coding, learning, reading quests | 🧠 |
| **Discipline** | Consistency, difficult quests, streaks | 🛡️ |
| **Strength** | Exercise, fitness, physical quests | 💪 |
| **Creativity** | Design, creative, experimental quests | 🎨 |
| **Communication** | Presentation, networking, social quests | 💬 |

Each attribute has: `current`, `max`, `level`, `bonus` fields. Leveling an attribute can unlock skills and achievement milestones.

---

## 8. Sanctuary World (Home Screen)

```
SanctuaryWorld.jsx
│
├── Background Layer
│   └── CSS background-image (sanctuary-bg.jpg)
│       imageRendering: high-quality + translateZ(0)
│
├── Interactive Hotspot Layer (z-index: 20)
│   ├── Top-left:  Profile → character tab
│   ├── Top-center: Logo → XP toast
│   ├── Top-right: Energy Mode dropdown
│   ├── Top-right: Active Mission → quests tab
│   ├── Far-left:  Arcade Console → ArcadeHallModal
│   ├── Mid-left:  Study Archives → ProofModal (reading quest)
│   ├── Center-left: Cyber Dev Station → ProofModal (coding quest)
│   ├── Center: Player Avatar → character tab
│   ├── Center-right: Nova AI → AICoachModal
│   ├── Mid-right: Training Station → FrictionModal (fitness quest)
│   ├── Far-right: Astral Flora → StationModal (plant lore)
│   ├── Bottom-left: Achievement badge → achievements tab
│   ├── Cat: Luna pet → XP toast
│   └── Bottom nav dock (6 buttons): home/quests/skills/character/inventory/achievements
│
└── Station Lore Modal (AnimatePresence)
    └── Shows tier, description, next evolution condition
```

---

## 9. Nova AI Coach (Stages 1 & 2)

```
Nova (Current Implementation)
│
├── Stage 1: Static Context Responses
│   └── AI_COACH_PROMPTS[] → keyed by player state conditions
│       Triggered when: quest complete, energy change, level up
│
├── Stage 2: Dynamic State Awareness
│   └── Reads: player.level, energyLevel, completed quests,
│              skill progress, attributes
│       Generates contextual speech strings injected into novaSpeech
│
└── AICoachModal.jsx
    └── Chat-style interface displaying Nova's guidance

─────────────────────────────────────
  Stage 3 (Planned): Gemini API
  → Adaptive growth coach
  → Real LLM-powered responses
  → Pattern recognition across sessions
─────────────────────────────────────
```

---

## 10. Audio Engine

```
audioFX.js (Web Audio API — no audio files)
│
├── AudioContext (created lazily on first user interaction)
│
├── playClick()          → short low-pitched beep
├── playQuestComplete()  → ascending arpeggio chord
├── playLevelUp()        → triumphant multi-note fanfare
├── playPowerUp()        → rising pitch sweep
└── playUnlock()         → unlock chime
│
└── All calls check soundEnabled from GameStateContext
    If muted → AudioContext is suspended, no sound plays
```

---

## 11. What's NOT In The Current Architecture

| Concern | Status | Notes |
|---|---|---|
| **Persistent storage** | ❌ Not implemented | State resets on refresh. No localStorage, IndexedDB, or backend DB |
| **User accounts / auth** | ❌ Not implemented | Single anonymous user session |
| **Backend API** | ❌ Not implemented | Fully client-side |
| **LLM integration** | ❌ Not implemented | Nova is rule-based. Gemini API planned for Stage 3 |
| **Real-time sync** | ❌ Not implemented | No WebSocket or server-sent events |
| **PWA / offline** | ❌ Not implemented | No service worker |
| **Testing** | ❌ Not implemented | No unit/e2e tests configured |
| **URL routing** | ❌ Not implemented | In-memory tab routing only |

---

## 12. Planned Architecture Additions (Future)

```
Phase 1 — Persistence
  localStorage adapter → auto-save game state on every action

Phase 2 — Backend
  Supabase / Firebase
  ├── User auth (email / Google OAuth)
  ├── Cloud save (player state sync across devices)
  └── Leaderboard / social features

Phase 3 — AI
  Gemini API integration
  ├── Nova as a true LLM-powered growth coach
  ├── Quest generation based on user goals
  └── Behavioural pattern analysis across sessions

Phase 4 — PWA
  Service worker + manifest
  ├── Offline-capable
  └── Installable on mobile homescreen
```
