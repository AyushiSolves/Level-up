import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  INITIAL_PLAYER,
  INITIAL_QUESTS,
  HIERARCHICAL_SKILL_TREES,
  WORLD_STATIONS,
  INITIAL_INVENTORY,
  AI_COACH_PROMPTS
} from '../data/initialMockData';
import confetti from 'canvas-confetti';
import { soundFX } from '../utils/audioFX';

const GameStateContext = createContext();

export const STORAGE_KEY = 'levelup_v2_data';

const ATTRIBUTE_KEYS = ['intelligence', 'discipline', 'strength', 'creativity', 'communication'];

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
  skills: [],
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

    const todayObj =
      parsed.today && typeof parsed.today === 'object'
        ? {
            date: typeof parsed.today.date === 'string' ? parsed.today.date : defaults.today.date,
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
      inventory: {
        owned: Array.isArray(parsed.inventory?.owned) ? parsed.inventory.owned : [],
        equipped:
          parsed.inventory?.equipped && typeof parsed.inventory.equipped === 'object'
            ? parsed.inventory.equipped
            : {}
      },
      history: Array.isArray(parsed.history) ? parsed.history : []
    };
  } catch {
    return defaults;
  }
};

const buildPlayerFromState = (persisted) => {
  const hydratedAttributes = {};
  ATTRIBUTE_KEYS.forEach(key => {
    const baseAttr = INITIAL_PLAYER.attributes[key];
    const totalPoints = persisted.attributes[key] || 0;
    hydratedAttributes[key] = {
      ...baseAttr,
      level: Math.floor(totalPoints / baseAttr.max),
      current: totalPoints % baseAttr.max
    };
  });

  return {
    ...INITIAL_PLAYER,
    level: Math.floor(persisted.lifetimeXP / 25) + 1,
    currentXP: persisted.spendableXP,
    maxXP: 25,
    weeklyXP: persisted.history.reduce((sum, entry) => sum + (Number(entry.xp) || 0), 0),
    totalQuestsCompleted: persisted.lifetimeXP,
    attributes: hydratedAttributes,
    equipped: persisted.inventory.equipped || {}
  };
};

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
  const [skillTrees, setSkillTrees] = useState(HIERARCHICAL_SKILL_TREES);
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
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [energyLevel, setEnergyLevel] = useState('balanced'); // 'low' | 'balanced' | 'high'
  const [frictionModalQuest, setFrictionModalQuest] = useState(null);
  const [proofModalQuest, setProofModalQuest] = useState(null);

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
  const addToast = (message, type = 'xp', xpAmount = 0) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type, xpAmount }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  // Switch energy mode with contextual Nova feedback
  const handleSetEnergyLevel = (mode) => {
    setEnergyLevel(mode);
    soundFX.playClick();
    if (mode === 'low') {
      setNovaSpeech("Low Energy Mode activated. Quests scaled to 5-min restorative micro-steps. No guilt—showing up is victory.");
      addToast("Energy Mode: LOW. Quests scaled to restorative micro-steps.", "info");
    } else if (mode === 'high') {
      setNovaSpeech("High Sprint engaged! +25% XP bonus active. Maximum damage against the Procrastination Behemoth!");
      addToast("Energy Mode: HIGH SPRINT. +25% XP & max damage active!", "xp");
    } else {
      setNovaSpeech("Balanced Mode active. Steady progression and balanced attribute growth across all trees.");
      addToast("Energy Mode: BALANCED. Standard progression.", "info");
    }
  };

  // Complete Quest Handler
  const completeQuest = (questId, event) => {
    const targetQuest = quests.find(q => q.id === questId);
    if (!targetQuest || targetQuest.completed) return;

    const variant = targetQuest.variants ? (targetQuest.variants[energyLevel] || targetQuest.variants.balanced) : null;
    const questTitle = variant ? variant.title : targetQuest.name;
    const baseXP = variant ? variant.xp : (targetQuest.xp || 1);
    const attrGains = variant ? variant.attributes : { [targetQuest.attribute || 'discipline']: 1 };

    soundFX.playQuestComplete();

    // 1. Mark quest completed
    setQuests(prev =>
      prev.map(q => (q.id === questId ? { ...q, completed: true } : q))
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

    // 4. Nova speech update
    const mainAttrKey = Object.keys(attrGains)[0] || 'discipline';
    const mainAttrGain = attrGains[mainAttrKey];
    setNovaSpeech(`Outstanding! +${baseXP} XP and +${mainAttrGain} ${mainAttrKey.toUpperCase()} earned for completing ${questTitle}!`);

    // 5. Toast notification
    addToast(`+${baseXP} XP & +${mainAttrGain} ${mainAttrKey.toUpperCase()} — ${questTitle} completed!`, 'xp', baseXP);

    // 6. Update Spendable, Lifetime, Today & History counters
    const dateKey = getLocalDateKey();
    const nextSpendable = spendableXP + baseXP;
    const nextLifetime = lifetimeXP + baseXP;
    setSpendableXP(nextSpendable);
    setLifetimeXP(nextLifetime);
    setToday(prevToday => {
      const currentDayXP = prevToday.date === dateKey ? prevToday.xp : 0;
      return { date: dateKey, xp: currentDayXP + baseXP };
    });
    setHistory(prevHistory => {
      const existing = prevHistory.find(entry => entry.date === dateKey);
      if (existing) {
        return prevHistory.map(entry =>
          entry.date === dateKey ? { ...entry, xp: entry.xp + baseXP } : entry
        );
      }
      return [...prevHistory, { date: dateKey, xp: baseXP }];
    });

    // 7. Update numeric Attribute totals & Player summary
    const nextTotals = { ...attributeTotals };
    Object.entries(attrGains).forEach(([attrKey, gainVal]) => {
      if (ATTRIBUTE_KEYS.includes(attrKey)) {
        nextTotals[attrKey] = (nextTotals[attrKey] || 0) + gainVal;
      }
    });
    setAttributeTotals(nextTotals);

    setPlayer(prevPlayer => {
      const prevLevel = prevPlayer.level;
      const nextLevel = Math.floor(nextLifetime / 25) + 1;
      const updatedAttributes = { ...prevPlayer.attributes };

      Object.entries(attrGains).forEach(([attrKey, gainVal]) => {
        if (updatedAttributes[attrKey]) {
          const currentAttr = updatedAttributes[attrKey];
          let newCurrent = currentAttr.current + gainVal;
          let newLvl = currentAttr.level;
          if (newCurrent >= currentAttr.max) {
            newCurrent -= currentAttr.max;
            newLvl += 1;
            addToast(`ATTRIBUTE LEVEL UP! ${currentAttr.name} is now Level ${newLvl}!`, 'xp');
          }
          updatedAttributes[attrKey] = {
            ...currentAttr,
            current: newCurrent,
            level: newLvl
          };
        }
      });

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
            newTitle: prevPlayer.title,
            unlockedReward: {
              name: `Level ${nextLevel} Milestone`,
              type: 'Rank',
              description: 'Earned through steady 1 XP real-world progress!'
            }
          });
          setLevelUpModalOpen(true);
        }, 800);
      }

      return {
        ...prevPlayer,
        level: nextLevel,
        currentXP: nextSpendable,
        maxXP: 25,
        weeklyXP: prevPlayer.weeklyXP + baseXP,
        totalQuestsCompleted: prevPlayer.totalQuestsCompleted + 1,
        attributes: updatedAttributes
      };
    });

    // 8. Progress Related Hierarchical Skill Tree Nodes
    setSkillTrees(prevTrees => {
      let targetTreeId = 'tree-discipline';
      if (targetQuest.category === 'Coding') targetTreeId = 'tree-programming';
      else if (targetQuest.category === 'Fitness') targetTreeId = 'tree-fitness';
      else if (targetQuest.category === 'Knowledge') targetTreeId = 'tree-knowledge';

      return prevTrees.map(tree => {
        if (tree.id !== targetTreeId) return tree;

        const updatedNodes = tree.nodes.map(node => {
          if (node.status === 'active') {
            const nextPct = Math.min(100, node.percentage + 8);
            if (nextPct >= 100) {
              addToast(`SKILL NODE MASTERED: ${node.title}!`, 'xp');
              return { ...node, percentage: 100, level: 'Mastered', status: 'mastered' };
            }
            return { ...node, percentage: nextPct };
          }
          return node;
        });

        return { ...tree, nodes: updatedNodes };
      });
    });
  };

  const activateQuestMomentum = (questId, event) => {
    const targetQuest = quests.find(q => q.id === questId);
    if (!targetQuest) return;

    const sparkXP = 15;
    const sparkDiscipline = 5;

    soundFX.playPowerUp();

    setQuests(prev =>
      prev.map(q => (q.id === questId ? { ...q, hasMomentum: true } : q))
    );

    if (event && event.clientX && event.clientY) {
      const particleId = Date.now();
      setFlyingParticles(prev => [
        ...prev,
        { id: particleId, startX: event.clientX, startY: event.clientY, targetX: window.innerWidth / 2, targetY: 32, xp: sparkXP }
      ]);
      setTimeout(() => {
        setFlyingParticles(prev => prev.filter(p => p.id !== particleId));
      }, 1000);
    }

    setSpendableXP(prev => prev + sparkXP);
    setLifetimeXP(prev => prev + sparkXP);
    setAttributeTotals(prev => ({
      ...prev,
      discipline: (prev.discipline || 0) + sparkDiscipline
    }));

    setPlayer(prevPlayer => {
      const newXP = prevPlayer.currentXP + sparkXP;
      const updatedAttributes = { ...prevPlayer.attributes };
      if (updatedAttributes.discipline) {
        const cur = updatedAttributes.discipline;
        let newCur = cur.current + sparkDiscipline;
        let newLvl = cur.level;
        if (newCur >= cur.max) {
          newCur -= cur.max;
          newLvl += 1;
          addToast(`ATTRIBUTE LEVEL UP! Discipline is now Level ${newLvl}!`, 'xp');
        }
        updatedAttributes.discipline = { ...cur, current: newCur, level: newLvl };
      }
      return {
        ...prevPlayer,
        currentXP: newXP,
        attributes: updatedAttributes
      };
    });

    setNovaSpeech(`Friction crushed! Momentum engaged for "${targetQuest.name}". Keep the fire burning!`);
    addToast(`🔥 MOMENTUM ENGAGED: +${sparkXP} XP & +${sparkDiscipline} DIS gained! Now finish the mission.`, 'xp', sparkXP);
  };

  const createCustomQuest = (newQuest) => {
    soundFX.playClick();
    const created = {
      id: `q-custom-${Date.now()}`,
      name: newQuest.name,
      category: newQuest.category || "Discipline",
      icon: newQuest.category === 'Coding' ? 'Code2' : newQuest.category === 'Fitness' ? 'Dumbbell' : newQuest.category === 'Knowledge' ? 'BookOpen' : 'Target',
      xp: newQuest.xp || 1,
      variants: {
        low: {
          title: `${newQuest.name} (Micro)`,
          description: `5-minute starter for: ${newQuest.description || "Custom goal"}`,
          xp: Math.round((newQuest.xp || 1) * 0.6),
          attributes: { discipline: 1 },
          skillBonus: `${newQuest.category} +1`,
          requiresProof: false
        },
        balanced: {
          title: newQuest.name,
          description: newQuest.description || "Custom real-world goal quest",
          xp: newQuest.xp || 1,
          attributes: { discipline: 1 },
          skillBonus: `${newQuest.category} +1`,
          requiresProof: false
        },
        high: {
          title: `${newQuest.name} (Sprint)`,
          description: `Deep focus sprint on: ${newQuest.description || "Custom goal"}`,
          xp: Math.round((newQuest.xp || 1) * 1.3),
          attributes: { discipline: 1 },
          skillBonus: `${newQuest.category} +1`,
          requiresProof: false
        }
      },
      completed: false
    };

    setQuests(prev => [created, ...prev]);
    addToast(`New Quest Added: "${newQuest.name}"`, 'info');
    setAddQuestModalOpen(false);
  };

  const equipItem = (itemId) => {
    soundFX.playClick();
    const item = inventory.find(i => i.id === itemId);
    if (!item || !item.unlocked) return;

    const categoryKey = item.category.toLowerCase().replace(/s$/, '');

    setInventory(prevInv =>
      prevInv.map(i => {
        if (i.category === item.category) {
          return { ...i, equipped: i.id === itemId };
        }
        return i;
      })
    );

    setPlayer(prev => ({
      ...prev,
      equipped: {
        ...prev.equipped,
        [categoryKey]: itemId
      }
    }));

    addToast(`Equipped ${item.name}!`, 'info');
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
        today,
        activeDays,
        skills,
        history,
        quests,
        skillTrees,
        worldStations,
        inventory,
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
        soundEnabled,
        toggleSound,
        energyLevel,
        setEnergyLevel: handleSetEnergyLevel,
        frictionModalQuest,
        setFrictionModalQuest,
        proofModalQuest,
        setProofModalQuest,
        completeQuest,
        activateQuestMomentum,
        createCustomQuest,
        equipItem,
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
