import React, { useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import {
  Package,
  Sparkles,
  CheckCircle2,
  Lock,
  Unlock,
  User,
  Zap,
  ShoppingBag
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { soundFX } from '../utils/audioFX';
import { InventoryItemArt } from '../components/InventoryItemArt';

export const InventoryPage = () => {
  const {
    spendableXP,
    todayXP,
    dailyGoal,
    isDailyUnlocked,
    inventory,
    nextShopGoal,
    buyItem,
    equipItem,
    unequipItem
  } = useGameState();

  const [activeCategory, setActiveCategory] = useState('All');
  const [inspectedItem, setInspectedItem] = useState(null);
  const [justBoughtItem, setJustBoughtItem] = useState(null);

  const categories = ['All', 'Face/Head', 'Body', 'Hand/Carry', 'Wrist', 'Footwear'];

  const ownedItems = inventory.filter(i => i.unlocked);
  const equippedItems = ownedItems.filter(i => i.equipped);
  const shopItems = inventory.filter(
    i => !i.unlocked && (activeCategory === 'All' || i.category === activeCategory)
  );

  const nextGoalPct = nextShopGoal
    ? Math.min(100, Math.round((spendableXP / nextShopGoal.price) * 100))
    : 100;

  const handleInspect = (item) => {
    soundFX.playClick();
    setInspectedItem(item);
  };

  const handleBuy = (item, e) => {
    if (e) e.stopPropagation();
    const res = buyItem(item.id);
    if (res?.ok) {
      setJustBoughtItem(res.item);
      setInspectedItem(null);
    }
  };

  const handleEquip = (item, e) => {
    if (e) e.stopPropagation();
    equipItem(item.id);
    setJustBoughtItem(null);
    setInspectedItem(null);
  };

  const handleUnequip = (item, e) => {
    if (e) e.stopPropagation();
    unequipItem(item.id);
    setInspectedItem(null);
  };

  return (
    <div className="space-y-6 pb-24 pt-1">
      {/* Header Banner */}
      <div className="game-hud-panel rounded-2xl p-6 flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-cyber font-bold text-cyan-400 uppercase tracking-widest block mb-1">
              YOUR BAG & ITEM SHOP
            </span>
            <h2 className="font-heading font-black text-2xl text-slate-100 flex items-center gap-2">
              <Package className="w-6 h-6 text-cyan-400" />
              INVENTORY & SHOP
            </h2>
            <p className="text-xs text-slate-400 font-sans mt-1">
              Equip or unequip owned gear in your Bag anytime. Complete 2 tasks today to unlock Shop purchases.
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-auto">
            <div className="px-3.5 py-2 rounded-xl bg-amber-950/50 border border-amber-500/40 text-amber-300 font-heading font-bold text-xs flex items-center gap-1.5">
              <Zap className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>Wallet: {spendableXP} XP</span>
            </div>
          </div>
        </div>

        {/* Next Item Progress Cue */}
        <div className="p-3.5 rounded-xl bg-slate-950/80 border border-cyan-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-cyber font-bold uppercase tracking-wider text-cyan-400 block">
              NEXT SHOP GOAL
            </span>
            <p className="text-xs text-slate-200 font-sans mt-0.5">
              {nextShopGoal ? (
                spendableXP >= nextShopGoal.price ? (
                  <>
                    <strong className="text-emerald-300">{spendableXP} / {nextShopGoal.price} XP</strong> — Ready to buy <strong>{nextShopGoal.name}</strong>!
                  </>
                ) : (
                  <>
                    <strong className="text-amber-300">{spendableXP} / {nextShopGoal.price} XP</strong> for <strong>{nextShopGoal.name}</strong>
                  </>
                )
              ) : (
                'All current Shop items owned!'
              )}
            </p>
          </div>
          <div className="w-full sm:w-52 shrink-0">
            <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-cyan-400 transition-all duration-500"
                style={{ width: `${nextGoalPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Post-Purchase Equip Now / Keep in Bag Prompt */}
      <AnimatePresence>
        {justBoughtItem && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-2xl p-4 bg-emerald-950/40 border border-emerald-400/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <h4 className="font-heading font-bold text-sm text-emerald-200">
                  Unlocked {justBoughtItem.name}!
                </h4>
                <p className="text-xs text-slate-300 font-sans">
                  Equip it on your character now or keep it in your Bag for later.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={(e) => handleEquip(justBoughtItem, e)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-black font-heading font-extrabold text-xs uppercase tracking-wider cursor-pointer"
              >
                EQUIP NOW
              </button>
              <button
                onClick={() => setJustBoughtItem(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 font-cyber font-bold text-xs uppercase tracking-wider hover:border-slate-500 cursor-pointer"
              >
                KEEP IN BAG
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Your Bag (Always Equippable / Unequippable) */}
        <div className="game-hud-panel rounded-2xl p-5 border border-cyan-500/30 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2 text-cyan-300 font-heading font-bold text-xs">
              <User className="w-4 h-4 text-cyan-400" />
              <span>YOUR BAG ({ownedItems.length} OWNED)</span>
            </div>
            <span className="text-[10px] font-cyber text-amber-400 font-bold">
              {equippedItems.length} EQUIPPED
            </span>
          </div>

          {ownedItems.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-center space-y-1.5">
              <p className="text-xs font-heading font-bold text-slate-300">Your Bag is empty</p>
              <p className="text-[11px] text-slate-400 font-sans">
                Complete tasks to earn XP, reach 2/2 today, and buy your first item in the Shop.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {ownedItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleInspect(item)}
                  className={`p-3 rounded-xl bg-slate-950/80 border flex items-center justify-between gap-2 cursor-pointer transition-all group ${
                    item.equipped
                      ? 'border-cyan-400/70'
                      : 'border-slate-800 hover:border-cyan-500/40'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-cyan-950/80 border border-cyan-400/50 flex items-center justify-center text-cyan-300 shrink-0">
                      <Sparkles className="w-4 h-4 text-cyan-400" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[9px] font-cyber text-slate-400 uppercase tracking-widest block">
                        {item.category}
                      </span>
                      <h5 className="font-heading font-bold text-xs text-slate-100 group-hover:text-cyan-300 truncate">
                        {item.name}
                      </h5>
                    </div>
                  </div>

                  {item.equipped ? (
                    <button
                      onClick={(e) => handleUnequip(item, e)}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 border border-cyan-500/50 text-cyan-300 hover:bg-slate-800 text-[10px] font-cyber font-bold shrink-0 cursor-pointer"
                    >
                      UNEQUIP
                    </button>
                  ) : (
                    <button
                      onClick={(e) => handleEquip(item, e)}
                      className="px-2.5 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-[10px] font-heading font-extrabold shrink-0 cursor-pointer"
                    >
                      EQUIP
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/20 text-[11px] font-cyber text-slate-300 leading-relaxed">
            Gear in your Bag can be equipped or unequipped anytime, even before today&apos;s 2/2 goal.
          </div>
        </div>

        {/* Center/Right 2 Columns: Daily-Gated Shop */}
        <div className="lg:col-span-2 space-y-4">
          {/* Shop Lock / Unlock Banner + Category Filters */}
          <div className="flex flex-col gap-3">
            <div
              className={`rounded-2xl p-4 border flex items-center justify-between gap-3 ${
                isDailyUnlocked
                  ? 'bg-emerald-950/30 border-emerald-500/40'
                  : 'bg-amber-950/30 border-amber-500/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`p-2 rounded-xl border shrink-0 ${
                    isDailyUnlocked
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                      : 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                  }`}
                >
                  {isDailyUnlocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                </div>
                <div>
                  <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-slate-100 flex items-center gap-1.5">
                    <ShoppingBag className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{isDailyUnlocked ? 'SHOP UNLOCKED TODAY' : `SHOP LOCKED (${todayXP}/${dailyGoal} TODAY)`}</span>
                  </h3>
                  <p className="text-xs text-slate-200 font-sans mt-0.5">
                    {isDailyUnlocked
                      ? `2/2 complete! Spend your ${spendableXP} XP wallet on new gear below.`
                      : `Complete 2 tasks today to open Shop (${spendableXP} XP ready)`}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-cyber font-bold transition-all cursor-pointer whitespace-nowrap ${
                    activeCategory === cat
                      ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/30'
                      : 'bg-[#080d1a] border border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {shopItems.length === 0 ? (
            <div className="game-hud-panel rounded-2xl p-6 text-center text-xs text-slate-400 font-cyber">
              No unowned items left in this category.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              {shopItems.map(item => {
                const rarityBorder = {
                  Common: 'rarity-common',
                  Rare: 'rarity-rare',
                  Epic: 'rarity-epic',
                  Legendary: 'rarity-legendary'
                }[item.rarity] || 'rarity-common';

                const rarityTextColor = {
                  Common: 'text-slate-400',
                  Rare: 'text-cyan-400',
                  Epic: 'text-purple-400',
                  Legendary: 'text-amber-400'
                }[item.rarity] || 'text-slate-400';

                const canBuy = isDailyUnlocked && spendableXP >= item.price;

                return (
                  <motion.div
                    key={item.id}
                    whileHover={{ y: -3, scale: 1.02 }}
                    onClick={() => handleInspect(item)}
                    className={`game-hud-panel rounded-2xl p-4 flex flex-col justify-between cursor-pointer border-2 transition-all ${rarityBorder}`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[9px] font-cyber font-bold uppercase tracking-wider text-slate-400">
                          {item.category}
                        </span>
                        <span className={`text-[10px] font-cyber font-black uppercase ${rarityTextColor}`}>
                          {item.rarity}
                        </span>
                      </div>

                      {/* Cosmetic Preview Box */}
                      <div className="w-full h-24 rounded-xl mb-3 relative overflow-hidden border border-white/10">
                        <InventoryItemArt itemId={item.id} imageUrl={item.imageUrl} imageStyle={item.imageStyle} size="card" />
                        {!isDailyUnlocked && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                            <Lock className="w-5 h-5 text-amber-300" />
                          </div>
                        )}
                      </div>

                      <h4 className="font-heading font-bold text-sm text-slate-100">{item.name}</h4>
                      <p className="text-[11px] text-slate-400 font-sans mt-0.5 line-clamp-2">{item.description}</p>
                    </div>

                    <div className="pt-3 mt-2 border-t border-slate-800/80 flex items-center justify-between gap-2 text-xs font-cyber">
                      <span className="text-[11px] text-amber-300 font-heading font-bold flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {item.price} XP
                      </span>

                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={(e) => handleBuy(item, e)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-heading font-bold uppercase tracking-wider transition-all ${
                          canBuy
                            ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-black hover:from-cyan-300 hover:to-blue-400 cursor-pointer'
                            : 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {!isDailyUnlocked
                          ? '2/2 Locked'
                          : spendableXP >= item.price
                          ? `Buy (${item.price} XP)`
                          : `Need ${item.price - spendableXP} XP`}
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Item Inspection, Purchase & Equip Modal */}
      <AnimatePresence>
        {inspectedItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-md bg-[#0c1324] border-2 border-cyan-400/60 rounded-3xl shadow-2xl shadow-cyan-950/90 overflow-hidden p-6"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-cyber font-bold text-cyan-400 uppercase tracking-widest">
                  ITEM INSPECTION TERMINAL
                </span>
                <button
                  onClick={() => setInspectedItem(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="py-4 space-y-4">
                <div className={`w-full h-36 rounded-2xl bg-gradient-to-br ${inspectedItem.imageStyle} border border-white/20 shadow-xl overflow-hidden relative`}>
                  <InventoryItemArt itemId={inspectedItem.id} imageUrl={inspectedItem.imageUrl} imageStyle={inspectedItem.imageStyle} size="modal" />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading font-black text-lg text-slate-100">{inspectedItem.name}</h3>
                    <span className="text-xs font-cyber font-bold text-amber-400">{inspectedItem.rarity}</span>
                  </div>
                  <div className="flex items-center justify-between mt-0.5">
                    <span className="text-[10px] font-cyber text-cyan-400 uppercase tracking-widest">
                      CATEGORY: {inspectedItem.category}
                    </span>
                    <span className="text-[11px] font-heading font-bold text-amber-300">
                      {inspectedItem.price} XP
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 font-sans mt-2 leading-relaxed">
                    {inspectedItem.description}
                  </p>
                </div>

                <div className="pt-2">
                  {inspectedItem.equipped ? (
                    <button
                      onClick={(e) => handleUnequip(inspectedItem, e)}
                      className="w-full py-3 rounded-xl bg-slate-900 border border-cyan-500/50 hover:bg-slate-800 text-cyan-300 font-heading font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>UNEQUIP FROM CHARACTER</span>
                    </button>
                  ) : inspectedItem.unlocked ? (
                    <button
                      onClick={(e) => handleEquip(inspectedItem, e)}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 hover:from-cyan-300 hover:to-blue-400 text-black font-heading font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/30 cursor-pointer transition-all"
                    >
                      EQUIP TO CHARACTER
                    </button>
                  ) : !isDailyUnlocked ? (
                    <button
                      disabled
                      className="w-full py-3 rounded-xl bg-slate-950 border border-amber-500/30 text-amber-300 font-cyber font-bold text-xs flex items-center justify-center gap-2 cursor-not-allowed"
                    >
                      <Lock className="w-4 h-4 shrink-0" />
                      <span>Complete 2 tasks today to open Shop ({spendableXP} XP ready)</span>
                    </button>
                  ) : spendableXP >= inspectedItem.price ? (
                    <button
                      onClick={(e) => handleBuy(inspectedItem, e)}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-cyan-400 hover:from-amber-300 hover:to-cyan-300 text-black font-heading font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/25 cursor-pointer transition-all"
                    >
                      BUY FOR {inspectedItem.price} XP
                    </button>
                  ) : (
                    <button
                      disabled
                      className="w-full py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 font-cyber font-bold text-xs flex items-center justify-center gap-2 cursor-not-allowed"
                    >
                      <Lock className="w-4 h-4" />
                      <span>NEED {inspectedItem.price - spendableXP} MORE XP ({spendableXP}/{inspectedItem.price} XP)</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
