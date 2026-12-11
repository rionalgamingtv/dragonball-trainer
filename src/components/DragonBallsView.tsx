import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Crown,
  Lock,
  RotateCcw,
  Shield,
  Skull,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ASSETS,
  CANONICAL_DIVINE_CHARACTERS,
  EARTH_DRAGON_BALL_MAX_USES_BEFORE_STONE,
  EARTH_DB_NEGATIVE_ENERGY_LIMIT,
  IMMUTABLE_DIVINE_CHARACTER_IDS,
  NAMEK_DB_STONE_LIMIT,
  SAGA_BOSSES,
  SUPER_DB_ZALAMA_LIMIT,
  ZENO_BOSS_POWER_LEVEL,
  formatDurationClock,
  formatPowerNumber,
  getEffectivePowerLevel,
  isEarthDragonBallsStone,
} from '../data/gameData';
import { Z_FIGHTER_ALLIES } from '../data/enhancementsData';
import { canDestroyGalaxyPlanet, getGalaxyPlanetById } from '../data/galaxyPlanets';
import { LIVING_MENTORS } from '../data/mentorsData';
import {
  GeneratedRivalClash,
  createInitialDragonBallRivalryState,
} from '../data/dragonBallRivals';
import { DragonType, FighterAscensionState, PlayerProgress } from '../types/game';
import { soundEngine } from '../utils/sound';
import { DragonBallRivalryArena } from './DragonBallRivalryArena';

export type DragonWishId =
  | 'STRONGER_THAN_ZENO'
  | 'GODHOOD'
  | 'IMMORTALITY'
  | 'REMOVE_GODHOOD'
  | 'REMOVE_IMMORTALITY'
  | 'REVIVE_AFTERLIFE'
  | 'YOUTH_18'
  | 'UNLOCK_SUPER_SAIYAN'
  | 'SURGE_POWER'
  | 'FORTUNE_SENZU'
  | 'RESET_POWER_LEVEL'
  | 'RESTORE_DESTROYED_PLANETS'
  | 'REACTIVATE_NAMEK_DB';

interface DragonBallsViewProps {
  player: PlayerProgress;
  nowMs: number;
  onSearchDragonBalls?: (dragonType: DragonType) => { summary: string } | void;
  onGrantWish: (dragonType: DragonType, wishId: DragonWishId) => void;
  onAscendFighter?: (
    fighterId: string,
    fighterName: string,
    targetStatus: FighterAscensionState,
    dragonType: 'NAMEK' | 'SUPER'
  ) => void;
  latestRivalClash?: GeneratedRivalClash | null;
  onAdvanceDragonBallHunt?: (options?: {
    boostBulma?: boolean;
    triggerClashInSet?: 'EARTH' | 'NAMEK';
  }) => void;
  onTriggerCustomRivalClash?: (
    fighterAId: string,
    fighterBId: string,
    dragonSet: 'EARTH' | 'NAMEK'
  ) => void;
  onResolveRivalPlayerFight?: (
    dragonSet: 'EARTH' | 'NAMEK',
    hunterId: string,
    playerWon: boolean,
    ballsWon: number[]
  ) => void;
}

interface DragonSetMeta {
  type: DragonType;
  shortTitle: string;
  dragonName: string;
  dragonTitle: string;
  subtitle: string;
  summonQuote: string;
  grantQuote: string;
  imageSrc: string;
  accentText: string;
  borderColor: string;
  auraGradient: string;
  orbColorA: string;
  orbColorB: string;
  inactive?: boolean;
}

const DRAGON_SETS: DragonSetMeta[] = [
  {
    type: 'EARTH',
    shortTitle: 'Earth Shenron',
    dragonName: 'Shenron (Earth Dragon Balls)',
    dragonTitle: 'Eternal Dragon of Earth',
    subtitle:
      'Found passively while training on Earth/Dojo. Cannot grant Immortality or Godhood. Overuse spawns Omega Shenron!',
    summonQuote:
      'Speak your wish now. Mortal desires within Earthly limits shall be granted.',
    grantQuote:
      'Your wish has been granted. Farewell—until the seven spheres reunite!',
    imageSrc: ASSETS.shenronDragon,
    accentText: 'text-emerald-300',
    borderColor: 'border-emerald-500/55',
    auraGradient: 'from-emerald-950/90 via-slate-950 to-amber-950/60',
    orbColorA: '#FDE047',
    orbColorB: '#EA580C',
  },
  {
    type: 'NAMEK',
    shortTitle: 'Namek Porunga',
    dragonName: 'Porunga (Namekian Dragon Balls)',
    dragonTitle: 'Giant Namekian Dragon of Dreams',
    subtitle:
      'Found passively while training on Planet Namek. Can grant Immortality (not Godhood). Overuse turns them permanently to stone!',
    summonQuote:
      'Takkaraputo popporunga pupirittoparo! Speak your wish, mortal!',
    grantQuote:
      'It is done! The giant Namekian Dragon Balls scatter across the emerald skies.',
    imageSrc: ASSETS.porungaDragon,
    accentText: 'text-teal-300',
    borderColor: 'border-teal-500/55',
    auraGradient: 'from-teal-950/90 via-slate-950 to-emerald-950/60',
    orbColorA: '#FDBA74',
    orbColorB: '#C2410C',
  },
  {
    type: 'SUPER',
    shortTitle: 'Super Shenron',
    dragonName: 'Super Shenron (Super Dragon Balls)',
    dragonTitle: 'Divine Cosmic Dragon of the Gods',
    subtitle:
      'Discovered exclusively through deep-space Galaxy travel. The ONLY Dragon Balls capable of granting Godhood. Overuse awakens Zalama!',
    summonQuote:
      'Speak your wish across the twelve universes in the tongue of the gods.',
    grantQuote:
      'Your cosmic decree is fulfilled—Super Shenron dissolves back into galaxy light.',
    imageSrc: ASSETS.superShenronDragon,
    accentText: 'text-amber-300',
    borderColor: 'border-amber-400/70',
    auraGradient: 'from-amber-950/85 via-slate-950 to-violet-950/75',
    orbColorA: '#FEF08A',
    orbColorB: '#CA8A04',
  },
  {
    type: 'BLACK_STAR',
    shortTitle: 'Black Star',
    dragonName: 'Ultimate Shenron (Black Star Dragon Balls)',
    dragonTitle: 'Crimson-Star Cosmic Dragon',
    subtitle:
      'Found across Galaxy Space Flights, planetary drills, and Kami’s Lookout training. After wishing, you have 1 year (10m) to recover all 7 before the planet you used them on explodes!',
    summonQuote:
      'Speak your desire, warrior — though the cosmos demands all seven spheres return within one year.',
    grantQuote:
      'Your wish is granted! The Black Star Dragon Balls scatter — recover all 7 within 1 year or this planet explodes!',
    imageSrc: ASSETS.shenronDragon,
    accentText: 'text-rose-300',
    borderColor: 'border-rose-500/60',
    auraGradient: 'from-rose-950/90 via-slate-950 to-red-950/60',
    orbColorA: '#FCA5A5',
    orbColorB: '#991B1B',
  },
];

