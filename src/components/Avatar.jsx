import React from 'react';
import { motion } from 'framer-motion';
import { useGameState } from '../context/GameStateContext';
import { Zap } from 'lucide-react';

// Ordered back-to-front so all 5 slots stack cleanly on the 220x300 canvas
const SLOT_LAYER_ORDER = ['footwear', 'body', 'wrist', 'hand', 'head'];

/**
 * Transparent 220x300 SVG overlay layers aligned to the base character coordinates.
 * Any item with `imageUrl` renders as an <img> overlay instead, keeping the avatar image-type-agnostic.
 */
const AVATAR_GEAR_LAYERS = {
  'footwear-sneakers': (
    <g>
      {/* Left sprint sneaker */}
      <path
        d="M 79 262 L 101 262 L 103 276 Q 89 281 74 276 Z"
        fill="#065f46"
        stroke="#34d399"
        strokeWidth="1.8"
      />
      <path d="M 74 275 Q 89 280 103 275" stroke="#6ee7b7" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M 85 266 L 96 266" stroke="#a7f3d0" strokeWidth="1.5" strokeLinecap="round" />
      {/* Right sprint sneaker */}
      <path
        d="M 119 262 L 141 262 L 146 276 Q 131 281 117 276 Z"
        fill="#065f46"
        stroke="#34d399"
        strokeWidth="1.8"
      />
      <path d="M 117 275 Q 131 280 146 275" stroke="#6ee7b7" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M 124 266 L 135 266" stroke="#a7f3d0" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  ),

  'body-explorer-jacket': (
    <g>
      <defs>
        <linearGradient id="avatarJacketGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0891b2" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
      </defs>
      {/* Left & right sleeves (stopping above wrist so wristband & hands remain visible) */}
      <path d="M 78 118 L 62 158 L 73 163 L 86 132 Z" fill="#0e7490" stroke="#22d3ee" strokeWidth="1.2" />
      <path d="M 142 118 L 158 158 L 147 163 L 134 132 Z" fill="#0e7490" stroke="#22d3ee" strokeWidth="1.2" />
      {/* Main jacket torso */}
      <path
        d="M 76 116 Q 110 109 144 116 L 140 193 Q 110 198 80 193 Z"
        fill="url(#avatarJacketGrad)"
        stroke="#22d3ee"
        strokeWidth="1.5"
      />
      {/* Collar & center zip */}
      <path d="M 94 114 L 110 132 L 126 114" fill="none" stroke="#67e8f9" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="110" y1="132" x2="110" y2="195" stroke="#22d3ee" strokeWidth="1.6" />
      {/* Chest tech pocket & neon stripe */}
      <rect x="86" y="142" width="16" height="13" rx="3" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="1.1" />
      <line x1="118" y1="146" x2="134" y2="146" stroke="#22d3ee" strokeWidth="2" strokeLinecap="round" />
      <line x1="118" y1="152" x2="131" y2="152" stroke="#67e8f9" strokeWidth="1.2" opacity="0.7" />
      {/* Sleeve cuff glow */}
      <line x1="63" y1="158" x2="73" y2="162" stroke="#67e8f9" strokeWidth="2" strokeLinecap="round" />
      <line x1="157" y1="158" x2="147" y2="162" stroke="#67e8f9" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),

  'wrist-focus-band': (
    <g transform="rotate(22 59 175)">
      <rect x="52" y="170" width="14" height="8" rx="3" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.6" />
      <circle cx="59" cy="174" r="2" fill="#22d3ee" />
    </g>
  ),

  'hand-notebook': (
    <g transform="rotate(-10 170 184)">
      <rect x="155" y="167" width="28" height="34" rx="4" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="1.6" />
      <line x1="161" y1="167" x2="161" y2="201" stroke="#38bdf8" strokeWidth="2" />
      <rect x="166" y="174" width="12" height="5" rx="1.5" fill="#0f172a" stroke="#93c5fd" strokeWidth="0.9" />
      <line x1="166" y1="185" x2="178" y2="185" stroke="#93c5fd" strokeWidth="1.2" opacity="0.75" />
      <line x1="166" y1="191" x2="175" y2="191" stroke="#93c5fd" strokeWidth="1.2" opacity="0.6" />
      {/* Bookmark ribbon */}
      <path d="M 173 201 L 173 207 L 176 205 L 179 207 L 179 201 Z" fill="#22d3ee" />
    </g>
  ),

  'head-focus-cap': (
    <g>
      {/* Cap dome */}
      <path
        d="M 80 50 C 80 24 140 24 140 50 Z"
        fill="#312e81"
        stroke="#818cf8"
        strokeWidth="1.8"
      />
      {/* Front brim */}
      <path
        d="M 78 50 Q 112 43 149 52 Q 115 56 78 50 Z"
        fill="#1e1b4b"
        stroke="#22d3ee"
        strokeWidth="1.5"
      />
      {/* Crown accent badge */}
      <polygon points="110,31 114,38 110,43 106,38" fill="#22d3ee" />
    </g>
  ),

  'head-ar-glasses': (
    <g>
      {/* Frame & bridge */}
      <path d="M 105 66 Q 110 63 115 66" stroke="#22d3ee" strokeWidth="2.2" fill="none" />
      <line x1="81" y1="65" x2="86" y2="65" stroke="#0891b2" strokeWidth="2" />
      <line x1="134" y1="65" x2="139" y2="65" stroke="#0891b2" strokeWidth="2" />
      {/* Left & Right translucent AR lenses */}
      <rect
        x="86"
        y="59"
        width="20"
        height="15"
        rx="4.5"
        fill="#06b6d4"
        fillOpacity="0.26"
        stroke="#22d3ee"
        strokeWidth="1.8"
      />
      <rect
        x="114"
        y="59"
        width="20"
        height="15"
        rx="4.5"
        fill="#06b6d4"
        fillOpacity="0.26"
        stroke="#22d3ee"
        strokeWidth="1.8"
      />
      {/* Subtle HUD scan ticks */}
      <line x1="89" y1="63" x2="96" y2="63" stroke="#a5f3fc" strokeWidth="1" opacity="0.85" />
      <line x1="124" y1="70" x2="131" y2="70" stroke="#a5f3fc" strokeWidth="1" opacity="0.85" />
    </g>
  )
};

/**
 * Avatar — renders a fixed 220x300 base character with transparent stacked gear layers.
 * Supports both inline SVG overlays and future PNG/SVG `item.imageUrl` overlays seamlessly.
 * `variant="card"` (default) renders the framed profile card; `variant="sanctuary"` renders
 * a transparent layered character suitable for standing directly on the sanctuary platform.
 */
export const Avatar = ({ size = 'large', variant = 'card' }) => {
  const { player, inventory, characterReacting } = useGameState();

  const W = size === 'large' ? 220 : 130;
  const H = size === 'large' ? 300 : 177;

  const equippedMap = player.equipped || {};
  const equippedLayers = SLOT_LAYER_ORDER.map(slotKey => {
    const equippedId = equippedMap[slotKey];
    if (!equippedId) return null;
    return inventory.find(item => item.id === equippedId && item.unlocked) || null;
  }).filter(Boolean);

  const characterLayers = (
    <>
      {/* Layer 0: Fixed Base Character (220x300) */}
      <svg viewBox="0 0 220 300" className="absolute inset-0 w-full h-full pointer-events-none" aria-label="Hero Base Character">
        {/* Floor shadow */}
        <ellipse cx="110" cy="284" rx="48" ry="8" fill="#0ea5e9" opacity="0.25" />

        {/* Base Shoes */}
        <path d="M 81 264 L 100 264 L 101 277 Q 88 281 77 276 Z" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
        <path d="M 120 264 L 139 264 L 143 276 Q 132 281 119 277 Z" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />

        {/* Legs / Pants */}
        <path d="M 88 188 L 83 265 L 99 265 L 104 188 Z" fill="#1e293b" stroke="#334155" strokeWidth="1" />
        <path d="M 116 188 L 121 265 L 137 265 L 132 188 Z" fill="#1e293b" stroke="#334155" strokeWidth="1" />

        {/* Arms (short base sleeves + skin forearms + hands) */}
        <path d="M 78 122 L 66 150 L 76 154 L 86 132 Z" fill="#1e293b" />
        <path d="M 66 150 L 55 178 L 64 182 L 75 154 Z" fill="#f3c6a5" />
        <ellipse cx="57" cy="186" rx="6.5" ry="7.5" fill="#f3c6a5" />

        <path d="M 142 122 L 154 150 L 144 154 L 134 132 Z" fill="#1e293b" />
        <path d="M 154 150 L 165 178 L 156 182 L 145 154 Z" fill="#f3c6a5" />
        <ellipse cx="163" cy="186" rx="6.5" ry="7.5" fill="#f3c6a5" />

        {/* Neck & Base Tee Torso */}
        <rect x="102" y="96" width="16" height="20" rx="6" fill="#eab896" />
        <path d="M 78 118 Q 110 110 142 118 L 136 190 Q 110 194 84 190 Z" fill="#0f172a" stroke="#334155" strokeWidth="1.2" />
        <path d="M 96 142 L 124 142" stroke="#22d3ee" strokeWidth="1.4" opacity="0.55" strokeLinecap="round" />

        {/* Hair back */}
        <ellipse cx="110" cy="60" rx="31" ry="34" fill="#1e1b4b" />

        {/* Ears */}
        <ellipse cx="81" cy="68" rx="4" ry="7" fill="#eab896" />
        <ellipse cx="139" cy="68" rx="4" ry="7" fill="#eab896" />

        {/* Face */}
        <ellipse cx="110" cy="66" rx="26" ry="30" fill="#f7cfb2" />

        {/* Eyes & Brows */}
        <path d="M 93 58 Q 99 55 105 58" stroke="#1e1b4b" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M 115 58 Q 121 55 127 58" stroke="#1e1b4b" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <ellipse cx="99" cy="67" rx="3.4" ry="4.2" fill="#0f172a" />
        <ellipse cx="121" cy="67" rx="3.4" ry="4.2" fill="#0f172a" />
        <circle cx="100" cy="65.5" r="1.1" fill="#ffffff" />
        <circle cx="122" cy="65.5" r="1.1" fill="#ffffff" />

        {/* Smile */}
        <path d="M 103 80 Q 110 86 117 80" stroke="#b45309" strokeWidth="1.6" fill="none" strokeLinecap="round" />

        {/* Hair front bangs */}
        <path
          d="M 82 58 C 82 32 138 32 138 58 C 128 45 118 44 110 50 C 102 44 92 46 82 58 Z"
          fill="#1e1b4b"
        />
        <path
          d="M 92 39 Q 110 33 128 40"
          stroke="#4f46e5"
          strokeWidth="1.3"
          fill="none"
          opacity="0.7"
          strokeLinecap="round"
        />
      </svg>

      {/* Equipped Gear Overlay Layers (SVG or PNG/imageUrl) */}
      {equippedLayers.map(item =>
        item.imageUrl ? (
          <img
            key={item.id}
            src={item.imageUrl}
            alt={item.name}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none"
            draggable={false}
          />
        ) : AVATAR_GEAR_LAYERS[item.id] ? (
          <svg
            key={item.id}
            viewBox="0 0 220 300"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-label={item.name}
          >
            {AVATAR_GEAR_LAYERS[item.id]}
          </svg>
        ) : null
      )}
    </>
  );

  if (variant === 'sanctuary') {
    return (
      <motion.div
        animate={{
          y: characterReacting ? [0, -10, 0] : [0, -4, 0],
          scale: characterReacting ? [1, 1.06, 1] : 1
        }}
        transition={{
          y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
          scale: { duration: 0.45 }
        }}
        className="relative w-full h-full drop-shadow-[0_12px_22px_rgba(6,182,212,0.45)]"
      >
        {characterLayers}
      </motion.div>
    );
  }

  return (
    <div className="relative flex flex-col items-center justify-center">
      {/* Outer glowing energy ring */}
      <motion.div
        animate={{
          scale: characterReacting ? [1, 1.12, 1] : [1, 1.03, 1],
          opacity: characterReacting ? [0.6, 1, 0.6] : [0.3, 0.5, 0.3],
          rotate: 360
        }}
        transition={{
          rotate: { duration: 25, ease: 'linear', repeat: Infinity },
          scale: {
            duration: characterReacting ? 0.6 : 3,
            repeat: characterReacting ? 1 : Infinity,
            ease: 'easeInOut'
          }
        }}
        className={`absolute rounded-full border-2 border-dashed ${
          characterReacting
            ? 'border-amber-400 shadow-[0_0_50px_rgba(245,158,11,0.8)]'
            : 'border-cyan-500/40'
        }`}
        style={{ width: W + 70, height: H * 0.55 + 70, borderRadius: '50%' }}
      />

      {/* Main Layered Character Canvas */}
      <motion.div
        animate={{
          y: characterReacting ? [0, -10, 0] : [0, -5, 0],
          scale: characterReacting ? [1, 1.05, 1] : 1
        }}
        transition={{
          y: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
          scale: { duration: 0.5 }
        }}
        className={`relative z-10 overflow-hidden rounded-2xl border ${
          characterReacting
            ? 'border-amber-400 shadow-[0_0_40px_rgba(245,158,11,0.6)]'
            : 'border-cyan-500/30 shadow-2xl shadow-cyan-950/60'
        }`}
        style={{
          width: W,
          height: H,
          background: 'radial-gradient(circle at 50% 30%, #132142 0%, #070d1f 70%, #030611 100%)'
        }}
      >
        {/* Subtle ambient grid backdrop */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(34,211,238,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.18) 1px, transparent 1px)',
            backgroundSize: '22px 22px'
          }}
        />

        {characterLayers}

        {/* Bottom gradient blend */}
        <div
          className="absolute bottom-0 left-0 right-0 h-14 pointer-events-none z-10"
          style={{ background: 'linear-gradient(to top, #030611 0%, transparent 100%)' }}
        />

        {/* Level badge */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 bg-slate-900/90 border border-cyan-400/50 rounded-full px-3 py-0.5 text-[11px] font-cyber font-bold text-cyan-300 flex items-center gap-1 shadow-md whitespace-nowrap">
          <Zap className="w-3 h-3 text-cyan-400" />
          <span>LEVEL {player.level}</span>
        </div>
      </motion.div>
    </div>
  );
};
