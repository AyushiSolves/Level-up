import React, { useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import { motion } from 'framer-motion';
import {
  Layers,
  Plus,
  Trash2,
  Brain,
  ShieldCheck,
  Dumbbell,
  Palette,
  MessageSquare,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

const ATTR_ORDER = ['intelligence', 'discipline', 'strength', 'creativity', 'communication'];

const ATTR_THEME = {
  intelligence: {
    icon: Brain,
    pill: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
    activePill: 'bg-cyan-500 text-black border-cyan-400',
    accent: 'text-cyan-400',
    cardBorder: 'border-cyan-500/35'
  },
  discipline: {
    icon: ShieldCheck,
    pill: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    activePill: 'bg-amber-500 text-black border-amber-400',
    accent: 'text-amber-400',
    cardBorder: 'border-amber-500/35'
  },
  strength: {
    icon: Dumbbell,
    pill: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    activePill: 'bg-emerald-500 text-black border-emerald-400',
    accent: 'text-emerald-400',
    cardBorder: 'border-emerald-500/35'
  },
  creativity: {
    icon: Palette,
    pill: 'bg-purple-500/15 text-purple-300 border-purple-500/40',
    activePill: 'bg-purple-500 text-black border-purple-400',
    accent: 'text-purple-400',
    cardBorder: 'border-purple-500/35'
  },
  communication: {
    icon: MessageSquare,
    pill: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
    activePill: 'bg-rose-500 text-black border-rose-400',
    accent: 'text-rose-400',
    cardBorder: 'border-rose-500/35'
  }
};

export const SkillsPage = () => {
  const {
    skills,
    createSkill,
    deleteSkill,
    player,
    setAddQuestModalOpen,
    setPreselectedSkillId
  } = useGameState();

  const [name, setName] = useState('');
  const [attribute, setAttribute] = useState('intelligence');
  const [topic, setTopic] = useState('');

  const attributes = player.attributes || {};

  const handleCreateSkill = (e) => {
    e.preventDefault();
    const res = createSkill({ name, attribute, topic });
    if (res?.ok) {
      setName('');
      setTopic('');
    }
  };

  const handleAddTaskForSkill = (skillId) => {
    setPreselectedSkillId(skillId);
    setAddQuestModalOpen(true);
  };

  // Group skills by optional topic, falling back to the linked Attribute name
  const groupedSkills = skills.reduce((groups, skill) => {
    const attrName = attributes[skill.attribute]?.name || skill.attribute;
    const groupName = skill.topic && skill.topic.trim() ? skill.topic.trim() : attrName;
    if (!groups[groupName]) {
      groups[groupName] = [];
    }
    groups[groupName].push(skill);
    return groups;
  }, {});

  const groupEntries = Object.entries(groupedSkills);

  return (
    <div className="space-y-6 pb-24 pt-1">
      {/* Header Banner */}
      <div className="game-hud-panel rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-cyber font-bold text-cyan-400 uppercase tracking-widest block mb-1">
            PERSONAL SKILL MATRIX • DETAIL TO ATTRIBUTES
          </span>
          <h2 className="font-heading font-black text-2xl text-slate-100 flex items-center gap-2">
            <Layers className="w-6 h-6 text-cyan-400" />
            CUSTOM SKILLS & ATTRIBUTES
          </h2>
          <p className="text-xs text-slate-400 font-sans mt-1">
            Skills are the detail, Attributes are the summary. Completing a skill-linked task adds <strong className="text-amber-300">+1 XP</strong>, <strong className="text-cyan-300">+1 Skill</strong>, and <strong className="text-emerald-300">+1 Attribute</strong>.
          </p>
        </div>

        <div className="px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-cyber text-slate-300 self-start md:self-auto">
          <span className="text-cyan-400 font-bold">{skills.length}</span> Active {skills.length === 1 ? 'Skill' : 'Skills'}
        </div>
      </div>

      {/* 5-Attribute Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {ATTR_ORDER.map(key => {
          const attr = attributes[key] || { name: key, level: 0, current: 0, max: 25 };
          const theme = ATTR_THEME[key];
          const Icon = theme.icon;
          const totalPts = attr.level * attr.max + attr.current;

          return (
            <div
              key={key}
              className={`rounded-2xl p-3.5 bg-slate-900/75 border ${theme.cardBorder} flex flex-col justify-between gap-2`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${theme.accent}`} />
                  <span className="font-heading font-bold text-xs text-slate-100">{attr.name}</span>
                </div>
                <span className={`text-[10px] font-cyber font-bold ${theme.accent}`}>
                  LVL {attr.level}
                </span>
              </div>
              <div className="flex items-baseline justify-between text-[11px] font-cyber text-slate-400">
                <span>Total: <strong className="text-slate-100">{totalPts}</strong> pts</span>
                <span>{attr.current}/{attr.max}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Custom Skill Form */}
      <form
        onSubmit={handleCreateSkill}
        className="cyber-card rounded-2xl p-5 border border-cyan-500/30 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-heading font-bold text-sm text-slate-100 flex items-center gap-2">
            <Plus className="w-4 h-4 text-cyan-400" />
            ADD CUSTOM SKILL
          </h3>
          <span className="text-[10px] font-cyber text-slate-400 uppercase">
            Link to 1 of 5 Attributes
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] font-cyber font-bold text-cyan-400 uppercase tracking-wider mb-1">
              SKILL NAME *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Learning DSA, Morning Run, Public Speaking"
              className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-cyber"
            />
          </div>

          <div>
            <label className="block text-[10px] font-cyber font-bold text-cyan-400 uppercase tracking-wider mb-1">
              TOPIC GROUP (OPTIONAL)
            </label>
            <input
              type="text"
              value={topic}
              onChange={e => setTopic(e.target.value)}
              placeholder="Optional topic (defaults to Attribute)"
              className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-cyber"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1.5">
            <span className="block text-[10px] font-cyber font-bold text-slate-400 uppercase tracking-wider">
              LINKED ATTRIBUTE *
            </span>
            <div className="flex flex-wrap gap-2">
              {ATTR_ORDER.map(key => {
                const attr = attributes[key] || { name: key };
                const theme = ATTR_THEME[key];
                const Icon = theme.icon;
                const isSelected = attribute === key;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAttribute(key)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-cyber font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isSelected ? theme.activePill : `${theme.pill} opacity-80 hover:opacity-100`
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{attr.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-heading font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-500/20 cursor-pointer self-start sm:self-end shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>CREATE SKILL</span>
          </button>
        </div>
      </form>

      {/* Grouped Custom Skills List */}
      {groupEntries.length === 0 ? (
        <div className="rounded-2xl p-8 border border-slate-800 bg-slate-900/50 text-center space-y-2">
          <Sparkles className="w-7 h-7 text-cyan-400 mx-auto" />
          <p className="font-heading font-bold text-sm text-slate-200">No custom skills yet</p>
          <p className="text-xs text-slate-400 font-sans">
            Add your first skill above and link it to any of the 5 Character Attributes.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupEntries.map(([groupTitle, groupSkills]) => (
            <div key={groupTitle} className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="font-heading font-bold text-sm uppercase tracking-wider text-slate-200 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  <span>{groupTitle}</span>
                </h3>
                <span className="text-[11px] font-cyber text-slate-400">
                  {groupSkills.length} {groupSkills.length === 1 ? 'skill' : 'skills'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {groupSkills.map(skill => {
                  const theme = ATTR_THEME[skill.attribute] || ATTR_THEME.discipline;
                  const Icon = theme.icon;
                  const attrName = attributes[skill.attribute]?.name || skill.attribute;
                  const progressCount = Number(skill.progress) || 0;

                  return (
                    <motion.div
                      key={skill.id}
                      whileHover={{ y: -2 }}
                      className={`cyber-card rounded-2xl p-4 border ${theme.cardBorder} flex flex-col justify-between gap-4`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] font-cyber font-bold uppercase ${theme.pill}`}
                          >
                            <Icon className="w-3 h-3" />
                            <span>{attrName}</span>
                          </span>
                          <h4 className="font-heading font-bold text-base text-slate-100">
                            {skill.name}
                          </h4>
                        </div>

                        <button
                          type="button"
                          onClick={() => deleteSkill(skill.id)}
                          title={`Delete ${skill.name}`}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-950/40 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-cyber text-emerald-300 font-bold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span>
                            {progressCount} {progressCount === 1 ? 'task' : 'tasks'}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAddTaskForSkill(skill.id)}
                          className="px-3 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-500/40 hover:bg-cyan-500/30 text-cyan-300 text-xs font-cyber font-bold flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Task</span>
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
