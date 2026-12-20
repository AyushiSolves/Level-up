import React from 'react';
import { useGameState } from '../context/GameStateContext';
import { Avatar } from '../components/Avatar';
import {
  ShieldCheck,
  CheckCircle2,
  Zap,
  Award,
  Brain,
  Dumbbell,
  Palette,
  MessageSquare,
  Briefcase,
  ArrowRight,
  BarChart3
} from 'lucide-react';
import { motion } from 'framer-motion';
import { soundFX } from '../utils/audioFX';
import { BackupRestoreCard } from '../components/BackupRestoreCard';

const ATTR_ICONS = {
  Brain: Brain,
  ShieldCheck: ShieldCheck,
  Dumbbell: Dumbbell,
  Palette: Palette,
  MessageSquare: MessageSquare
};

export const CharacterPage = () => {
  const {
    player,
    inventory,
    gearSlots,
    spendableXP,
    lifetimeXP,
    levelProgressXP,
    levelTargetXP,
    unequipItem,
    setActiveTab
  } = useGameState();

  const equippedMap = player.equipped || {};
  const ownedCount = inventory.filter(i => i.unlocked).length;
  const equippedCount = Object.values(equippedMap).filter(Boolean).length;
  const attributesList = player.attributes ? Object.entries(player.attributes) : [];

  return (
    <div className="space-y-8 pb-12">
      {/* Top Profile Banner */}
      <div className="cyber-card rounded-2xl p-6 border border-cyan-500/30 flex flex-col md:flex-row items-center gap-8">
        <Avatar size="large" />

        <div className="flex-1 space-y-4 text-center md:text-left w-full">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
            <span className="bg-cyan-500 text-black font-heading font-black text-xs px-3 py-1 rounded-full uppercase tracking-wider">
              LEVEL {player.level}
            </span>
            <span className="font-heading font-bold text-xl text-slate-100">{player.title}</span>
            <span className="text-xs text-cyan-300 font-cyber flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 fill-cyan-400 text-cyan-400" /> {levelProgressXP} / {levelTargetXP} XP (Lifetime: {lifetimeXP} XP)
            </span>
            <span className="text-xs text-amber-400 font-cyber bg-amber-950/50 border border-amber-500/40 px-2.5 py-0.5 rounded-full">
              Wallet: {spendableXP} XP
            </span>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setActiveTab('analytics');
              }}
              className="ml-auto px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/40 hover:bg-cyan-500/25 text-cyan-300 text-xs font-cyber font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>View Analytics</span>
            </button>
          </div>

          <p className="text-xs text-slate-400 font-sans max-w-xl">
            "You are not playing a character who levels up. You are the character who levels up."
          </p>

          {/* 5 Non-Overlapping Gear Slots */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] text-cyan-400 font-cyber font-bold uppercase tracking-widest">
                EQUIPPED GEAR SLOTS ({equippedCount} / {gearSlots.length} ACTIVE):
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('inventory')}
                className="text-[11px] font-cyber font-bold text-cyan-300 hover:text-cyan-200 flex items-center gap-1 cursor-pointer"
              >
                <span>Open Bag &amp; Shop</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-left">
              {gearSlots.map(slot => {
                const equippedId = equippedMap[slot.key];
                const equippedItem = equippedId
                  ? inventory.find(i => i.id === equippedId && i.unlocked) || null
                  : null;

                return (
                  <div
                    key={slot.key}
                    className={`rounded-xl px-3 py-2 border flex items-center justify-between gap-2 ${
                      equippedItem
                        ? 'bg-slate-900/90 border-cyan-500/50'
                        : 'bg-slate-950/60 border-slate-800/80'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="text-[9px] font-cyber uppercase tracking-wider text-slate-400 block">
                        {slot.label}
                      </span>
                      {equippedItem ? (
                        <span className="text-xs font-cyber font-bold text-slate-100 flex items-center gap-1 truncate">
                          <CheckCircle2 className="w-3 h-3 text-cyan-400 shrink-0" />
                          <span className="truncate">{equippedItem.name}</span>
                        </span>
                      ) : (
                        <span className="text-xs font-cyber text-slate-500">Empty</span>
                      )}
                    </div>

                    {equippedItem ? (
                      <button
                        type="button"
                        onClick={() => unequipItem(equippedItem.id)}
                        className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-cyber font-bold text-cyan-300 shrink-0 cursor-pointer"
                      >
                        Unequip
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveTab('inventory')}
                        className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-[10px] font-cyber text-slate-400 hover:text-cyan-300 shrink-0 cursor-pointer"
                      >
                        Gear
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 5 Core RPG Character Attributes Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-heading font-bold text-lg text-slate-100 flex items-center gap-2">
              <Brain className="w-5 h-5 text-cyan-400" />
              CHARACTER CORE ATTRIBUTES (RPG STATS)
            </h3>
            <p className="text-xs text-slate-400 font-sans mt-0.5">
              Specific real-world actions directly level up your 5 growth attributes.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {attributesList.map(([key, attr]) => {
            const Icon = ATTR_ICONS[attr.icon] || Brain;
            const pct = Math.round((attr.current / attr.max) * 100);

            const colorTheme = {
              cyan: { bg: 'from-cyan-950/60 to-slate-900', border: 'border-cyan-500/40', text: 'text-cyan-400', bar: 'from-cyan-500 to-blue-500' },
              amber: { bg: 'from-amber-950/60 to-slate-900', border: 'border-amber-500/40', text: 'text-amber-400', bar: 'from-amber-500 to-yellow-500' },
              emerald: { bg: 'from-emerald-950/60 to-slate-900', border: 'border-emerald-500/40', text: 'text-emerald-400', bar: 'from-emerald-500 to-teal-500' },
              purple: { bg: 'from-purple-950/60 to-slate-900', border: 'border-purple-500/40', text: 'text-purple-400', bar: 'from-purple-500 to-indigo-500' },
              rose: { bg: 'from-rose-950/60 to-slate-900', border: 'border-rose-500/40', text: 'text-rose-400', bar: 'from-rose-500 to-pink-500' }
            }[attr.color] || { bg: 'from-cyan-950/60 to-slate-900', border: 'border-cyan-500/40', text: 'text-cyan-400', bar: 'from-cyan-500 to-blue-500' };

            return (
              <div
                key={key}
                className={`rounded-2xl p-4 border bg-gradient-to-br ${colorTheme.bg} ${colorTheme.border} space-y-3 shadow-lg`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100">
                      <Icon className={`w-5 h-5 ${colorTheme.text}`} />
                    </div>
                    <div>
                      <h4 className="font-heading font-bold text-sm text-slate-100">{attr.name}</h4>
                      <span className="text-[10px] text-slate-400 font-sans block">{attr.description}</span>
                    </div>
                  </div>

                  <span className={`font-heading font-black text-lg ${colorTheme.text}`}>
                    LVL {attr.level}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px] font-cyber text-slate-300">
                    <span>NEXT LEVEL</span>
                    <span className="font-mono font-bold">{attr.current} / {attr.max} PTS</span>
                  </div>
                  <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      className={`h-full rounded-full bg-gradient-to-r ${colorTheme.bar}`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Level & Gear Collection Summary */}
      <div className="space-y-4">
        <h3 className="font-heading font-bold text-lg text-slate-100 flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-400" />
          LEVEL &amp; GEAR COLLECTION PROGRESS
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl p-5 border bg-slate-900/80 border-cyan-500/40 space-y-1.5">
            <span className="text-[10px] font-cyber font-bold text-cyan-400 uppercase tracking-wider">
              CURRENT LEVEL
            </span>
            <h4 className="font-heading font-black text-2xl text-slate-100">Level {player.level}</h4>
            <p className="text-xs text-slate-400 font-sans">
              {levelProgressXP} / {levelTargetXP} XP toward Level {player.level + 1} (flat 25 XP per level).
            </p>
          </div>

          <div className="rounded-2xl p-5 border bg-slate-900/80 border-amber-500/40 space-y-1.5">
            <span className="text-[10px] font-cyber font-bold text-amber-400 uppercase tracking-wider">
              LIFETIME PROGRESS
            </span>
            <h4 className="font-heading font-black text-2xl text-slate-100">{lifetimeXP} Lifetime XP</h4>
            <p className="text-xs text-slate-400 font-sans">
              Total completed real-world tasks. Wallet balance: {spendableXP} XP.
            </p>
          </div>

          <div className="rounded-2xl p-5 border bg-slate-900/80 border-purple-500/40 flex flex-col justify-between gap-3">
            <div>
              <span className="text-[10px] font-cyber font-bold text-purple-300 uppercase tracking-wider">
                COSMETIC GEAR
              </span>
              <h4 className="font-heading font-black text-2xl text-slate-100 mt-1">
                {ownedCount} / {inventory.length} Gear Unlocked
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('inventory')}
              className="px-3.5 py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/40 hover:bg-cyan-500/30 text-cyan-300 text-xs font-cyber font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Manage Gear &amp; Shop</span>
            </button>
          </div>
        </div>
      </div>

      {/* Data Backup & Restore (JSON) */}
      <BackupRestoreCard />
    </div>
  );
};
