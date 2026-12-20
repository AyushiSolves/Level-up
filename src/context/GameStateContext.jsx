import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  INITIAL_PLAYER,
  INITIAL_QUESTS,
  INITIAL_SKILLS,
  WORLD_STATIONS,
  GEAR_SLOTS,
  INITIAL_INVENTORY,
  AI_COACH_PROMPTS
} from '../data/initialMockData';
import confetti from 'canvas-confetti';
import { soundFX } from '../utils/audioFX';

const GameStateContext = createContext();

export const STORAGE_KEY = 'levelup_v2_data';

const ATTRIBUTE_KEYS = ['intelligence', 'discipline', 'strength', 'creativity', 'communication'];
const VALID_INVENTORY_IDS = new Set(INITIAL_INVENTORY.map(item => item.id));
const VALID_SLOT_KEYS = new Set(GEAR_SLOTS.map(slot => slot.key));
const ITEM_SLOT_MAP = Object.fromEntries(INITIAL_INVENTORY.map(item => [item.id, item.slot]));

const getLocalDateKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const createDefaultPersistedState = () => ({
  version: 1,
  spendableXP: 0,
  lifetimeXP: 0,
  today: { date: getLocalDateKey(), xp: 0 },
  activeDays: 0,
  skills: INITIAL_SKILLS.map(s => ({ ...s })),
  attributes: {
    intelligence: 0,
    discipline: 0,
    strength: 0,
    creativity: 0,
    communication: 0
  },
  tasks: INITIAL_QUESTS.map(q => ({ ...q })),
  inventory: {
    owned: [],
    equipped: {}
  },
  history: []
});

const loadPersistedState = () => {
  const defaults = createDefaultPersistedState();
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return defaults;
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return defaults;
    }

    const cleanAttributes = { ...defaults.attributes };
    if (parsed.attributes && typeof parsed.attributes === 'object') {
      ATTRIBUTE_KEYS.forEach(key => {
        const val = Number(parsed.attributes[key]);
        cleanAttributes[key] = Number.isFinite(val) && val >= 0 ? val : 0;
      });
    }

    const isSameLocalDay =
      parsed.today &&
      typeof parsed.today === 'object' &&
      parsed.today.date === defaults.today.date;

    const todayObj = isSameLocalDay
      ? {
          date: defaults.today.date,
          xp: Number.isFinite(Number(parsed.today.xp)) && Number(parsed.today.xp) >= 0 ? Number(parsed.today.xp) : 0
        }
      : defaults.today;

    return {
      version: 1,
      spendableXP:
        Number.isFinite(Number(parsed.spendableXP)) && Number(parsed.spendableXP) >= 0
          ? Number(parsed.spendableXP)
          : 0,
      lifetimeXP:
        Number.isFinite(Number(parsed.lifetimeXP)) && Number(parsed.lifetimeXP) >= 0
          ? Number(parsed.lifetimeXP)
          : 0,
      today: todayObj,
      activeDays:
        Number.isFinite(Number(parsed.activeDays)) && Number(parsed.activeDays) >= 0
          ? Number(parsed.activeDays)
          : 0,
      skills: Array.isArray(parsed.skills) ? parsed.skills : [],
      attributes: cleanAttributes,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : defaults.tasks,
      inventory: (() => {
        const rawOwned = Array.isArray(parsed.inventory?.owned) ? parsed.inventory.owned : [];
        const owned = rawOwned.filter(id => VALID_INVENTORY_IDS.has(id));
        const ownedSet = new Set(owned);
        const equipped = {};
        if (parsed.inventory?.equipped && typeof parsed.inventory.equipped === 'object') {
          Object.entries(parsed.inventory.equipped).forEach(([slotKey, itemId]) => {
            if (
              VALID_SLOT_KEYS.has(slotKey) &&
              VALID_INVENTORY_IDS.has(itemId) &&
              ITEM_SLOT_MAP[itemId] === slotKey &&
              ownedSet.has(itemId)
            ) {
              equipped[slotKey] = itemId;
            }
          });
        }
        return { owned, equipped };
      })(),
      history: Array.isArray(parsed.history) ? parsed.history : []
    };
  } catch {
    return defaults;
  }
};

