import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Dna,
  Dumbbell,
  Eye,
  Flame,
  Globe2,
  MapPin,
  Orbit,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { ActiveTab } from '../types/game';
import { soundEngine } from '../utils/sound';

export type QuickJumpTarget =
  | { kind: 'TAB'; tab: ActiveTab; sectionId?: string }
  | { kind: 'MODAL'; modal: 'SHOP' | 'PROFILE' | 'DISPLAY' | 'VOLUME' | 'CREATOR' };

interface QuickJumpItem {
  id: string;
  title: string;
  subtitle: string;
  group: 'Realms' | 'Dojo Hubs' | 'Tools & Customizing';
  keywords: string;
  shortcut?: string;
  Icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
  target: QuickJumpTarget;
}

const QUICK_JUMP_ITEMS: QuickJumpItem[] = [
  {
    id: 'tab-dojo',
    title: 'Training Dojo',
    subtitle: 'Interactive drills, auto-training, and 1x–500x Gravity Chamber',
    group: 'Realms',
    keywords: 'train dojo gravity drill auto',
    shortcut: '1',
    Icon: Flame,
    accentClass: 'text-amber-400',
    target: { kind: 'TAB', tab: 'DOJO' },
  },
  {
    id: 'tab-forms',
    title: 'Transformations',
    subtitle: 'Unlock and activate racial forms, Kaioken, SSJ1–4, Ultra Instinct',
    group: 'Realms',
    keywords: 'forms ssj transformations kaioken unlock',
    shortcut: '2',
    Icon: Sparkles,
    accentClass: 'text-yellow-300',
    target: { kind: 'TAB', tab: 'FORMS' },
  },
  {
    id: 'tab-battles',
    title: 'Saga Battles',
    subtitle: 'DB, DBZ, DBGT, and DBS bosses up to Grand Priest & Grand Zeno',
    group: 'Realms',
    keywords: 'fight combat boss saga ginyu frieza cell buu beerus zeno',
    shortcut: '3',
    Icon: Swords,
    accentClass: 'text-rose-400',
    target: { kind: 'TAB', tab: 'BATTLES' },
  },
  {
    id: 'tab-planets',
    title: 'Galaxy Map',
    subtitle: 'Spaceflight, Instant Transmission, Namek, Vegeta & DBS planets',
    group: 'Realms',
    keywords: 'galaxy planets space flight spaceship instant transmission',
    shortcut: '4',
    Icon: Globe2,
    accentClass: 'text-sky-400',
    target: { kind: 'TAB', tab: 'PLANETS' },
  },
  {
    id: 'tab-earth',
    title: 'Earth Map',
    subtitle: 'Travel between Kame House, Lookout, Korin Tower, West City & stages',
    group: 'Realms',
    keywords: 'earth map kame house lookout korin paozu stage location',
    shortcut: '5',
    Icon: MapPin,
    accentClass: 'text-emerald-400',
    target: { kind: 'TAB', tab: 'EARTH_MAP' },
  },
  {
    id: 'tab-otherworld',
    title: 'Otherworld',
    subtitle: 'King Yemma, Snake Way, Kai Masters & afterlife training',
    group: 'Realms',
    keywords: 'otherworld afterlife yemma kai snake way dead',
    shortcut: '6',
    Icon: Orbit,
    accentClass: 'text-cyan-400',
    target: { kind: 'TAB', tab: 'OTHERWORLD' },
  },
  {
    id: 'tab-tournaments',
    title: 'Tournaments',
    subtitle: 'World Tournament, Otherworld Cup & Tournament of Power',
    group: 'Realms',
    keywords: 'tournament cup top budokai',
    shortcut: '7',
    Icon: Trophy,
    accentClass: 'text-amber-300',
    target: { kind: 'TAB', tab: 'TOURNAMENT' },
  },
  {
    id: 'tab-dragonballs',
    title: 'Dragon Balls',
    subtitle: 'Earth, Namek, Black Star & Super Dragon Balls and wishes',
    group: 'Realms',
    keywords: 'dragon balls shenron porunga super wishes immortality godhood',
    shortcut: '8',
    Icon: Compass,
    accentClass: 'text-emerald-300',
    target: { kind: 'TAB', tab: 'DRAGON_BALLS' },
  },
  {
    id: 'tab-races',
    title: 'Races & Lineage',
    subtitle: 'Racial passives, Saiyan bloodline rank & soul alignment',
    group: 'Realms',
    keywords: 'race saiyan half breed namekian android majin frieza alignment',
    shortcut: '9',
    Icon: Dna,
    accentClass: 'text-violet-400',
    target: { kind: 'TAB', tab: 'RACES' },
  },
  {
    id: 'dojo-gravity',
    title: 'Gravity Chamber Dial',
    subtitle: 'Adjust 1x–500x gravity and inspect body acclimation',
    group: 'Dojo Hubs',
    keywords: 'gravity dial 100x 300x 500x acclimation',
    Icon: Dumbbell,
    accentClass: 'text-amber-400',
    target: { kind: 'TAB', tab: 'DOJO', sectionId: 'dojo-gravity' },
  },
  {
    id: 'dojo-gear',
    title: 'Capsule Gear & Lab',
    subtitle: 'Weighted clothes, Capsule Corp upgrades, Senzu Garden & Core',
    group: 'Dojo Hubs',
    keywords: 'gear weights capsule lab senzu potential garden',
    Icon: ShoppingBag,
    accentClass: 'text-sky-400',
    target: { kind: 'TAB', tab: 'DOJO', sectionId: 'dojo-gear' },
  },
  {
    id: 'dojo-mentors',
    title: 'Mentors, Fusion & Allies',
    subtitle: 'Spar with mentors, activate Potara/Dance fusion, recruit allies & bounties',
    group: 'Dojo Hubs',
    keywords: 'mentor fusion potara ally bounty',
    Icon: Swords,
    accentClass: 'text-fuchsia-400',
    target: { kind: 'TAB', tab: 'DOJO', sectionId: 'dojo-mentors' },
  },
  {
    id: 'dojo-chamber',
    title: 'Techniques & Time Chamber',
    subtitle: 'Learn Ki Techniques and train 1 year in the Hyperbolic Time Chamber',
    group: 'Dojo Hubs',
    keywords: 'techniques kamehameha ki hyperbolic time chamber',
    Icon: Sparkles,
    accentClass: 'text-cyan-400',
    target: { kind: 'TAB', tab: 'DOJO', sectionId: 'dojo-time-chamber' },
  },
  {
    id: 'dojo-progress',
    title: 'Milestones & Power Trends',
    subtitle: 'Track power growth charts, milestones, and activity history',
    group: 'Dojo Hubs',
    keywords: 'milestones trends chart dashboard log history',
    Icon: Trophy,
    accentClass: 'text-emerald-400',
    target: { kind: 'TAB', tab: 'DOJO', sectionId: 'dojo-milestones' },
  },
  {
    id: 'modal-shop',
    title: 'West City Outfitter Shop',
    subtitle: 'Buy outfits, Saiyan armor, wristbands, boots & scouters',
    group: 'Tools & Customizing',
    keywords: 'shop clothes outfit armor boots scouter buy',
    Icon: ShoppingBag,
    accentClass: 'text-amber-300',
    target: { kind: 'MODAL', modal: 'SHOP' },
  },
  {
    id: 'modal-profile',
    title: 'Warrior Profile & Wardrobe',
    subtitle: 'Edit name, alignment, and toggle worn clothing pieces',
    group: 'Tools & Customizing',
    keywords: 'profile wardrobe shirt pants clothes alignment',
    Icon: User,
    accentClass: 'text-sky-300',
    target: { kind: 'MODAL', modal: 'PROFILE' },
  },
  {
    id: 'modal-creator',
    title: 'Character Creator',
    subtitle: 'Customize warrior height, build, colors, hair, and gear appearance',
    group: 'Tools & Customizing',
    keywords: 'character creator customize height weight appearance',
    Icon: Sparkles,
    accentClass: 'text-amber-400',
    target: { kind: 'MODAL', modal: 'CREATOR' },
  },
  {
    id: 'modal-display',
    title: 'Display & Accessibility',
    subtitle: 'Adjust screen scale, layout width, contrast, and motion settings',
    group: 'Tools & Customizing',
    keywords: 'display screen scale zoom ultrawide compact accessibility',
    Icon: Eye,
    accentClass: 'text-cyan-300',
    target: { kind: 'MODAL', modal: 'DISPLAY' },
  },
  {
    id: 'modal-volume',
    title: 'Audio Mixer',
    subtitle: 'Tune sound effects, combat audio, and ambient music levels',
    group: 'Tools & Customizing',
    keywords: 'audio sound volume mixer mute',
    Icon: SlidersHorizontal,
    accentClass: 'text-emerald-300',
    target: { kind: 'MODAL', modal: 'VOLUME' },
  },
];

