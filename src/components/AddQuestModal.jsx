import React, { useState, useEffect } from 'react';
import { useGameState } from '../context/GameStateContext';
import { suggestAttributeFromText } from '../utils/attributeMatcher';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Swords,
  X,
  Plus,
  Zap,
  Layers,
  Brain,
  ShieldCheck,
  Dumbbell,
  Palette,
  MessageSquare
} from 'lucide-react';

const ATTR_ORDER = ['intelligence', 'discipline', 'strength', 'creativity', 'communication'];

const ATTR_TO_CATEGORY = {
  intelligence: 'Intelligence',
  discipline: 'Discipline',
  strength: 'Strength',
  creativity: 'Creativity',
  communication: 'Communication'
};

const ATTR_PILL_STYLE = {
  intelligence: {
    icon: Brain,
    idle: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/35 hover:border-cyan-400',
    active: 'bg-cyan-500 text-black border-cyan-400 shadow-md shadow-cyan-500/20'
  },
  discipline: {
    icon: ShieldCheck,
    idle: 'bg-amber-500/10 text-amber-300 border-amber-500/35 hover:border-amber-400',
    active: 'bg-amber-500 text-black border-amber-400 shadow-md shadow-amber-500/20'
  },
  strength: {
    icon: Dumbbell,
    idle: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/35 hover:border-emerald-400',
    active: 'bg-emerald-500 text-black border-emerald-400 shadow-md shadow-emerald-500/20'
  },
  creativity: {
    icon: Palette,
    idle: 'bg-purple-500/10 text-purple-300 border-purple-500/35 hover:border-purple-400',
    active: 'bg-purple-500 text-black border-purple-400 shadow-md shadow-purple-500/20'
  },
  communication: {
    icon: MessageSquare,
    idle: 'bg-rose-500/10 text-rose-300 border-rose-500/35 hover:border-rose-400',
    active: 'bg-rose-500 text-black border-rose-400 shadow-md shadow-rose-500/20'
  }
};

