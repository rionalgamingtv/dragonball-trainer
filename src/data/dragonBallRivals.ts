import {
  BulmaVanityState,
  BulmaWishEntry,
  BulmaWishId,
  DragonBallFightRecord,
  DragonBallRivalHunter,
  DragonBallRivalryState,
  SagaBoss,
} from '../types/game';

export const EARTH_HUNTER_TEMPLATES: Array<
  Omit<DragonBallRivalHunter, 'heldBalls' | 'wins' | 'losses' | 'lastAction'>
> = [
  {
    id: 'bulma',
    name: 'Bulma Briefs',
    title: 'Dragon Radar Genius',
    spriteBossId: 'bulma',
    dragonSet: 'EARTH',
    powerLevel: 180,
    auraColor: '#22D3EE',
    specialAttack: 'Capsule Stun Blaster',
  },
  {
    id: 'earth_vegeta',
    name: 'Vegeta',
    title: 'Saiyan Prince Hunter',
    spriteBossId: 'wt_vegeta',
    dragonSet: 'EARTH',
    powerLevel: 95000,
    auraColor: '#FACC15',
    specialAttack: 'Final Flash',
  },
  {
    id: 'earth_goku',
    name: 'Son Goku',
    title: 'Earth’s Saiyan Challenger',
    spriteBossId: 'wt_goku',
    dragonSet: 'EARTH',
    powerLevel: 120000,
    auraColor: '#38BDF8',
    specialAttack: 'Super Kamehameha',
  },
  {
    id: 'earth_piccolo',
    name: 'Piccolo',
    title: 'Namekian Tactician',
    spriteBossId: 'wt_piccolo',
    dragonSet: 'EARTH',
    powerLevel: 65000,
    auraColor: '#4ADE80',
    specialAttack: 'Special Beam Cannon',
  },
  {
    id: 'earth_krillin',
    name: 'Krillin',
    title: 'Kame House Veteran',
    spriteBossId: 'wt_krillin',
    dragonSet: 'EARTH',
    powerLevel: 22000,
    auraColor: '#F97316',
    specialAttack: 'Destructo Disc',
  },
  {
    id: 'earth_android18',
    name: 'Android 18',
    title: 'Infinite Energy Raider',
    spriteBossId: 'wt_android18',
    dragonSet: 'EARTH',
    powerLevel: 85000,
    auraColor: '#EC4899',
    specialAttack: 'Infinity Bullet',
  },
];

export const NAMEK_HUNTER_TEMPLATES: Array<
  Omit<DragonBallRivalHunter, 'heldBalls' | 'wins' | 'losses' | 'lastAction'>
> = [
  {
    id: 'namek_frieza',
    name: 'Emperor Frieza',
    title: 'Tyrant Seeking Immortality',
    spriteBossId: 'frieza_final',
    dragonSet: 'NAMEK',
    powerLevel: 530000,
    auraColor: '#C084FC',
    specialAttack: 'Death Ball',
  },
  {
    id: 'namek_vegeta',
    name: 'Vegeta (Namek)',
    title: 'Rogue Ball Raider',
    spriteBossId: 'vegeta',
    dragonSet: 'NAMEK',
    powerLevel: 250000,
    auraColor: '#3B82F6',
    specialAttack: 'Galick Gun',
  },
  {
    id: 'namek_ginyu',
    name: 'Captain Ginyu',
    title: 'Ginyu Force Commander',
    spriteBossId: 'ginyu',
    dragonSet: 'NAMEK',
    powerLevel: 120000,
    auraColor: '#A855F7',
    specialAttack: 'Milky Cannon',
  },
  {
    id: 'namek_piccolo',
    name: 'Piccolo (Namek)',
    title: 'Fused Namekian Defender',
    spriteBossId: 'piccolo_jr',
    dragonSet: 'NAMEK',
    powerLevel: 280000,
    auraColor: '#22C55E',
    specialAttack: 'Light Grenade',
  },
  {
    id: 'namek_jeice',
    name: 'Jeice',
    title: 'Red Magma Scout',
    spriteBossId: 'jeice',
    dragonSet: 'NAMEK',
    powerLevel: 42000,
    auraColor: '#EF4444',
    specialAttack: 'Crusher Ball',
  },
  {
    id: 'namek_goku',
    name: 'Son Goku (Namek)',
    title: 'Super Saiyan Awakening',
    spriteBossId: 'wt_goku',
    dragonSet: 'NAMEK',
    powerLevel: 480000,
    auraColor: '#FDE047',
    specialAttack: 'Kaioken x20 Kamehameha',
  },
];