const STAR_POSITIONS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [35, 38],
    [65, 62],
  ],
  3: [
    [50, 29],
    [33, 64],
    [67, 64],
  ],
  4: [
    [34, 34],
    [66, 34],
    [34, 66],
    [66, 66],
  ],
  5: [
    [50, 26],
    [28, 44],
    [72, 44],
    [36, 70],
    [64, 70],
  ],
  6: [
    [50, 50],
    [50, 24],
    [72, 37],
    [72, 63],
    [50, 76],
    [28, 37],
  ],
  7: [
    [50, 50],
    [50, 23],
    [73, 36],
    [73, 64],
    [50, 77],
    [27, 64],
    [27, 36],
  ],
};

const DragonBallOrb: React.FC<{
  star: number;
  collected: boolean;
  isStone: boolean;
  meta: DragonSetMeta;
  sizePx?: number;
}> = ({ star, collected, isStone, meta, sizePx = 56 }) => {
  const stars = STAR_POSITIONS[star] ?? STAR_POSITIONS[1];
  const isBlackStar = meta.type === 'BLACK_STAR';

  return (
    <div
      className={`relative flex items-center justify-center rounded-full border transition-transform duration-200 ${
        collected && !isStone ? 'scale-100' : 'opacity-65'
      }`}
      style={{
        width: sizePx,
        height: sizePx,
        borderColor: isStone
          ? '#475569'
          : isBlackStar
          ? collected
            ? '#EF4444'
            : '#450A0A'
          : collected
          ? meta.orbColorA
          : '#1E293B',
        background: isStone
          ? 'radial-gradient(circle at 32% 28%, #94A3B8 0%, #475569 65%, #1E293B 100%)'
          : isBlackStar
          ? collected
            ? 'radial-gradient(circle at 32% 28%, #FCA5A5 0%, #DC2626 42%, #450A0A 100%)'
            : 'radial-gradient(circle at 32% 28%, #2A1215 0%, #17090B 70%, #050810 100%)'
          : collected
          ? `radial-gradient(circle at 32% 28%, #FFFBEB 0%, ${meta.orbColorA} 32%, ${meta.orbColorB} 88%, #7C2D12 100%)`
          : 'radial-gradient(circle at 32% 28%, #1E293B 0%, #0F172A 70%, #050810 100%)',
        boxShadow:
          collected && !isStone
            ? isBlackStar
              ? '0 0 18px rgba(220, 38, 38, 0.6)'
              : `0 0 18px ${meta.orbColorB}88`
            : 'none',
      }}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        <ellipse
          cx="34"
          cy="26"
          rx="14"
          ry="8"
          fill="#FFFFFF"
          opacity={collected ? 0.42 : 0.14}
          transform="rotate(-24 34 26)"
        />
        {stars.map(([cx, cy], idx) => (
          <polygon
            key={idx}
            points="0,-8 2.2,-2.5 8,-2.5 3.3,1.2 5,6.8 0,3.4 -5,6.8 -3.3,1.2 -8,-2.5 -2.2,-2.5"
            transform={`translate(${cx}, ${cy}) scale(${star >= 6 ? 0.92 : 1.05})`}
            fill={
              isBlackStar
                ? collected
                  ? '#020617'
                  : '#3F1D20'
                : isStone
                ? '#334155'
                : collected
                ? '#DC2626'
                : '#334155'
            }
          />
        ))}
      </svg>
    </div>
  );
};

const DragonFallbackArt: React.FC<{ meta: DragonSetMeta }> = ({ meta }) => {
  const scaleFill =
    meta.type === 'SUPER'
      ? '#FACC15'
      : meta.type === 'NAMEK'
      ? '#14B8A6'
      : meta.type === 'BLACK_STAR'
      ? '#EF4444'
      : '#22C55E';
  const bellyFill =
    meta.type === 'SUPER'
      ? '#FEF08A'
      : meta.type === 'NAMEK'
      ? '#99F6E4'
      : meta.type === 'BLACK_STAR'
      ? '#FCA5A5'
      : '#FDE68A';

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center bg-gradient-to-b ${meta.auraGradient}`}
    >
      <svg viewBox="0 0 320 180" className="h-full w-full max-h-full" aria-hidden="true">
        <defs>
          <radialGradient id={`beam-${meta.type}`} cx="50%" cy="85%" r="70%">
            <stop offset="0%" stopColor="#FDE047" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#050810" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="320" height="180" fill={`url(#beam-${meta.type})`} />
        <path
          d="M 85 155 C 55 110, 110 85, 160 88 C 215 92, 265 115, 232 155"
          fill="none"
          stroke={scaleFill}
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M 85 155 C 55 110, 110 85, 160 88 C 215 92, 265 115, 232 155"
          fill="none"
          stroke={bellyFill}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray="6 6"
        />
        <path
          d="M 142 46 L 122 18 L 138 30 L 130 14"
          fill="none"
          stroke="#FDE047"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M 178 46 L 198 18 L 182 30 L 190 14"
          fill="none"
          stroke="#FDE047"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <polygon
          points="134,42 186,42 174,84 146,84"
          fill={scaleFill}
          stroke="#0F172A"
          strokeWidth="2"
        />
        <ellipse cx="148" cy="57" rx="6" ry="3.5" fill="#EF4444" />
        <ellipse cx="172" cy="57" rx="6" ry="3.5" fill="#EF4444" />
      </svg>
    </div>
  );
};

interface ActiveSummonVisual {
  meta: DragonSetMeta;
  wishTitle: string;
  wishDescription: string;
}

interface RefusalPopupState {
  dragonName: string;
  message: string;
}

