export const ATTRIBUTE_KEYWORDS = {
  intelligence: [
    'study',
    'read',
    'book',
    'article',
    'paper',
    'code',
    'coding',
    'python',
    'js',
    'react',
    'dsa',
    'leetcode',
    'algorithm',
    'math',
    'research',
    'learn',
    'course',
    'lecture',
    'notes',
    'debug',
    'program',
    'sql',
    'quiz',
    'exam'
  ],
  strength: [
    'gym',
    'workout',
    'run',
    'jog',
    'walk',
    'lift',
    'weights',
    'pushup',
    'pullup',
    'squat',
    'yoga',
    'stretch',
    'swim',
    'cycle',
    'cardio',
    'exercise',
    'mobility',
    'sport',
    'steps'
  ],
  discipline: [
    'clean',
    'tidy',
    'organize',
    'plan',
    'schedule',
    'meditate',
    'habit',
    'wake',
    'sleep',
    'water',
    'laundry',
    'chore',
    'inbox',
    'budget',
    'review',
    'focus',
    'pomodoro',
    'fast',
    'declutter',
    'routine'
  ],
  creativity: [
    'design',
    'draw',
    'sketch',
    'paint',
    'write',
    'journal',
    'essay',
    'story',
    'music',
    'guitar',
    'piano',
    'video',
    'edit',
    'photo',
    'figma',
    'ui',
    'prototype',
    'brainstorm',
    'art',
    'craft'
  ],
  communication: [
    'call',
    'email',
    'message',
    'reply',
    'meet',
    'meeting',
    'present',
    'pitch',
    'talk',
    'network',
    'mentor',
    'friend',
    'family',
    'interview',
    'sync',
    'feedback',
    'post',
    'reach out'
  ]
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildKeywordRegex = (keyword) => {
  const pattern = escapeRegex(keyword.trim()).replace(/\s+/g, '\\s+');
  return new RegExp(`\\b${pattern}\\b`, 'i');
};

/**
 * Match task title/description against the 5 attribute keyword lists using word boundaries.
 * Returns { matched: false, attribute: null, matchedKeyword: null } when no keyword matches.
 */
export const suggestAttributeFromText = (name, description = '') => {
  const text = `${name || ''} ${description || ''}`.trim();
  if (!text) {
    return { matched: false, attribute: null, matchedKeyword: null };
  }

  let bestMatch = null;

  for (const [attribute, keywords] of Object.entries(ATTRIBUTE_KEYWORDS)) {
    let hitCount = 0;
    let firstIndex = Infinity;
    let firstKeyword = null;

    for (const keyword of keywords) {
      const regex = buildKeywordRegex(keyword);
      const match = regex.exec(text);
      if (match) {
        hitCount += 1;
        if (match.index < firstIndex) {
          firstIndex = match.index;
          firstKeyword = keyword;
        }
      }
    }

    if (hitCount > 0) {
      if (
        !bestMatch ||
        hitCount > bestMatch.hitCount ||
        (hitCount === bestMatch.hitCount && firstIndex < bestMatch.firstIndex)
      ) {
        bestMatch = {
          attribute,
          matchedKeyword: firstKeyword,
          hitCount,
          firstIndex
        };
      }
    }
  }

  if (!bestMatch) {
    return { matched: false, attribute: null, matchedKeyword: null };
  }

  return {
    matched: true,
    attribute: bestMatch.attribute,
    matchedKeyword: bestMatch.matchedKeyword
  };
};
