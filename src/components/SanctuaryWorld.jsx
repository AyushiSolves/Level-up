import React, { useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import { ArcadeHallModal } from './ArcadeHallModal';
import {
  Home,
  Target,
  Star,
  Crown,
  Briefcase,
  BarChart3,
  Bell,
  Bot,
  Sparkles,
  X,
  Zap,
  Check,
  Volume2,
  VolumeX
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { soundFX } from '../utils/audioFX';
import sanctuaryBg from '../assets/sanctuary-bg-clean.png';

export const SanctuaryWorld = () => {
  const {
    player,
    spendableXP,
    levelProgressXP,
    levelTargetXP,
    todayXP,
    dailyGoal,
    isDailyUnlocked,
    quests,
    worldStations,
    energyLevel,
    setEnergyLevel,
    novaSpeech,
    activeTab,
    setActiveTab,
    setAiModalOpen,
    setFrictionModalQuest,
    soundEnabled,
    toggleSound,
    addToast
  } = useGameState();

  const [arcadeOpen, setArcadeOpen] = useState(false);
  const [stationModal, setStationModal] = useState(null);
  const [energyMenuOpen, setEnergyMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Derive station objects
  const devStation = worldStations.find(s => s.id === 'station-dev') || worldStations[0];
  const studyStation = worldStations.find(s => s.id === 'station-study') || worldStations[1];
  const plantStation = worldStations.find(s => s.id === 'station-plant') || worldStations[2];
  const fitnessStation = worldStations.find(s => s.id === 'station-fitness') || worldStations[3];

  const xpPercent = Math.min(100, Math.round((levelProgressXP / levelTargetXP) * 100));

  const navItems = [
    { id: 'home', label: 'Sanctuary', icon: Home },
    { id: 'quests', label: 'Missions', icon: Target },
    { id: 'skills', label: 'Skills', icon: Star },
    { id: 'character', label: 'Hero', icon: Crown },
    { id: 'inventory', label: 'Inventory', icon: Briefcase }
  ];

  const activeStationTier = stationModal
    ? stationModal.tiers?.find(t => t.tier === stationModal.currentTier) || stationModal.tiers?.[0]
    : null;
  const nextStationTier = stationModal
    ? stationModal.tiers?.find(t => t.tier === (stationModal.currentTier || 1) + 1)
    : null;

  const handleQuestClick = (quest) => {
    soundFX.playClick();
    setFrictionModalQuest(quest);
  };

  const handleSelectEnergy = (mode) => {
    setEnergyLevel(mode);
    setEnergyMenuOpen(false);
    soundFX.playClick();
  };

  const handleToggleSound = () => {
    toggleSound();
    addToast(soundEnabled ? "Audio muted" : "Audio FX enabled", "info");
  };

  return (
    <div className="relative w-full max-w-[1400px] mx-auto aspect-[16/9] min-h-[540px] max-h-[820px] rounded-3xl overflow-hidden shadow-2xl shadow-purple-950/40 border border-purple-500/30 select-none bg-black">
      {/* 1. Clean RPG Sanctuary Background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `url(${sanctuaryBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
          backgroundRepeat: 'no-repeat',
          imageRendering: 'high-quality',
          WebkitBackfaceVisibility: 'hidden',
          transform: 'translateZ(0)'
        }}
      />

      {/* 2. Live Calm-Corner Top HUD */}
      <header className="absolute top-2 inset-x-2 sm:top-3 sm:inset-x-4 z-30 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
        {/* Top-Left: Level, XP Bar, Spendable Wallet, Today X/2 */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setActiveTab('character');
            }}
            title={`Hero Profile: Lv. ${player.level} (${levelProgressXP}/${levelTargetXP} XP)`}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-[#0c1024]/85 border border-purple-500/45 hover:border-purple-400 backdrop-blur-md shadow-lg cursor-pointer transition-colors"
          >
            <span className="font-heading font-black text-xs text-slate-100 whitespace-nowrap">
              Lv. {player.level}
            </span>
            <div className="w-14 sm:w-24 h-1.5 bg-slate-950 border border-purple-500/40 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-400 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${xpPercent}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>
            <span className="hidden sm:inline text-[10px] font-mono text-purple-200 whitespace-nowrap">
              {levelProgressXP}/{levelTargetXP}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setActiveTab('inventory');
            }}
            title="Spendable XP Wallet (Open Inventory & Shop)"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#0d1226]/85 border border-amber-500/45 hover:border-amber-400 text-amber-300 text-[11px] sm:text-xs font-heading font-bold backdrop-blur-md shadow-lg cursor-pointer transition-colors"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
            <span>{spendableXP} XP</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setActiveTab('quests');
            }}
            title={
              isDailyUnlocked
                ? `2/2 today (${todayXP} completed) — Shop & Arcade unlocked`
                : `${Math.min(todayXP, dailyGoal)}/${dailyGoal} today — Complete 2 tasks to unlock Shop & Arcade`
            }
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] sm:text-xs font-heading font-bold backdrop-blur-md shadow-lg cursor-pointer transition-colors border ${
              isDailyUnlocked
                ? 'bg-emerald-950/85 border-emerald-400/60 text-emerald-300 hover:border-emerald-300'
                : 'bg-[#0d1226]/85 border-cyan-500/45 text-cyan-300 hover:border-cyan-400'
            }`}
          >
            <Target className={`w-3.5 h-3.5 shrink-0 ${isDailyUnlocked ? 'text-emerald-400' : 'text-cyan-400'}`} />
            <span>Today: {Math.min(todayXP, dailyGoal)}/{dailyGoal}</span>
            {isDailyUnlocked && <Check className="w-3 h-3 text-emerald-400 shrink-0" />}
          </button>
        </div>

        {/* Top-Center: Subtle Title in Open Sky (Desktop) */}
        <div
          onClick={() => {
            soundFX.playClick();
            addToast("LEVEL UP: Grow • Progress • Achieve", "info");
          }}
          className="hidden lg:flex flex-col items-center cursor-pointer pointer-events-auto"
        >
          <div className="flex items-center gap-1">
            <h1 className="font-heading font-black text-xl italic tracking-wider rpg-gradient-text drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]">
              LEVEL UP
            </h1>
            <Sparkles className="w-3.5 h-3.5 text-cyan-300 -mt-2" />
          </div>
          <span className="text-[9px] font-sans font-semibold tracking-widest text-slate-300/80 uppercase -mt-0.5">
            Grow • Progress • Achieve
          </span>
        </div>

        {/* Top-Right: Energy Mode, Analytics, Audio Toggle, Notifications */}
        <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto ml-auto relative">
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen(false);
                setEnergyMenuOpen(!energyMenuOpen);
              }}
              title="Switch Energy Mode (Low / Balanced / High Sprint)"
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-[#0d1226]/85 border border-cyan-400/50 hover:border-cyan-300 text-slate-100 text-[11px] sm:text-xs font-heading font-bold shadow-lg backdrop-blur-md cursor-pointer transition-colors"
            >
              <Zap className="w-3.5 h-3.5 text-cyan-400 fill-cyan-400 shrink-0" />
              <span className="hidden sm:inline">
                {energyLevel === 'low' ? 'Low Energy' : energyLevel === 'high' ? 'High Sprint' : 'Balanced Mode'}
              </span>
            </button>

            <AnimatePresence>
              {energyMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#0e142c]/95 border border-cyan-500/40 shadow-2xl shadow-black p-2 z-50 backdrop-blur-xl"
                >
                  <span className="text-[10px] font-cyber font-bold text-slate-400 uppercase tracking-wider block px-2.5 py-1">
                    ENERGY MODE
                  </span>

                  <button
                    type="button"
                    onClick={() => handleSelectEnergy('low')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-heading font-bold transition-all cursor-pointer ${
                      energyLevel === 'low'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                        : 'text-slate-300 hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>🌱</span>
                      <span>Low Energy (5m)</span>
                    </span>
                    {energyLevel === 'low' && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectEnergy('balanced')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-heading font-bold transition-all cursor-pointer mt-1 ${
                      energyLevel === 'balanced'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                        : 'text-slate-300 hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>⚡</span>
                      <span>Balanced Mode</span>
                    </span>
                    {energyLevel === 'balanced' && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectEnergy('high')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-heading font-bold transition-all cursor-pointer mt-1 ${
                      energyLevel === 'high'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                        : 'text-slate-300 hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>🔥</span>
                      <span>High Sprint</span>
                    </span>
                    {energyLevel === 'high' && <Check className="w-3.5 h-3.5 text-amber-400" />}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setActiveTab('analytics');
            }}
            title="Growth & Progress Analytics"
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#0d1226]/85 border flex items-center justify-center transition-colors cursor-pointer backdrop-blur-md shadow-lg ${
              activeTab === 'analytics'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-slate-700/70 hover:border-cyan-400 text-slate-300 hover:text-cyan-300'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleToggleSound}
            title={soundEnabled ? "Audio Effects: Active" : "Audio Effects: Muted"}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#0d1226]/85 border border-slate-700/70 hover:border-cyan-400 text-slate-300 hover:text-cyan-300 flex items-center justify-center transition-colors cursor-pointer backdrop-blur-md shadow-lg"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setEnergyMenuOpen(false);
                setNotificationsOpen(!notificationsOpen);
              }}
              title="Notifications & Daily Gate Status"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#0d1226]/85 border border-slate-700/70 hover:border-purple-400 text-slate-300 hover:text-purple-300 flex items-center justify-center transition-colors cursor-pointer backdrop-blur-md shadow-lg"
            >
              <Bell className="w-4 h-4 text-purple-300" />
              <span className={`absolute top-1 right-1 w-2 h-2 rounded-full border border-slate-950 ${isDailyUnlocked ? 'bg-emerald-400' : 'bg-cyan-400'}`} />
            </button>

            <AnimatePresence>
              {notificationsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-64 sm:w-72 rounded-2xl bg-[#0e142c]/95 border border-purple-500/40 shadow-2xl shadow-black p-3 z-50 backdrop-blur-xl"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <span className="text-[10px] font-cyber font-bold text-purple-300 uppercase">
                      SANCTUARY STATUS
                    </span>
                    <span className="text-[9px] text-slate-400 font-mono">
                      {Math.min(todayXP, dailyGoal)}/{dailyGoal} Today
                    </span>
                  </div>
                  <div className="space-y-2 mt-2 text-xs">
                    <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                      <span className="text-cyan-400 font-bold block text-[10px]">DAILY UNLOCK</span>
                      <p className="text-slate-300 mt-0.5">
                        {isDailyUnlocked
                          ? '2/2 today reached! Shop and Arcade Hall are unlocked.'
                          : todayXP === 1
                          ? '1/2 today: finish 1 more task to unlock Shop and Arcade Hall.'
                          : '0/2 today: complete 2 tasks (+1 XP each) to unlock Shop and Arcade.'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* 3. Interactive World Hotspots & Floating Nova Companion */}
      <div className="absolute inset-0 z-20 pointer-events-auto">
        {/* Top-Left: Daily Quests Card Hotspot */}
        <div
          className="absolute group transition-all"
          style={{ left: '2%', top: '13.5%', width: '22%', height: '29%' }}
        >
          <div className="w-full h-full flex flex-col justify-between py-1 relative">
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setActiveTab('quests');
              }}
              title="View all quests in Mission Terminal"
              className="absolute top-1 right-2 w-16 h-6 rounded-md hover:bg-purple-500/20 cursor-pointer transition-colors"
            />
            <div
              onClick={() => handleQuestClick(quests[0] || { name: 'Complete 2 Python problems', category: 'Coding' })}
              title="Click to solve Python problems"
              className="mt-7 w-full h-8 rounded-lg hover:bg-cyan-500/20 cursor-pointer transition-all border border-transparent hover:border-cyan-400/50 flex items-center justify-between px-2"
            />
            <div
              onClick={() => handleQuestClick(quests[1] || { name: 'Work out for 15 mins', category: 'Fitness' })}
              title="Click to complete workout"
              className="w-full h-8 rounded-lg hover:bg-emerald-500/20 cursor-pointer transition-all border border-transparent hover:border-emerald-400/50 flex items-center justify-between px-2"
            />
            <div
              onClick={() => handleQuestClick(quests[2] || { name: 'Read 1 tech article', category: 'Knowledge' })}
              title="Click to read tech article"
              className="w-full h-8 rounded-lg hover:bg-amber-500/20 cursor-pointer transition-all border border-transparent hover:border-amber-400/50 flex items-center justify-between px-2"
            />
          </div>
        </div>

        {/* Top-Right: Active Mission Card Hotspot → goes to Quests */}
        <div
          onClick={() => {
            soundFX.playClick();
            setActiveTab('quests');
          }}
          title="Active Mission: View all active quests"
          className="hidden sm:block absolute rounded-2xl hover:bg-cyan-500/15 border border-transparent hover:border-cyan-400/50 cursor-pointer transition-all"
          style={{ right: '2%', top: '13.5%', width: '18%', height: '18%' }}
        />

        {/* Far-Left: Arcade Console */}
        <div
          onClick={() => {
            soundFX.playClick();
            setArcadeOpen(true);
          }}
          title={
            isDailyUnlocked
              ? "Play Cyber Runner 2099 & Neural Hack Mini-Games"
              : `Arcade Hall locked (${todayXP}/${dailyGoal} tasks today)`
          }
          className="absolute rounded-2xl hover:scale-105 hover:bg-purple-500/20 border border-transparent hover:border-purple-400/60 cursor-pointer transition-all group"
          style={{ left: '4.5%', top: '46%', width: '13%', height: '38%' }}
        >
          <span
            className={`opacity-0 group-hover:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md text-[10px] font-cyber font-bold tracking-wider whitespace-nowrap shadow-xl transition-opacity border ${
              isDailyUnlocked
                ? 'bg-purple-950/90 border-purple-400 text-purple-200'
                : 'bg-amber-950/90 border-amber-400 text-amber-200'
            }`}
          >
            {isDailyUnlocked ? '[PLAY ARCADE MINI-GAMES]' : `[ARCADE LOCKED (${todayXP}/${dailyGoal})]`}
          </span>
        </div>

        {/* Mid-Left: Study Archives Building */}
        <div
          onClick={() => {
            soundFX.playClick();
            if (quests[2]) {
              setFrictionModalQuest(quests[2]);
            } else {
              setStationModal(studyStation);
            }
          }}
          title="Study Archives: Knowledge & Reading Starter"
          className="absolute rounded-2xl hover:scale-105 hover:bg-amber-500/15 border border-transparent hover:border-amber-400/60 cursor-pointer transition-all group"
          style={{ left: '22%', top: '33%', width: '12%', height: '39%' }}
        >
          <span className="opacity-0 group-hover:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-amber-950/90 border border-amber-400 text-amber-200 text-[10px] font-cyber font-bold tracking-wider whitespace-nowrap shadow-xl transition-opacity">
            [OPEN STUDY ARCHIVES]
          </span>
        </div>

        {/* Center-Left: Cyber Dev Station */}
        <div
          onClick={() => {
            soundFX.playClick();
            if (quests[0]) {
              setFrictionModalQuest(quests[0]);
            } else {
              setStationModal(devStation);
            }
          }}
          title="Cyber Dev Station: Coding Mission Starter"
          className="absolute rounded-2xl hover:scale-105 hover:bg-cyan-500/20 border border-transparent hover:border-cyan-400/60 cursor-pointer transition-all group"
          style={{ left: '36%', top: '38%', width: '12.5%', height: '36%' }}
        >
          <span className="opacity-0 group-hover:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-cyan-950/90 border border-cyan-400 text-cyan-200 text-[10px] font-cyber font-bold tracking-wider whitespace-nowrap shadow-xl transition-opacity">
            [OPEN CYBER DEV STATION]
          </span>
        </div>

        {/* Center: Central Player Avatar Hotspot */}
        <div
          onClick={() => {
            soundFX.playClick();
            setActiveTab('character');
          }}
          title="Hero: Character Customization & 5 Attributes"
          className="absolute rounded-2xl hover:scale-105 hover:bg-purple-500/20 border border-transparent hover:border-purple-400/50 cursor-pointer transition-all group"
          style={{ left: '47%', top: '40%', width: '8.5%', height: '44%' }}
        >
          <span className="opacity-0 group-hover:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-slate-950/90 border border-purple-400 text-purple-200 text-[10px] font-cyber font-bold tracking-wider whitespace-nowrap shadow-xl transition-opacity">
            [HERO ATTRIBUTES]
          </span>
        </div>

        {/* Floating Live Nova AI Companion Button in Open Sky */}
        <motion.button
          type="button"
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          onClick={() => {
            soundFX.playClick();
            setAiModalOpen(true);
          }}
          title={novaSpeech}
          className="absolute top-24 right-2.5 sm:top-[20%] sm:right-[16%] z-25 flex items-center gap-2 px-3 py-2 rounded-2xl bg-[#0c1228]/90 border border-cyan-400/55 hover:border-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.25)] backdrop-blur-md cursor-pointer transition-colors max-w-[230px]"
        >
          <span className="relative flex items-center justify-center w-7 h-7 rounded-xl bg-cyan-500/20 border border-cyan-400/40 shrink-0">
            <Bot className="w-4 h-4 text-cyan-300" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 border border-slate-950" />
          </span>
          <span className="text-left min-w-0">
            <span className="font-heading font-bold text-[11px] text-cyan-200 block leading-tight">
              Nova AI
            </span>
            <span className="hidden sm:block text-[10px] font-sans text-slate-300 truncate">
              {novaSpeech}
            </span>
          </span>
        </motion.button>

        {/* Mid-Right: Training Station */}
        <div
          onClick={() => {
            soundFX.playClick();
            if (quests[1]) {
              setFrictionModalQuest(quests[1]);
            } else {
              setStationModal(fitnessStation);
            }
          }}
          title="Training Station: Physical Vitality & Athletics"
          className="absolute rounded-2xl hover:scale-105 hover:bg-cyan-500/20 border border-transparent hover:border-cyan-400/60 cursor-pointer transition-all group"
          style={{ left: '68%', top: '44%', width: '14%', height: '32%' }}
        >
          <span className="opacity-0 group-hover:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-cyan-950/90 border border-cyan-400 text-cyan-200 text-[10px] font-cyber font-bold tracking-wider whitespace-nowrap shadow-xl transition-opacity">
            [OPEN TRAINING RIG]
          </span>
        </div>

        {/* Far-Right: Astral Flora Dome */}
        <div
          onClick={() => {
            soundFX.playClick();
            setStationModal(plantStation);
          }}
          title="Astral Flora: Daily Consistency & Focus Lore"
          className="absolute rounded-2xl hover:scale-105 hover:bg-emerald-500/20 border border-transparent hover:border-emerald-400/60 cursor-pointer transition-all group"
          style={{ left: '84%', top: '44%', width: '13%', height: '34%' }}
        >
          <span className="opacity-0 group-hover:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-emerald-950/90 border border-emerald-400 text-emerald-200 text-[10px] font-cyber font-bold tracking-wider whitespace-nowrap shadow-xl transition-opacity">
            [INSPECT ASTRAL FLORA]
          </span>
        </div>
      </div>

      {/* 4. Responsive 5-Tab Bottom Navigation Dock */}
      <nav
        aria-label="Sanctuary navigation"
        className="absolute bottom-2 inset-x-2 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:bottom-[3.2%] sm:w-[56%] sm:max-w-[770px] z-30 flex justify-center pointer-events-none"
      >
        <div className="w-full flex items-center justify-between gap-1 sm:gap-1.5 px-1.5 py-1.5 sm:px-2.5 sm:py-1.5 rounded-full bg-[#0c1024]/90 sm:bg-[#0c1024]/75 border border-purple-500/35 backdrop-blur-xl shadow-2xl shadow-black/70 pointer-events-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setActiveTab(item.id);
                }}
                className={`flex-1 min-w-0 py-1.5 px-1 sm:px-2.5 sm:py-2 rounded-full flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 transition-all cursor-pointer rpg-dock-pill ${
                  isActive
                    ? 'active font-heading font-black'
                    : 'text-slate-300 hover:text-white font-heading font-bold'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="text-[10px] sm:text-xs tracking-wide truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Arcade Hall Modal Trigger */}
      <ArcadeHallModal isOpen={arcadeOpen} onClose={() => setArcadeOpen(false)} />

      {/* Room Station Lore / Evolution Inspector Modal */}
      <AnimatePresence>
        {stationModal && activeStationTier && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-lg bg-[#0c1224] border-2 border-cyan-500/50 rounded-3xl p-6 shadow-2xl shadow-cyan-950/80"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400">
                    <Sparkles className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="font-heading font-black text-lg text-slate-100">
                      {stationModal.name}
                    </h3>
                    <span className="text-[10px] font-cyber text-cyan-400 uppercase tracking-widest">
                      ACTIVE TIER {activeStationTier.tier}: {activeStationTier.title}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStationModal(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-4 space-y-3">
                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 font-sans leading-relaxed">
                  {activeStationTier.description}
                </div>

                <div className="game-hud-panel rounded-xl p-3 border-cyan-500/30 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-cyber text-slate-400 block uppercase">
                      UNLOCKED TRAIT
                    </span>
                    <span className="font-heading font-bold text-sm text-cyan-300">
                      {activeStationTier.aesthetic}
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-cyber font-bold shrink-0">
                    ACTIVE
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-500/30 text-xs text-purple-200">
                  <span className="font-bold text-[10px] uppercase text-purple-400 block mb-0.5">
                    NEXT EVOLUTION:
                  </span>
                  {nextStationTier
                    ? `Tier ${nextStationTier.tier} (${nextStationTier.title}) — ${nextStationTier.unlockCriteria}`
                    : "Maximum station tier unlocked."}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStationModal(null)}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-heading font-bold text-xs uppercase tracking-wider cursor-pointer transition-all"
              >
                RETURN TO SANCTUARY
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