export const BULMA_RIDICULOUS_WISHES: Array<{
  wishId: BulmaWishId;
  wishTitle: string;
  quote: string;
}> = [
  {
    wishId: 'DE_AGE',
    wishTitle: 'Shave 5 Years Off My Age!',
    quote:
      '“Shenron, wipe another five years off my face! Tell Chi-Chi I look fresh out of Capsule High!”',
  },
  {
    wishId: 'BIGGER_CAKE',
    wishTitle: 'Give Me a Bigger, Rounder Cake!',
    quote:
      '“Okay Eternal Dragon, sculpt this booty! I want a thicker, perkier cake that makes Vegeta forget to train!”',
  },
  {
    wishId: 'FIRMER_BOOBS',
    wishTitle: 'Make My Boobs Firmer & Perkier!',
    quote:
      '“Gravity chamber who? Shenron, lift and firm the girls permanently — zero sagging, pure magic!”',
  },
  {
    wishId: 'GLOW_UP',
    wishTitle: 'Full Youth + Thicker Cake + Firmer Chest!',
    quote:
      '“Why pick one vanity wish when you’re a billionaire genius? Younger glow, bigger cake, firmer rack — DO IT, SHENRON!”',
  },
  {
    wishId: 'RESTORE_CAKE',
    wishTitle: 'Restore Cake to Normal (Stop Looking Freakish!)',
    quote:
      '“Okay Shenron, hold up! It got way too gigantic and freakish! Deflate my cake back to natural athletic proportions before Vegeta or Chi-Chi laugh at me!”',
  },
  {
    wishId: 'SHENRON_REFUSES',
    wishTitle: 'Shenron Refuses Bulma’s Vanity Wishes!',
    quote:
      '“ENOUGH, WOMAN! I am the Eternal Dragon of Earth, not your personal cosmetic plastic surgeon! You have abused my cosmic powers for pure vanity too many times! YOUR WISH IS REFUSED!”',
  },
];

export function hunterToSagaBoss(hunter: DragonBallRivalHunter): SagaBoss {
  const scaledAtk = Math.max(35, Math.round(Math.pow(hunter.powerLevel, 0.48) * 3.8));
  return {
    id: hunter.spriteBossId,
    name: hunter.name,
    title: hunter.title,
    saga: hunter.dragonSet === 'NAMEK' ? 'Namek Saga' : 'Earth Saga',
    era: 'DBZ',
    powerLevel: hunter.powerLevel,
    maxHp: Math.max(450, Math.round(Math.pow(hunter.powerLevel, 0.54) * 28)),
    attack: scaledAtk,
    defense: Math.round(scaledAtk * 0.6),
    speed: Math.round(scaledAtk * 0.8),
    rewardPowerBoost: Math.max(250, Math.round(Math.sqrt(hunter.powerLevel) * 8)),
    rewardZeni: Math.max(1500, Math.round(Math.sqrt(hunter.powerLevel) * 18)),
    rewardSenzu: 1,
    auraColor: hunter.auraColor,
    specialAttack: hunter.specialAttack,
    taunt: `Hand over those Dragon Balls now!`,
    imageSrc: '',
    imageFilter: '',
    description: `${hunter.title} · Competing for ${
      hunter.dragonSet === 'EARTH' ? 'Earth' : 'Namekian'
    } Dragon Balls`,
  };
}

export function createInitialBulmaState(): BulmaVanityState {
  return {
    apparentAge: 38,
    cakeLevel: 0,
    firmChestLevel: 0,
    wishesMade: 0,
    lastWishTitle: null,
    lastWishQuote: null,
    wishLog: [],
  };
}

