export const INITIAL_PLAYER = {
  level: 1,
  currentXP: 0,
  maxXP: 25,
  title: "Pioneer",
  weeklyXP: 0,
  totalQuestsCompleted: 0,
  // 5 Major Core RPG Character Attributes
  attributes: {
    intelligence: {
      name: "Intelligence",
      level: 0,
      current: 0,
      max: 25,
      icon: "Brain",
      color: "cyan",
      description: "Improves from studying, coding, and continuous learning."
    },
    discipline: {
      name: "Discipline",
      level: 0,
      current: 0,
      max: 25,
      icon: "ShieldCheck",
      color: "amber",
      description: "Improves from consistency and completing daily tasks."
    },
    strength: {
      name: "Strength",
      level: 0,
      current: 0,
      max: 25,
      icon: "Dumbbell",
      color: "emerald",
      description: "Improves from exercise, workouts, and physical activities."
    },
    creativity: {
      name: "Creativity",
      level: 0,
      current: 0,
      max: 25,
      icon: "Palette",
      color: "purple",
      description: "Improves from designing, creating, and experimenting."
    },
    communication: {
      name: "Communication",
      level: 0,
      current: 0,
      max: 25,
      icon: "MessageSquare",
      color: "rose",
      description: "Improves from presentations, networking, and articulation."
    }
  },
  equipped: {}
};

// Clean starter skills (0 progress each; editable & deletable)
export const INITIAL_SKILLS = [
  {
    id: "skill-dsa",
    name: "Learning DSA",
    attribute: "intelligence",
    topic: "CS & Coding",
    progress: 0
  },
  {
    id: "skill-habits",
    name: "Daily Habits",
    attribute: "discipline",
    topic: "Daily Routine",
    progress: 0
  },
  {
    id: "skill-design",
    name: "Product Design",
    attribute: "creativity",
    topic: "Design & Craft",
    progress: 0
  }
];

// Clean starter tasks (1 XP each)
export const INITIAL_QUESTS = [
  {
    id: "q-1",
    name: "Complete 2 Python problems",
    category: "Intelligence",
    attribute: "intelligence",
    skillId: "skill-dsa",
    icon: "Code2",
    xp: 1,
    variants: {
      low: {
        title: "Complete 1 Python problem (Micro)",
        description: "Revise 1 core Python concept or solve 1 micro-problem (5m)",
        xp: 1,
        attributes: { intelligence: 1 },
        skillBonus: "Intelligence +1",
        requiresProof: false
      },
      balanced: {
        title: "Complete 2 Python problems",
        description: "Practice Python syntax and solve 2 array/string problems",
        xp: 1,
        attributes: { intelligence: 1 },
        skillBonus: "Intelligence +1",
        requiresProof: false
      },
      high: {
        title: "Solve 4 Python Problems (Sprint)",
        description: "Solve 4 intermediate problems + write a modular utility script (45m)",
        xp: 1,
        attributes: { intelligence: 1 },
        skillBonus: "Intelligence +1",
        requiresProof: false
      }
    },
    completed: false
  },
  {
    id: "q-2",
    name: "Work out for 15 mins",
    category: "Strength",
    attribute: "strength",
    skillId: null,
    icon: "Dumbbell",
    xp: 1,
    variants: {
      low: {
        title: "Gentle Mobility & Stretching (5m)",
        description: "Perform 5 minutes of mindful posture alignment and joint mobility",
        xp: 1,
        attributes: { strength: 1 },
        skillBonus: "Strength +1",
        requiresProof: false
      },
      balanced: {
        title: "Work out for 15 mins",
        description: "Execute a focused 15-minute bodyweight or weight training session",
        xp: 1,
        attributes: { strength: 1 },
        skillBonus: "Strength +1",
        requiresProof: false
      },
      high: {
        title: "High-Intensity Power Circuit (30m)",
        description: "Complete a 30-minute intense strength circuit or 5km tempo run",
        xp: 1,
        attributes: { strength: 1 },
        skillBonus: "Strength +1",
        requiresProof: false
      }
    },
    completed: false
  },
  {
    id: "q-3",
    name: "Read 1 tech article",
    category: "Intelligence",
    attribute: "intelligence",
    skillId: null,
    icon: "BookOpen",
    xp: 1,
    variants: {
      low: {
        title: "Read 1 tech snippet (5m)",
        description: "Read 1 short tech summary or documentation snippet",
        xp: 1,
        attributes: { intelligence: 1 },
        skillBonus: "Intelligence +1",
        requiresProof: false
      },
      balanced: {
        title: "Read 1 tech article",
        description: "Read 1 deep-dive technical article or architecture paper",
        xp: 1,
        attributes: { intelligence: 1 },
        skillBonus: "Intelligence +1",
        requiresProof: false
      },
      high: {
        title: "Syntopical Research Sprint (40m)",
        description: "Read 40 pages across 2 references and write a condensed summary memo",
        xp: 1,
        attributes: { intelligence: 1 },
        skillBonus: "Intelligence +1",
        requiresProof: false
      }
    },
    completed: false
  }
];