interface QuickJumpModalProps {
  isOpen: boolean;
  onSelect: (target: QuickJumpTarget) => void;
  onClose: () => void;
}

export const QuickJumpModal: React.FC<QuickJumpModalProps> = ({
  isOpen,
  onSelect,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    const t = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(t);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return QUICK_JUMP_ITEMS;
    return QUICK_JUMP_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query]);

  const groups: Array<QuickJumpItem['group']> = ['Realms', 'Dojo Hubs', 'Tools & Customizing'];

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick Jump Navigator"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-4 pt-14 sm:pt-20 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-700/70 bg-[#0D1424] shadow-2xl animate-panel-reveal"
      >
        <div className="flex items-center gap-3 border-b border-slate-800/80 px-5 py-3.5">
          <Search className="h-4 w-4 text-amber-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && filtered.length > 0) {
                e.preventDefault();
                soundEngine.playClick();
                onSelect(filtered[0].target);
                onClose();
              }
            }}
            placeholder="Jump to any realm, Dojo hub, shop, or setting..."
            className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Quick Jump"
            className="rounded-full border border-slate-700/80 bg-slate-900/90 p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 sm:p-5 space-y-5">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-[#080D1A] px-4 py-8 text-center text-sm text-slate-400">
              No matching realm or tool found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            groups.map((groupName) => {
              const items = filtered.filter((item) => item.group === groupName);
              if (items.length === 0) return null;
              return (
                <div key={groupName} className="space-y-2">
                  <p className="px-1 text-xs font-semibold text-slate-400">{groupName}</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {items.map((item) => {
                      const Icon = item.Icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            onSelect(item.target);
                            onClose();
                          }}
                          className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-800/90 bg-[#080D1A] px-3.5 py-2.5 text-left transition-all duration-150 hover:border-amber-400/50 hover:bg-slate-900/90"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 group-hover:border-amber-400/40">
                              <Icon className={`h-4 w-4 ${item.accentClass}`} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-100 truncate">
                                {item.title}
                              </p>
                              <p className="text-[11px] text-slate-400 truncate">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {item.shortcut && (
                              <kbd className="rounded-lg bg-slate-800/90 px-1.5 py-0.5 font-mono-tabular text-[10px] text-slate-300">
                                {item.shortcut}
                              </kbd>
                            )}
                            <ArrowRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-amber-300 transition-colors" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