export function createInitialDragonBallRivalryState(): DragonBallRivalryState {
  return {
    earthHunters: EARTH_HUNTER_TEMPLATES.map((tpl, idx) => ({
      ...tpl,
      heldBalls: idx === 0 ? [1, 4] : idx === 1 ? [2] : idx === 3 ? [6] : [],
      wins: 0,
      losses: 0,
      lastAction:
        idx === 0
          ? 'Scanning Earth with her Capsule Dragon Radar (2 balls spotted!)'
          : idx === 1
          ? 'Patrolling West City skies with 1 Dragon Ball'
          : idx === 3
          ? 'Guarding a 6-Star sphere in the Wastelands'
          : 'Searching continents for Dragon Ball signals',
    })),
    namekHunters: NAMEK_HUNTER_TEMPLATES.map((tpl, idx) => ({
      ...tpl,
      heldBalls: idx === 0 ? [3, 5] : idx === 1 ? [1] : idx === 2 ? [7] : [],
      wins: 0,
      losses: 0,
      lastAction:
        idx === 0
          ? 'Securing Namekian villages with 2 Dragon Balls'
          : idx === 1
          ? 'Ambushing scouts with the 1-Star ball hidden'
          : idx === 2
          ? 'Posing with the 7-Star Namekian sphere'
          : 'Flying over Namekian islands',
    })),
    earthControllerId: 'bulma',
    namekControllerId: 'namek_frieza',
    bulma: createInitialBulmaState(),
    recentFights: [],
    lastHuntTickAt: Date.now(),
  };
}

export function sanitizeDragonBallRivalryState(
  raw: unknown
): DragonBallRivalryState {
  const fallback = createInitialDragonBallRivalryState();
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Partial<DragonBallRivalryState>;

  const sanitizeHunters = (
    list: unknown,
    templates: typeof EARTH_HUNTER_TEMPLATES
  ): DragonBallRivalHunter[] => {
    const arr = Array.isArray(list) ? list : [];
    const seenStars = new Set<number>();
    return templates.map((tpl) => {
      const match = arr.find(
        (item): item is DragonBallRivalHunter =>
          Boolean(item) &&
          typeof item === 'object' &&
          (item as DragonBallRivalHunter).id === tpl.id
      );
      const rawBalls = Array.isArray(match?.heldBalls)
        ? match.heldBalls.filter(
            (n): n is number =>
              typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 7
          )
        : [];
      const uniqueBalls: number[] = [];
      for (const b of rawBalls) {
        if (!seenStars.has(b)) {
          seenStars.add(b);
          uniqueBalls.push(b);
        }
      }
      uniqueBalls.sort((a, b) => a - b);
      return {
        ...tpl,
        powerLevel:
          typeof match?.powerLevel === 'number' &&
          Number.isFinite(match.powerLevel) &&
          match.powerLevel > 0
            ? match.powerLevel
            : tpl.powerLevel,
        heldBalls: uniqueBalls,
        wins:
          typeof match?.wins === 'number' && Number.isFinite(match.wins)
            ? Math.max(0, Math.round(match.wins))
            : 0,
        losses:
          typeof match?.losses === 'number' && Number.isFinite(match.losses)
            ? Math.max(0, Math.round(match.losses))
            : 0,
        lastAction:
          typeof match?.lastAction === 'string' && match.lastAction.trim().length > 0
            ? match.lastAction
            : 'Scanning for Dragon Balls',
      };
    });
  };

  const earthHunters = sanitizeHunters(obj.earthHunters, EARTH_HUNTER_TEMPLATES);
  const namekHunters = sanitizeHunters(obj.namekHunters, NAMEK_HUNTER_TEMPLATES);

  const validEarthIds = new Set(['PLAYER', ...earthHunters.map((h) => h.id)]);
  const validNamekIds = new Set(['PLAYER', ...namekHunters.map((h) => h.id)]);

  const rawBulma = obj.bulma as Partial<BulmaVanityState> | undefined;
  const bulma: BulmaVanityState = {
    apparentAge:
      typeof rawBulma?.apparentAge === 'number' && Number.isFinite(rawBulma.apparentAge)
        ? Math.max(18, Math.min(45, Math.round(rawBulma.apparentAge)))
        : 38,
    cakeLevel:
      typeof rawBulma?.cakeLevel === 'number' && Number.isFinite(rawBulma.cakeLevel)
        ? Math.max(0, Math.min(5, Math.round(rawBulma.cakeLevel)))
        : 0,
    firmChestLevel:
      typeof rawBulma?.firmChestLevel === 'number' &&
      Number.isFinite(rawBulma.firmChestLevel)
        ? Math.max(0, Math.min(5, Math.round(rawBulma.firmChestLevel)))
        : 0,
    wishesMade:
      typeof rawBulma?.wishesMade === 'number' && Number.isFinite(rawBulma.wishesMade)
        ? Math.max(0, Math.round(rawBulma.wishesMade))
        : 0,
    lastWishTitle:
      typeof rawBulma?.lastWishTitle === 'string' ? rawBulma.lastWishTitle : null,
    lastWishQuote:
      typeof rawBulma?.lastWishQuote === 'string' ? rawBulma.lastWishQuote : null,
    wishLog: Array.isArray(rawBulma?.wishLog)
      ? rawBulma.wishLog.slice(0, 15)
      : [],
  };

  return {
    earthHunters,
    namekHunters,
    earthControllerId:
      typeof obj.earthControllerId === 'string' && validEarthIds.has(obj.earthControllerId)
        ? obj.earthControllerId
        : 'bulma',
    namekControllerId:
      typeof obj.namekControllerId === 'string' && validNamekIds.has(obj.namekControllerId)
        ? obj.namekControllerId
        : 'namek_frieza',
    bulma,
    recentFights: Array.isArray(obj.recentFights)
      ? (obj.recentFights as DragonBallFightRecord[]).slice(0, 12)
      : [],
    lastHuntTickAt:
      typeof obj.lastHuntTickAt === 'number' && Number.isFinite(obj.lastHuntTickAt)
        ? obj.lastHuntTickAt
        : Date.now(),
  };
}

