import {
  INITIAL_QUESTS,
  INITIAL_SKILLS,
  GEAR_SLOTS,
  INITIAL_INVENTORY
} from '../data/initialMockData.js';

export const STORAGE_KEY = 'levelup_v2_data';
export const ATTRIBUTE_KEYS = ['intelligence', 'discipline', 'strength', 'creativity', 'communication'];

const VALID_INVENTORY_IDS = new Set(INITIAL_INVENTORY.map(item => item.id));
const VALID_SLOT_KEYS = new Set(GEAR_SLOTS.map(slot => slot.key));
const ITEM_SLOT_MAP = Object.fromEntries(INITIAL_INVENTORY.map(item => [item.id, item.slot]));

export const getLocalDateKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const createDefaultPersistedState = (dateKey = getLocalDateKey()) => ({
  version: 1,
  spendableXP: 0,
  lifetimeXP: 0,
  today: { date: dateKey, xp: 0 },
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

const isPlainObject = (val) => Boolean(val) && typeof val === 'object' && !Array.isArray(val);
const isNonNegFinite = (val) => typeof val === 'number' && Number.isFinite(val) && val >= 0;

const sanitizeSkills = (rawSkills) =>
  rawSkills
    .filter(s => isPlainObject(s) && typeof s.id === 'string' && typeof s.name === 'string' && s.name.trim())
    .map(s => ({
      ...s,
      name: s.name.trim(),
      attribute: ATTRIBUTE_KEYS.includes(s.attribute) ? s.attribute : 'discipline',
      topic: typeof s.topic === 'string' ? s.topic.trim() : '',
      progress: Number.isFinite(Number(s.progress)) && Number(s.progress) >= 0 ? Number(s.progress) : 0
    }));

const sanitizeTasks = (rawTasks) =>
  rawTasks.filter(t => isPlainObject(t) && typeof t.id === 'string' && typeof t.name === 'string' && t.name.trim());

const sanitizeHistory = (rawHistory) =>
  rawHistory
    .filter(entry => isPlainObject(entry) && typeof entry.date === 'string' && entry.date.trim())
    .map(entry => ({
      date: entry.date.trim(),
      xp: Number.isFinite(Number(entry.xp)) && Number(entry.xp) >= 0 ? Number(entry.xp) : 0
    }))
    .filter(entry => entry.xp > 0);

const sanitizeInventory = (rawInventory) => {
  const rawOwned = Array.isArray(rawInventory?.owned) ? rawInventory.owned : [];
  const owned = Array.from(new Set(rawOwned.filter(id => typeof id === 'string' && VALID_INVENTORY_IDS.has(id))));
  const ownedSet = new Set(owned);
  const equipped = {};

  if (isPlainObject(rawInventory?.equipped)) {
    Object.entries(rawInventory.equipped).forEach(([slotKey, itemId]) => {
      if (
        VALID_SLOT_KEYS.has(slotKey) &&
        typeof itemId === 'string' &&
        VALID_INVENTORY_IDS.has(itemId) &&
        ITEM_SLOT_MAP[itemId] === slotKey &&
        ownedSet.has(itemId)
      ) {
        equipped[slotKey] = itemId;
      }
    });
  }

  return { owned, equipped };
};

/**
 * Validate and normalize a parsed levelup_v2_data object.
 * When `strict` is true (JSON import), rejects malformed or wrong-version payloads
 * with `{ ok: false, error }` without silently resetting to defaults.
 */
export const normalizePersistedState = (parsed, { strict = false, todayDateKey = getLocalDateKey() } = {}) => {
  const defaults = createDefaultPersistedState(todayDateKey);

  if (!isPlainObject(parsed)) {
    return strict
      ? { ok: false, error: 'Backup file must contain a valid JSON object.' }
      : { ok: true, data: defaults };
  }

  if (parsed.version !== 1) {
    return strict
      ? { ok: false, error: `Unsupported backup version (${String(parsed.version ?? 'missing')}). Expected version 1.` }
      : { ok: true, data: defaults };
  }

  if (strict) {
    if (!isNonNegFinite(parsed.spendableXP) || !isNonNegFinite(parsed.lifetimeXP) || !isNonNegFinite(parsed.activeDays)) {
      return { ok: false, error: 'Invalid XP or active days counters in backup.' };
    }
    if (!isPlainObject(parsed.today) || typeof parsed.today.date !== 'string' || !isNonNegFinite(parsed.today.xp)) {
      return { ok: false, error: 'Invalid today progress record in backup.' };
    }
    if (!isPlainObject(parsed.attributes)) {
      return { ok: false, error: 'Missing attributes map in backup.' };
    }
    for (const key of ATTRIBUTE_KEYS) {
      if (parsed.attributes[key] !== undefined && !isNonNegFinite(parsed.attributes[key])) {
        return { ok: false, error: `Invalid "${key}" attribute value in backup.` };
      }
    }
    if (!Array.isArray(parsed.skills) || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.history)) {
      return { ok: false, error: 'Backup must include skills, tasks, and history arrays.' };
    }
    if (!isPlainObject(parsed.inventory) || !Array.isArray(parsed.inventory.owned) || !isPlainObject(parsed.inventory.equipped)) {
      return { ok: false, error: 'Invalid inventory section in backup.' };
    }
  }

  const cleanAttributes = { ...defaults.attributes };
  if (isPlainObject(parsed.attributes)) {
    ATTRIBUTE_KEYS.forEach(key => {
      const val = Number(parsed.attributes[key]);
      cleanAttributes[key] = Number.isFinite(val) && val >= 0 ? val : 0;
    });
  }

  const isSameLocalDay =
    isPlainObject(parsed.today) &&
    parsed.today.date === todayDateKey;

  const todayObj = isSameLocalDay
    ? {
        date: todayDateKey,
        xp: Number.isFinite(Number(parsed.today.xp)) && Number(parsed.today.xp) >= 0 ? Number(parsed.today.xp) : 0
      }
    : defaults.today;

  const normalized = {
    version: 1,
    spendableXP: Number.isFinite(Number(parsed.spendableXP)) && Number(parsed.spendableXP) >= 0 ? Number(parsed.spendableXP) : 0,
    lifetimeXP: Number.isFinite(Number(parsed.lifetimeXP)) && Number(parsed.lifetimeXP) >= 0 ? Number(parsed.lifetimeXP) : 0,
    today: todayObj,
    activeDays: Number.isFinite(Number(parsed.activeDays)) && Number(parsed.activeDays) >= 0 ? Number(parsed.activeDays) : 0,
    skills: Array.isArray(parsed.skills) ? sanitizeSkills(parsed.skills) : [],
    attributes: cleanAttributes,
    tasks: Array.isArray(parsed.tasks) ? sanitizeTasks(parsed.tasks) : defaults.tasks,
    inventory: sanitizeInventory(parsed.inventory),
    history: Array.isArray(parsed.history) ? sanitizeHistory(parsed.history) : []
  };

  return { ok: true, data: normalized };
};

export const parseAndValidateBackup = (rawJsonText, options = {}) => {
  if (typeof rawJsonText !== 'string' || !rawJsonText.trim()) {
    return { ok: false, error: 'Selected backup file is empty.' };
  }

  let parsed;
  try {
    parsed = JSON.parse(rawJsonText);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax. Please choose a valid Level Up backup file.' };
  }

  return normalizePersistedState(parsed, { ...options, strict: true });
};

export const buildBackupPayload = ({
  spendableXP,
  lifetimeXP,
  today,
  activeDays,
  skills,
  attributes,
  tasks,
  inventory,
  equipped,
  history
}) => ({
  version: 1,
  spendableXP,
  lifetimeXP,
  today,
  activeDays,
  skills,
  attributes,
  tasks,
  inventory: {
    owned: Array.isArray(inventory)
      ? inventory.filter(item => item.unlocked).map(item => item.id)
      : [],
    equipped: equipped || {}
  },
  history
});