const hydrateAttributes = (totals) => {
  const hydrated = {};
  ATTRIBUTE_KEYS.forEach(key => {
    const baseAttr = INITIAL_PLAYER.attributes[key];
    const totalPoints = totals[key] || 0;
    hydrated[key] = {
      ...baseAttr,
      level: Math.floor(totalPoints / baseAttr.max),
      current: totalPoints % baseAttr.max
    };
  });
  return hydrated;
};

const getAttributeForCategory = (category) => {
  if (category === 'Coding' || category === 'Knowledge') return 'intelligence';
  if (category === 'Fitness') return 'strength';
  if (category === 'Creativity') return 'creativity';
  if (category === 'Communication') return 'communication';
  return 'discipline';
};

const buildPlayerFromState = (persisted) => ({
  ...INITIAL_PLAYER,
  level: Math.floor(persisted.lifetimeXP / 25) + 1,
  currentXP: persisted.lifetimeXP % 25,
  maxXP: 25,
  weeklyXP: persisted.history.reduce((sum, entry) => sum + (Number(entry.xp) || 0), 0),
  totalQuestsCompleted: persisted.lifetimeXP,
  attributes: hydrateAttributes(persisted.attributes),
  equipped: persisted.inventory.equipped || {}
});

const buildInventoryFromState = (persisted) => {
  const ownedSet = new Set(persisted.inventory.owned || []);
  const equippedIds = new Set(Object.values(persisted.inventory.equipped || {}));
  return INITIAL_INVENTORY.map(item => ({
    ...item,
    unlocked: ownedSet.has(item.id),
    equipped: equippedIds.has(item.id)
  }));
};