export interface VisualClashExchange {
  stepIndex: number;
  attackerSide: 'LEFT' | 'RIGHT';
  attackType: 'MELEE' | 'BEAM';
  moveName: string;
  damage: number;
  leftHpPctAfter: number;
  rightHpPctAfter: number;
  headline: string;
}

export interface GeneratedRivalClash {
  dragonSet: 'EARTH' | 'NAMEK';
  leftFighter: DragonBallRivalHunter;
  rightFighter: DragonBallRivalHunter;
  winnerId: string;
  loserId: string;
  ballsTransferred: number[];
  exchanges: VisualClashExchange[];
  summary: string;
  record: DragonBallFightRecord;
}

export function buildRivalVisualClash(
  fighterA: DragonBallRivalHunter,
  fighterB: DragonBallRivalHunter,
  dragonSet: 'EARTH' | 'NAMEK',
  forceWinnerId?: string
): GeneratedRivalClash {
  // Determine combat winner weighted by Power Level (with Bulma Capsule Tech stunt bonus!)
  const effectiveA =
    fighterA.id === 'bulma'
      ? fighterA.powerLevel * (Math.random() < 0.34 ? 1400 : 1)
      : fighterA.powerLevel * (0.78 + Math.random() * 0.45);
  const effectiveB =
    fighterB.id === 'bulma'
      ? fighterB.powerLevel * (Math.random() < 0.34 ? 1400 : 1)
      : fighterB.powerLevel * (0.78 + Math.random() * 0.45);

  const aWins = forceWinnerId
    ? forceWinnerId === fighterA.id
    : effectiveA >= effectiveB;
  const winner = aWins ? fighterA : fighterB;
  const loser = aWins ? fighterB : fighterA;

  // Transfer 1-2 balls from loser if loser holds any; otherwise winner steals 1 if possible or asserts territory control
  const ballsTransferred =
    loser.heldBalls.length > 0
      ? loser.heldBalls.slice(0, loser.heldBalls.length >= 3 ? 2 : 1)
      : [];

  let leftHp = 100;
  let rightHp = 100;
  const exchanges: VisualClashExchange[] = [
    {
      stepIndex: 0,
      attackerSide: 'LEFT',
      attackType: 'MELEE',
      moveName: fighterA.id === 'bulma' ? 'Capsule Shock Baton' : 'Meteor Dash Strike',
      damage: aWins ? 34 : 24,
      leftHpPctAfter: 100,
      rightHpPctAfter: aWins ? 66 : 76,
      headline: `${fighterA.name} lunges first with a fierce blitz!`,
    },
    {
      stepIndex: 1,
      attackerSide: 'RIGHT',
      attackType: 'BEAM',
      moveName: fighterB.specialAttack,
      damage: aWins ? 26 : 42,
      leftHpPctAfter: aWins ? 74 : 58,
      rightHpPctAfter: aWins ? 66 : 76,
      headline: `${fighterB.name} fires back with ${fighterB.specialAttack}!`,
    },
    {
      stepIndex: 2,
      attackerSide: aWins ? 'LEFT' : 'RIGHT',
      attackType: 'BEAM',
      moveName: winner.specialAttack,
      damage: 68,
      leftHpPctAfter: aWins ? 74 : 0,
      rightHpPctAfter: aWins ? 0 : 76,
      headline:
        winner.id === 'bulma'
          ? `Bulma fires a Capsule Stun Blaster & snatches the Dragon Radar signal!`
          : `${winner.name} finishes ${loser.name} with ${winner.specialAttack}!`,
    },
  ];
  leftHp = exchanges[exchanges.length - 1].leftHpPctAfter;
  rightHp = exchanges[exchanges.length - 1].rightHpPctAfter;
  void leftHp;
  void rightHp;

  const ballTxt =
    ballsTransferred.length > 0
      ? `seized the ${ballsTransferred.map((b) => `${b}-Star`).join(' & ')} Dragon Ball${
          ballsTransferred.length > 1 ? 's' : ''
        }`
      : `secured ${dragonSet === 'EARTH' ? 'Earth' : 'Namek'} Dragon Ball supremacy`;

  const summary = `${winner.name} defeated ${loser.name} and ${ballTxt}!`;

  const record: DragonBallFightRecord = {
    id: `clash-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    dragonSet,
    attackerId: fighterA.id,
    attackerName: fighterA.name,
    defenderId: fighterB.id,
    defenderName: fighterB.name,
    winnerId: winner.id,
    winnerName: winner.name,
    ballsWon: ballsTransferred,
    summary,
    timestamp: new Date().toLocaleTimeString(),
  };

  return {
    dragonSet,
    leftFighter: fighterA,
    rightFighter: fighterB,
    winnerId: winner.id,
    loserId: loser.id,
    ballsTransferred,
    exchanges,
    summary,
    record,
  };
}

export function pickBulmaRidiculousWish(bulma: BulmaVanityState): BulmaWishEntry {
  // If Bulma has used the Dragon Balls too much (7 or more wishes), Shenron refuses!
  if (bulma.wishesMade >= 7) {
    const refuseEntry = BULMA_RIDICULOUS_WISHES.find((w) => w.wishId === 'SHENRON_REFUSES')!;
    return {
      ...refuseEntry,
      grantedAt: new Date().toLocaleTimeString(),
    };
  }

  // If her cake level is freakish (>= 3), high chance she wishes to restore it to normal
  if (bulma.cakeLevel >= 3 && Math.random() < 0.65) {
    const restoreEntry = BULMA_RIDICULOUS_WISHES.find((w) => w.wishId === 'RESTORE_CAKE')!;
    return {
      ...restoreEntry,
      grantedAt: new Date().toLocaleTimeString(),
    };
  }

  const candidates = BULMA_RIDICULOUS_WISHES.filter((w) => {
    if (w.wishId === 'SHENRON_REFUSES') return false;
    if (w.wishId === 'RESTORE_CAKE') return bulma.cakeLevel >= 2;
    if (w.wishId === 'DE_AGE' && bulma.apparentAge <= 18) return false;
    if (w.wishId === 'BIGGER_CAKE' && bulma.cakeLevel >= 4) return false;
    if (w.wishId === 'FIRMER_BOOBS' && bulma.firmChestLevel >= 5) return false;
    return true;
  });
  const pool =
    candidates.length > 0
      ? candidates
      : BULMA_RIDICULOUS_WISHES.filter((w) => w.wishId !== 'SHENRON_REFUSES');
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  return {
    ...chosen,
    grantedAt: new Date().toLocaleTimeString(),
  };
}

export function applyBulmaWishToState(
  bulma: BulmaVanityState,
  entry: BulmaWishEntry
): BulmaVanityState {
  let apparentAge = bulma.apparentAge;
  let cakeLevel = bulma.cakeLevel;
  let firmChestLevel = bulma.firmChestLevel;

  if (entry.wishId === 'SHENRON_REFUSES') {
    // Shenron refuses; no vanity alterations granted!
    return {
      apparentAge,
      cakeLevel,
      firmChestLevel,
      wishesMade: bulma.wishesMade + 1,
      lastWishTitle: entry.wishTitle,
      lastWishQuote: entry.quote,
      wishLog: [entry, ...bulma.wishLog].slice(0, 15),
    };
  }

  if (entry.wishId === 'RESTORE_CAKE') {
    // Reset cake to normal natural proportions (level 1) so it doesn't look freakish
    cakeLevel = 1;
  } else if (entry.wishId === 'DE_AGE') {
    apparentAge = Math.max(18, apparentAge - 5);
  } else if (entry.wishId === 'BIGGER_CAKE') {
    cakeLevel = Math.min(5, cakeLevel + 1);
  } else if (entry.wishId === 'FIRMER_BOOBS') {
    firmChestLevel = Math.min(5, firmChestLevel + 1);
  } else {
    apparentAge = Math.max(18, apparentAge - 3);
    cakeLevel = Math.min(5, cakeLevel + 1);
    firmChestLevel = Math.min(5, firmChestLevel + 1);
  }

  return {
    apparentAge,
    cakeLevel,
    firmChestLevel,
    wishesMade: bulma.wishesMade + 1,
    lastWishTitle: entry.wishTitle,
    lastWishQuote: entry.quote,
    wishLog: [entry, ...bulma.wishLog].slice(0, 15),
  };
}

export interface HuntTickResult {
  nextState: DragonBallRivalryState;
  latestClash: GeneratedRivalClash | null;
  bulmaWishEvent: BulmaWishEntry | null;
  rivalWishNotice: string | null;
  activityNotes: Array<{ title: string; detail: string }>;
}

export function advanceDragonBallHuntTick(
  current: DragonBallRivalryState,
  options: {
    earthBlocked?: boolean;
    namekBlocked?: boolean;
    boostBulma?: boolean;
    triggerClashInSet?: 'EARTH' | 'NAMEK' | null;
  } = {}
): HuntTickResult {
  const now = Date.now();
  let earthHunters = current.earthHunters.map((h) => ({ ...h, heldBalls: [...h.heldBalls] }));
  let namekHunters = current.namekHunters.map((h) => ({ ...h, heldBalls: [...h.heldBalls] }));
  let earthControllerId = current.earthControllerId;
  let namekControllerId = current.namekControllerId;
  let bulma = { ...current.bulma, wishLog: [...current.bulma.wishLog] };
  let recentFights = [...current.recentFights];

  let latestClash: GeneratedRivalClash | null = null;
  let bulmaWishEvent: BulmaWishEntry | null = null;
  let rivalWishNotice: string | null = null;
  const activityNotes: Array<{ title: string; detail: string }> = [];

  const processSet = (
    hunters: DragonBallRivalHunter[],
    setKey: 'EARTH' | 'NAMEK',
    currentControllerId: string,
    preferBulma: boolean,
    forceClash: boolean
  ): string => {
    const heldSet = new Set<number>();
    hunters.forEach((h) => h.heldBalls.forEach((b) => heldSet.add(b)));
    const unclaimed = [1, 2, 3, 4, 5, 6, 7].filter((b) => !heldSet.has(b));

    // 1. Hunter discovery roll (Bulma gets Radar priority!)
    if (!forceClash && unclaimed.length > 0 && (preferBulma || Math.random() < 0.78)) {
      const pickedStar = unclaimed[Math.floor(Math.random() * unclaimed.length)];
      let finder: DragonBallRivalHunter;
      if (setKey === 'EARTH' && (preferBulma || Math.random() < 0.44)) {
        finder = hunters[0]; // Bulma
      } else {
        finder = hunters[Math.floor(Math.random() * hunters.length)];
      }
      finder.heldBalls = [...finder.heldBalls, pickedStar].sort((a, b) => a - b);
      finder.lastAction =
        finder.id === 'bulma'
          ? `Dragon Radar locked onto the ${pickedStar}-Star Ball (${finder.heldBalls.length}/7)!`
          : `Located the ${pickedStar}-Star ${setKey === 'EARTH' ? 'Earth' : 'Namek'} Ball (${finder.heldBalls.length}/7)`;
    }

    // 2. Rival vs Rival fight for control & Dragon Balls
    const holdersWithBalls = hunters.filter((h) => h.heldBalls.length > 0);
    const shouldFight =
      forceClash ||
      (holdersWithBalls.length >= 2 && Math.random() < (unclaimed.length === 0 ? 0.85 : 0.48));

    let nextController = currentControllerId;

    if (shouldFight && hunters.length >= 2) {
      const defender =
        holdersWithBalls.length > 0
          ? holdersWithBalls[Math.floor(Math.random() * holdersWithBalls.length)]
          : hunters[1];
      const attackers = hunters.filter((h) => h.id !== defender.id);
      const attacker = attackers[Math.floor(Math.random() * attackers.length)];
      const clash = buildRivalVisualClash(attacker, defender, setKey);

      const winnerObj = hunters.find((h) => h.id === clash.winnerId);
      const loserObj = hunters.find((h) => h.id === clash.loserId);
      if (winnerObj && loserObj) {
        winnerObj.wins += 1;
        loserObj.losses += 1;
        if (clash.ballsTransferred.length > 0) {
          loserObj.heldBalls = loserObj.heldBalls.filter(
            (b) => !clash.ballsTransferred.includes(b)
          );
          winnerObj.heldBalls = Array.from(
            new Set([...winnerObj.heldBalls, ...clash.ballsTransferred])
          ).sort((a, b) => a - b);
        }
        winnerObj.lastAction = clash.summary;
        loserObj.lastAction = `Lost clash vs ${winnerObj.name}`;
        nextController = winnerObj.id;
      }

      latestClash = clash;
      recentFights = [clash.record, ...recentFights].slice(0, 12);
    }

    // 3. Check if any hunter reached all 7 Dragon Balls
    const sevenHolder = hunters.find((h) => h.heldBalls.length >= 7);
    if (sevenHolder) {
      if (setKey === 'EARTH' && sevenHolder.id === 'bulma') {
        const entry = pickBulmaRidiculousWish(bulma);
        bulma = applyBulmaWishToState(bulma, entry);
        bulmaWishEvent = entry;
        sevenHolder.lastAction = `Summoned Shenron: "${entry.wishTitle}"`;
        hunters.forEach((h) => {
          h.heldBalls = [];
        });
        nextController = 'bulma';
        activityNotes.push({
          title: `Bulma Wished: ${entry.wishTitle}`,
          detail: entry.quote,
        });
      } else {
        sevenHolder.powerLevel = Math.round(sevenHolder.powerLevel * 1.15);
        sevenHolder.wins += 1;
        sevenHolder.lastAction = `Summoned ${
          setKey === 'EARTH' ? 'Shenron' : 'Porunga'
        } for +15% Power Level & scattered spheres!`;
        hunters.forEach((h) => {
          h.heldBalls = [];
        });
        nextController = sevenHolder.id;
        rivalWishNotice = `${sevenHolder.name} gathered all 7 ${
          setKey === 'EARTH' ? 'Earth' : 'Namekian'
        } Dragon Balls and boosted their Power Level!`;
        activityNotes.push({
          title: `${sevenHolder.name} Used ${setKey === 'EARTH' ? 'Earth' : 'Namek'} Balls`,
          detail: `Gained +15% Power Level and scattered the 7 spheres`,
        });
      }
    }

    return nextController;
  };

  if (!options.earthBlocked && (options.triggerClashInSet !== 'NAMEK')) {
    earthControllerId = processSet(
      earthHunters,
      'EARTH',
      earthControllerId,
      Boolean(options.boostBulma),
      options.triggerClashInSet === 'EARTH'
    );
  }
  if (!options.namekBlocked && (options.triggerClashInSet !== 'EARTH')) {
    namekControllerId = processSet(
      namekHunters,
      'NAMEK',
      namekControllerId,
      false,
      options.triggerClashInSet === 'NAMEK'
    );
  }

  return {
    nextState: {
      earthHunters,
      namekHunters,
      earthControllerId,
      namekControllerId,
      bulma,
      recentFights,
      lastHuntTickAt: now,
    },
    latestClash,
    bulmaWishEvent,
    rivalWishNotice,
    activityNotes,
  };
}