export const AddQuestModal = () => {
  const {
    addQuestModalOpen,
    setAddQuestModalOpen,
    createCustomQuest,
    skills,
    player,
    preselectedSkillId,
    setPreselectedSkillId
  } = useGameState();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [manualAttribute, setManualAttribute] = useState(null);

  useEffect(() => {
    if (addQuestModalOpen) {
      setSelectedSkillId(preselectedSkillId || '');
      setManualAttribute(null);
    }
  }, [addQuestModalOpen, preselectedSkillId]);

  const selectedSkill = selectedSkillId ? skills.find(s => s.id === selectedSkillId) || null : null;
  const linkedAttrName = selectedSkill
    ? player.attributes?.[selectedSkill.attribute]?.name || selectedSkill.attribute
    : null;

  const keywordMatch = !selectedSkill
    ? suggestAttributeFromText(name, description)
    : { matched: false, attribute: null, matchedKeyword: null };

  const activeAttribute = selectedSkill
    ? selectedSkill.attribute
    : manualAttribute || (keywordMatch.matched ? keywordMatch.attribute : null);

  const activeAttrName = activeAttribute
    ? player.attributes?.[activeAttribute]?.name || activeAttribute
    : null;

  const resolvedCategory = activeAttribute ? ATTR_TO_CATEGORY[activeAttribute] || 'Discipline' : 'Discipline';
  const canSubmit = Boolean(name.trim() && (selectedSkill || activeAttribute));

  if (!addQuestModalOpen) return null;

  const handleClose = () => {
    setName('');
    setDescription('');
    setSelectedSkillId('');
    setManualAttribute(null);
    setPreselectedSkillId(null);
    setAddQuestModalOpen(false);
  };

  const handleSkillChange = (e) => {
    setSelectedSkillId(e.target.value);
    setManualAttribute(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    createCustomQuest({
      name: name.trim(),
      description: description.trim(),
      category: resolvedCategory,
      skillId: selectedSkill ? selectedSkill.id : null,
      attribute: activeAttribute
    });
    setName('');
    setDescription('');
    setSelectedSkillId('');
    setManualAttribute(null);
    setPreselectedSkillId(null);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="w-full max-w-lg bg-[#0c1324] border border-cyan-500/40 rounded-2xl shadow-2xl shadow-cyan-950/80 overflow-hidden"
        >
          {/* Header */}
          <div className="bg-slate-900/90 border-b border-slate-800 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
                <Swords className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-slate-100 text-base tracking-wider">
                  CREATE BALANCED CUSTOM QUEST
                </h3>
                <p className="text-[11px] text-slate-400">Map a real-life action into your RPG system</p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-cyber font-bold text-cyan-400 uppercase tracking-wider mb-1">
                QUEST NAME *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Solve 2 LeetCode problems / 30m Jog"
                className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-cyber"
              />
            </div>

            <div>
              <label className="block text-xs font-cyber font-bold text-cyan-400 uppercase tracking-wider mb-1">
                ACTION DESCRIPTION
              </label>
              <input
                type="text"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Short instructions or criteria for quest completion"
                className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-cyber"
              />
            </div>

            <div>
              <label className="block text-xs font-cyber font-bold text-cyan-400 uppercase tracking-wider mb-1">
                TAG TO SKILL (OPTIONAL)
              </label>
              <select
                value={selectedSkillId}
                onChange={handleSkillChange}
                className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400 font-cyber"
              >
                <option value="">No Skill (Untagged)</option>
                {skills.map(skill => {
                  const attrLabel = player.attributes?.[skill.attribute]?.name || skill.attribute;
                  return (
                    <option key={skill.id} value={skill.id}>
                      {skill.name} ({attrLabel})
                    </option>
                  );
                })}
              </select>
              {selectedSkill && (
                <div className="mt-2 px-3 py-2 rounded-xl bg-purple-950/40 border border-purple-500/40 text-[11px] font-cyber text-purple-200 flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span>
                    Linked to <strong className="text-cyan-300">{linkedAttrName}</strong> • +1 {selectedSkill.name} &amp; +1 {linkedAttrName}
                  </span>
                </div>
              )}
            </div>

            {!selectedSkill && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-cyber font-bold text-cyan-400 uppercase tracking-wider">
                    ATTRIBUTE (FOR UNTAGGED TASK) *
                  </label>
                  <span className="text-[10px] font-cyber text-slate-400">1-tap confirm</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {ATTR_ORDER.map(key => {
                    const attrLabel = player.attributes?.[key]?.name || key;
                    const style = ATTR_PILL_STYLE[key];
                    const Icon = style.icon;
                    const isSelected = activeAttribute === key;

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setManualAttribute(key)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-cyber font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                          isSelected ? style.active : style.idle
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{attrLabel}</span>
                      </button>
                    );
                  })}
                </div>

                {manualAttribute ? (
                  <p className="text-[11px] font-cyber text-cyan-300">
                    Selected: <strong>{activeAttrName}</strong> (+1 XP &amp; +1 {activeAttrName})
                  </p>
                ) : keywordMatch.matched ? (
                  <p className="text-[11px] font-cyber text-emerald-300">
                    Suggested: <strong>{activeAttrName}</strong> (matched &ldquo;{keywordMatch.matchedKeyword}&rdquo;) — tap another to switch, or Create Quest to confirm
                  </p>
                ) : (
                  <p className="text-[11px] font-cyber text-amber-300">
                    No keyword match — pick 1 of the 5 attributes
                  </p>
                )}
              </div>
            )}

            {/* Flat 1 XP Reward Notice */}
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3 text-[10px] font-cyber text-cyan-300">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 shrink-0 text-amber-400" />
                <span>FLAT 1 XP: +1 Spendable XP, +1 Lifetime XP, and +1 Attribute{selectedSkill ? ' +1 Skill' : ''}.</span>
              </div>
              <span className="shrink-0 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300 font-bold">
                +1 XP
              </span>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 font-cyber text-xs hover:border-slate-500 cursor-pointer"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className={`px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-heading font-bold text-xs tracking-wider uppercase flex items-center gap-1.5 shadow-md shadow-cyan-500/20 ${
                  canSubmit
                    ? 'hover:from-cyan-400 hover:to-blue-500 cursor-pointer'
                    : 'opacity-50 cursor-not-allowed'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>CREATE QUEST</span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