export const DragonBallsView: React.FC<DragonBallsViewProps> = ({
  player,
  nowMs,
  onGrantWish,
  onAscendFighter,
  latestRivalClash = null,
  onAdvanceDragonBallHunt,
  onTriggerCustomRivalClash,
  onResolveRivalPlayerFight,
}) => {
  const [selectedSet, setSelectedSet] = useState<DragonType>('EARTH');
  const [rivalryArenaSet, setRivalryArenaSet] = useState<'EARTH' | 'NAMEK'>('EARTH');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [summoningWish, setSummoningWish] = useState(false);
  const [activeSummonVisual, setActiveSummonVisual] = useState<ActiveSummonVisual | null>(null);
  const [refusalPopup, setRefusalPopup] = useState<RefusalPopupState | null>(null);
  const [ascensionFeedback, setAscensionFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (selectedSet === 'EARTH' || selectedSet === 'NAMEK') {
      setRivalryArenaSet(selectedSet);
    }
  }, [selectedSet]);

  useEffect(() => {
    if (!activeSummonVisual && !refusalPopup) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveSummonVisual(null);
        setRefusalPopup(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSummonVisual, refusalPopup]);

  const effectivePL = getEffectivePowerLevel(player);
  const exceedsZeno = effectivePL > ZENO_BOSS_POWER_LEVEL;

  const earthStone = isEarthDragonBallsStone(player);
  const earthStoneSecLeft =
    earthStone && player.dragonBallsStoneUntil
      ? Math.max(0, Math.ceil((player.dragonBallsStoneUntil - nowMs) / 1000))
      : 0;
  const namekPermanentStone = Boolean(player.namekDragonBallsPermanentlyStone);

  const collectedBalls =
    selectedSet === 'EARTH'
      ? player.dragonBallsCollected
      : selectedSet === 'NAMEK'
      ? player.namekDragonBallsCollected
      : selectedSet === 'SUPER'
      ? player.superDragonBallsCollected
      : player.blackStarDragonBallsCollected ?? [];

  const currentMeta = DRAGON_SETS.find((d) => d.type === selectedSet) ?? DRAGON_SETS[0];
  const allSevenCollected = collectedBalls.length >= 7;
  const isCurrentSetStone =
    (selectedSet === 'EARTH' && earthStone) ||
    (selectedSet === 'NAMEK' && namekPermanentStone);
  const canSummon = allSevenCollected && !isCurrentSetStone;

  const earthNegEnergy = player.earthNegativeEnergy ?? 0;
  const namekUses = player.namekDragonBallUses ?? 0;
  const superUses = player.superDragonBallUses ?? 0;
  const blackStarDoomActive = Boolean(player.blackStarDoomEndsAt);
  const blackStarDoomSecLeft =
    blackStarDoomActive && player.blackStarDoomEndsAt
      ? Math.max(0, Math.ceil((player.blackStarDoomEndsAt - nowMs) / 1000))
      : 0;
  const blackStarDoomPlanetLabel = getGalaxyPlanetById(
    player.blackStarDoomPlanetId ?? 'dbz_earth'
  ).name.split(' (')[0];
  const currentTargetPlanetLabel = getGalaxyPlanetById(
    canDestroyGalaxyPlanet(player.activeGalaxyPlanetId)
      ? player.activeGalaxyPlanetId
      : 'dbz_earth'
  ).name.split(' (')[0];

  const namekReady = (player.namekDragonBallsCollected?.length ?? 0) >= 7 && !namekPermanentStone;
  const superReady = (player.superDragonBallsCollected?.length ?? 0) >= 7;

  // Recruitable fighters excluding immutable divine characters (Beerus, Whis, Grand Priest, Grand Zeno)
  const mortalRoster = [
    ...Z_FIGHTER_ALLIES.map((a) => ({ id: a.id, name: a.name, role: a.title })),
    ...LIVING_MENTORS.filter((m) => !IMMUTABLE_DIVINE_CHARACTER_IDS.has(m.id)).map((m) => ({
      id: `mentor_${m.id}`,
      name: m.name,
      role: m.title,
    })),
  ];

  const wishes: Array<{
    id: DragonWishId;
    title: string;
    description: string;
    disabled?: boolean;
    disabledReason?: string;
    highlight?: boolean;
  }> = [
    {
      id: 'STRONGER_THAN_ZENO',
      title: 'Become Stronger Than Zeno',
      description: `Elevates your Base Power Level to the 990.00T limit, surpassing Grand Zeno (${formatPowerNumber(
        ZENO_BOSS_POWER_LEVEL
      )} PL) so you can defeat Zeno in battle and claim the Omni-King throne.`,
      highlight: true,
    },
    {
      id: 'GODHOOD',
      title: 'Ascend to Godhood',
      description:
        selectedSet === 'SUPER'
          ? 'Only the Super Dragon Balls can elevate a warrior to true Divine Godhood — halts mortal aging forever, preserves all transformations past age 90, and surges Base PL by +35%.'
          : 'Grants true Divine Godhood. Note: Earth, Namekian, and Black Star Dragon Balls do NOT hold the power to grant Godhood.',
      disabled: player.hasGodhood,
      disabledReason: 'Godhood Already Attained',
    },
    {
      id: 'IMMORTALITY',
      title: 'Grant Eternal Immortality',
      description:
        selectedSet === 'EARTH'
          ? 'Grants ageless eternal youth. Note: Earth Shenron does NOT hold the power to grant Immortality.'
          : 'Grants ageless eternal youth so age never weakens your body or stats (Namekian Porunga, Black Star & Super Shenron).',
      disabled: player.hasImmortality,
      disabledReason: 'Already Immortal',
    },
    ...(namekPermanentStone && (selectedSet === 'EARTH' || selectedSet === 'SUPER' || selectedSet === 'BLACK_STAR')
      ? [
          {
            id: 'REACTIVATE_NAMEK_DB' as DragonWishId,
            title: 'Reactivate Namekian Dragon Balls',
            description:
              'Purifies overuse burnout on Planet Namek, restoring the Namekian Dragon Balls from permanent stone back to luminous spheres!',
            highlight: true,
          },
        ]
      : []),
    {
      id: 'REMOVE_GODHOOD',
      title: 'Relinquish Divine Godhood',
      description: player.isOmniKing
        ? 'Give up divine godhood and return to mortal status. Warning: Giving up Godhood as Omni-King restores Grand Zeno and removes your Omni-King title!'
        : 'Give up divine godhood and return to mortal status.',
      disabled: !player.hasGodhood,
      disabledReason: 'Godhood Not Active',
    },
    {
      id: 'REMOVE_IMMORTALITY',
      title: 'Relinquish Eternal Immortality',
      description:
        player.raceId === 'god_of_destruction'
          ? selectedSet === 'SUPER'
            ? 'Super Shenron strips divine immortality from your Destroyer body and returns you to mortal status.'
            : 'Only the Super Dragon Balls possess the divine authority to strip immortality from a God of Destruction!'
          : 'Give up eternal immortality and return to normal mortal aging.',
      disabled:
        !player.hasImmortality ||
        (player.raceId === 'god_of_destruction' && selectedSet !== 'SUPER'),
      disabledReason: !player.hasImmortality
        ? 'Immortality Not Active'
        : player.raceId === 'god_of_destruction' && selectedSet !== 'SUPER'
        ? 'Super Dragon Balls Required for Destroyers'
        : undefined,
    },
    {
      id: 'REVIVE_AFTERLIFE',
      title: player.yemmaVerdict === 'HFIL' ? 'Resurrect From HFIL' : 'Revive From Afterlife',
      description:
        player.yemmaVerdict === 'HFIL'
          ? 'The ONLY way out of HFIL! Resurrects your condemned soul directly back to the living world.'
          : 'Immediately resurrects you to the mortal world (skipping the 5-minute Afterlife wait) and removes Otherworld Spirit.',
      disabled: !player.isDead,
      disabledReason: 'Only Needed When Dead',
      highlight: player.isDead,
    },
    {
      id: 'YOUTH_18',
      title: 'Restore Youth (Age 18)',
      description: 'Resets biological age to 18 and unseals any age-locked transformations.',
    },
    {
      id: 'UNLOCK_SUPER_SAIYAN',
      title: 'Unlock Super Saiyan Awakening',
      description:
        'Break through genetic boundaries to unlock the Super Saiyan transformation via Dragon Balls.',
      disabled:
        (player.raceId !== 'saiyan' && player.raceId !== 'half_saiyan') ||
        player.canAccessSuperSaiyan,
      disabledReason: player.canAccessSuperSaiyan
        ? 'Super Saiyan Already Accessible'
        : 'Only for Saiyan / Half-Breed',
      highlight:
        (player.raceId === 'saiyan' || player.raceId === 'half_saiyan') &&
        !player.canAccessSuperSaiyan,
    },
    {
      id: 'SURGE_POWER',
      title: 'Unleash Limitless Potential',
      description:
        selectedSet === 'SUPER'
          ? '+65% Base PL, +140 all stats & +100 Form Mastery XP.'
          : selectedSet === 'BLACK_STAR'
          ? '+50% Base PL, +95 all stats & +75 Form Mastery XP.'
          : selectedSet === 'NAMEK'
          ? '+45% Base PL, +75 all stats & +60 Form Mastery XP.'
          : '+30% Base PL, +45 all stats & +40 Form Mastery XP.',
    },
    {
      id: 'FORTUNE_SENZU',
      title: 'Zeni & Senzu Blessing',
      description:
        selectedSet === 'SUPER'
          ? 'Grants 3,000,000 Zeni & 10 Senzu Beans.'
          : selectedSet === 'BLACK_STAR'
          ? 'Grants 1,250,000 Zeni & 8 Senzu Beans.'
          : selectedSet === 'NAMEK'
          ? 'Grants 750,000 Zeni & 6 Senzu Beans.'
          : 'Grants 250,000 Zeni & 4 Senzu Beans.',
    },
    {
      id: 'RESTORE_DESTROYED_PLANETS',
      title: 'Restore Destroyed Planets',
      description:
        (player.destroyedGalaxyPlanetIds?.length ?? 0) > 0
          ? `Brings back all ${player.destroyedGalaxyPlanetIds?.length ?? 0} destroyed planet${
              (player.destroyedGalaxyPlanetIds?.length ?? 0) > 1 ? 's' : ''
            } in the galaxy. Namekian Porunga, Black Star, or Super Shenron can fulfill this wish.`
          : 'Restores obliterated planets across the galaxy. Namekian (Porunga), Black Star, or Super Dragon Balls can grant this wish.',
      disabled:
        selectedSet === 'EARTH' || (player.destroyedGalaxyPlanetIds?.length ?? 0) === 0,
      disabledReason:
        selectedSet === 'EARTH' ? 'Namek, Black Star or Super Only' : 'No Destroyed Planets',
      highlight:
        selectedSet !== 'EARTH' && (player.destroyedGalaxyPlanetIds?.length ?? 0) > 0,
    },
    {
      id: 'RESET_POWER_LEVEL',
      title: 'Reset Power Level & Stats to 1,500',
      description:
        'Resets Base Power Level to 1,500 and resets all combat stats (Strength, Ki Control, Speed, Endurance & Max Ki) back to starting levels.',
    },
  ];

  const handleMakeWish = (wish: (typeof wishes)[number]) => {
    if (!canSummon) return;

    // Enforce Dragon Ball Wish Power Limits with exact in-app refusal popup (no balls consumed)
    if (
      selectedSet === 'EARTH' &&
      (wish.id === 'IMMORTALITY' || wish.id === 'GODHOOD')
    ) {
      soundEngine.playClick();
      setRefusalPopup({
        dragonName: 'Shenron (Earth Dragon Balls)',
        message: 'It is beyond the power of these Dragon Balls to grant such a wish.',
      });
      return;
    }

    if (selectedSet === 'NAMEK' && wish.id === 'GODHOOD') {
      soundEngine.playClick();
      setRefusalPopup({
        dragonName: 'Porunga (Namekian Dragon Balls)',
        message: 'Godhood is beyond the power of the Namekian Dragon Balls.',
      });
      return;
    }

    if (selectedSet === 'BLACK_STAR' && wish.id === 'GODHOOD') {
      soundEngine.playClick();
      setRefusalPopup({
        dragonName: 'Ultimate Shenron (Black Star Dragon Balls)',
        message: 'Even Ultimate Shenron cannot grant Divine Godhood — only Super Shenron holds that authority.',
      });
      return;
    }

    if (wish.id === 'REMOVE_IMMORTALITY' && player.raceId === 'god_of_destruction' && selectedSet !== 'SUPER') {
      soundEngine.playClick();
      setRefusalPopup({
        dragonName:
          selectedSet === 'EARTH'
            ? 'Shenron (Earth Dragon Balls)'
            : selectedSet === 'NAMEK'
            ? 'Porunga (Namekian Dragon Balls)'
            : 'Ultimate Shenron (Black Star Dragon Balls)',
        message:
          'A God of Destruction is an eternal divine being! Only the omnipotent Super Dragon Balls forged by Zalama possess the power to strip a Destroyer of their immortality!',
      });
      return;
    }

    soundEngine.playTransform();
    setSummoningWish(true);
    setActiveSummonVisual({
      meta: currentMeta,
      wishTitle: wish.title,
      wishDescription: wish.description,
    });
    onGrantWish(selectedSet, wish.id);
    window.setTimeout(() => setSummoningWish(false), 1400);
  };

  const handleFighterAscend = (
    fighterId: string,
    fighterName: string,
    target: FighterAscensionState,
    dragonType: 'NAMEK' | 'SUPER'
  ) => {
    if (!onAscendFighter) return;
    if (dragonType === 'NAMEK' && target === 'GODHOOD') {
      setRefusalPopup({
        dragonName: 'Porunga (Namekian Dragon Balls)',
        message: 'Godhood is beyond the power of the Namekian Dragon Balls.',
      });
      return;
    }
    soundEngine.playTransform();
    onAscendFighter(fighterId, fighterName, target, dragonType);
    setAscensionFeedback(
      `${fighterName} ascended to ${target === 'GODHOOD' ? 'Godhood' : 'Immortality'} via ${
        dragonType === 'SUPER' ? 'Super Shenron' : 'Namekian Porunga'
      }!`
    );
  };

  return (
    <div className="space-y-5">
      {/* Critical Alerts: Omega Shenron / Namekian Stone / Zalama Risk */}
      {player.omegaShenronActive && (
        <div className="rounded-2xl border border-rose-500/70 bg-rose-950/50 p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-rose-200">
                Omega Shenron Unleashed!{' '}
                {player.omegaShenronDoomEndsAt && (
                  <span className="font-mono-tabular text-white">
                    · Universe Ends in{' '}
                    {formatDurationClock(
                      Math.max(0, Math.ceil((player.omegaShenronDoomEndsAt - nowMs) / 1000))
                    )}
                  </span>
                )}
              </p>
              <p className="text-xs text-rose-100/90">
                Overusing Earth&apos;s Dragon Balls unleashed Omega Shenron in Saga Battles. Defeat him with Super Saiyan 4 (SSJ4) within 30 minutes or he will destroy the entire universe—forcing the Grand Priest to slay him and restore the universe with the Super Dragon Balls!
              </p>
            </div>
          </div>
        </div>
      )}

      {blackStarDoomActive && (
        <div className="rounded-2xl border border-rose-500/75 bg-rose-950/55 p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-rose-200">
                Black Star Crisis: {blackStarDoomPlanetLabel} Explodes in{' '}
                <span className="font-mono-tabular text-white">
                  {formatDurationClock(blackStarDoomSecLeft)}
                </span>{' '}
                (1 Year Limit)
              </p>
              <p className="text-xs text-rose-100/90">
                Recover all 7 Black Star Dragon Balls ({player.blackStarDragonBallsCollected?.length ?? 0}/7) via Galaxy Space Flights (guaranteed 1 ball per flight!) or planetary &amp; Dojo drills before time runs out, or {blackStarDoomPlanetLabel} will explode!
              </p>
            </div>
          </div>
        </div>
      )}

      {namekPermanentStone && (
        <div className="rounded-2xl border border-slate-600 bg-slate-900/90 p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Lock className="h-5 w-5 text-slate-300 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-slate-100">
                Namekian Dragon Balls Turned to Stone Permanently!
              </p>
              <p className="text-xs text-slate-300">
                Excessive Porunga wishes drained the Namekian spheres to lifeless stone. Gather all 7 Earth, Black Star, or Super Dragon Balls and wish &ldquo;Reactivate Namekian Dragon Balls&rdquo; to restore them.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Visual Eternal Dragon Summoning Stage */}
      <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#0B111E]">
        <div className="p-5 sm:p-6 border-b border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
              <Sparkles className="h-4 w-4" />
              Earth Shenron · Namek Porunga · Super Shenron · Black Star
            </span>
            <span
              className={`font-mono-tabular font-semibold ${
                exceedsZeno ? 'text-amber-300' : 'text-slate-300'
              }`}
            >
              {exceedsZeno
                ? `Scouter Exceeds Zeno (${formatPowerNumber(effectivePL)} > ${formatPowerNumber(
                    ZENO_BOSS_POWER_LEVEL
                  )})`
                : `Zeno Benchmark: ${formatPowerNumber(ZENO_BOSS_POWER_LEVEL)} PL`}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-2xl sm:text-3xl tracking-wide text-white [text-wrap:balance]">
              Dragon Balls &amp; Eternal Dragons
            </h2>
            <div className="flex flex-wrap items-center gap-1.5">
              {DRAGON_SETS.map((d) => {
                const active = selectedSet === d.type;
                const count =
                  d.type === 'EARTH'
                    ? player.dragonBallsCollected.length
                    : d.type === 'NAMEK'
                    ? player.namekDragonBallsCollected.length
                    : d.type === 'SUPER'
                    ? player.superDragonBallsCollected.length
                    : player.blackStarDragonBallsCollected?.length ?? 0;
                const isBlackStarBtn = d.type === 'BLACK_STAR';
                return (
                  <button
                    key={d.type}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedSet(d.type);
                    }}
                    className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                      active
                        ? isBlackStarBtn
                          ? 'bg-rose-600 text-white'
                          : 'bg-amber-500 text-slate-950'
                        : isBlackStarBtn && blackStarDoomActive
                        ? 'border border-rose-500/70 bg-rose-950/40 text-rose-200 hover:border-rose-400'
                        : 'border border-slate-700 bg-[#060A12] text-slate-200 hover:border-amber-400/60'
                    }`}
                  >
                    {`${d.shortTitle} (${count}/7)`}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Visual Dragon Showcase Backdrop */}
        <div className="relative aspect-[16/9] max-h-[200px] sm:max-h-[280px] lg:max-h-[320px] w-full overflow-hidden bg-[#050810]">
          {!failedImages[currentMeta.type] ? (
            <img
              src={currentMeta.imageSrc}
              alt={currentMeta.dragonName}
              referrerPolicy="no-referrer"
              onError={() =>
                setFailedImages((prev) => ({ ...prev, [currentMeta.type]: true }))
              }
              className={`h-full w-full object-cover object-center transition-all duration-700 ${
                selectedSet === 'BLACK_STAR'
                  ? canSummon
                    ? 'hue-rotate-[-115deg] saturate-150 opacity-100 scale-[1.02] brightness-110'
                    : 'hue-rotate-[-115deg] saturate-150 opacity-45 brightness-75'
                  : isCurrentSetStone
                  ? 'grayscale opacity-35 scale-100'
                  : canSummon
                  ? 'opacity-100 scale-[1.02] brightness-110'
                  : 'opacity-45 brightness-75'
              } ${summoningWish ? 'scale-105 brightness-125' : ''}`}
            />
          ) : (
            <DragonFallbackArt meta={currentMeta} />
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050810] via-[#050810]/30 to-transparent" />
          {summoningWish && (
            <div className="pointer-events-none absolute inset-0 bg-amber-400/25 animate-shenron-flash" />
          )}

          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-1">
              <p className={`text-xs font-bold tracking-wide ${currentMeta.accentText}`}>
                {currentMeta.dragonTitle}
                <span aria-hidden="true"> · </span>
                <span className="font-mono-tabular">
                  {isCurrentSetStone
                    ? selectedSet === 'NAMEK'
                      ? 'Turned to Stone Permanently'
                      : `Dormant Stone (${formatDurationClock(earthStoneSecLeft)})`
                    : canSummon
                    ? 'Eternal Dragon Awakened!'
                    : `${collectedBalls.length} / 7 Dragon Balls Collected`}
                </span>
              </p>
              <p className="text-sm sm:text-base font-medium text-white">
                {canSummon
                  ? `“${currentMeta.summonQuote}”`
                  : isCurrentSetStone
                  ? selectedSet === 'NAMEK'
                    ? 'Namekian spheres are permanently petrified — use Earth, Black Star, or Super Dragon Balls to reactivate them.'
                    : 'Earth’s spheres are turned to stone while Shenron rests.'
                  : selectedSet === 'BLACK_STAR'
                  ? blackStarDoomActive
                    ? `1-Year Countdown Active (${formatDurationClock(blackStarDoomSecLeft)})! Recover all 7 before ${blackStarDoomPlanetLabel} explodes.`
                    : `Fly across the Galaxy or train on outer worlds & Kami’s Lookout to collect all 7 Black Star spheres. Wishing puts ${currentTargetPlanetLabel} on a 1-year doom timer!`
                  : selectedSet === 'SUPER'
                  ? 'Travel across deep space in Galaxy Map to scan and discover Super Dragon Balls.'
                  : selectedSet === 'NAMEK'
                  ? 'Train on Planet Namek (Training Stage or Galaxy Map) to pick up Namekian Dragon Balls passively.'
                  : 'Complete training drills or Auto-Training on Earth to pick up Earth Dragon Balls passively.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7-Ball Tracker + Passive Collection + Overuse Meters */}
      <section className={`rounded-2xl border bg-[#0B111E] p-4 sm:p-6 space-y-4 ${currentMeta.borderColor}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h3 className={`font-display text-2xl tracking-wide ${currentMeta.accentText}`}>
              {currentMeta.dragonName}
            </h3>
            <p className="text-xs text-slate-400">{currentMeta.subtitle}</p>
          </div>

          <div className="rounded-xl border border-slate-800/80 bg-[#060A12] px-4 py-2 text-xs font-mono-tabular text-slate-300">
            {selectedSet === 'BLACK_STAR' ? (
              blackStarDoomActive ? (
                <span className="flex items-center gap-1.5 text-rose-300">
                  <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
                  {blackStarDoomPlanetLabel} Doom Timer:{' '}
                  <strong className="text-white">
                    {formatDurationClock(blackStarDoomSecLeft)}
                  </strong>
                </span>
              ) : (
                <span>
                  1-Year Planet Risk:{' '}
                  <strong className="text-rose-300">{currentTargetPlanetLabel}</strong>{' '}
                  · Wishes:{' '}
                  <strong className="text-slate-200">{player.blackStarWishesCount ?? 0}</strong>
                </span>
              )
            ) : selectedSet === 'EARTH' ? (
              <span>
                Negative Energy:{' '}
                <strong className={earthNegEnergy >= EARTH_DB_NEGATIVE_ENERGY_LIMIT - 1 ? 'text-rose-400' : 'text-amber-300'}>
                  {earthNegEnergy} / {EARTH_DB_NEGATIVE_ENERGY_LIMIT}
                </strong>{' '}
                · Stone Rest:{' '}
                <strong className="text-slate-200">
                  {player.earthDragonBallUses} / {EARTH_DRAGON_BALL_MAX_USES_BEFORE_STONE}
                </strong>
              </span>
            ) : selectedSet === 'NAMEK' ? (
              <span>
                Porunga Overuse:{' '}
                <strong className={namekUses >= NAMEK_DB_STONE_LIMIT - 1 ? 'text-rose-400' : 'text-teal-300'}>
                  {namekUses} / {NAMEK_DB_STONE_LIMIT}
                </strong>{' '}
                before Permanent Stone
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-rose-200">
                <Skull className="h-3.5 w-3.5 text-rose-400" />
                Zalama Overuse:{' '}
                <strong className="text-rose-300">
                  {superUses} / {SUPER_DB_ZALAMA_LIMIT}
                </strong>{' '}
                (Instant Death!)
              </span>
            )}
          </div>
        </div>

        {/* 7 Luminous Star Dragon Ball Orbs */}
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 sm:gap-2 max-w-2xl">
          {[1, 2, 3, 4, 5, 6, 7].map((star) => {
            const hasBall = collectedBalls.includes(star);
            return (
              <div
                key={star}
                className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-800/80 bg-[#060A12] p-2 sm:p-2.5"
              >
                <div className="scale-90 sm:scale-100">
                  <DragonBallOrb
                    star={star}
                    collected={hasBall}
                    isStone={isCurrentSetStone}
                    meta={currentMeta}
                    sizePx={44}
                  />
                </div>
                <span
                  className={`font-mono-tabular text-[10px] sm:text-[11px] font-bold ${
                    hasBall && !isCurrentSetStone
                      ? selectedSet === 'BLACK_STAR'
                        ? 'text-rose-300'
                        : 'text-amber-300'
                      : 'text-slate-500'
                  }`}
                >
                  {star}-Star
                </span>
              </div>
            );
          })}
        </div>

        {/* Discovery Source Guidance */}
        <div className="rounded-xl border border-slate-800/80 bg-[#060A12] px-4 py-3 text-xs text-slate-300">
          {selectedSet === 'BLACK_STAR' ? (
            <span>
              <strong className="text-rose-300">Black Star Recovery Rule:</strong> Gather Black Star Dragon Balls via <strong>Galaxy Space Flights</strong>, planetary training, or <strong>Kami’s Lookout</strong> drills. Once used, you have <strong>1 year (10:00)</strong> to recover all 7 (every Space Flight guarantees 1 ball during the countdown!) or <strong>{blackStarDoomActive ? blackStarDoomPlanetLabel : currentTargetPlanetLabel}</strong> explodes!
            </span>
          ) : selectedSet === 'SUPER' ? (
            <span>
              <strong className="text-amber-300">Space Travel Discovery:</strong> Super Dragon Balls can ONLY be discovered while flying between planets in the{' '}
              <strong>Galaxy Map</strong> Starship Flight Deck. Overusing Super Shenron ({SUPER_DB_ZALAMA_LIMIT} wishes) summons <strong>Zalama</strong>, who kills you outright even with Godhood or Immortality!
            </span>
          ) : selectedSet === 'NAMEK' ? (
            <span>
              <strong className="text-teal-300">Passive Training Discovery:</strong> Namekian Dragon Balls drop while training on <strong>Planet Namek</strong> (Training Stage or Galaxy Map). Overuse ({NAMEK_DB_STONE_LIMIT} wishes) turns them to stone permanently until reactivated by Earth, Black Star, or Super Dragon Balls.
            </span>
          ) : (
            <span>
              <strong className="text-emerald-300">Passive Training Discovery:</strong> Earth Dragon Balls drop naturally while you train in the Dojo or Earth stages. Overusing Earth&apos;s Dragon Balls builds Negative Energy and releases <strong>Omega Shenron</strong> (SSJ4 required to defeat him).
            </span>
          )}
        </div>
      </section>

      {/* Rival Fighters Hunt & Visual Control Arena (Earth + Namek + Bulma's Wishes) */}
      {onAdvanceDragonBallHunt && onTriggerCustomRivalClash && onResolveRivalPlayerFight && (
        <DragonBallRivalryArena
          player={player}
          selectedArenaSet={rivalryArenaSet}
          onChangeArenaSet={setRivalryArenaSet}
          rivalry={player.dragonBallRivalry ?? createInitialDragonBallRivalryState()}
          latestClash={latestRivalClash}
          onAdvanceHunt={onAdvanceDragonBallHunt}
          onTriggerCustomClash={onTriggerCustomRivalClash}
          onResolvePlayerFight={onResolveRivalPlayerFight}
        />
      )}

      {/* Wishes Grid */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="space-y-0.5">
            <h3 className="font-display text-xl tracking-wide text-white">
              Speak Your Wish to{' '}
              {selectedSet === 'EARTH'
                ? 'Shenron'
                : selectedSet === 'NAMEK'
                ? 'Porunga'
                : selectedSet === 'BLACK_STAR'
                ? 'Ultimate Shenron'
                : 'Super Shenron'}
            </h3>
            <p className="text-[11px] text-slate-400">
              {selectedSet === 'BLACK_STAR'
                ? `Warning: Wishing with Ultimate Shenron scatters the Black Star Dragon Balls and gives you 1 year (10:00) to recover all 7 before ${currentTargetPlanetLabel} explodes!`
                : 'Only Super Dragon Balls grant Godhood. Namekian & Black Star Dragon Balls can grant Immortality (not Godhood). Earth Dragon Balls cannot grant Immortality or Godhood.'}
            </p>
          </div>
          <p className="text-xs text-slate-400">
            {canSummon
              ? 'All 7 Dragon Balls are shining — choose any wish below!'
              : isCurrentSetStone
              ? selectedSet === 'NAMEK'
                ? 'Namekian Dragon Balls are permanently stone.'
                : `Earth Dragon Balls are stone for ${formatDurationClock(earthStoneSecLeft)}.`
              : `Collect all 7 ${
                  selectedSet === 'EARTH'
                    ? 'Earth'
                    : selectedSet === 'NAMEK'
                    ? 'Namekian'
                    : selectedSet === 'BLACK_STAR'
                    ? 'Black Star'
                    : 'Super'
                } Dragon Balls to grant a wish.`}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {wishes.map((w) => {
            const disabled = !canSummon || Boolean(w.disabled);
            return (
              <article
                key={w.id}
                className={`flex flex-col justify-between rounded-xl border p-4 sm:p-5 space-y-3 transition-colors ${
                  w.highlight
                    ? 'border-amber-400/70 bg-[#111A2E]'
                    : 'border-slate-800/80 bg-[#0B111E]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4
                      className={`font-display text-xl tracking-wide ${
                        w.highlight ? 'text-amber-300' : 'text-white'
                      }`}
                    >
                      {w.title}
                    </h4>
                    {w.id === 'STRONGER_THAN_ZENO' && (
                      <Crown className="h-4 w-4 text-amber-400 shrink-0" />
                    )}
                    {w.id === 'RESET_POWER_LEVEL' && (
                      <RotateCcw className="h-4 w-4 text-slate-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{w.description}</p>
                </div>

                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => handleMakeWish(w)}
                  className={`w-full rounded-lg px-4 py-2.5 text-xs font-bold transition-all ${
                    !disabled
                      ? selectedSet === 'BLACK_STAR'
                        ? 'bg-rose-600 text-white hover:bg-rose-500 active:scale-[0.98]'
                        : w.highlight
                        ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 active:scale-[0.98]'
                        : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 active:scale-[0.98]'
                      : 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {w.disabled && w.disabledReason
                    ? w.disabledReason
                    : canSummon
                    ? `Summon & Grant: ${w.title}`
                    : 'Requires 7 Dragon Balls'}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Other Fighters: Canonical Divine Beings + Saga Battle Arena Bosses + Immortal / Godhood Ascension */}
      <section className="rounded-2xl border border-slate-800/80 bg-[#0B111E] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl tracking-wide text-white">
              Saga Battle Arena Fighters &amp; Divine Ascension (Super Dragon Balls)
            </h3>
            <p className="text-xs text-slate-400">
              Beerus, Whis, Grand Priest, and Grand Zeno hold fixed canonical statuses. You can use the Super Dragon Balls to grant Immortality or Godhood to any Saga Battle Arena fighter (or relinquish them back to mortal status).
            </p>
          </div>
          {ascensionFeedback && (
            <span className="text-xs font-semibold text-amber-300">{ascensionFeedback}</span>
          )}
        </div>

        {/* Canonical Immutable Divine Roster */}
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {CANONICAL_DIVINE_CHARACTERS.map((char) => (
            <div
              key={char.id}
              className="rounded-xl border border-amber-500/35 bg-[#060A12] p-3.5 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white">{char.name}</span>
                <span
                  className={`font-mono-tabular text-[11px] font-bold whitespace-nowrap ${
                    char.status === 'GODHOOD' ? 'text-amber-300' : 'text-cyan-300'
                  }`}
                >
                  {char.status === 'GODHOOD' ? 'God' : 'Immortal'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">{char.role}</p>
              <p className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                <Shield className="h-3 w-3 text-slate-400" />
                Canonical Status Locked
              </p>
            </div>
          ))}
        </div>

        {/* Saga Battle Arena Bosses & Allies Ascendable via Super Dragon Balls */}
        {onAscendFighter && (
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 pt-1">
            {[
              ...mortalRoster,
              ...SAGA_BOSSES.filter((b) => !IMMUTABLE_DIVINE_CHARACTER_IDS.has(b.id)).map((b) => ({
                id: `boss_${b.id}`,
                name: b.name,
                role: b.title || b.saga,
              })),
            ].map((fighter) => {
              const status: FighterAscensionState =
                player.fighterAscensions?.[fighter.id] ?? 'MORTAL';
              return (
                <div
                  key={fighter.id}
                  className="rounded-xl border border-slate-800/80 bg-[#060A12] p-3.5 flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{fighter.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{fighter.role}</p>
                    </div>
                    <span
                      className={`font-mono-tabular text-[11px] font-bold whitespace-nowrap ${
                        status === 'GODHOOD'
                          ? 'text-amber-300'
                          : status === 'IMMORTAL'
                          ? 'text-teal-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {status === 'GODHOOD'
                        ? 'God'
                        : status === 'IMMORTAL'
                        ? 'Immortal'
                        : 'Mortal'}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {status === 'MORTAL' ? (
                      <>
                        <button
                          type="button"
                          disabled={!namekReady && !superReady}
                          onClick={() =>
                            handleFighterAscend(
                              fighter.id,
                              fighter.name,
                              'IMMORTAL',
                              namekReady ? 'NAMEK' : 'SUPER'
                            )
                          }
                          className="flex-1 rounded-lg border border-teal-500/40 bg-teal-500/15 px-2.5 py-1.5 text-[11px] font-bold text-teal-200 hover:bg-teal-500/25 disabled:opacity-40 disabled:cursor-not-allowed transition-all whitespace-nowrap"
                        >
                          Grant Immortal ({namekReady ? 'Porunga' : 'Super'})
                        </button>
                        <button
                          type="button"
                          disabled={!superReady}
                          onClick={() =>
                            handleFighterAscend(
                              fighter.id,
                              fighter.name,
                              'GODHOOD',
                              'SUPER'
                            )
                          }
                          className="flex-1 rounded-lg border border-amber-500/45 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-bold text-amber-200 hover:bg-amber-500/25 disabled:opacity-40 disabled:cursor-not-allowed transition-all whitespace-nowrap"
                        >
                          Grant Godhood (Super)
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={!superReady}
                        onClick={() =>
                          handleFighterAscend(
                            fighter.id,
                            fighter.name,
                            'MORTAL',
                            'SUPER'
                          )
                        }
                        className="w-full rounded-lg border border-rose-500/50 bg-rose-500/15 px-2.5 py-1.5 text-[11px] font-bold text-rose-200 hover:bg-rose-500/25 disabled:opacity-40 disabled:cursor-not-allowed transition-all whitespace-nowrap"
                      >
                        Relinquish {status === 'GODHOOD' ? 'Godhood' : 'Immortality'} (Super DB)
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Wish History */}
      {player.wishHistory.length > 0 && (
        <section className="rounded-2xl border border-slate-800/80 bg-[#0B111E] p-5 sm:p-6 space-y-3">
          <h3 className="font-display text-xl tracking-wide text-white">Wish Chronicle</h3>
          <div className="space-y-2">
            {player.wishHistory.slice(0, 6).map((entry, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-[#060A12] px-4 py-2.5 text-xs"
              >
                <div>
                  <span className="font-semibold text-amber-300">{entry.wishTitle}</span>
                  <span className="text-slate-400"> · {entry.outcomeSummary}</span>
                </div>
                <span className="font-mono-tabular text-[11px] text-slate-500">
                  {entry.dragonType}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Refusal Dialog for Impossible Wishes */}
      {refusalPopup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dragon-refusal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div className="animate-panel-reveal w-full max-w-md rounded-2xl border border-rose-500/60 bg-[#0B111E] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-rose-300">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <h3
                  id="dragon-refusal-title"
                  className="font-display text-2xl tracking-wide text-white"
                >
                  Wish Refused
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close refusal popup"
                onClick={() => setRefusalPopup(null)}
                className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs font-semibold text-amber-300">{refusalPopup.dragonName}</p>
            <p className="text-sm font-medium text-slate-100 leading-relaxed">
              &ldquo;{refusalPopup.message}&rdquo;
            </p>
            <p className="text-xs text-slate-400">
              Your 7 Dragon Balls remain intact so you may choose another wish.
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setRefusalPopup(null);
                }}
                className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 active:scale-[0.98] transition-all"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Visual Dragon Summon Modal When Dragon Balls Are Used */}
      {activeSummonVisual && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dragon-summon-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            className={`animate-panel-reveal relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border bg-[#0B111E] shadow-2xl ${activeSummonVisual.meta.borderColor}`}
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#060A12]">
              {!failedImages[activeSummonVisual.meta.type] ? (
                <img
                  src={activeSummonVisual.meta.imageSrc}
                  alt={activeSummonVisual.meta.dragonName}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [activeSummonVisual.meta.type]: true,
                    }))
                  }
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <DragonFallbackArt meta={activeSummonVisual.meta} />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B111E] via-transparent to-black/30" />

              <button
                type="button"
                aria-label="Close dragon summon"
                onClick={() => setActiveSummonVisual(null)}
                className="absolute right-3 top-3 rounded-lg border border-slate-700 bg-slate-950/80 p-2 text-slate-200 hover:bg-slate-800 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="pointer-events-none absolute inset-x-0 bottom-3 flex items-center justify-center gap-2 sm:gap-3 px-4">
                {[1, 2, 3, 4, 5, 6, 7].map((star) => (
                  <DragonBallOrb
                    key={star}
                    star={star}
                    collected={true}
                    isStone={false}
                    meta={activeSummonVisual.meta}
                    sizePx={34}
                  />
                ))}
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="space-y-1.5">
                <p className={`text-xs font-bold ${activeSummonVisual.meta.accentText}`}>
                  {activeSummonVisual.meta.dragonName} · Wish Fulfilled
                </p>
                <h3
                  id="dragon-summon-title"
                  className="font-display text-2xl sm:text-3xl tracking-wide text-white"
                >
                  {activeSummonVisual.wishTitle}
                </h3>
                <p className="text-sm text-amber-200 font-medium">
                  “{activeSummonVisual.meta.grantQuote}”
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {activeSummonVisual.wishDescription}
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveSummonVisual(null);
                  }}
                  className="rounded-lg bg-amber-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 active:scale-[0.98] transition-all whitespace-nowrap"
                >
                  Continue
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
