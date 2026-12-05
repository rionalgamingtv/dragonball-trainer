import React, { useEffect, useState } from 'react';
import { Check, Coins, Heart, Shield, Shirt, ShoppingBag, Sparkles, X } from 'lucide-react';
import {
  BOOT_STYLE_OPTIONS,
  DragonBallOutfitEra,
  OUTFIT_ERA_LABELS,
  OUTFIT_STYLE_OPTIONS,
  OutfitStyleOption,
  SAIYAN_ARMOR_STYLE_OPTIONS,
  SCOUTER_STYLE_OPTIONS,
  WRISTBAND_STYLE_OPTIONS,
  buildOutfitSwitchPatch,
} from '../data/characterCreationData';
import {
  getEffectiveAfterlifeClothing,
  getEffectiveBattleClothing,
  getEffectiveChamberClothing,
} from '../data/gameData';
import { PlayerProgress } from '../types/game';
import { soundEngine } from '../utils/sound';

export function getOutfitZeniPrice(opt: OutfitStyleOption): number {
  if (opt.id === 'turtle_gi' || opt.id === 'db_kid_blue_gi') return 0;
  switch (opt.era) {
    case 'DB':
      return 650;
    case 'DBZ':
      return opt.armorStyle && opt.armorStyle !== 'none' ? 3200 : 1800;
    case 'DBGT':
      return 6500;
    case 'DBS':
      return opt.id === 'dbs_destroyer' || opt.id === 'dbs_mui_torn' ? 18000 : 12000;
  }
}

export function getGearZeniPrice(
  category: 'ARMOR' | 'WRISTBAND' | 'BOOT' | 'SCOUTER',
  id: string
): number {
  if (id === 'none') return 0;
  if (category === 'ARMOR') {
    if (id === 'armor_classic') return 1800;
    if (id === 'armor_shoulder_pads') return 2600;
    if (id === 'armor_sleek') return 3500;
    if (id === 'armor_royal') return 5200;
    if (id === 'armor_whis') return 7500;
    return 9500;
  }
  if (category === 'WRISTBAND') {
    if (id === 'turtle_bands') return 350;
    if (id === 'heavy_weights' || id === 'combat_bands') return 900;
    if (id === 'whis_bands' || id === 'potara_bracers') return 2400;
    return 1400;
  }
  if (category === 'BOOT') {
    if (id === 'martial_boots') return 450;
    if (id === 'saiyan_boots' || id === 'trunks_boots') return 1500;
    if (id === 'destroyer_shoes') return 3200;
    return 1800;
  }
  return id === 'scouter_classic' ? 1200 : 2500;
}

interface ClothingShopModalProps {
  isOpen: boolean;
  player: PlayerProgress;
  onUpdatePlayer: (updater: (prev: PlayerProgress) => Partial<PlayerProgress>) => void;
  onClose: () => void;
}

type ShopCategory = 'OUTFITS' | 'ARMOR' | 'WRISTBANDS' | 'BOOTS' | 'SCOUTERS' | 'SUPPLIES';