export const GameStateProvider = ({ children }) => {
  const [initialSaved] = useState(() => loadPersistedState());
  const [spendableXP, setSpendableXP] = useState(initialSaved.spendableXP);
  const [lifetimeXP, setLifetimeXP] = useState(initialSaved.lifetimeXP);
  const [today, setToday] = useState(initialSaved.today);
  const [activeDays, setActiveDays] = useState(initialSaved.activeDays);
  const [skills, setSkills] = useState(initialSaved.skills);
  const [history, setHistory] = useState(initialSaved.history);
  const [attributeTotals, setAttributeTotals] = useState(initialSaved.attributes);
  const [player, setPlayer] = useState(() => buildPlayerFromState(initialSaved));
  const [quests, setQuests] = useState(initialSaved.tasks);
  const [worldStations, setWorldStations] = useState(WORLD_STATIONS);
  const [inventory, setInventory] = useState(() => buildInventoryFromState(initialSaved));
  const [activeTab, setActiveTab] = useState('home');
  const [toasts, setToasts] = useState([]);
  const [flyingParticles, setFlyingParticles] = useState([]);
  const [novaSpeech, setNovaSpeech] = useState("Ready to build momentum! Complete your next task for +1 XP.");
  const [novaReacting, setNovaReacting] = useState(false);
  const [characterReacting, setCharacterReacting] = useState(false);
  const [levelUpModalOpen, setLevelUpModalOpen] = useState(false);
  const [levelUpData, setLevelUpData] = useState(null);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [addQuestModalOpen, setAddQuestModalOpen] = useState(false);
  const [preselectedSkillId, setPreselectedSkillId] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [energyLevel, setEnergyLevel] = useState('balanced'); // 'low' | 'balanced' | 'high'
  const [frictionModalQuest, setFrictionModalQuest] = useState(null);
  const [lastCompletionUndo, setLastCompletionUndo] = useState(null);

  const levelTargetXP = 25;
  const levelProgressXP = lifetimeXP % levelTargetXP;
  const dailyGoal = 2;
  const todayXP = today.date === getLocalDateKey() ? today.xp : 0;
  const isDailyUnlocked = todayXP >= dailyGoal;
  const nextShopGoal =
    inventory
      .filter(item => !item.unlocked && typeof item.price === 'number')
      .sort((a, b) => a.price - b.price)[0] || null;

  // Reset today's counter automatically if local midnight passes while the tab stays open
  useEffect(() => {
    const checkMidnightRollover = () => {
      const nowKey = getLocalDateKey();
      setToday(prev => (prev.date === nowKey ? prev : { date: nowKey, xp: 0 }));
    };

    const intervalId = setInterval(checkMidnightRollover, 30000);
    document.addEventListener('visibilitychange', checkMidnightRollover);
    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', checkMidnightRollover);
    };
  }, []);

  // Persist version 1 state to localStorage under levelup_v2_data
  useEffect(() => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      const owned = inventory.filter(item => item.unlocked).map(item => item.id);
      const payload = {
        version: 1,
        spendableXP,
        lifetimeXP,
        today,
        activeDays,
        skills,
        attributes: attributeTotals,
        tasks: quests,
        inventory: {
          owned,
          equipped: player.equipped || {}
        },
        history
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota / private-browsing errors safely
    }
  }, [spendableXP, lifetimeXP, today, activeDays, skills, attributeTotals, quests, inventory, player.equipped, history]);

  // Helper to add toast
  const addToast = (message, type = 'xp', xpAmount = 0, options = {}) => {
    const id = Date.now() + Math.random();
    const duration = options.duration || 4500;
    setToasts(prev => [
      ...prev,
      {
        id,
        message,
        type,
        xpAmount,
        undoAction: options.undoAction || null,
        expiresAt: options.expiresAt || null
      }
    ]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
    return id;
  };

  // Switch energy mode with contextual Nova feedback
  const handleSetEnergyLevel = (mode) => {
    setEnergyLevel(mode);
    soundFX.playClick();
    if (mode === 'low') {
      setNovaSpeech("Low Energy Mode activated. Quests scaled to 5-min restorative micro-steps. No guilt—showing up is victory.");
      addToast("Energy Mode: LOW. Quests scaled to restorative micro-steps (+1 XP per task).", "info");
    } else if (mode === 'high') {
      setNovaSpeech("High Sprint engaged! Tasks scaled to deep-focus sprints (still +1 XP per task).");
      addToast("Energy Mode: HIGH SPRINT. Deep focus sprints active (+1 XP per task).", "xp");
    } else {
      setNovaSpeech("Balanced Mode active. Steady progression and balanced attribute growth across all trees.");
      addToast("Energy Mode: BALANCED. Standard progression (+1 XP per task).", "info");
    }
  };

  // Complete Quest Handler (flat +1 XP economy)
  const completeQuest = (questId, event) => {
    const targetQuest = quests.find(q => q.id === questId);
    if (!targetQuest || targetQuest.completed) return;

    const variant = targetQuest.variants ? (targetQuest.variants[energyLevel] || targetQuest.variants.balanced) : null;
    const questTitle = variant ? variant.title : targetQuest.name;
    const baseXP = 1;
    const linkedSkill = targetQuest.skillId ? skills.find(s => s.id === targetQuest.skillId) : null;
    const rawAttrKey =
      linkedSkill?.attribute ||
      targetQuest.attribute ||
      (variant?.attributes ? Object.keys(variant.attributes)[0] : null) ||
      getAttributeForCategory(targetQuest.category);
    const mainAttrKey = ATTRIBUTE_KEYS.includes(rawAttrKey) ? rawAttrKey : 'discipline';
    const mainAttrGain = 1;

    soundFX.playQuestComplete();

    // 1. Mark quest completed
    setQuests(prev =>
      prev.map(q =>
        q.id === questId ? { ...q, completed: true, completedAt: new Date().toISOString() } : q
      )
    );

    // 2. Flying XP particle animation
    if (event && event.clientX && event.clientY) {
      const particleId = Date.now();
      setFlyingParticles(prev => [
        ...prev,
        { id: particleId, startX: event.clientX, startY: event.clientY, targetX: window.innerWidth / 2, targetY: 32, xp: baseXP }
      ]);
      setTimeout(() => {
        setFlyingParticles(prev => prev.filter(p => p.id !== particleId));
      }, 1000);
    }

    // 3. Reacting animations
    setCharacterReacting(true);
    setNovaReacting(true);
    setTimeout(() => setCharacterReacting(false), 1200);
    setTimeout(() => setNovaReacting(false), 2000);

    // 4. Update Spendable, Lifetime, Today, Active Days & History counters
    const dateKey = getLocalDateKey();
    const prevDayXP = today.date === dateKey ? today.xp : 0;
    const nextDayXP = prevDayXP + baseXP;
    const nextSpendable = spendableXP + baseXP;
    const nextLifetime = lifetimeXP + baseXP;
    setSpendableXP(nextSpendable);
    setLifetimeXP(nextLifetime);
    setToday({ date: dateKey, xp: nextDayXP });

    if (prevDayXP < dailyGoal && nextDayXP === dailyGoal) {
      setActiveDays(prev => prev + 1);
    }

    const shopCue = nextShopGoal
      ? nextSpendable >= nextShopGoal.price
        ? `Ready to buy ${nextShopGoal.name} (${nextShopGoal.price} XP)!`
        : `${nextSpendable} / ${nextShopGoal.price} XP for ${nextShopGoal.name}`
      : 'All Shop items owned!';

    // 5. Nova speech update with daily 2/2 gate & next-item progress cues
    if (nextDayXP === 1) {
      setNovaSpeech(`1/2 today: 1 more task to unlock Shop! (${shopCue})`);
    } else if (prevDayXP < dailyGoal && nextDayXP === dailyGoal) {
      setNovaSpeech(`2/2 today! Shop & Arcade Hall unlocked for today. (${shopCue})`);
    } else {
      setNovaSpeech(`Outstanding! +1 XP and +1 ${mainAttrKey.toUpperCase()} earned for ${questTitle}. (${shopCue})`);
    }

    const existingHistory = history.find(entry => entry.date === dateKey);
    const nextHistory = existingHistory
      ? history.map(entry =>
          entry.date === dateKey ? { ...entry, xp: entry.xp + baseXP } : entry
        )
      : [...history, { date: dateKey, xp: baseXP }];
    setHistory(nextHistory);

    // 6. Update numeric Attribute totals & linked Skill (+1)
    const prevAttrTotal = attributeTotals[mainAttrKey] || 0;
    const nextTotals = {
      ...attributeTotals,
      [mainAttrKey]: prevAttrTotal + mainAttrGain
    };
    setAttributeTotals(nextTotals);

    if (targetQuest.skillId) {
      setSkills(prevSkills =>
        prevSkills.map(s =>
          s.id === targetQuest.skillId ? { ...s, progress: (s.progress || 0) + 1 } : s
        )
      );
    }

    // 7. Derive Level (floor(lifetimeXP / 25) + 1) & hydrated Attributes
    const prevLevel = player.level;
    const nextLevel = Math.floor(nextLifetime / levelTargetXP) + 1;
    const updatedAttributes = hydrateAttributes(nextTotals);
    const attrMax = INITIAL_PLAYER.attributes[mainAttrKey]?.max || 25;
    if (Math.floor((prevAttrTotal + mainAttrGain) / attrMax) > Math.floor(prevAttrTotal / attrMax)) {
      const newAttrLvl = Math.floor((prevAttrTotal + mainAttrGain) / attrMax);
      addToast(`ATTRIBUTE LEVEL UP! ${INITIAL_PLAYER.attributes[mainAttrKey].name} is now Level ${newAttrLvl}!`, 'xp');
    }

    if (nextLevel > prevLevel) {
      soundFX.playLevelUp();
      confetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.6 }
      });
      setTimeout(() => {
        setLevelUpData({
          newLevel: nextLevel,
          newTitle: player.title,
          unlockedReward: null
        });
        setLevelUpModalOpen(true);
      }, 800);
    }

    setPlayer(prevPlayer => ({
      ...prevPlayer,
      level: nextLevel,
      currentXP: nextLifetime % levelTargetXP,
      maxXP: levelTargetXP,
      weeklyXP: nextHistory.reduce((sum, entry) => sum + (Number(entry.xp) || 0), 0),
      totalQuestsCompleted: nextLifetime,
      attributes: updatedAttributes
    }));

    // 8. Register 5-second Undo token & completion toast
    const undoToken = `${questId}-${Date.now()}`;
    const expiresAt = Date.now() + 5000;
    setLastCompletionUndo({
      token: undoToken,
      questId,
      questTitle,
      attrKey: mainAttrKey,
      skillId: targetQuest.skillId || null,
      dateKey,
      expiresAt
    });

    const completionToastMessage =
      nextDayXP === 1
        ? `1/2 today: 1 more task to unlock Shop • ${shopCue}`
        : prevDayXP < dailyGoal && nextDayXP === dailyGoal
        ? `2/2 today! Shop & Arcade Hall unlocked • ${shopCue}`
        : `+1 XP — ${questTitle} • ${shopCue}`;

    addToast(
      completionToastMessage,
      'xp',
      baseXP,
      {
        duration: 5000,
        expiresAt,
        undoAction: undoToken
      }
    );
  };

  // Reverse the latest task completion within 5 seconds (blocked if expired or XP already spent)
  const undoQuestCompletion = (token) => {
    if (!lastCompletionUndo || lastCompletionUndo.token !== token) return false;

    if (Date.now() > lastCompletionUndo.expiresAt) {
      setLastCompletionUndo(null);
      setToasts(prev => prev.filter(t => t.undoAction !== token));
      addToast('Undo window expired (5-second limit).', 'info');
      return false;
    }

    if (spendableXP < 1) {
      addToast('Cannot undo: earned XP was already spent.', 'info');
      return false;
    }

    const { questId, questTitle, attrKey, skillId, dateKey } = lastCompletionUndo;
    soundFX.playClick();

    setQuests(prev =>
      prev.map(q =>
        q.id === questId ? { ...q, completed: false, completedAt: null } : q
      )
    );

    const nextSpendable = Math.max(0, spendableXP - 1);
    const nextLifetime = Math.max(0, lifetimeXP - 1);
    const wasTwoOutOfTwo = today.date === dateKey && today.xp === dailyGoal;
    setSpendableXP(nextSpendable);
    setLifetimeXP(nextLifetime);

    setToday(prevToday => {
      if (prevToday.date !== dateKey) return prevToday;
      return { date: dateKey, xp: Math.max(0, prevToday.xp - 1) };
    });

    if (wasTwoOutOfTwo) {
      setActiveDays(prev => Math.max(0, prev - 1));
    }

    const nextHistory = history
      .map(entry =>
        entry.date === dateKey ? { ...entry, xp: Math.max(0, entry.xp - 1) } : entry
      )
      .filter(entry => entry.xp > 0);
    setHistory(nextHistory);

    const nextTotals = {
      ...attributeTotals,
      [attrKey]: Math.max(0, (attributeTotals[attrKey] || 0) - 1)
    };
    setAttributeTotals(nextTotals);

    if (skillId) {
      setSkills(prevSkills =>
        prevSkills.map(s =>
          s.id === skillId ? { ...s, progress: Math.max(0, (s.progress || 0) - 1) } : s
        )
      );
    }

    const nextLevel = Math.floor(nextLifetime / levelTargetXP) + 1;
    setPlayer(prevPlayer => ({
      ...prevPlayer,
      level: nextLevel,
      currentXP: nextLifetime % levelTargetXP,
      maxXP: levelTargetXP,
      weeklyXP: nextHistory.reduce((sum, entry) => sum + (Number(entry.xp) || 0), 0),
      totalQuestsCompleted: nextLifetime,
      attributes: hydrateAttributes(nextTotals)
    }));

    setLastCompletionUndo(null);
    setToasts(prev => prev.filter(t => t.undoAction !== token));
    setNovaSpeech(`Undid "${questTitle}". -1 XP and -1 ${attrKey.toUpperCase()} reversed.`);
    addToast(`Undone: "${questTitle}" (-1 XP)`, 'info');
    return true;
  };

  const activateQuestMomentum = (questId) => {
    const targetQuest = quests.find(q => q.id === questId);
    if (!targetQuest) return;

    soundFX.playPowerUp();

    setQuests(prev =>
      prev.map(q => (q.id === questId ? { ...q, hasMomentum: true } : q))
    );

    setNovaSpeech(`Friction crushed! Momentum engaged for "${targetQuest.name}". Finish the task to earn +1 XP.`);
    addToast(`🔥 MOMENTUM ENGAGED! Finish the task to earn +1 XP.`, 'info');
  };

  const createSkill = ({ name, attribute, topic = '' }) => {
    const trimmedName = typeof name === 'string' ? name.trim() : '';
    if (!trimmedName) {
      addToast('Enter a skill name first.', 'info');
      return { ok: false, reason: 'empty_name' };
    }
    if (!ATTRIBUTE_KEYS.includes(attribute)) {
      addToast('Choose one of the 5 attributes for this skill.', 'info');
      return { ok: false, reason: 'invalid_attribute' };
    }

    soundFX.playClick();
    const trimmedTopic = typeof topic === 'string' ? topic.trim() : '';
    const created = {
      id: `skill-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmedName,
      attribute,
      topic: trimmedTopic,
      progress: 0,
      createdAt: new Date().toISOString()
    };

    setSkills(prev => [...prev, created]);
    const attrLabel = INITIAL_PLAYER.attributes[attribute]?.name || attribute;
    addToast(`Created skill "${trimmedName}" linked to ${attrLabel}`, 'info');
    return { ok: true, skill: created };
  };

  const deleteSkill = (skillId) => {
    const target = skills.find(s => s.id === skillId);
    if (!target) return;

    soundFX.playClick();
    setSkills(prev => prev.filter(s => s.id !== skillId));
    setQuests(prev =>
      prev.map(q => (q.skillId === skillId ? { ...q, skillId: null } : q))
    );
    if (preselectedSkillId === skillId) {
      setPreselectedSkillId(null);
    }
    addToast(`Removed skill "${target.name}". Existing tasks keep their attribute.`, 'info');
  };

  const createCustomQuest = (newQuest) => {
    soundFX.playClick();
    const linkedSkill = newQuest.skillId ? skills.find(s => s.id === newQuest.skillId) : null;
    const rawAttr =
      linkedSkill?.attribute ||
      newQuest.attribute ||
      getAttributeForCategory(newQuest.category);
    const attrKey = ATTRIBUTE_KEYS.includes(rawAttr) ? rawAttr : 'discipline';
    const defaultCatByAttr = {
      intelligence: 'Coding',
      strength: 'Fitness',
      creativity: 'Creativity',
      communication: 'Communication',
      discipline: 'Discipline'
    };
    const category = newQuest.category || defaultCatByAttr[attrKey] || 'Discipline';
    const attrLabel = INITIAL_PLAYER.attributes[attrKey]?.name || 'Discipline';

    const created = {
      id: `q-custom-${Date.now()}`,
      name: newQuest.name,
      category,
      attribute: attrKey,
      skillId: linkedSkill ? linkedSkill.id : null,
      icon:
        category === 'Coding'
          ? 'Code2'
          : category === 'Fitness'
          ? 'Dumbbell'
          : category === 'Knowledge'
          ? 'BookOpen'
          : category === 'Creativity'
          ? 'Sparkles'
          : 'Target',
      xp: 1,
      variants: {
        low: {
          title: `${newQuest.name} (Micro)`,
          description: `5-minute starter for: ${newQuest.description || "Custom goal"}`,
          xp: 1,
          attributes: { [attrKey]: 1 },
          skillBonus: `${attrLabel} +1`
        },
        balanced: {
          title: newQuest.name,
          description: newQuest.description || "Custom real-world goal quest",
          xp: 1,
          attributes: { [attrKey]: 1 },
          skillBonus: `${attrLabel} +1`
        },
        high: {
          title: `${newQuest.name} (Sprint)`,
          description: `Deep focus sprint on: ${newQuest.description || "Custom goal"}`,
          xp: 1,
          attributes: { [attrKey]: 1 },
          skillBonus: `${attrLabel} +1`
        }
      },
      completed: false
    };

    setQuests(prev => [created, ...prev]);
    setPreselectedSkillId(null);
    addToast(`New Quest Added: "${newQuest.name}" (+1 XP)`, 'info');
    setAddQuestModalOpen(false);
  };

  const buyItem = (itemId) => {
    const item = inventory.find(i => i.id === itemId);
    if (!item) return { ok: false, reason: 'not_found' };
    if (item.unlocked) return { ok: false, reason: 'already_owned' };

    if (!isDailyUnlocked) {
      addToast(`Complete 2 tasks today to open Shop (${spendableXP} XP ready)`, 'info');
      return { ok: false, reason: 'daily_locked' };
    }

    if (spendableXP < item.price) {
      addToast(`Need ${item.price - spendableXP} more XP for ${item.name} (${spendableXP}/${item.price} XP)`, 'info');
      return { ok: false, reason: 'insufficient_xp' };
    }

    soundFX.playPowerUp();
    const nextSpendable = spendableXP - item.price;
    setSpendableXP(nextSpendable);
    setLastCompletionUndo(null);
    setToasts(prev => prev.filter(t => !t.undoAction));
    setInventory(prevInv =>
      prevInv.map(i => (i.id === itemId ? { ...i, unlocked: true } : i))
    );
    setNovaSpeech(`Unlocked ${item.name} for ${item.price} XP! Equip it now or keep it in your Bag.`);
    addToast(`Purchased ${item.name} (-${item.price} XP)!`, 'xp');
    return { ok: true, item: { ...item, unlocked: true } };
  };

  const equipItem = (itemId) => {
    soundFX.playClick();
    const item = inventory.find(i => i.id === itemId);
    if (!item || !item.unlocked) return;

    const slotKey = item.slot;
    if (!VALID_SLOT_KEYS.has(slotKey)) return;

    setInventory(prevInv =>
      prevInv.map(i => {
        if (i.slot === slotKey) {
          return { ...i, equipped: i.id === itemId };
        }
        return i;
      })
    );

    setPlayer(prev => ({
      ...prev,
      equipped: {
        ...prev.equipped,
        [slotKey]: itemId
      }
    }));

    addToast(`Equipped ${item.name}!`, 'info');
  };

  const unequipItem = (itemId) => {
    soundFX.playClick();
    const item = inventory.find(i => i.id === itemId);
    if (!item || !item.unlocked || !item.equipped) return;

    const slotKey = item.slot;

    setInventory(prevInv =>
      prevInv.map(i => (i.id === itemId ? { ...i, equipped: false } : i))
    );

    setPlayer(prev => {
      const nextEquipped = { ...(prev.equipped || {}) };
      if (nextEquipped[slotKey] === itemId) {
        delete nextEquipped[slotKey];
      }
      return {
        ...prev,
        equipped: nextEquipped
      };
    });

    addToast(`Unequipped ${item.name}.`, 'info');
  };

  const toggleSound = () => {
    setSoundEnabled(prev => {
      const next = !prev;
      soundFX.enabled = next;
      return next;
    });
  };

  return (
    <GameStateContext.Provider
      value={{
        player,
        spendableXP,
        lifetimeXP,
        levelProgressXP,
        levelTargetXP,
        today,
        todayXP,
        dailyGoal,
        isDailyUnlocked,
        activeDays,
        skills,
        createSkill,
        deleteSkill,
        history,
        quests,
        worldStations,
        gearSlots: GEAR_SLOTS,
        inventory,
        nextShopGoal,
        activeTab,
        setActiveTab,
        toasts,
        flyingParticles,
        novaSpeech,
        setNovaSpeech,
        novaReacting,
        characterReacting,
        levelUpModalOpen,
        setLevelUpModalOpen,
        levelUpData,
        aiModalOpen,
        setAiModalOpen,
        addQuestModalOpen,
        setAddQuestModalOpen,
        preselectedSkillId,
        setPreselectedSkillId,
        soundEnabled,
        toggleSound,
        energyLevel,
        setEnergyLevel: handleSetEnergyLevel,
        frictionModalQuest,
        setFrictionModalQuest,
        lastCompletionUndo,
        completeQuest,
        undoQuestCompletion,
        activateQuestMomentum,
        createCustomQuest,
        buyItem,
        equipItem,
        unequipItem,
        addToast,
        aiCoachPrompts: AI_COACH_PROMPTS
      }}
    >
      {children}
    </GameStateContext.Provider>
  );
};

export const useGameState = () => {
  const context = useContext(GameStateContext);
  if (!context) {
    throw new Error('useGameState must be used within a GameStateProvider');
  }
  return context;
};