// World Room Evolution Stations & Multi-Tier Data
export const WORLD_STATIONS = [
  {
    id: "station-dev",
    name: "Cyber Dev Station",
    category: "Coding",
    currentTier: 2,
    tiers: [
      {
        tier: 1,
        title: "Basic Laptop Console",
        description: "A single laptop on a minimalist desk. Functional, but basic.",
        unlockCriteria: "Level 1 Starter",
        unlocked: true,
        aesthetic: "Compact grey laptop with subtle blue display."
      },
      {
        tier: 2,
        title: "Dual Neon Ultrawide Monitors",
        description: "Curved 4K displays with glowing cyan backlighting and high-speed terminal compiler.",
        unlockCriteria: "Intelligence Level 8 & 60% Programming Tree",
        unlocked: true,
        aesthetic: "Dual glowing neon screens with active scrolling code lines."
      },
      {
        tier: 3,
        title: "Quantum Neural Battlestation",
        description: "Floating holographic heads-up displays, liquid nitrogen cooling loop, and AI neural link.",
        unlockCriteria: "Reach Level 25 & 80% Programming Tree",
        unlocked: false,
        aesthetic: "Floating holographic arrays with reactive energy filaments."
      }
    ]
  },
  {
    id: "station-study",
    name: "Study Archives",
    category: "Knowledge",
    currentTier: 2,
    tiers: [
      {
        tier: 1,
        title: "Wooden Study Shelf",
        description: "A small stack of textbooks and paper notebooks.",
        unlockCriteria: "Level 1 Starter",
        unlocked: true,
        aesthetic: "Classic book stack with warm ambient study lamp."
      },
      {
        tier: 2,
        title: "Digital Library Archives",
        description: "Organized glass shelves with digital tablet codexes and illuminated indexing.",
        unlockCriteria: "Intelligence Level 7 & 60% Knowledge Tree",
        unlocked: true,
        aesthetic: "Glowing purple shelves with categorized digital manuscripts."
      },
      {
        tier: 3,
        title: "Holographic Hyper-Codex Library",
        description: "Infinite holographic archive projecting floating knowledge nodes and research trees.",
        unlockCriteria: "Reach Level 25 & 80% Knowledge Tree",
        unlocked: false,
        aesthetic: "Geometric holographic star charts of synthesized concepts."
      }
    ]
  },
  {
    id: "station-plant",
    name: "Bioluminescent Flora",
    category: "Discipline",
    currentTier: 1,
    tiers: [
      {
        tier: 1,
        title: "Green Seedling Sprout",
        description: "A small potted sprout needing regular attention and daily focus care.",
        unlockCriteria: "Active Days < 7",
        unlocked: true,
        aesthetic: "Delicate green leaves emerging from dark soil."
      },
      {
        tier: 2,
        title: "Pulsing Cyan Bush",
        description: "Thriving digital flora radiating soft bioluminescent cyan light tied to your active days.",
        unlockCriteria: "10+ Active Days",
        unlocked: false,
        aesthetic: "Bioluminescent foliage with glowing breathing rhythm."
      },
      {
        tier: 3,
        title: "Ancient Astral Tree of Will",
        description: "A majestic crystalline tree shedding luminous spores into the room, reflecting unshakeable focus.",
        unlockCriteria: "30+ Active Days",
        unlocked: false,
        aesthetic: "Towering crystal branches emitting shimmering floating motes."
      }
    ]
  },
  {
    id: "station-fitness",
    name: "Training Rig Station",
    category: "Fitness",
    currentTier: 2,
    tiers: [
      {
        tier: 1,
        title: "Iron Dumbbell Rack",
        description: "Basic free weights and yoga mat for essential movement.",
        unlockCriteria: "Level 1 Starter",
        unlocked: true,
        aesthetic: "Cast iron weights on black rubber mat."
      },
      {
        tier: 2,
        title: "Smart Resistance Rig",
        description: "Biometric resistance cables with kinetic velocity counters and amber feedback lights.",
        unlockCriteria: "Strength Level 6 & 50% Fitness Tree",
        unlocked: true,
        aesthetic: "Sleek magnetic resistance pulley with glowing metric HUD."
      },
      {
        tier: 3,
        title: "Apex Kinetic Gravity Capsule",
        description: "Zero-gravity training chamber for peak neuromuscular conditioning and recovery.",
        unlockCriteria: "Strength Level 8 & 80% Fitness Tree",
        unlocked: false,
        aesthetic: "Floating kinetic ring with energy force-field."
      }
    ]
  }
];

