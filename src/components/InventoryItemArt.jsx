import React from 'react';

/**
 * InventoryItemArt — renders a standalone illustrated SVG preview (or imageUrl) for each shop/bag item.
 */
export const InventoryItemArt = ({ itemId, imageUrl = null, imageStyle, size = 'card' }) => {
  const W = size === 'modal' ? 160 : 96;
  const H = size === 'modal' ? 128 : 96;

  if (imageUrl) {
    return (
      <div className={`w-full h-full rounded-xl bg-gradient-to-br ${imageStyle} flex items-center justify-center border border-white/10 overflow-hidden relative`}>
        <img src={imageUrl} alt={itemId} className="w-full h-full object-contain" />
      </div>
    );
  }

  const art = ITEM_ART[itemId];

  if (!art) {
    return (
      <div className={`w-full h-full rounded-xl bg-gradient-to-br ${imageStyle} flex items-center justify-center border border-white/10`}>
        <svg width={W * 0.5} height={H * 0.5} viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="18" fill="rgba(255,255,255,0.1)" />
          <path d="M24 14 L28 22 L36 23 L30 29 L31.5 37 L24 33 L16.5 37 L18 29 L12 23 L20 22 Z" fill="rgba(255,255,255,0.4)" />
        </svg>
      </div>
    );
  }

  return (
    <div className={`w-full h-full rounded-xl bg-gradient-to-br ${imageStyle} flex items-center justify-center border border-white/10 overflow-hidden relative p-2`}>
      {art}
    </div>
  );
};

const ITEM_ART = {
  'wrist-focus-band': (
    <svg viewBox="0 0 100 80" fill="none" className="w-full h-full drop-shadow-xl">
      <ellipse cx="50" cy="68" rx="28" ry="5" fill="#f59e0b" opacity="0.22" />
      <rect x="20" y="26" width="60" height="24" rx="12" fill="#1e293b" stroke="#fbbf24" strokeWidth="2.5" />
      <rect x="36" y="22" width="28" height="32" rx="6" fill="#0f172a" stroke="#22d3ee" strokeWidth="2" />
      <circle cx="50" cy="38" r="5" fill="#22d3ee" />
      <path d="M 42 48 L 58 48" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),

  'hand-notebook': (
    <svg viewBox="0 0 100 90" fill="none" className="w-full h-full drop-shadow-xl">
      <ellipse cx="50" cy="82" rx="26" ry="4" fill="#3b82f6" opacity="0.25" />
      <rect x="24" y="12" width="52" height="64" rx="7" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="2" />
      <line x1="34" y1="12" x2="34" y2="76" stroke="#38bdf8" strokeWidth="2.5" />
      <rect x="42" y="24" width="26" height="10" rx="2.5" fill="#0f172a" stroke="#93c5fd" strokeWidth="1.2" />
      <line x1="42" y1="44" x2="68" y2="44" stroke="#93c5fd" strokeWidth="1.8" opacity="0.8" />
      <line x1="42" y1="53" x2="63" y2="53" stroke="#93c5fd" strokeWidth="1.8" opacity="0.65" />
      <path d="M 58 76 L 58 84 L 62 81 L 66 84 L 66 76 Z" fill="#22d3ee" />
    </svg>
  ),

  'footwear-sneakers': (
    <svg viewBox="0 0 100 80" fill="none" className="w-full h-full drop-shadow-xl">
      <ellipse cx="50" cy="70" rx="34" ry="4.5" fill="#10b981" opacity="0.25" />
      <path
        d="M 18 46 L 34 26 L 54 34 L 78 46 Q 86 50 84 60 L 16 60 Q 14 52 18 46 Z"
        fill="#065f46"
        stroke="#34d399"
        strokeWidth="2.2"
      />
      <path d="M 16 58 L 84 58" stroke="#6ee7b7" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="42" y1="32" x2="50" y2="38" stroke="#a7f3d0" strokeWidth="2" strokeLinecap="round" />
      <line x1="48" y1="36" x2="56" y2="42" stroke="#a7f3d0" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),

  'head-focus-cap': (
    <svg viewBox="0 0 100 80" fill="none" className="w-full h-full drop-shadow-xl">
      <ellipse cx="50" cy="68" rx="32" ry="4.5" fill="#6366f1" opacity="0.25" />
      <path d="M 22 48 C 22 20 74 20 74 48 Z" fill="#312e81" stroke="#818cf8" strokeWidth="2.2" />
      <path d="M 20 48 Q 56 40 90 50 Q 56 56 20 48 Z" fill="#1e1b4b" stroke="#22d3ee" strokeWidth="2" />
      <polygon points="48,27 53,35 48,41 43,35" fill="#22d3ee" />
    </svg>
  ),

  'body-explorer-jacket': (
    <svg viewBox="0 0 100 100" fill="none" className="w-full h-full drop-shadow-xl">
      <defs>
        <linearGradient id="itemExplorerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0891b2" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="92" rx="30" ry="5" fill="#06b6d4" opacity="0.28" />
      <path d="M 26 24 L 12 66 Q 10 72 16 74 L 26 74 L 34 36 Z" fill="#0e7490" stroke="#22d3ee" strokeWidth="1.2" />
      <path d="M 74 24 L 88 66 Q 90 72 84 74 L 74 74 L 66 36 Z" fill="#0e7490" stroke="#22d3ee" strokeWidth="1.2" />
      <path d="M 26 24 Q 50 16 74 24 L 78 86 Q 50 92 22 86 Z" fill="url(#itemExplorerGrad)" stroke="#22d3ee" strokeWidth="1.8" />
      <path d="M 36 22 L 50 38 L 64 22" stroke="#67e8f9" strokeWidth="2.2" fill="none" />
      <line x1="50" y1="38" x2="50" y2="88" stroke="#22d3ee" strokeWidth="1.8" />
      <rect x="33" y="52" width="13" height="12" rx="2" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="1.2" />
      <line x1="55" y1="54" x2="68" y2="54" stroke="#22d3ee" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),

  'head-ar-glasses': (
    <svg viewBox="0 0 100 70" fill="none" className="w-full h-full drop-shadow-xl">
      <ellipse cx="50" cy="60" rx="34" ry="4" fill="#06b6d4" opacity="0.22" />
      <path d="M 38 34 Q 50 29 62 34" stroke="#22d3ee" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <rect x="8" y="22" width="30" height="22" rx="7" fill="#0891b2" fillOpacity="0.4" stroke="#22d3ee" strokeWidth="2.2" />
      <rect x="62" y="22" width="30" height="22" rx="7" fill="#0891b2" fillOpacity="0.4" stroke="#22d3ee" strokeWidth="2.2" />
      <line x1="12" y1="30" x2="26" y2="30" stroke="#a5f3fc" strokeWidth="1.4" />
      <line x1="74" y1="36" x2="88" y2="36" stroke="#a5f3fc" strokeWidth="1.4" />
      <line x1="8" y1="33" x2="2" y2="37" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" />
      <line x1="92" y1="33" x2="98" y2="37" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
};
