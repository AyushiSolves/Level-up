import React from 'react';
import { useGameState } from '../context/GameStateContext';
import {
  LineChart,
  Flame,
  Zap,
  Target,
  Award,
  Brain,
  ShieldCheck,
  Dumbbell,
  Palette,
  MessageSquare,
  Star,
  CheckCircle2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { BackupRestoreCard } from '../components/BackupRestoreCard';

const ATTRIBUTE_ORDER = ['intelligence', 'discipline', 'strength', 'creativity', 'communication'];

const ATTR_STYLES = {
  intelligence: {
    label: 'Intelligence',
    icon: Brain,
    text: 'text-cyan-400',
    badge: 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300',
    bar: 'from-cyan-500 to-blue-500'
  },
  discipline: {
    label: 'Discipline',
    icon: ShieldCheck,
    text: 'text-amber-400',
    badge: 'bg-amber-500/15 border-amber-500/40 text-amber-300',
    bar: 'from-amber-500 to-yellow-500'
  },
  strength: {
    label: 'Strength',
    icon: Dumbbell,
    text: 'text-emerald-400',
    badge: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
    bar: 'from-emerald-500 to-teal-500'
  },
  creativity: {
    label: 'Creativity',
    icon: Palette,
    text: 'text-purple-400',
    badge: 'bg-purple-500/15 border-purple-500/40 text-purple-300',
    bar: 'from-purple-500 to-indigo-500'
  },
  communication: {
    label: 'Communication',
    icon: MessageSquare,
    text: 'text-rose-400',
    badge: 'bg-rose-500/15 border-rose-500/40 text-rose-300',
    bar: 'from-rose-500 to-pink-500'
  }
};

const toLocalDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const DAY_SHORT_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export const AnalyticsPage = () => {
  const {
    player,
    quests,
    history,
    skills,
    activeDays,
    spendableXP,
    lifetimeXP,
    todayXP,
    dailyGoal,
    setActiveTab
  } = useGameState();

  const completedCount = quests.filter(q => q.completed).length;
  const completionRate = quests.length > 0 ? Math.round((completedCount / quests.length) * 100) : 0;

  // Build last 7 local calendar days ending today
  const historyMap = new Map();
  (history || []).forEach(entry => {
    if (entry && entry.date) {
      const val = Number(entry.xp) || 0;
      historyMap.set(entry.date, (historyMap.get(entry.date) || 0) + val);
    }
  });

  const now = new Date();
  const last7Days = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - idx));
    const dateKey = toLocalDateKey(d);
    const xp = historyMap.get(dateKey) || 0;
    const isToday = idx === 6;
    const reachedGoal = xp >= dailyGoal;
    return {
      dateKey,
      day: isToday ? 'TODAY' : DAY_SHORT_NAMES[d.getDay()],
      shortDate: `${d.getMonth() + 1}/${d.getDate()}`,
      xp,
      isToday,
      reachedGoal
    };
  });

  const last7DaysXP = last7Days.reduce((sum, d) => sum + d.xp, 0);
  const chartScaleMax = Math.max(2, ...last7Days.map(d => d.xp));

  const attributeEntries = ATTRIBUTE_ORDER.map(key => {
    const attr = player.attributes?.[key] || { name: ATTR_STYLES[key].label, level: 0, current: 0, max: 25 };
    const totalPoints = (attr.level || 0) * (attr.max || 25) + (attr.current || 0);
    return {
      key,
      ...attr,
      totalPoints,
      pctToNext: Math.min(100, Math.round(((attr.current || 0) / (attr.max || 25)) * 100))
    };
  });

  const sortedSkills = [...(skills || [])].sort(
    (a, b) => (b.progress || 0) - (a.progress || 0) || a.name.localeCompare(b.name)
  );
  const maxSkillProgress = Math.max(1, ...sortedSkills.map(s => s.progress || 0));

  return (
    <div className="space-y-6 pb-12">
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-heading font-extrabold text-2xl text-slate-100 flex items-center gap-2">
            <LineChart className="w-6 h-6 text-cyan-400" />
            GROWTH &amp; PROGRESS ANALYTICS
          </h2>
          <p className="text-xs text-slate-400 font-sans mt-1">
            Live telemetry across your 1 XP economy, 2/2 active days, 5 core attributes, and custom skills.
          </p>
        </div>
        <span className="text-[11px] font-cyber font-bold px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 self-start sm:self-auto">
          1 TASK = +1 XP • 25 XP / LEVEL
        </span>
      </div>

      {/* 4 Live Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="cyber-card rounded-2xl p-5 border border-cyan-500/30">
          <div className="flex items-center justify-between text-cyan-400 mb-2">
            <span className="text-xs font-cyber font-bold">LAST 7 DAYS XP</span>
            <Zap className="w-5 h-5 fill-cyan-400" />
          </div>
          <h3 className="font-heading font-black text-3xl text-slate-100">{last7DaysXP} XP</h3>
          <p className="text-[10px] text-cyan-300 font-cyber mt-1">
            {todayXP}/{dailyGoal} tasks today ({todayXP >= dailyGoal ? 'Shop unlocked' : `${Math.max(0, dailyGoal - todayXP)} to unlock`})
          </p>
        </div>

        <div className="cyber-card rounded-2xl p-5 border border-amber-500/30">
          <div className="flex items-center justify-between text-amber-400 mb-2">
            <span className="text-xs font-cyber font-bold">ACTIVE DAYS (2/2)</span>
            <Flame className="w-5 h-5 fill-amber-400" />
          </div>
          <h3 className="font-heading font-black text-3xl text-slate-100">
            {activeDays} {activeDays === 1 ? 'DAY' : 'DAYS'}
          </h3>
          <p className="text-[10px] text-amber-300 font-cyber mt-1">
            Days reaching the 2/2 daily goal
          </p>
        </div>

        <div className="cyber-card rounded-2xl p-5 border border-purple-500/30">
          <div className="flex items-center justify-between text-purple-400 mb-2">
            <span className="text-xs font-cyber font-bold">LIFETIME XP &amp; LEVEL</span>
            <Award className="w-5 h-5" />
          </div>
          <h3 className="font-heading font-black text-3xl text-slate-100">{lifetimeXP} XP</h3>
          <p className="text-[10px] text-purple-300 font-cyber mt-1">
            Level {player.level} • Wallet: {spendableXP} XP
          </p>
        </div>

        <div className="cyber-card rounded-2xl p-5 border border-emerald-500/30">
          <div className="flex items-center justify-between text-emerald-400 mb-2">
            <span className="text-xs font-cyber font-bold">TASK COMPLETION</span>
            <Target className="w-5 h-5" />
          </div>
          <h3 className="font-heading font-black text-3xl text-slate-100">{completionRate}%</h3>
          <p className="text-[10px] text-slate-400 font-cyber mt-1">
            {completedCount} of {quests.length} tasks completed
          </p>
        </div>
      </div>

      {/* 7-Day Real 1 XP Activity Chart */}
      <div className="cyber-card rounded-2xl p-6 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading font-bold text-base text-slate-100">7-DAY 1 XP ACTIVITY</h3>
            <p className="text-[11px] text-slate-400 font-sans">
              Daily completed tasks over the last 7 local calendar days. Emerald bars mark 2/2 goal days.
            </p>
          </div>
          <div className="flex items-center gap-3 text-[10px] font-cyber">
            <span className="flex items-center gap-1.5 text-emerald-300">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400 inline-block" />
              2/2 Goal Met
            </span>
            <span className="flex items-center gap-1.5 text-cyan-300">
              <span className="w-2.5 h-2.5 rounded-sm bg-cyan-400 inline-block" />
              1 XP Logged
            </span>
          </div>
        </div>

        <div className="h-48 flex items-end justify-between gap-2 sm:gap-4 pt-6 px-2">
          {last7Days.map((d, i) => {
            const heightPct = d.xp > 0 ? Math.max(12, Math.round((d.xp / chartScaleMax) * 100)) : 4;
            return (
              <div key={d.dateKey} className="flex-1 h-full flex flex-col items-center justify-end gap-1.5">
                <span
                  className={`text-[10px] font-cyber font-bold ${
                    d.reachedGoal
                      ? 'text-emerald-300'
                      : d.xp > 0
                      ? 'text-cyan-300'
                      : 'text-slate-600'
                  }`}
                >
                  {d.xp > 0 ? `+${d.xp}` : '0'}
                </span>

                <div className="w-full flex-1 flex items-end justify-center">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${heightPct}%` }}
                    transition={{ duration: 0.6, delay: i * 0.06 }}
                    title={`${d.dateKey}: ${d.xp} XP`}
                    className={`w-full max-w-[40px] rounded-t-lg transition-colors ${
                      d.reachedGoal
                        ? 'bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-[0_0_16px_rgba(16,185,129,0.35)] border-t border-emerald-200/60'
                        : d.xp > 0
                        ? 'bg-gradient-to-t from-cyan-700 to-cyan-400 shadow-lg shadow-cyan-950/50'
                        : 'bg-slate-800/70'
                    }`}
                  />
                </div>

                <div className="text-center leading-tight">
                  <span
                    className={`text-[11px] font-cyber font-bold flex items-center justify-center gap-0.5 ${
                      d.isToday ? 'text-cyan-300' : 'text-slate-400'
                    }`}
                  >
                    {d.day}
                    {d.reachedGoal && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                  </span>
                  <span className="text-[9px] font-mono text-slate-500 block">{d.shortDate}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5-Attribute & Custom Skills Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 5-Attribute Breakdown */}
        <div className="cyber-card rounded-2xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-heading font-bold text-base text-slate-100">5-ATTRIBUTE BREAKDOWN</h3>
              <p className="text-[11px] text-slate-400 font-sans">
                Lifetime attribute points earned (+1 per task, 25 points per attribute level).
              </p>
            </div>
          </div>

          <div className="space-y-3.5">
            {attributeEntries.map(attr => {
              const style = ATTR_STYLES[attr.key];
              const Icon = style.icon;
              return (
                <div key={attr.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Icon className={`w-4 h-4 ${style.text}`} />
                      <span className="font-heading font-bold text-slate-100">{attr.name}</span>
                      <span className={`text-[10px] font-cyber px-2 py-0.5 rounded-full border ${style.badge}`}>
                        LVL {attr.level}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-slate-300 font-bold">
                      {attr.totalPoints} PTS
                    </span>
                  </div>

                  <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${attr.pctToNext}%` }}
                      transition={{ duration: 0.6 }}
                      className={`h-full rounded-full bg-gradient-to-r ${style.bar}`}
                    />
                  </div>

                  <div className="flex justify-between text-[10px] font-cyber text-slate-500">
                    <span>Progress to Level {attr.level + 1}</span>
                    <span>
                      {attr.current} / {attr.max} PTS
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Custom Skills Breakdown */}
        <div className="cyber-card rounded-2xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-heading font-bold text-base text-slate-100 flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-400" />
                CUSTOM SKILLS BREAKDOWN
              </h3>
              <p className="text-[11px] text-slate-400 font-sans">
                Completed tasks logged per custom skill (+1 per tagged task).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('skills')}
              className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 text-[11px] font-cyber font-bold text-cyan-300 cursor-pointer shrink-0"
            >
              Manage Skills
            </button>
          </div>

          {sortedSkills.length === 0 ? (
            <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-6 text-center space-y-2">
              <p className="text-xs text-slate-400 font-sans">
                No custom skills yet. Create skills and tag tasks to track progress per craft here.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('skills')}
                className="px-3.5 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 text-xs font-cyber font-bold cursor-pointer"
              >
                Create First Skill
              </button>
            </div>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {sortedSkills.map(skill => {
                const style = ATTR_STYLES[skill.attribute] || ATTR_STYLES.discipline;
                const progress = skill.progress || 0;
                const widthPct = progress > 0 ? Math.max(8, Math.round((progress / maxSkillProgress) * 100)) : 0;

                return (
                  <div
                    key={skill.id}
                    className="rounded-xl bg-slate-950/60 border border-slate-800 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-heading font-bold text-sm text-slate-100 truncate block">
                          {skill.name}
                        </span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className={`text-[10px] font-cyber px-2 py-0.5 rounded-full border ${style.badge}`}>
                            {style.label}
                          </span>
                          {skill.topic && (
                            <span className="text-[10px] font-sans text-slate-500 truncate">
                              {skill.topic}
                            </span>
                          )}
                        </div>
                      </div>

                      <span className="font-cyber font-bold text-xs text-cyan-300 shrink-0">
                        {progress} {progress === 1 ? 'task' : 'tasks'}
                      </span>
                    </div>

                    <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                      <div
                        style={{ width: `${widthPct}%` }}
                        className={`h-full rounded-full bg-gradient-to-r ${style.bar} transition-all duration-500`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Data Backup & Restore (JSON) */}
      <BackupRestoreCard />
    </div>
  );
};