export const GEAR_SLOTS = [
  { key: "head", label: "Face/Head", zIndex: 50 },
  { key: "body", label: "Body", zIndex: 20 },
  { key: "hand", label: "Hand/Carry", zIndex: 40 },
  { key: "wrist", label: "Wrist", zIndex: 30 },
  { key: "footwear", label: "Footwear", zIndex: 10 }
];

export const INITIAL_INVENTORY = [
  {
    id: "wrist-focus-band",
    name: "Focus Wristband",
    slot: "wrist",
    category: "Wrist",
    price: 3,
    unlocked: false,
    equipped: false,
    rarity: "Common",
    imageUrl: null,
    imageStyle: "from-amber-500/20 to-slate-800/40 border-amber-500/40",
    description: "Lightweight biometric band pulsing softly during focus blocks."
  },
  {
    id: "hand-notebook",
    name: "Field Notebook",
    slot: "hand",
    category: "Hand/Carry",
    price: 9,
    unlocked: false,
    equipped: false,
    rarity: "Common",
    imageUrl: null,
    imageStyle: "from-blue-600/20 to-slate-800/40 border-blue-500/40",
    description: "Pocket-sized cyber notebook for quick plans and clean thinking."
  },
  {
    id: "footwear-sneakers",
    name: "Sprint Sneakers",
    slot: "footwear",
    category: "Footwear",
    price: 18,
    unlocked: false,
    equipped: false,
    rarity: "Rare",
    imageUrl: null,
    imageStyle: "from-emerald-500/20 to-slate-800/40 border-emerald-400/50",
    description: "High-traction neon sneakers built for daily momentum."
  },
  {
    id: "head-focus-cap",
    name: "Focus Cap",
    slot: "head",
    category: "Face/Head",
    price: 30,
    unlocked: false,
    equipped: false,
    rarity: "Rare",
    imageUrl: null,
    imageStyle: "from-indigo-500/20 to-slate-800/40 border-indigo-400/50",
    description: "Minimalist cyber cap that keeps distractions out of sight."
  },
  {
    id: "body-explorer-jacket",
    name: "Explorer Jacket",
    slot: "body",
    category: "Body",
    price: 50,
    unlocked: false,
    equipped: false,
    rarity: "Epic",
    imageUrl: null,
    imageStyle: "from-cyan-500/20 to-blue-600/30 border-cyan-500/50",
    description: "Futuristic weather-proof jacket designed for digital pioneers."
  },
  {
    id: "head-ar-glasses",
    name: "AR Visor Glasses",
    slot: "head",
    category: "Face/Head",
    price: 100,
    unlocked: false,
    equipped: false,
    rarity: "Legendary",
    imageUrl: null,
    imageStyle: "from-cyan-400/20 to-cyan-600/30 border-cyan-400/50",
    description: "Translucent AR glasses projecting real-time quest telemetry."
  }
];

// Context-Aware Stage 1 & 2 Prompts
export const AI_COACH_PROMPTS = [
  {
    id: "prompt-focus",
    question: "What should I focus on today?",
    category: "recommendation"
  },
  {
    id: "prompt-balance",
    question: "Analyze my 5 Character Attributes",
    category: "analysis"
  },
  {
    id: "prompt-breakdown",
    question: "Break down a big goal into 3 micro-steps",
    category: "friction"
  },
  {
    id: "prompt-energy",
    question: "Explain my current Energy Mode impact",
    category: "energy"
  }
];