export const ClothingShopModal: React.FC<ClothingShopModalProps> = ({
  isOpen,
  player,
  onUpdatePlayer,
  onClose,
}) => {
  const [category, setCategory] = useState<ShopCategory>('OUTFITS');
  const [eraFilter, setEraFilter] = useState<'ALL' | DragonBallOutfitEra>('ALL');
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const ownedOutfits = new Set(player.ownedOutfitIds ?? ['turtle_gi', 'db_kid_blue_gi']);
  const ownedArmors = new Set(player.ownedArmorIds ?? ['none']);
  const ownedWristbands = new Set(player.ownedWristbandIds ?? ['none', 'turtle_bands']);
  const ownedBoots = new Set(player.ownedBootIds ?? ['none', 'martial_boots']);
  const ownedScouters = new Set(player.ownedScouterIds ?? ['none']);
  const cloth = getEffectiveChamberClothing(player);

  const handleBuyOrEquipOutfit = (opt: OutfitStyleOption) => {
    const owned = ownedOutfits.has(opt.id) || player.outfitStyle === opt.id;
    const price = getOutfitZeniPrice(opt);
    if (!owned && player.zeni < price) {
      setNotice(`Need ${price.toLocaleString()} Zeni to buy ${opt.label}.`);
      return;
    }
    soundEngine.playTransform();
    onUpdatePlayer((prev) => {
      const nextOutfits = Array.from(new Set([...(prev.ownedOutfitIds ?? ['turtle_gi']), opt.id]));
      const nextArmors = Array.from(
        new Set([...(prev.ownedArmorIds ?? ['none']), ...(opt.armorStyle ? [opt.armorStyle] : [])])
      );
      const nextBands = Array.from(
        new Set([
          ...(prev.ownedWristbandIds ?? ['none', 'turtle_bands']),
          ...(opt.wristbandStyle ? [opt.wristbandStyle] : []),
        ])
      );
      const nextBoots = Array.from(
        new Set([...(prev.ownedBootIds ?? ['none', 'martial_boots']), ...(opt.bootStyle ? [opt.bootStyle] : [])])
      );
      const patch = buildOutfitSwitchPatch(prev, opt, 'BOTH');
      return {
        ...patch,
        zeni: owned ? prev.zeni : Math.max(0, prev.zeni - price),
        ownedOutfitIds: nextOutfits,
        ownedArmorIds: nextArmors,
        ownedWristbandIds: nextBands,
        ownedBootIds: nextBoots,
      };
    });
    setNotice(owned ? `Equipped ${opt.label}!` : `Purchased & equipped ${opt.label} for ${price.toLocaleString()} Zeni!`);
  };

  const handleTakeOffAllClothes = () => {
    soundEngine.playClick();
    onUpdatePlayer((prev) => ({
      chamberClothing: {
        ...getEffectiveChamberClothing(prev),
        shirt: false,
        armor: false,
        shortsMode: true,
        wristbands: false,
        boots: false,
        scouter: false,
      },
      battleClothing: {
        ...getEffectiveBattleClothing(prev),
        shirt: false,
        armor: false,
        shortsMode: true,
        wristbands: false,
        boots: false,
        scouter: false,
      },
      afterlifeClothing: {
        ...getEffectiveAfterlifeClothing(prev),
        shirt: false,
        armor: false,
        shortsMode: true,
        wristbands: false,
        boots: false,
        scouter: false,
      },
    }));
    setNotice('Removed shirt, armor, wristbands, boots & scouter visually.');
  };

  const handlePutOnFullGear = () => {
    soundEngine.playClick();
    onUpdatePlayer((prev) => {
      const base = getEffectiveChamberClothing(prev);
      const full = {
        ...base,
        shirt: true,
        armor: Boolean(prev.saiyanArmorStyle && prev.saiyanArmorStyle !== 'none'),
        shortsMode: false,
        wristbands: Boolean(prev.wristbandStyle && prev.wristbandStyle !== 'none'),
        boots: Boolean(prev.bootStyle && prev.bootStyle !== 'none'),
        scouter: Boolean(prev.scouterStyle && prev.scouterStyle !== 'none'),
      };
      return {
        chamberClothing: full,
        battleClothing: full,
        afterlifeClothing: full,
      };
    });
    setNotice('Equipped your current outfit and accessories across all stages.');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="clothing-shop-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-3 sm:p-4"
    >
      <div className="w-full max-w-4xl rounded-3xl border border-slate-700/80 bg-[#0D1424] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-panel-reveal">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 sm:px-6 py-4">
          <div className="flex items-center gap-3">
            <ShoppingBag className="h-5 w-5 text-amber-400 shrink-0" />
            <div>
              <h2 id="clothing-shop-title" className="font-display text-2xl text-white">
                West City Outfitter &amp; Gear Shop
              </h2>
              <p className="text-xs text-slate-400">
                Buy iconic outfits, Saiyan armor, wristbands, boots, scouters, &amp; Senzu Beans — equip or take off any piece visually.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-300 font-mono-tabular">
              <Coins className="h-3.5 w-3.5" />
              {player.zeni.toLocaleString()} Zeni
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              aria-label="Close Outfitter Shop"
              className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Visual Put On / Take Off Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#070B14] px-4 sm:px-6 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'OUTFITS', label: 'Outfits & Gi' },
                { id: 'ARMOR', label: 'Saiyan Armor' },
                { id: 'WRISTBANDS', label: 'Wristbands' },
                { id: 'BOOTS', label: 'Boots' },
                { id: 'SCOUTERS', label: 'Scouters' },
                { id: 'SUPPLIES', label: 'Senzu & Gear' },
              ] as Array<{ id: ShopCategory; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setCategory(tab.id);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                  category === tab.id
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-900 text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleTakeOffAllClothes}
              className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-rose-300 hover:border-rose-400 transition-colors whitespace-nowrap"
            >
              Take Off Gear
            </button>
            <button
              type="button"
              onClick={handlePutOnFullGear}
              className="rounded-md border border-emerald-500/50 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25 transition-colors whitespace-nowrap"
            >
              Put On Full Outfit
            </button>
          </div>
        </div>

        {notice && (
          <div className="border-b border-amber-500/30 bg-amber-950/30 px-4 sm:px-6 py-2 text-xs font-medium text-amber-200">
            {notice}
          </div>
        )}

        {/* Shop Inventory Scroll Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {category === 'OUTFITS' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-300">
                  Filter Era ({OUTFIT_STYLE_OPTIONS.length} Series Outfits)
                </span>
                <div className="flex flex-wrap gap-1">
                  {(['ALL', 'DB', 'DBZ', 'DBGT', 'DBS'] as const).map((era) => (
                    <button
                      key={era}
                      type="button"
                      onClick={() => setEraFilter(era)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors whitespace-nowrap ${
                        eraFilter === era
                          ? 'bg-amber-500 text-slate-950'
                          : 'border border-slate-800 bg-slate-900 text-slate-300 hover:text-white'
                      }`}
                    >
                      {era === 'ALL' ? 'All Series' : OUTFIT_ERA_LABELS[era]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {OUTFIT_STYLE_OPTIONS.filter(
                  (o) => eraFilter === 'ALL' || o.era === eraFilter
                ).map((opt) => {
                  const isEquipped = player.outfitStyle === opt.id && cloth.shirt;
                  const isOwned = ownedOutfits.has(opt.id) || player.outfitStyle === opt.id;
                  const price = getOutfitZeniPrice(opt);
                  return (
                    <div
                      key={opt.id}
                      className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 ${
                        isEquipped
                          ? 'border-amber-400 bg-amber-500/10'
                          : 'border-slate-800 bg-[#070B14]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <span
                              className="h-3 w-3 rounded-sm border border-white/40 shrink-0"
                              style={{ backgroundColor: opt.defaultPrimary }}
                            />
                            <span className="text-xs font-bold text-white truncate">
                              {opt.label}
                            </span>
                          </span>
                          <span className="text-[10px] font-bold text-slate-400 shrink-0">
                            {opt.era}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-snug">{opt.subtitle}</p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="font-mono-tabular text-xs font-semibold text-amber-300">
                          {isOwned ? 'Owned' : `${price.toLocaleString()} Zeni`}
                        </span>
                        {isEquipped ? (
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              onUpdatePlayer((prev) => ({
                                chamberClothing: { ...getEffectiveChamberClothing(prev), shirt: false },
                                battleClothing: { ...getEffectiveBattleClothing(prev), shirt: false },
                                afterlifeClothing: { ...getEffectiveAfterlifeClothing(prev), shirt: false },
                              }));
                              setNotice(`Took off ${opt.label} top.`);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-500/50 bg-rose-500/15 px-3 py-1.5 text-xs font-bold text-rose-200 hover:bg-rose-500/25 whitespace-nowrap"
                          >
                            Take Off
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleBuyOrEquipOutfit(opt)}
                            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                              isOwned
                                ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                                : player.zeni >= price
                                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                                : 'border border-slate-700 bg-slate-800 text-slate-400'
                            }`}
                          >
                            <Shirt className="h-3.5 w-3.5" />
                            {isOwned ? 'Put On' : 'Buy & Equip'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {category === 'ARMOR' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {SAIYAN_ARMOR_STYLE_OPTIONS.map((ar) => {
                const isNone = ar.id === 'none';
                const isEquipped = isNone ? !cloth.armor : player.saiyanArmorStyle === ar.id && cloth.armor;
                const isOwned = isNone || ownedArmors.has(ar.id) || player.saiyanArmorStyle === ar.id;
                const price = getGearZeniPrice('ARMOR', ar.id);
                return (
                  <div key={ar.id} className="rounded-xl border border-slate-800 bg-[#070B14] p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-white">{ar.label}</p>
                      <p className="font-mono-tabular text-xs text-amber-300 mt-0.5">
                        {isOwned ? 'Owned' : `${price.toLocaleString()} Zeni`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!isOwned && player.zeni < price) {
                          setNotice(`Need ${price.toLocaleString()} Zeni for ${ar.label}.`);
                          return;
                        }
                        soundEngine.playClick();
                        onUpdatePlayer((prev) => ({
                          zeni: isOwned ? prev.zeni : Math.max(0, prev.zeni - price),
                          saiyanArmorStyle: isNone ? 'none' : ar.id,
                          saiyanArmorColor: isNone ? prev.saiyanArmorColor : ar.defaultColor,
                          ownedArmorIds: Array.from(new Set([...(prev.ownedArmorIds ?? ['none']), ar.id])),
                          chamberClothing: { ...getEffectiveChamberClothing(prev), armor: !isNone },
                          battleClothing: { ...getEffectiveBattleClothing(prev), armor: !isNone },
                          afterlifeClothing: { ...getEffectiveAfterlifeClothing(prev), armor: !isNone },
                        }));
                        setNotice(isNone ? 'Armor unequipped.' : `Equipped ${ar.label}!`);
                      }}
                      className={`rounded-lg px-3.5 py-2 text-xs font-bold whitespace-nowrap ${
                        isEquipped
                          ? 'border border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                          : isOwned
                          ? 'bg-slate-800 text-white hover:bg-slate-700'
                          : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                      }`}
                    >
                      {isEquipped ? 'Equipped' : isOwned ? (isNone ? 'Take Off' : 'Put On') : 'Buy & Equip'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {category === 'WRISTBANDS' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {WRISTBAND_STYLE_OPTIONS.map((wb) => {
                const isNone = wb.id === 'none';
                const isEquipped = isNone ? !cloth.wristbands : player.wristbandStyle === wb.id && cloth.wristbands;
                const isOwned = isNone || ownedWristbands.has(wb.id) || player.wristbandStyle === wb.id;
                const price = getGearZeniPrice('WRISTBAND', wb.id);
                return (
                  <div key={wb.id} className="rounded-xl border border-slate-800 bg-[#070B14] p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-white">{wb.label}</p>
                      <p className="font-mono-tabular text-xs text-amber-300 mt-0.5">
                        {isOwned ? 'Owned' : `${price.toLocaleString()} Zeni`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!isOwned && player.zeni < price) {
                          setNotice(`Need ${price.toLocaleString()} Zeni for ${wb.label}.`);
                          return;
                        }
                        soundEngine.playClick();
                        onUpdatePlayer((prev) => ({
                          zeni: isOwned ? prev.zeni : Math.max(0, prev.zeni - price),
                          wristbandStyle: wb.id,
                          wristbandColor: isNone ? prev.wristbandColor : wb.defaultColor,
                          ownedWristbandIds: Array.from(new Set([...(prev.ownedWristbandIds ?? ['none']), wb.id])),
                          chamberClothing: { ...getEffectiveChamberClothing(prev), wristbands: !isNone },
                          battleClothing: { ...getEffectiveBattleClothing(prev), wristbands: !isNone },
                          afterlifeClothing: { ...getEffectiveAfterlifeClothing(prev), wristbands: !isNone },
                        }));
                      }}
                      className={`rounded-lg px-3.5 py-2 text-xs font-bold whitespace-nowrap ${
                        isEquipped
                          ? 'border border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                          : isOwned
                          ? 'bg-slate-800 text-white hover:bg-slate-700'
                          : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                      }`}
                    >
                      {isEquipped ? 'Equipped' : isOwned ? (isNone ? 'Take Off' : 'Put On') : 'Buy & Equip'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {category === 'BOOTS' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {BOOT_STYLE_OPTIONS.map((bo) => {
                const isNone = bo.id === 'none';
                const isEquipped = isNone ? !cloth.boots : player.bootStyle === bo.id && cloth.boots;
                const isOwned = isNone || ownedBoots.has(bo.id) || player.bootStyle === bo.id;
                const price = getGearZeniPrice('BOOT', bo.id);
                return (
                  <div key={bo.id} className="rounded-xl border border-slate-800 bg-[#070B14] p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-white">{bo.label}</p>
                      <p className="font-mono-tabular text-xs text-amber-300 mt-0.5">
                        {isOwned ? 'Owned' : `${price.toLocaleString()} Zeni`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!isOwned && player.zeni < price) {
                          setNotice(`Need ${price.toLocaleString()} Zeni for ${bo.label}.`);
                          return;
                        }
                        soundEngine.playClick();
                        onUpdatePlayer((prev) => ({
                          zeni: isOwned ? prev.zeni : Math.max(0, prev.zeni - price),
                          bootStyle: bo.id,
                          bootColor: isNone ? prev.bootColor : bo.defaultColor,
                          ownedBootIds: Array.from(new Set([...(prev.ownedBootIds ?? ['none']), bo.id])),
                          chamberClothing: { ...getEffectiveChamberClothing(prev), boots: !isNone },
                          battleClothing: { ...getEffectiveBattleClothing(prev), boots: !isNone },
                          afterlifeClothing: { ...getEffectiveAfterlifeClothing(prev), boots: !isNone },
                        }));
                      }}
                      className={`rounded-lg px-3.5 py-2 text-xs font-bold whitespace-nowrap ${
                        isEquipped
                          ? 'border border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                          : isOwned
                          ? 'bg-slate-800 text-white hover:bg-slate-700'
                          : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                      }`}
                    >
                      {isEquipped ? 'Equipped' : isOwned ? (isNone ? 'Take Off' : 'Put On') : 'Buy & Equip'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {category === 'SCOUTERS' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {SCOUTER_STYLE_OPTIONS.map((sc) => {
                const isNone = sc.id === 'none';
                const isEquipped = isNone ? !cloth.scouter : player.scouterStyle === sc.id && cloth.scouter;
                const isOwned = isNone || ownedScouters.has(sc.id) || player.scouterStyle === sc.id;
                const price = getGearZeniPrice('SCOUTER', sc.id);
                return (
                  <div key={sc.id} className="rounded-xl border border-slate-800 bg-[#070B14] p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-white">{sc.label}</p>
                      <p className="font-mono-tabular text-xs text-amber-300 mt-0.5">
                        {isOwned ? 'Owned' : `${price.toLocaleString()} Zeni`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!isOwned && player.zeni < price) {
                          setNotice(`Need ${price.toLocaleString()} Zeni for ${sc.label}.`);
                          return;
                        }
                        soundEngine.playClick();
                        onUpdatePlayer((prev) => ({
                          zeni: isOwned ? prev.zeni : Math.max(0, prev.zeni - price),
                          scouterStyle: sc.id,
                          scouterColor: isNone ? prev.scouterColor : sc.defaultColor,
                          ownedScouterIds: Array.from(new Set([...(prev.ownedScouterIds ?? ['none']), sc.id])),
                          chamberClothing: { ...getEffectiveChamberClothing(prev), scouter: !isNone },
                          battleClothing: { ...getEffectiveBattleClothing(prev), scouter: !isNone },
                          afterlifeClothing: { ...getEffectiveAfterlifeClothing(prev), scouter: !isNone },
                        }));
                      }}
                      className={`rounded-lg px-3.5 py-2 text-xs font-bold whitespace-nowrap ${
                        isEquipped
                          ? 'border border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                          : isOwned
                          ? 'bg-slate-800 text-white hover:bg-slate-700'
                          : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                      }`}
                    >
                      {isEquipped ? 'Equipped' : isOwned ? (isNone ? 'Take Off' : 'Put On') : 'Buy & Equip'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {category === 'SUPPLIES' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-500/40 bg-[#070B14] p-4 flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Heart className="h-4 w-4 text-emerald-400" />
                    <p className="text-sm font-bold text-white">Senzu Bean (Korin Supply)</p>
                  </div>
                  <p className="text-xs text-slate-400">
                    Instantly restores 100% stamina and battle HP. Owned: <strong className="text-emerald-300">{player.senzuBeans}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (player.zeni < 500) {
                      setNotice('Need 500 Zeni for a Senzu Bean.');
                      return;
                    }
                    soundEngine.playClick();
                    onUpdatePlayer((prev) => ({
                      zeni: prev.zeni - 500,
                      senzuBeans: prev.senzuBeans + 1,
                    }));
                    setNotice('Purchased 1 Senzu Bean for 500 Zeni!');
                  }}
                  className="rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 whitespace-nowrap shrink-0"
                >
                  Buy · 500 Zeni
                </button>
              </div>

              <div className="rounded-xl border border-sky-500/40 bg-[#070B14] p-4 flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-sky-400" />
                    <p className="text-sm font-bold text-white">Piccolo Weighted Training Gear (2,000 Zeni)</p>
                  </div>
                  <p className="text-xs text-slate-400">
                    Unlock heavy Demon Clan weighted training gear (+95% drill yield) &amp; Piccolo Weighted Cape outfit.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={player.ownedGearIds.includes('piccolo_cape')}
                  onClick={() => {
                    if (player.ownedGearIds.includes('piccolo_cape')) {
                      setNotice('You already own Piccolo Weighted Training Gear!');
                      return;
                    }
                    if (player.zeni < 2000) {
                      setNotice('Need 2,000 Zeni for Piccolo Weighted Training Gear.');
                      return;
                    }
                    soundEngine.playTransform();
                    onUpdatePlayer((prev) => ({
                      zeni: prev.zeni - 2000,
                      ownedGearIds: Array.from(new Set([...prev.ownedGearIds, 'piccolo_cape'])),
                      ownedOutfitIds: Array.from(new Set([...(prev.ownedOutfitIds ?? ['turtle_gi']), 'dbz_piccolo_cape'])),
                    }));
                    setNotice('Purchased Piccolo Weighted Training Gear & unlocked Piccolo Weighted Cape!');
                  }}
                  className="rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-55 whitespace-nowrap shrink-0"
                >
                  {player.ownedGearIds.includes('piccolo_cape') ? (
                    <span className="inline-flex items-center gap-1"><Check className="h-3.5 w-3.5" /> Owned</span>
                  ) : (
                    'Buy · 2,000 Zeni'
                  )}
                </button>
              </div>

              <div className="sm:col-span-2 rounded-xl border border-slate-800 bg-[#070B14] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
                  <span>
                    All purchased outfits, armors, wristbands, boots, and scouters stay unlocked forever in your wardrobe.
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
