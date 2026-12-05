import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  Play,
  Radar,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  ASSETS,
  computePlayerMaxHp,
  formatPowerNumber,
  getActivePlayerForm,
  getEffectiveBattleClothing,
  getEffectivePowerLevel,
  getEffectiveStats,
} from '../data/gameData';
import {
  GeneratedRivalClash,
  VisualClashExchange,
  hunterToSagaBoss,
} from '../data/dragonBallRivals';
import {
  DragonBallRivalHunter,
  DragonBallRivalryState,
  PlayerProgress,
  WarriorTrainingPose,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { AnimatedWarriorSprite } from './AnimatedWarriorSprite';
import { BulmaSprite } from './BulmaSprite';
import { BossSpritePose, SagaBossSprite } from './SagaBossSprite';

interface DragonBallRivalryArenaProps {
  player: PlayerProgress;
  selectedArenaSet: 'EARTH' | 'NAMEK';
  onChangeArenaSet: (nextSet: 'EARTH' | 'NAMEK') => void;
  rivalry: DragonBallRivalryState;
  latestClash: GeneratedRivalClash | null;
  onAdvanceHunt: (options?: {
    boostBulma?: boolean;
    triggerClashInSet?: 'EARTH' | 'NAMEK';
  }) => void;
  onTriggerCustomClash: (
    fighterAId: string,
    fighterBId: string,
    dragonSet: 'EARTH' | 'NAMEK'
  ) => void;
  onResolvePlayerFight: (
    dragonSet: 'EARTH' | 'NAMEK',
    hunterId: string,
    playerWon: boolean,
    ballsWon: number[]
  ) => void;
}

interface PlayerDuelState {
  dragonSet: 'EARTH' | 'NAMEK';
  hunter: DragonBallRivalHunter;
  playerHp: number;
  playerMaxHp: number;
  enemyHp: number;
  enemyMaxHp: number;
  turn: number;
  guarding: boolean;
  outcome: 'ONGOING' | 'VICTORY' | 'DEFEAT';
  logText: string;
}

interface FloatingLabel {
  key: number;
  text: string;
  tone: 'DAMAGE' | 'CRIT' | 'BLOCK';
}

interface StageVisualState {
  leftPose: BossSpritePose;
  playerPose: WarriorTrainingPose;
  rightPose: BossSpritePose;
  leftAnimClass: string;
  rightAnimClass: string;
  beam: {
    direction: 'LEFT' | 'RIGHT';
    color: string;
    label: string;
  } | null;
  impactLeft: FloatingLabel | null;
  impactRight: FloatingLabel | null;
  arenaShake: boolean;
  seqId: number;
}

const INITIAL_VISUAL: StageVisualState = {
  leftPose: 'IDLE',
  playerPose: 'IDLE',
  rightPose: 'IDLE',
  leftAnimClass: '',
  rightAnimClass: '',
  beam: null,
  impactLeft: null,
  impactRight: null,
  arenaShake: false,
  seqId: 0,
};

const MiniStarBall: React.FC<{ star: number; isNamek?: boolean }> = ({
  star,
  isNamek = false,
}) => (
  <span
    className="inline-flex h-5 w-5 items-center justify-center rounded-full font-mono-tabular text-[10px] font-extrabold text-slate-950 shadow-sm"
    style={{
      background: isNamek
        ? 'radial-gradient(circle at 30% 30%, #FEF08A 0%, #FB923C 55%, #C2410C 100%)'
        : 'radial-gradient(circle at 30% 30%, #FFFBEB 0%, #FACC15 48%, #EA580C 100%)',
    }}
    title={`${star}-Star Dragon Ball`}
  >
    {star}
  </span>
);

export const DragonBallRivalryArena: React.FC<DragonBallRivalryArenaProps> = ({
  player,
  selectedArenaSet,
  onChangeArenaSet,
  rivalry,
  latestClash,
  onAdvanceHunt,
  onTriggerCustomClash,
  onResolvePlayerFight,
}) => {
  const [arenaBgFailed, setArenaBgFailed] = useState(false);
  const [playerDuel, setPlayerDuel] = useState<PlayerDuelState | null>(null);
  const [duelBusy, setDuelBusy] = useState(false);
  const [visual, setVisual] = useState<StageVisualState>(INITIAL_VISUAL);

  // Fighter-vs-Fighter playback state
  const [activeClash, setActiveClash] = useState<GeneratedRivalClash | null>(null);
  const [clashPlaybackStep, setClashPlaybackStep] = useState<number>(-1);
  const [clashLeftHp, setClashLeftHp] = useState<number>(100);
  const [clashRightHp, setClashRightHp] = useState<number>(100);
  const [clashHeadline, setClashHeadline] = useState<string>('');
  const [clashFinished, setClashFinished] = useState<boolean>(false);

  const hunters =
    selectedArenaSet === 'EARTH' ? rivalry.earthHunters : rivalry.namekHunters;
  const controllerId =
    selectedArenaSet === 'EARTH'
      ? rivalry.earthControllerId
      : rivalry.namekControllerId;

  const [customFighterAId, setCustomFighterAId] = useState<string>(
    hunters[0]?.id ?? 'bulma'
  );
  const [customFighterBId, setCustomFighterBId] = useState<string>(
    hunters[1]?.id ?? 'earth_vegeta'
  );

  // Keep custom fighter selectors synced when switching Earth <-> Namek
  useEffect(() => {
    const list =
      selectedArenaSet === 'EARTH' ? rivalry.earthHunters : rivalry.namekHunters;
    if (list.length >= 2) {
      setCustomFighterAId((prev) =>
        list.some((h) => h.id === prev) ? prev : list[0].id
      );
      setCustomFighterBId((prev) =>
        list.some((h) => h.id === prev) && prev !== list[0].id ? prev : list[1].id
      );
    }
  }, [selectedArenaSet, rivalry.earthHunters, rivalry.namekHunters]);

  const timersRef = useRef<number[]>([]);
  const clearAllTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  };

  const playClashSequence = (clash: GeneratedRivalClash) => {
    clearAllTimers();
    setPlayerDuel(null);
    setDuelBusy(false);
    setActiveClash(clash);
    setClashPlaybackStep(0);
    setClashLeftHp(100);
    setClashRightHp(100);
    setClashFinished(false);
    setClashHeadline(
      `${clash.leftFighter.name} and ${clash.rightFighter.name} clash for Dragon Ball control!`
    );
    setVisual(INITIAL_VISUAL);

    const runStep = (idx: number) => {
      if (idx >= clash.exchanges.length) {
        setClashFinished(true);
        setClashHeadline(clash.summary);
        setVisual((v) => ({
          ...v,
          leftPose: clash.winnerId === clash.leftFighter.id ? 'CHARGE' : 'DEFEATED',
          rightPose: clash.winnerId === clash.rightFighter.id ? 'CHARGE' : 'DEFEATED',
          leftAnimClass: '',
          rightAnimClass: '',
          beam: null,
          arenaShake: false,
        }));
        soundEngine.playVictory();
        return;
      }

      const ex: VisualClashExchange = clash.exchanges[idx];
      const seq = Date.now() + idx;
      setClashPlaybackStep(idx);
      setClashHeadline(ex.headline);

      const isLeftAttacker = ex.attackerSide === 'LEFT';
      const attackerColor = isLeftAttacker
        ? clash.leftFighter.auraColor
        : clash.rightFighter.auraColor;

      if (ex.attackType === 'BEAM') {
        soundEngine.playKiBlast();
      } else {
        soundEngine.playStrike(idx === clash.exchanges.length - 1);
      }

      // Launch strike / beam
      setVisual({
        leftPose: isLeftAttacker
          ? ex.attackType === 'BEAM'
            ? 'KI_BLAST'
            : 'ATTACK'
          : 'IDLE',
        playerPose: 'IDLE',
        rightPose: !isLeftAttacker
          ? ex.attackType === 'BEAM'
            ? 'KI_BLAST'
            : 'ATTACK'
          : 'IDLE',
        leftAnimClass: isLeftAttacker
          ? ex.attackType === 'MELEE'
            ? 'animate-battle-lunge-right'
            : ''
          : '',
        rightAnimClass: !isLeftAttacker
          ? ex.attackType === 'MELEE'
            ? 'animate-battle-lunge-left'
            : ''
          : '',
        beam:
          ex.attackType === 'BEAM'
            ? {
                direction: isLeftAttacker ? 'RIGHT' : 'LEFT',
                color: attackerColor,
                label: ex.moveName,
              }
            : null,
        impactLeft: null,
        impactRight: null,
        arenaShake: false,
        seqId: seq,
      });

      // Mid-exchange impact recoil & HP drain
      scheduleTimer(() => {
        setClashLeftHp(ex.leftHpPctAfter);
        setClashRightHp(ex.rightHpPctAfter);
        setVisual((prev) => ({
          ...prev,
          leftPose: isLeftAttacker ? prev.leftPose : 'HIT',
          rightPose: isLeftAttacker ? 'HIT' : prev.rightPose,
          leftAnimClass: isLeftAttacker ? '' : 'animate-battle-hit-left',
          rightAnimClass: isLeftAttacker ? 'animate-battle-hit-right' : '',
          impactLeft: !isLeftAttacker
            ? {
                key: seq,
                text: `-${ex.damage}% HP`,
                tone: idx === clash.exchanges.length - 1 ? 'CRIT' : 'DAMAGE',
              }
            : null,
          impactRight: isLeftAttacker
            ? {
                key: seq,
                text: `-${ex.damage}% HP`,
                tone: idx === clash.exchanges.length - 1 ? 'CRIT' : 'DAMAGE',
              }
            : null,
          arenaShake: idx === clash.exchanges.length - 1 || ex.attackType === 'BEAM',
        }));
      }, 360);

      // Reset poses before next step
      scheduleTimer(() => {
        runStep(idx + 1);
      }, 1050);
    };

    scheduleTimer(() => runStep(0), 180);
  };

  // Auto-play newly arrived rival clashes when the player isn't in an active duel
  useEffect(() => {
    if (!latestClash) return;
    if (playerDuel && playerDuel.outcome === 'ONGOING') return;
    playClashSequence(latestClash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latestClash]);

  const activeForm = getActivePlayerForm(player);
  const effectivePL = getEffectivePowerLevel(player);
  const effectiveStats = getEffectiveStats(player);

  const startPlayerFight = (hunter: DragonBallRivalHunter) => {
    clearAllTimers();
    soundEngine.playClick();
    const pMax = computePlayerMaxHp(player);
    const boss = hunterToSagaBoss(hunter);
    setActiveClash(null);
    setDuelBusy(false);
    setVisual(INITIAL_VISUAL);
    setPlayerDuel({
      dragonSet: hunter.dragonSet,
      hunter,
      playerHp: pMax,
      playerMaxHp: pMax,
      enemyHp: boss.maxHp,
      enemyMaxHp: boss.maxHp,
      turn: 1,
      guarding: false,
      outcome: 'ONGOING',
      logText: `Challenged ${hunter.name} (${formatPowerNumber(
        hunter.powerLevel
      )} PL) for ${
        hunter.heldBalls.length > 0
          ? `${hunter.heldBalls.length} Dragon Ball${hunter.heldBalls.length > 1 ? 's' : ''}`
          : 'realm supremacy'
      }!`,
    });
  };

  const executePlayerAction = (action: 'STRIKE' | 'KI_BLAST' | 'GUARD') => {
    if (!playerDuel || playerDuel.outcome !== 'ONGOING' || duelBusy) return;
    setDuelBusy(true);

    const boss = hunterToSagaBoss(playerDuel.hunter);
    const ratio = Math.max(
      0.18,
      Math.min(18, effectivePL / Math.max(1, playerDuel.hunter.powerLevel))
    );
    const isGuard = action === 'GUARD';
    const isBeam = action === 'KI_BLAST';

    const baseAtk =
      playerDuel.playerMaxHp *
      (isBeam ? 0.28 : isGuard ? 0.08 : 0.22) *
      Math.pow(ratio, 0.48) *
      (0.92 + Math.random() * 0.2);
    const crit = !isGuard && Math.random() < Math.min(0.35, 0.12 + effectiveStats.speed / 25000);
    const playerDmg = isGuard
      ? 0
      : Math.max(18, Math.round(baseAtk * (crit ? 1.45 : 1)));

    const nextEnemyHp = Math.max(0, playerDuel.enemyHp - playerDmg);

    if (isBeam) {
      soundEngine.playKiBlast();
    } else if (!isGuard) {
      soundEngine.playStrike(crit);
    } else {
      soundEngine.playClick();
    }

    const seq = Date.now();
    setVisual({
      leftPose: 'IDLE',
      playerPose: isBeam ? 'KI_CHARGE' : isGuard ? 'IDLE' : 'STRIKE',
      rightPose: isGuard ? 'IDLE' : 'IDLE',
      leftAnimClass: isBeam || isGuard ? '' : 'animate-battle-lunge-right',
      rightAnimClass: '',
      beam: isBeam
        ? {
            direction: 'RIGHT',
            color: activeForm.auraColor,
            label: 'Kamehameha Burst',
          }
        : null,
      impactLeft: isGuard
        ? { key: seq, text: 'GUARD UP', tone: 'BLOCK' }
        : null,
      impactRight: null,
      arenaShake: false,
      seqId: seq,
    });

    scheduleTimer(() => {
      setVisual((prev) => ({
        ...prev,
        rightPose: nextEnemyHp <= 0 ? 'DEFEATED' : isGuard ? 'IDLE' : 'HIT',
        leftAnimClass: '',
        rightAnimClass: isGuard ? '' : 'animate-battle-hit-right',
        impactRight: isGuard
          ? null
          : {
              key: seq + 1,
              text: `${crit ? 'CRIT ' : ''}-${playerDmg.toLocaleString()}`,
              tone: crit ? 'CRIT' : 'DAMAGE',
            },
        arenaShake: crit || isBeam,
      }));

      setPlayerDuel((prev) =>
        prev
          ? {
              ...prev,
              enemyHp: nextEnemyHp,
              guarding: isGuard,
              logText: isGuard
                ? `${player.warriorName} raises a Ki Guard to deflect ${prev.hunter.name}’s next strike.`
                : `${player.warriorName} hits ${prev.hunter.name} for ${playerDmg.toLocaleString()} damage!`,
            }
          : null
      );

      if (nextEnemyHp <= 0) {
        soundEngine.playVictory();
        scheduleTimer(() => {
          setPlayerDuel((prev) => {
            if (!prev) return null;
            onResolvePlayerFight(
              prev.dragonSet,
              prev.hunter.id,
              true,
              prev.hunter.heldBalls
            );
            return {
              ...prev,
              enemyHp: 0,
              outcome: 'VICTORY',
              logText: `Victory! Defeated ${prev.hunter.name} and seized ${
                prev.hunter.heldBalls.length > 0
                  ? `${prev.hunter.heldBalls.map((b) => `${b}-Star`).join(', ')} Dragon Ball(s)`
                  : 'control of the hunt'
              }!`,
            };
          });
          setDuelBusy(false);
        }, 550);
        return;
      }

      // Enemy counter-attack phase
      scheduleTimer(() => {
        const enemyBeam = Math.random() < 0.45;
        const rawEnemyDmg =
          boss.attack *
          Math.max(0.25, Math.min(3.5, Math.pow(1 / ratio, 0.42))) *
          (0.88 + Math.random() * 0.24);
        const enemyDmg = Math.max(
          isGuard ? 4 : 12,
          Math.round(rawEnemyDmg * (isGuard ? 0.35 : 1))
        );
        const nextPlayerHp = Math.max(0, playerDuel.playerHp - enemyDmg);

        if (enemyBeam) {
          soundEngine.playKiBlast();
        } else {
          soundEngine.playStrike(false);
        }

        const seqEnemy = Date.now() + 2;
        setVisual({
          leftPose: 'IDLE',
          playerPose: 'IDLE',
          rightPose: enemyBeam ? 'KI_BLAST' : 'ATTACK',
          leftAnimClass: '',
          rightAnimClass: enemyBeam ? '' : 'animate-battle-lunge-left',
          beam: enemyBeam
            ? {
                direction: 'LEFT',
                color: playerDuel.hunter.auraColor,
                label: playerDuel.hunter.specialAttack,
              }
            : null,
          impactLeft: null,
          impactRight: null,
          arenaShake: false,
          seqId: seqEnemy,
        });

        scheduleTimer(() => {
          setVisual((prev) => ({
            ...prev,
            leftAnimClass: 'animate-battle-hit-left',
            rightAnimClass: '',
            beam: null,
            impactLeft: {
              key: seqEnemy + 1,
              text: isGuard
                ? `BLOCKED -${enemyDmg.toLocaleString()}`
                : `-${enemyDmg.toLocaleString()}`,
              tone: isGuard ? 'BLOCK' : 'DAMAGE',
            },
            arenaShake: !isGuard && enemyBeam,
          }));

          setPlayerDuel((prev) => {
            if (!prev) return null;
            if (nextPlayerHp <= 0) {
              onResolvePlayerFight(prev.dragonSet, prev.hunter.id, false, []);
              return {
                ...prev,
                playerHp: 0,
                outcome: 'DEFEAT',
                logText: `${prev.hunter.name} overwhelmed you with ${prev.hunter.specialAttack} and kept control of the Dragon Balls!`,
              };
            }
            return {
              ...prev,
              playerHp: nextPlayerHp,
              turn: prev.turn + 1,
              guarding: false,
              logText: `${prev.hunter.name} struck back with ${
                enemyBeam ? prev.hunter.specialAttack : 'a fierce rush'
              } for ${enemyDmg.toLocaleString()} damage!`,
            };
          });

          scheduleTimer(() => {
            setVisual((prev) => ({
              ...prev,
              playerPose: 'IDLE',
              rightPose: 'IDLE',
              leftAnimClass: '',
              rightAnimClass: '',
              arenaShake: false,
            }));
            setDuelBusy(false);
          }, 360);
        }, 320);
      }, 520);
    }, 360);
  };

  const handleAutoFinishDuel = () => {
    if (!playerDuel || playerDuel.outcome !== 'ONGOING' || duelBusy) return;
    const playerWins =
      effectivePL * (0.9 + Math.random() * 0.25) >=
      playerDuel.hunter.powerLevel * (0.85 + Math.random() * 0.25);

    const seq = Date.now();
    soundEngine.playKiBlast();
    setVisual({
      leftPose: 'IDLE',
      playerPose: 'KI_CHARGE',
      rightPose: 'KI_BLAST',
      leftAnimClass: 'animate-battle-lunge-right',
      rightAnimClass: 'animate-battle-lunge-left',
      beam: {
        direction: playerWins ? 'RIGHT' : 'LEFT',
        color: playerWins ? activeForm.auraColor : playerDuel.hunter.auraColor,
        label: playerWins ? 'Full Power Clash' : playerDuel.hunter.specialAttack,
      },
      impactLeft: !playerWins
        ? { key: seq, text: 'KO!', tone: 'DAMAGE' }
        : null,
      impactRight: playerWins
        ? { key: seq, text: 'KO!', tone: 'CRIT' }
        : null,
      arenaShake: true,
      seqId: seq,
    });

    scheduleTimer(() => {
      if (playerWins) {
        soundEngine.playVictory();
        onResolvePlayerFight(
          playerDuel.dragonSet,
          playerDuel.hunter.id,
          true,
          playerDuel.hunter.heldBalls
        );
      } else {
        onResolvePlayerFight(playerDuel.dragonSet, playerDuel.hunter.id, false, []);
      }
      setPlayerDuel((prev) =>
        prev
          ? {
              ...prev,
              playerHp: playerWins ? prev.playerHp : 0,
              enemyHp: playerWins ? 0 : prev.enemyHp,
              outcome: playerWins ? 'VICTORY' : 'DEFEAT',
              logText: playerWins
                ? `Clash won! ${prev.hunter.name} defeated — ${
                    prev.hunter.heldBalls.length > 0
                      ? `seized ${prev.hunter.heldBalls.map((b) => `${b}-Star`).join(', ')} Dragon Ball(s)!`
                      : 'secured Dragon Ball control!'
                  }`
                : `${prev.hunter.name} won the final beam struggle!`,
            }
          : null
      );
      setVisual((prev) => ({
        ...prev,
        playerPose: 'IDLE',
        rightPose: playerWins ? 'DEFEATED' : 'CHARGE',
        leftAnimClass: '',
        rightAnimClass: '',
        beam: null,
        arenaShake: false,
      }));
    }, 600);
  };

  // Helper to render any rival hunter sprite cleanly facing left or right
  const renderRivalSprite = (
    hunter: DragonBallRivalHunter,
    pose: BossSpritePose,
    facingRight: boolean
  ) => {
    if (hunter.id === 'bulma') {
      return (
        <BulmaSprite
          bulma={rivalry.bulma}
          pose={pose}
          facingRight={facingRight}
        />
      );
    }
    const boss = hunterToSagaBoss(hunter);
    return (
      <div className={facingRight ? 'h-full w-full scale-x-[-1]' : 'h-full w-full'}>
        <SagaBossSprite boss={boss} pose={pose} />
      </div>
    );
  };

  const controllerLabel = useMemo(() => {
    if (controllerId === 'PLAYER') return `${player.warriorName} (You)`;
    const found = hunters.find((h) => h.id === controllerId);
    return found ? found.name : 'Unclaimed';
  }, [controllerId, hunters, player.warriorName]);

  const bulmaHunter =
    rivalry.earthHunters.find((h) => h.id === 'bulma') ?? rivalry.earthHunters[0];

  const idleLeft = hunters[0];
  const idleRight = hunters[1] ?? hunters[0];

  return (
    <section className="rounded-3xl border border-slate-800/90 bg-[#0D1424] p-4 sm:p-6 space-y-5">
      {/* Header & Realm Switcher */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-amber-300">
            <Swords className="h-4 w-4" />
            <span>Live Dragon Ball Rivalry &amp; Visual Control Fights</span>
          </div>
          <h3 className="font-display text-2xl tracking-wide text-white">
            {selectedArenaSet === 'EARTH'
              ? 'Earth Dragon Ball Hunters & Bulma’s Wish Hunt'
              : 'Planet Namek Dragon Ball Control Wars'}
          </h3>
          <p className="text-xs text-slate-400">
            Rival fighters actively scan and battle each other visually for Earth &amp; Namekian Dragon Balls. Defeat any holder in visual combat to seize their spheres!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onChangeArenaSet('EARTH');
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap ${
              selectedArenaSet === 'EARTH'
                ? 'bg-emerald-500 text-slate-950'
                : 'border border-slate-700 bg-[#080D1A] text-slate-300 hover:border-emerald-400/60'
            }`}
          >
            Earth Control Hunt
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onChangeArenaSet('NAMEK');
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap ${
              selectedArenaSet === 'NAMEK'
                ? 'bg-teal-500 text-slate-950'
                : 'border border-slate-700 bg-[#080D1A] text-slate-300 hover:border-teal-400/60'
            }`}
          >
            Namek Control Wars
          </button>
        </div>
      </div>

      {/* Control Status & Quick Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/80 bg-[#080D1A] px-4 py-3">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div>
            <span className="text-slate-400">Realm Control: </span>
            <strong
              className={
                controllerId === 'PLAYER' ? 'text-emerald-300' : 'text-amber-300'
              }
            >
              {controllerLabel}
            </strong>
          </div>
          <div className="font-mono-tabular text-slate-400">
            Active Hunters: <strong className="text-slate-200">{hunters.length}</strong>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onAdvanceHunt();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 active:scale-[0.98] transition-all whitespace-nowrap"
          >
            <Radar className="h-3.5 w-3.5" />
            Scan &amp; Advance Hunt
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onAdvanceHunt({ triggerClashInSet: selectedArenaSet });
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/50 bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25 active:scale-[0.98] transition-all whitespace-nowrap"
          >
            <Swords className="h-3.5 w-3.5" />
            Watch Random Fight
          </button>
          {selectedArenaSet === 'EARTH' && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onAdvanceHunt({ boostBulma: true });
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/50 bg-cyan-500/15 px-3.5 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25 active:scale-[0.98] transition-all whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Help Bulma Radar
            </button>
          )}
        </div>
      </div>

      {/* LIVE VISUAL COMBAT STAGE */}
      <div className="space-y-3">
        <div
          className={`relative h-60 sm:h-72 w-full overflow-hidden rounded-2xl border border-slate-700 bg-[#050810] ${
            visual.arenaShake ? 'animate-battle-arena-shake' : ''
          }`}
        >
          {!arenaBgFailed ? (
            <img
              src={ASSETS.arenaWasteland}
              alt="Dragon Ball Control Arena"
              referrerPolicy="no-referrer"
              onError={() => setArenaBgFailed(true)}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-45"
            />
          ) : (
            <div
              className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${
                selectedArenaSet === 'NAMEK'
                  ? 'from-teal-950/70 via-[#08121B] to-[#050810]'
                  : 'from-slate-900 via-[#0D1320] to-[#050810]'
              }`}
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050810] via-[#050810]/20 to-[#050810]/70" />

          {/* Ground Aura Glows */}
          <div
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{
              background: playerDuel
                ? `radial-gradient(circle at 24% 76%, ${activeForm.auraColor}3A 0%, transparent 42%), radial-gradient(circle at 76% 76%, ${playerDuel.hunter.auraColor}3A 0%, transparent 44%)`
                : activeClash
                ? `radial-gradient(circle at 24% 76%, ${activeClash.leftFighter.auraColor}3A 0%, transparent 42%), radial-gradient(circle at 76% 76%, ${activeClash.rightFighter.auraColor}3A 0%, transparent 44%)`
                : 'radial-gradient(circle at 24% 76%, #22D3EE28 0%, transparent 42%), radial-gradient(circle at 76% 76%, #FACC1528 0%, transparent 44%)',
            }}
          />

          {/* Top Stage HUD + HP Bars */}
          <div className="relative z-20 grid grid-cols-3 items-start gap-2 px-3 sm:px-5 pt-3">
            {/* Left Combatant HUD */}
            <div className="space-y-1 min-w-0">
              <p className="text-[11px] font-bold text-cyan-300 truncate">
                {playerDuel
                  ? `${player.warriorName} (${activeForm.shortName})`
                  : activeClash
                  ? activeClash.leftFighter.name
                  : idleLeft?.name ?? 'Challenger'}
              </p>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900/90 border border-slate-700/80">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-300"
                  style={{
                    width: `${
                      playerDuel
                        ? Math.max(
                            0,
                            Math.round((playerDuel.playerHp / playerDuel.playerMaxHp) * 100)
                          )
                        : activeClash
                        ? clashLeftHp
                        : 100
                    }%`,
                  }}
                />
              </div>
              <p className="font-mono-tabular text-[10px] text-slate-300">
                {playerDuel
                  ? `HP ${playerDuel.playerHp.toLocaleString()} · PL ${formatPowerNumber(
                      effectivePL
                    )}`
                  : activeClash
                  ? `${clashLeftHp}% HP · PL ${formatPowerNumber(
                      activeClash.leftFighter.powerLevel
                    )}`
                  : `PL ${formatPowerNumber(idleLeft?.powerLevel ?? 0)}`}
              </p>
            </div>

            {/* Center Match Banner */}
            <div className="text-center">
              <span className="font-display text-xs sm:text-base tracking-widest text-amber-300">
                {playerDuel
                  ? playerDuel.outcome === 'ONGOING'
                    ? `TURN ${playerDuel.turn}`
                    : playerDuel.outcome
                  : activeClash
                  ? clashFinished
                    ? 'CLASH RESOLVED'
                    : `CLASH ${Math.max(1, clashPlaybackStep + 1)}/3`
                  : `${selectedArenaSet} CONTROL`}
              </span>
            </div>

            {/* Right Combatant HUD */}
            <div className="space-y-1 text-right min-w-0">
              <p className="text-[11px] font-bold text-rose-300 truncate">
                {playerDuel
                  ? playerDuel.hunter.name
                  : activeClash
                  ? activeClash.rightFighter.name
                  : idleRight?.name ?? 'Defender'}
              </p>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900/90 border border-slate-700/80">
                <div
                  className="h-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all duration-300 ml-auto"
                  style={{
                    width: `${
                      playerDuel
                        ? Math.max(
                            0,
                            Math.round((playerDuel.enemyHp / playerDuel.enemyMaxHp) * 100)
                          )
                        : activeClash
                        ? clashRightHp
                        : 100
                    }%`,
                  }}
                />
              </div>
              <p className="font-mono-tabular text-[10px] text-slate-300">
                {playerDuel
                  ? `HP ${playerDuel.enemyHp.toLocaleString()} · PL ${formatPowerNumber(
                      playerDuel.hunter.powerLevel
                    )}`
                  : activeClash
                  ? `${clashRightHp}% HP · PL ${formatPowerNumber(
                      activeClash.rightFighter.powerLevel
                    )}`
                  : `PL ${formatPowerNumber(idleRight?.powerLevel ?? 0)}`}
              </p>
            </div>
          </div>

          {/* Fighters Layer */}
          <div className="relative z-10 flex h-[calc(100%-58px)] w-full items-end justify-between px-3 sm:px-10 pb-2">
            {/* LEFT SPRITE */}
            <div className="relative flex h-40 w-32 sm:h-52 sm:w-44 items-end justify-center">
              <div className={`relative h-full w-full ${visual.leftAnimClass}`}>
                {playerDuel ? (
                  <AnimatedWarriorSprite
                    player={player}
                    form={activeForm}
                    pose={visual.playerPose}
                    clothingOverride={getEffectiveBattleClothing(player)}
                    compact
                  />
                ) : activeClash ? (
                  renderRivalSprite(activeClash.leftFighter, visual.leftPose, true)
                ) : idleLeft ? (
                  renderRivalSprite(idleLeft, 'IDLE', true)
                ) : null}
              </div>

              {visual.impactLeft && (
                <>
                  <div
                    key={`l-burst-${visual.impactLeft.key}`}
                    className="pointer-events-none absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-400/55 blur-sm animate-battle-impact-burst"
                  />
                  <div
                    key={`l-dmg-${visual.impactLeft.key}`}
                    className={`pointer-events-none absolute left-1/2 top-3 z-30 -translate-x-1/2 font-display text-base sm:text-xl tracking-wide drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] whitespace-nowrap animate-battle-float-dmg ${
                      visual.impactLeft.tone === 'BLOCK'
                        ? 'text-emerald-300'
                        : 'text-rose-300'
                    }`}
                  >
                    {visual.impactLeft.text}
                  </div>
                </>
              )}
            </div>

            {/* CENTER BEAM VFX */}
            {visual.beam && (
              <div
                key={`beam-${visual.seqId}`}
                className="pointer-events-none absolute left-[24%] right-[24%] top-[52%] z-20 -translate-y-1/2"
              >
                <div
                  className={`relative h-5 sm:h-6 w-full rounded-full ${
                    visual.beam.direction === 'RIGHT'
                      ? 'animate-battle-beam-right'
                      : 'animate-battle-beam-left'
                  }`}
                  style={{
                    background: `linear-gradient(90deg, ${visual.beam.color}, #FFFFFF, ${visual.beam.color})`,
                    boxShadow: `0 0 22px ${visual.beam.color}, 0 0 8px #FFFFFF`,
                  }}
                >
                  <div className="absolute inset-y-1.5 inset-x-1 rounded-full bg-white/90" />
                </div>
                <p className="mt-1 text-center font-display text-xs tracking-wider text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                  {visual.beam.label}
                </p>
              </div>
            )}

            {/* RIGHT SPRITE */}
            <div className="relative flex h-40 w-32 sm:h-52 sm:w-44 items-end justify-center">
              <div className={`relative h-full w-full ${visual.rightAnimClass}`}>
                {playerDuel ? (
                  renderRivalSprite(
                    playerDuel.hunter,
                    playerDuel.outcome === 'VICTORY' ? 'DEFEATED' : visual.rightPose,
                    false
                  )
                ) : activeClash ? (
                  renderRivalSprite(activeClash.rightFighter, visual.rightPose, false)
                ) : idleRight ? (
                  renderRivalSprite(idleRight, 'IDLE', false)
                ) : null}
              </div>

              {visual.impactRight && (
                <>
                  <div
                    key={`r-burst-${visual.impactRight.key}`}
                    className="pointer-events-none absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300/60 blur-sm animate-battle-impact-burst"
                  />
                  <div
                    key={`r-dmg-${visual.impactRight.key}`}
                    className={`pointer-events-none absolute left-1/2 top-3 z-30 -translate-x-1/2 font-display text-base sm:text-xl tracking-wide drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] whitespace-nowrap animate-battle-float-dmg ${
                      visual.impactRight.tone === 'CRIT'
                        ? 'text-amber-300'
                        : 'text-white'
                    }`}
                  >
                    {visual.impactRight.text}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Stage Action & Commentary Bar */}
        <div className="rounded-2xl border border-slate-800/80 bg-[#080D1A] p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-200">
              {playerDuel
                ? playerDuel.logText
                : activeClash
                ? clashHeadline
                : 'Select any two fighters below to watch a live visual clash, or fight any holder yourself to take their Dragon Balls.'}
            </p>
            {activeClash && !playerDuel && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  playClashSequence(activeClash);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-slate-200 hover:border-amber-400/60 whitespace-nowrap"
              >
                <RotateCcw className="h-3 w-3" />
                Replay Fight
              </button>
            )}
          </div>

          {playerDuel ? (
            <div className="flex flex-wrap items-center gap-2">
              {playerDuel.outcome === 'ONGOING' ? (
                <>
                  <button
                    type="button"
                    disabled={duelBusy}
                    onClick={() => executePlayerAction('STRIKE')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50 transition-all"
                  >
                    <Swords className="h-3.5 w-3.5" />
                    Strike
                  </button>
                  <button
                    type="button"
                    disabled={duelBusy}
                    onClick={() => executePlayerAction('KI_BLAST')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-50 transition-all"
                  >
                    <Zap className="h-3.5 w-3.5" />
                    Ki Blast
                  </button>
                  <button
                    type="button"
                    disabled={duelBusy}
                    onClick={() => executePlayerAction('GUARD')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50 transition-all"
                  >
                    <Shield className="h-3.5 w-3.5" />
                    Guard
                  </button>
                  <button
                    type="button"
                    disabled={duelBusy}
                    onClick={handleAutoFinishDuel}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/50 bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-200 hover:bg-rose-500/25 disabled:opacity-50 transition-all"
                  >
                    <Flame className="h-3.5 w-3.5" />
                    Auto Finish
                  </button>
                  <button
                    type="button"
                    disabled={duelBusy}
                    onClick={() => {
                      clearAllTimers();
                      setPlayerDuel(null);
                      setVisual(INITIAL_VISUAL);
                    }}
                    className="ml-auto rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white"
                  >
                    Retreat
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setPlayerDuel(null);
                    setVisual(INITIAL_VISUAL);
                  }}
                  className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
                >
                  Back to Hunt Arena
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800/80">
              <span className="text-[11px] font-bold text-slate-400 whitespace-nowrap">
                Stage Visual Fight:
              </span>
              <select
                aria-label="Select Fighter 1"
                value={customFighterAId}
                onChange={(e) => setCustomFighterAId(e.target.value)}
                className="rounded-xl border border-slate-700 bg-[#0D1424] px-2.5 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
              >
                {hunters.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.heldBalls.length} balls)
                  </option>
                ))}
              </select>
              <span className="text-xs font-bold text-amber-400">vs</span>
              <select
                aria-label="Select Fighter 2"
                value={customFighterBId}
                onChange={(e) => setCustomFighterBId(e.target.value)}
                className="rounded-xl border border-slate-700 bg-[#0D1424] px-2.5 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
              >
                {hunters.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.heldBalls.length} balls)
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={customFighterAId === customFighterBId}
                onClick={() => {
                  soundEngine.playClick();
                  onTriggerCustomClash(
                    customFighterAId,
                    customFighterBId,
                    selectedArenaSet
                  );
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all whitespace-nowrap"
              >
                <Play className="h-3.5 w-3.5" />
                Start Visual Fight
              </button>
            </div>
          )}
        </div>
      </div>

      {/* BULMA BRIEFS DRAGON RADAR & RIDICULOUS WISHES SPOTLIGHT (EARTH) */}
      {selectedArenaSet === 'EARTH' && (
        <div className="rounded-2xl border border-cyan-500/40 bg-[#080D1A] p-4 sm:p-5 grid gap-4 md:grid-cols-[180px_1fr]">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-[#050810] p-3">
            <div className="h-40 w-36">
              <BulmaSprite
                bulma={rivalry.bulma}
                pose={rivalry.bulma.wishesMade > 0 ? 'CHARGE' : 'IDLE'}
              />
            </div>
            <p className="mt-1 font-mono-tabular text-[11px] font-bold text-cyan-300">
              Age {rivalry.bulma.apparentAge} · Cake Lv {rivalry.bulma.cakeLevel}/5 · Chest Lv{' '}
              {rivalry.bulma.firmChestLevel}/5
            </p>
          </div>

          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h4 className="font-display text-xl tracking-wide text-cyan-300">
                  Bulma’s Capsule Radar &amp; Ridiculous Shenron Wishes
                </h4>
                <p className="text-xs text-slate-400">
                  Every time Bulma completes 7/7 Earth Dragon Balls, she hijacks Shenron for de-aging, a bigger cake, or firmer boobs!
                </p>
              </div>
              <div className="font-mono-tabular text-xs text-amber-300 font-bold">
                {bulmaHunter.heldBalls.length}/7 Earth Balls
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {bulmaHunter.heldBalls.length > 0 ? (
                bulmaHunter.heldBalls.map((star) => (
                  <MiniStarBall key={star} star={star} />
                ))
              ) : (
                <span className="text-xs text-slate-500">
                  Bulma just scattered the balls or is tracking the next radar ping...
                </span>
              )}
            </div>

            {rivalry.bulma.lastWishQuote && (
              <div className="rounded-xl border border-pink-500/35 bg-pink-950/20 px-3.5 py-2.5 text-xs">
                <p className="font-bold text-pink-300">
                  Latest Wish ({rivalry.bulma.wishesMade} granted): {rivalry.bulma.lastWishTitle}
                </p>
                <p className="mt-0.5 text-slate-200">{rivalry.bulma.lastWishQuote}</p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onAdvanceHunt({ boostBulma: true });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 transition-all whitespace-nowrap"
              >
                <Radar className="h-3.5 w-3.5" />
                Let Bulma Find Ball ({bulmaHunter.heldBalls.length}/7)
              </button>
              <button
                type="button"
                onClick={() => startPlayerFight(bulmaHunter)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-pink-500/50 bg-pink-500/15 px-3.5 py-2 text-xs font-bold text-pink-200 hover:bg-pink-500/25 transition-all whitespace-nowrap"
              >
                <Swords className="h-3.5 w-3.5" />
                Fight Bulma for Balls
              </button>
            </div>

            {rivalry.bulma.wishLog.length > 0 && (
              <div className="space-y-1 pt-1 border-t border-slate-800/80">
                <p className="text-[11px] font-bold text-slate-400">
                  Bulma’s Wish Diary
                </p>
                <div className="max-h-24 overflow-y-auto space-y-1 pr-1">
                  {rivalry.bulma.wishLog.slice(0, 5).map((entry, idx) => (
                    <div
                      key={`${entry.wishId}-${idx}`}
                      className="flex items-center justify-between gap-2 text-[11px] text-slate-300"
                    >
                      <span className="truncate">
                        <strong className="text-pink-300">{entry.wishTitle}</strong>
                      </span>
                      <span className="font-mono-tabular text-slate-500 shrink-0">
                        {entry.grantedAt}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* HUNTERS GRID */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-display text-lg tracking-wide text-white">
            {selectedArenaSet === 'EARTH' ? 'Earth' : 'Namek'} Dragon Ball Hunters
          </h4>
          <span className="text-[11px] text-slate-400">
            Win a fight to claim all spheres held by that rival
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {hunters.map((hunter) => {
            const isController = controllerId === hunter.id;
            return (
              <article
                key={hunter.id}
                className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 ${
                  isController
                    ? 'border-amber-400/60 bg-[#121B2E]'
                    : 'border-slate-800/80 bg-[#080D1A]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate">
                        {hunter.name}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {hunter.title}
                      </p>
                    </div>
                    <span className="font-mono-tabular text-[11px] font-bold text-amber-300 shrink-0">
                      {formatPowerNumber(hunter.powerLevel)} PL
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono-tabular text-slate-400">
                      W {hunter.wins} · L {hunter.losses}
                    </span>
                    {isController && (
                      <span className="inline-flex items-center gap-1 font-bold text-amber-300">
                        <Trophy className="h-3 w-3" />
                        Holding Control
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 min-h-[22px]">
                    {hunter.heldBalls.length > 0 ? (
                      hunter.heldBalls.map((star) => (
                        <MiniStarBall
                          key={star}
                          star={star}
                          isNamek={selectedArenaSet === 'NAMEK'}
                        />
                      ))
                    ) : (
                      <span className="text-[11px] text-slate-500">0 balls held</span>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-300 leading-snug">
                    {hunter.lastAction}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => startPlayerFight(hunter)}
                  className="w-full rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 active:scale-[0.98] transition-all"
                >
                  Fight for Control
                  {hunter.heldBalls.length > 0
                    ? ` (${hunter.heldBalls.length} Ball${
                        hunter.heldBalls.length > 1 ? 's' : ''
                      })`
                    : ''}
                </button>
              </article>
            );
          })}
        </div>
      </div>

      {/* RECENT FIGHTS CHRONICLE */}
      {rivalry.recentFights.length > 0 && (
        <div className="rounded-2xl border border-slate-800/80 bg-[#080D1A] p-4 space-y-2.5">
          <h4 className="font-display text-lg tracking-wide text-white">
            Recent Visual Dragon Ball Clashes
          </h4>
          <div className="space-y-1.5">
            {rivalry.recentFights.slice(0, 6).map((fight) => (
              <div
                key={fight.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/70 bg-[#0D1424] px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <span
                    className={`font-bold ${
                      fight.dragonSet === 'NAMEK' ? 'text-teal-300' : 'text-emerald-300'
                    }`}
                  >
                    [{fight.dragonSet}]
                  </span>{' '}
                  <span className="text-slate-200">{fight.summary}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono-tabular text-[11px] text-slate-500">
                    {fight.timestamp}
                  </span>
                  {fight.attackerId !== 'PLAYER' && fight.defenderId !== 'PLAYER' && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onChangeArenaSet(fight.dragonSet);
                        onTriggerCustomClash(
                          fight.attackerId,
                          fight.defenderId,
                          fight.dragonSet
                        );
                      }}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-bold text-amber-200 hover:border-amber-400/60"
                    >
                      Rematch
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
