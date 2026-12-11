import React, { useId } from 'react';
import {
  clampHeightCm,
  clampWeightLbs,
  formatHeightDisplay,
  formatWeightDisplay,
  getBodyTypeMeta,
  getOutfitPantsColor,
  getOutfitStyleMeta,
} from '../data/characterCreationData';
import { getRaceById } from '../data/gameData';
import {
  WarriorAlignment,
  WarriorBodyType,
  WarriorGender,
  WarriorRaceId,
} from '../types/game';

interface WarriorAppearancePreviewProps {
  displayName: string;
  gender: WarriorGender;
  ageYears: number;
  bodyType: WarriorBodyType;
  heightCm: number;
  weightLbs: number;
  hairStyleId?: string;
  faceStyleId?: string;
  hairColor: string;
  eyeColor: string;
  outfitStyle?: string;
  outfitPrimaryColor?: string;
  outfitSecondaryColor?: string;
  wristbandStyle?: string;
  wristbandColor?: string;
  bootStyle?: string;
  bootColor?: string;
  saiyanArmorStyle?: string;
  saiyanArmorColor?: string;
  scouterStyle?: string;
  scouterColor?: string;
  raceId: WarriorRaceId;
  alignment: WarriorAlignment;
  compact?: boolean;
}

function getSkinPalette(raceId: WarriorRaceId): { skin: string; shade: string } {
  switch (raceId) {
    case 'namekian':
      return { skin: '#4ADE80', shade: '#16A34A' };
    case 'frieza':
      return { skin: '#F1F5F9', shade: '#CBD5E1' };
    case 'majin':
      return { skin: '#F472B6', shade: '#DB2777' };
    case 'android':
      return { skin: '#65A30D', shade: '#3F6212' };
    case 'god_of_destruction':
      return { skin: '#A78BFA', shade: '#7C3AED' };
    default:
      return { skin: '#F3C69F', shade: '#D99B6C' };
  }
}

function getOutfitPalette(
  raceId: WarriorRaceId,
  alignment: WarriorAlignment,
  outfitPrimary?: string,
  outfitSecondary?: string
): { primary: string; trim: string; belt: string } {
  const fallback = (() => {
    if (raceId === 'god_of_destruction') {
      return { primary: '#1E1B4B', trim: '#FACC15', belt: '#38BDF8' };
    }
    if (raceId === 'frieza') {
      return { primary: '#E2E8F0', trim: '#7E22CE', belt: '#475569' };
    }
    if (raceId === 'majin') {
      return { primary: '#F8FAFC', trim: '#FACC15', belt: '#1E293B' };
    }
    if (alignment === 'EVIL') {
      return { primary: '#1E293B', trim: '#E11D48', belt: '#F59E0B' };
    }
    if (raceId === 'android') {
      return { primary: '#0F172A', trim: '#38BDF8', belt: '#94A3B8' };
    }
    if (raceId === 'namekian') {
      return { primary: '#4C1D95', trim: '#E2E8F0', belt: '#DC2626' };
    }
    return { primary: '#EA580C', trim: '#1D4ED8', belt: '#1D4ED8' };
  })();

  return {
    primary: outfitPrimary || fallback.primary,
    trim: outfitSecondary || fallback.trim,
    belt: fallback.belt,
  };
}

export const WarriorAppearancePreview: React.FC<WarriorAppearancePreviewProps> = ({
  displayName,
  gender,
  ageYears,
  bodyType,
  heightCm,
  weightLbs,
  hairStyleId = 'goku_classic',
  faceStyleId = 'goku_heroic',
  hairColor,
  eyeColor,
  outfitStyle = 'turtle_gi',
  outfitPrimaryColor,
  outfitSecondaryColor,
  wristbandStyle = 'turtle_bands',
  wristbandColor = '#2563EB',
  bootStyle = 'martial_boots',
  bootColor = '#1E293B',
  saiyanArmorStyle = 'none',
  saiyanArmorColor = '#F8FAFC',
  scouterStyle = 'none',
  scouterColor = '#EF4444',
  raceId,
  alignment,
  compact = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const ink = '#090D16';
  const race = getRaceById(raceId);
  const bodyMeta = getBodyTypeMeta(bodyType);
  const outfitMeta = getOutfitStyleMeta(outfitStyle);
  const clampedHeight = clampHeightCm(heightCm);
  const clampedWeight = clampWeightLbs(weightLbs);

  const skinPalette = getSkinPalette(raceId);
  const outfit = getOutfitPalette(raceId, alignment, outfitPrimaryColor, outfitSecondaryColor);
  const pantsColor = getOutfitPantsColor(outfitStyle, outfit.primary);
  const auraHex = alignment === 'EVIL' ? '#FB7185' : '#FBBF24';

  const safeHairColor = /^#[0-9a-fA-F]{6}$/.test(hairColor) ? hairColor : '#171923';
  const safeEyeColor = /^#[0-9a-fA-F]{6}$/.test(eyeColor) ? eyeColor : '#111827';
  const safeWristbandColor = /^#[0-9a-fA-F]{6}$/.test(wristbandColor) ? wristbandColor : '#2563EB';
  const safeBootColor = /^#[0-9a-fA-F]{6}$/.test(bootColor) ? bootColor : '#1E293B';
  const safeArmorColor = /^#[0-9a-fA-F]{6}$/.test(saiyanArmorColor) ? saiyanArmorColor : '#F8FAFC';
  const safeScouterColor = /^#[0-9a-fA-F]{6}$/.test(scouterColor) ? scouterColor : '#EF4444';

  const bodyBulkFactor =
    bodyType === 'BULKY' ? 1.28 : bodyType === 'MEDIUM' ? 1.04 : 0.86;
  const weightBulkDelta = ((clampedWeight - 165) / 315) * 0.16;
  const widthScale =
    Math.max(0.78, Math.min(1.42, bodyBulkFactor + weightBulkDelta)) *
    (gender === 'FEMALE' ? 0.88 : 1);
  const heightScale = Math.max(0.82, Math.min(1.16, 0.86 + ((clampedHeight - 130) / 120) * 0.28));

  const shoulderHalf = Math.round(34 * widthScale);
  const waistHalf = Math.round((gender === 'FEMALE' ? 16 : 22) * widthScale);
  const hipHalf = Math.round((gender === 'FEMALE' ? 24 : 23) * widthScale);
  const armWidth = Math.round(11 * widthScale);
  const legWidth = Math.round(14 * widthScale);
  const isBareChest =
    outfitStyle === 'dbz_majin_pants' ||
    outfitStyle === 'gt_ssj4_pants' ||
    outfitStyle === 'dbz_metamoran' ||
    outfitStyle === 'dbs_mui_torn';

  const isHumanoidHairRace =
    raceId === 'saiyan' ||
    raceId === 'half_saiyan' ||
    raceId === 'human' ||
    raceId === 'android';

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-800/80 bg-[#0B111E] overflow-hidden">
      <div
        className={`relative flex items-center justify-center bg-gradient-to-b from-slate-900/90 via-[#070B15] to-[#060A12] ${
          compact ? 'h-48 sm:h-56' : 'h-60 sm:h-[290px] lg:h-[330px]'
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at 50% 54%, ${auraHex}24 0%, transparent 62%)`,
          }}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-5 bottom-6 flex flex-col justify-between text-[10px] font-mono tabular-nums text-slate-500"
        >
          <span>8&apos;0&quot;</span>
          <span>6&apos;6&quot;</span>
          <span>5&apos;9&quot;</span>
          <span>4&apos;6&quot;</span>
        </div>

        <svg
          viewBox="0 0 260 320"
          role="img"
          aria-label={`Live preview of ${displayName}`}
          className="relative z-10 h-full w-full max-w-[260px]"
        >
          <defs>
            <linearGradient id={`pv-skin-${uid}`} x1="0.15" y1="0.1" x2="0.88" y2="0.92">
              <stop offset="0%" stopColor={skinPalette.skin} />
              <stop offset="76%" stopColor={skinPalette.skin} />
              <stop offset="100%" stopColor={skinPalette.shade} />
            </linearGradient>
            <radialGradient id={`pv-gem-${uid}`} cx="38%" cy="34%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
              <stop offset="32%" stopColor={safeHairColor} />
              <stop offset="100%" stopColor="#090D16" />
            </radialGradient>
            <linearGradient id={`pv-aura-${uid}`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor={auraHex} stopOpacity="0.24" />
              <stop offset="65%" stopColor={auraHex} stopOpacity="0.08" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          <ellipse
            cx="130"
            cy="294"
            rx={Math.round(52 * widthScale)}
            ry="10"
            fill="rgba(2, 6, 23, 0.78)"
          />

          <path
            d={`M 130 22 C ${130 - shoulderHalf - 34} 90, ${130 - shoulderHalf - 40} 210, ${130 - hipHalf - 28} 290 L ${130 + hipHalf + 28} 290 C ${130 + shoulderHalf + 40} 210, ${130 + shoulderHalf + 34} 90, 130 22 Z`}
            fill={`url(#pv-aura-${uid})`}
            stroke={auraHex}
            strokeOpacity="0.34"
            strokeWidth="1.5"
          />

          <g
            transform={`translate(130, 292) scale(${1}, ${heightScale}) translate(-130, -292)`}
          >
            {/* Race Tails */}
            {raceId === 'saiyan' && (
              <g>
                <path
                  d={`M ${130 + hipHalf - 4} 188 C ${130 + hipHalf + 36} 186, ${130 + hipHalf + 42} 150, ${130 + hipHalf + 22} 138`}
                  fill="none"
                  stroke={ink}
                  strokeWidth="9"
                  strokeLinecap="round"
                />
                <path
                  d={`M ${130 + hipHalf - 4} 188 C ${130 + hipHalf + 36} 186, ${130 + hipHalf + 42} 150, ${130 + hipHalf + 22} 138`}
                  fill="none"
                  stroke={safeHairColor}
                  strokeWidth="6.5"
                  strokeLinecap="round"
                />
              </g>
            )}
            {(raceId === 'frieza' || raceId === 'god_of_destruction') && (
              <g>
                <path
                  d={`M ${130 + hipHalf - 4} 188 C ${130 + hipHalf + 38} 190, ${130 + hipHalf + 46} 148, ${130 + hipHalf + 24} 132`}
                  fill="none"
                  stroke={ink}
                  strokeWidth={raceId === 'frieza' ? '9.5' : '6.5'}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${130 + hipHalf - 4} 188 C ${130 + hipHalf + 38} 190, ${130 + hipHalf + 46} 148, ${130 + hipHalf + 24} 132`}
                  fill="none"
                  stroke={skinPalette.skin}
                  strokeWidth={raceId === 'frieza' ? '7' : '4.5'}
                  strokeLinecap="round"
                />
              </g>
            )}

            {(outfitStyle === 'dbz_saiyaman' || outfitStyle === 'dbz_piccolo_cape') &&
              (!saiyanArmorStyle || saiyanArmorStyle === 'none') && (
                <g>
                  <path
                    d={`M ${130 - shoulderHalf + 2} 106 L ${130 - shoulderHalf - 18} 252 Q 130 264 ${130 + shoulderHalf + 18} 252 L ${130 + shoulderHalf - 2} 106 Z`}
                    fill={outfitStyle === 'dbz_saiyaman' ? '#DC2626' : '#F8FAFC'}
                    stroke={ink}
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <path
                    d={`M ${130 - shoulderHalf + 8} 118 L ${130 - shoulderHalf - 4} 246 M ${130 + shoulderHalf - 8} 118 L ${130 + shoulderHalf + 4} 246`}
                    stroke={ink}
                    strokeWidth="1.1"
                    opacity="0.3"
                  />
                </g>
              )}

            {/* Tapered Athletic Martial Arts Legs with Thigh-Calf Contour & Fabric Folds */}
            {(() => {
              const lxOuter = 130 - hipHalf - 1;
              const lxInner = lxOuter + legWidth + 2;
              const rxOuter = 130 + hipHalf + 1;
              const rxInner = rxOuter - legWidth - 2;
              return (
                <g>
                  {/* Left Leg */}
                  <path
                    d={`M ${lxOuter + 2} 192 Q ${lxOuter - 4} 220 ${lxOuter + 1} 254 L ${lxInner - 1} 254 Q ${lxInner + 3} 222 ${lxInner} 192 Z`}
                    fill={pantsColor}
                    stroke={ink}
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <path
                    d={`M ${lxInner - 4} 194 L ${lxInner} 194 Q ${lxInner + 2} 222 ${lxInner - 1} 253 L ${lxInner - 5} 253 Z`}
                    fill="#020617"
                    opacity="0.22"
                  />
                  <path
                    d={`M ${lxOuter + 3} 210 Q ${(lxOuter + lxInner) / 2} 220 ${lxInner - 2} 214 M ${lxOuter + 2} 230 Q ${(lxOuter + lxInner) / 2} 234 ${lxInner - 2} 228`}
                    fill="none"
                    stroke={ink}
                    strokeWidth="1.1"
                    opacity="0.48"
                    strokeLinecap="round"
                  />

                  {/* Right Leg */}
                  <path
                    d={`M ${rxInner} 192 Q ${rxInner - 3} 222 ${rxInner + 1} 254 L ${rxOuter - 1} 254 Q ${rxOuter + 4} 220 ${rxOuter - 2} 192 Z`}
                    fill={pantsColor}
                    stroke={ink}
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <path
                    d={`M ${rxOuter - 5} 194 L ${rxOuter - 2} 194 Q ${rxOuter + 3} 220 ${rxOuter - 1} 253 L ${rxOuter - 6} 253 Z`}
                    fill="#020617"
                    opacity="0.22"
                  />
                  <path
                    d={`M ${rxInner + 2} 214 Q ${(rxInner + rxOuter) / 2} 220 ${rxOuter - 3} 210 M ${rxInner + 2} 228 Q ${(rxInner + rxOuter) / 2} 234 ${rxOuter - 2} 230`}
                    fill="none"
                    stroke={ink}
                    strokeWidth="1.1"
                    opacity="0.48"
                    strokeLinecap="round"
                  />

                  {/* Sculpted Boots with Sole Tread, Toe Cap & Cuff Trim (or Bare Feet with Toes) */}
                  {bootStyle && bootStyle !== 'none' ? (
                    <g>
                      <path
                        d={`M ${lxOuter} 248 L ${lxInner} 248 L ${lxInner + 1} 289 L ${lxOuter - 6} 289 C ${lxOuter - 6} 278, ${lxOuter - 1} 266, ${lxOuter} 248 Z`}
                        fill={safeBootColor}
                        stroke={ink}
                        strokeWidth="1.7"
                        strokeLinejoin="round"
                      />
                      <path
                        d={`M ${lxOuter - 5} 284 L ${lxInner + 1} 284 L ${lxInner + 1} 289 L ${lxOuter - 6} 289 Z`}
                        fill="#0F172A"
                        opacity="0.85"
                      />
                      <path
                        d={`M ${lxOuter + 2} 264 Q ${(lxOuter + lxInner) / 2} 268 ${lxInner - 2} 264 M ${lxOuter - 3} 279 Q ${lxOuter + 4} 276 ${lxOuter + 9} 282`}
                        fill="none"
                        stroke="#94A3B8"
                        strokeWidth="1"
                        opacity="0.55"
                        strokeLinecap="round"
                      />

                      <path
                        d={`M ${rxInner} 248 L ${rxOuter} 248 C ${rxOuter + 1} 266, ${rxOuter + 6} 278, ${rxOuter + 6} 289 L ${rxInner - 1} 289 Z`}
                        fill={safeBootColor}
                        stroke={ink}
                        strokeWidth="1.7"
                        strokeLinejoin="round"
                      />
                      <path
                        d={`M ${rxInner - 1} 284 L ${rxOuter + 5} 284 L ${rxOuter + 6} 289 L ${rxInner - 1} 289 Z`}
                        fill="#0F172A"
                        opacity="0.85"
                      />
                      <path
                        d={`M ${rxInner + 2} 264 Q ${(rxInner + rxOuter) / 2} 268 ${rxOuter - 2} 264 M ${rxOuter + 3} 279 Q ${rxOuter - 4} 276 ${rxOuter - 9} 282`}
                        fill="none"
                        stroke="#94A3B8"
                        strokeWidth="1"
                        opacity="0.55"
                        strokeLinecap="round"
                      />

                      {bootStyle === 'saiyan_boots' && (
                        <>
                          <rect x={lxOuter - 1} y="246" width={legWidth + 4} height="10" rx="2.5" fill="#F8FAFC" stroke={ink} strokeWidth="1.2" />
                          <rect x={rxInner - 1} y="246" width={legWidth + 4} height="10" rx="2.5" fill="#F8FAFC" stroke={ink} strokeWidth="1.2" />
                          <path d={`M ${lxOuter - 2} 279 Q ${lxOuter + 4} 274 ${lxOuter + 10} 282`} fill="none" stroke="#FACC15" strokeWidth="1.4" strokeLinecap="round" />
                          <path d={`M ${rxOuter + 2} 279 Q ${rxOuter - 4} 274 ${rxOuter - 10} 282`} fill="none" stroke="#FACC15" strokeWidth="1.4" strokeLinecap="round" />
                        </>
                      )}
                    </g>
                  ) : (
                    <g>
                      <path
                        d={`M ${lxOuter} 254 L ${lxInner} 254 L ${lxInner} 289 L ${lxOuter - 6} 289 C ${lxOuter - 7} 281, ${lxOuter - 1} 274, ${lxOuter} 254 Z`}
                        fill={`url(#pv-skin-${uid})`}
                        stroke={ink}
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                      <path
                        d={`M ${lxOuter - 2} 289 L ${lxOuter - 1} 284 M ${lxOuter + 3} 289 L ${lxOuter + 3} 284`}
                        stroke={ink}
                        strokeWidth="1"
                        opacity="0.65"
                      />
                      <path
                        d={`M ${rxInner} 254 L ${rxOuter} 254 C ${rxOuter + 1} 274, ${rxOuter + 7} 281, ${rxOuter + 6} 289 L ${rxInner} 289 Z`}
                        fill={`url(#pv-skin-${uid})`}
                        stroke={ink}
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                      <path
                        d={`M ${rxOuter + 2} 289 L ${rxOuter + 1} 284 M ${rxOuter - 3} 289 L ${rxOuter - 3} 284`}
                        stroke={ink}
                        strokeWidth="1"
                        opacity="0.65"
                      />
                    </g>
                  )}
                </g>
              );
            })()}

            {/* Arms with Deltoid Cap, Bicep/Forearm Contours & Clenched Fists */}
            {(() => {
              const lSh = 130 - shoulderHalf;
              const rSh = 130 + shoulderHalf;
              const lfCenter = lSh - armWidth * 0.45 + 1.5;
              const rfCenter = rSh + armWidth * 0.45 - 1.5;
              const fistR = Math.max(5.5, armWidth * 0.56);
              return (
                <g>
                  {/* Left Arm */}
                  <path
                    d={`M ${lSh + 5} 105 Q ${lSh - armWidth - 2} 103, ${lSh - armWidth - 1} 118 Q ${lSh - armWidth - 3} 134, ${lSh - armWidth + 1} 150 L ${lSh - armWidth + 2} 174 L ${lSh + 2} 174 L ${lSh + 5} 122 Z`}
                    fill={`url(#pv-skin-${uid})`}
                    stroke={ink}
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  {/* Left Arm Inner Cel-Shadow */}
                  <path
                    d={`M ${lSh + 1} 120 L ${lSh - 2} 173 L ${lSh + 2} 173 L ${lSh + 5} 122 Z`}
                    fill={skinPalette.shade}
                    opacity="0.52"
                  />
                  {/* Right Arm */}
                  <path
                    d={`M ${rSh - 5} 105 Q ${rSh + armWidth + 2} 103, ${rSh + armWidth + 1} 118 Q ${rSh + armWidth + 3} 134, ${rSh + armWidth - 1} 150 L ${rSh + armWidth - 2} 174 L ${rSh - 2} 174 L ${rSh - 5} 122 Z`}
                    fill={`url(#pv-skin-${uid})`}
                    stroke={ink}
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  <path
                    d={`M ${rSh - 1} 120 L ${rSh + 2} 173 L ${rSh - 2} 173 L ${rSh - 5} 122 Z`}
                    fill={skinPalette.shade}
                    opacity="0.52"
                  />
                  {/* Arm Muscle Definition (Deltoids, Biceps, Forearm Flexors) */}
                  <path
                    d={`M ${lSh - armWidth + 2} 124 Q ${lSh - 2} 129 ${lSh + 3} 122 M ${lSh - armWidth + 3} 134 L ${lSh - 3} 148 M ${rSh + armWidth - 2} 124 Q ${rSh + 2} 129 ${rSh - 3} 122 M ${rSh + armWidth - 3} 134 L ${rSh + 3} 148`}
                    fill="none"
                    stroke={skinPalette.shade}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  {/* Namekian Pink Muscle Patches on Forearms */}
                  {raceId === 'namekian' && (
                    <g>
                      <ellipse cx={lfCenter} cy="151" rx="3" ry="6.5" fill="#FB7185" stroke={ink} strokeWidth="0.9" />
                      <ellipse cx={rfCenter} cy="151" rx="3" ry="6.5" fill="#FB7185" stroke={ink} strokeWidth="0.9" />
                    </g>
                  )}

                  {/* Wristbands */}
                  {wristbandStyle && wristbandStyle !== 'none' && (
                    <g>
                      <rect
                        x={lSh - armWidth + 1}
                        y="160"
                        width={armWidth + 2}
                        height="13"
                        rx="2.5"
                        fill={safeWristbandColor}
                        stroke={ink}
                        strokeWidth="1.2"
                      />
                      <path d={`M ${lSh - armWidth + 2} 166 L ${lSh + 2} 166`} stroke={ink} strokeWidth="0.8" opacity="0.45" />
                      <rect
                        x={rSh - 3}
                        y="160"
                        width={armWidth + 2}
                        height="13"
                        rx="2.5"
                        fill={safeWristbandColor}
                        stroke={ink}
                        strokeWidth="1.2"
                      />
                      <path d={`M ${rSh - 2} 166 L ${rSh + armWidth - 2} 166`} stroke={ink} strokeWidth="0.8" opacity="0.45" />
                      {wristbandStyle === 'spiked_guards' && (
                        <>
                          <polygon points={`${lSh - armWidth - 2},166 ${lSh - armWidth + 2},164 ${lSh - armWidth + 2},169`} fill="#F8FAFC" stroke={ink} strokeWidth="0.8" />
                          <polygon points={`${rSh + armWidth + 2},166 ${rSh + armWidth - 2},164 ${rSh + armWidth - 2},169`} fill="#F8FAFC" stroke={ink} strokeWidth="0.8" />
                        </>
                      )}
                    </g>
                  )}

                  {/* Detailed Clenched Left & Right Fists */}
                  {[lfCenter, rfCenter].map((fx, idx) => (
                    <g key={`pv-fist-${idx}`} transform={`translate(${fx}, 179)`}>
                      <path
                        d={`M ${-fistR * 0.9} ${-fistR * 0.5} Q ${-fistR * 0.9} ${-fistR * 0.95} 0 ${-fistR * 0.95} Q ${fistR * 0.95} ${-fistR * 0.9} ${fistR * 0.95} 0 Q ${fistR * 0.9} ${fistR * 0.85} 0 ${fistR * 0.9} Q ${-fistR * 0.9} ${fistR * 0.8} ${-fistR * 0.9} ${-fistR * 0.5} Z`}
                        fill={skinPalette.skin}
                        stroke={ink}
                        strokeWidth="1.4"
                      />
                      <path
                        d={`M ${-fistR * 0.38} ${-fistR * 0.8} L ${-fistR * 0.38} ${fistR * 0.25} M 0 ${-fistR * 0.85} L 0 ${fistR * 0.3} M ${fistR * 0.38} ${-fistR * 0.8} L ${fistR * 0.38} ${fistR * 0.25}`}
                        stroke={ink}
                        strokeWidth="0.95"
                        opacity="0.7"
                      />
                      <path
                        d={
                          idx === 0
                            ? `M ${fistR * 0.85} ${-fistR * 0.1} Q ${fistR * 0.1} ${-fistR * 0.15} ${-fistR * 0.2} ${fistR * 0.35}`
                            : `M ${-fistR * 0.85} ${-fistR * 0.1} Q ${-fistR * 0.1} ${-fistR * 0.15} ${fistR * 0.2} ${fistR * 0.35}`
                        }
                        fill="none"
                        stroke={ink}
                        strokeWidth="1.15"
                        strokeLinecap="round"
                      />
                    </g>
                  ))}
                </g>
              );
            })()}

            {/* Sculpted V-Taper Torso / Gi */}
            <path
              d={`M ${130 - shoulderHalf} 104 Q 130 98 ${130 + shoulderHalf} 104 Q ${130 + shoulderHalf - 3} 140 ${130 + waistHalf} 174 L ${130 + hipHalf} 198 L ${130 - hipHalf} 198 L ${130 - waistHalf} 174 Q ${130 - shoulderHalf + 3} 140 ${130 - shoulderHalf} 104 Z`}
              fill={isBareChest ? `url(#pv-skin-${uid})` : outfit.primary}
              stroke={ink}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {!isBareChest && (
              <g>
                <path
                  d={`M ${130 + shoulderHalf - 11} 104 L ${130 + shoulderHalf} 104 Q ${130 + shoulderHalf - 3} 140 ${130 + waistHalf} 174 L ${130 + waistHalf - 10} 174 Z`}
                  fill="#020617"
                  opacity="0.2"
                />
                <path
                  d={`M ${130 - shoulderHalf + 11} 130 L ${130 - waistHalf + 8} 158 M ${130 + shoulderHalf - 11} 130 L ${130 + waistHalf - 8} 158`}
                  stroke={ink}
                  strokeWidth="1.2"
                  opacity="0.4"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Anatomical Chest & 6-Pack Ab Sculpting on Bare/Open Torso */}
            {isBareChest && (
              <g>
                <path
                  d={`M ${130 - shoulderHalf + 6} 118 Q 120 130 129 127 M ${130 + shoulderHalf - 6} 118 Q 140 130 131 127 M 130 112 L 130 168`}
                  fill="none"
                  stroke={skinPalette.shade}
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
                <path
                  d={`M ${130 - shoulderHalf + 7} 123 Q 120 132 128 129 L 128 133 Q 119 135 123 124 Z`}
                  fill={skinPalette.shade}
                  opacity="0.48"
                />
                <path
                  d={`M ${130 + shoulderHalf - 7} 123 Q 140 132 132 129 L 132 133 Q 141 135 137 124 Z`}
                  fill={skinPalette.shade}
                  opacity="0.48"
                />
                {[134, 144, 154].map((ay) => (
                  <path
                    key={`pv-ab-${ay}`}
                    d={`M 122 ${ay} Q 126 ${ay + 3} 129 ${ay} M 131 ${ay} Q 134 ${ay + 3} 138 ${ay}`}
                    fill="none"
                    stroke={skinPalette.shade}
                    strokeWidth="1.45"
                    strokeLinecap="round"
                  />
                ))}
              </g>
            )}

            {/* Style-specific chest/collar/jacket overlays */}
            {outfitStyle === 'dbz_metamoran' ? (
              <>
                <path d={`M ${130 - shoulderHalf} 104 L 120 104 L 122 158 L ${130 - waistHalf} 158 Z`} fill="#0F172A" stroke={ink} strokeWidth="1.4" />
                <path d={`M ${130 + shoulderHalf} 104 L 140 104 L 138 158 L ${130 + waistHalf} 158 Z`} fill="#0F172A" stroke={ink} strokeWidth="1.4" />
                <rect x={130 - shoulderHalf + 2} y="102" width="14" height="10" rx="3" fill={outfit.trim} stroke={ink} strokeWidth="1.2" />
                <rect x={130 + shoulderHalf - 16} y="102" width="14" height="10" rx="3" fill={outfit.trim} stroke={ink} strokeWidth="1.2" />
              </>
            ) : outfitStyle === 'dbs_trunks_scarf' ? (
              <>
                <polygon points="122,104 138,104 136,170 124,170" fill="#111827" />
                <path d="M 114 104 Q 130 120 146 104 L 140 118 L 120 118 Z" fill="#DC2626" stroke={ink} strokeWidth="1.2" />
              </>
            ) : (
              <g>
                <polygon points="116,104 144,104 130,130" fill={skinPalette.skin} stroke={ink} strokeWidth="1.2" />
                <polygon points="118,112 142,112 130,134" fill={outfit.trim} stroke={ink} strokeWidth="1.1" />
                <path d="M 113 104 L 130 138 L 147 104" fill="none" stroke={outfit.trim} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}

            {/* Race Torso Signature Accents (Destroyer Collar, Frieza Bio-Plates) */}
            {raceId === 'god_of_destruction' && (
              <path
                d="M 114 103 Q 130 115 146 103 L 142 112 Q 130 121 118 112 Z"
                fill="#1E1B4B"
                stroke="#FACC15"
                strokeWidth="1.5"
              />
            )}
            {raceId === 'frieza' && (!saiyanArmorStyle || saiyanArmorStyle === 'none') && (
              <ellipse cx="130" cy="118" rx="7" ry="4.5" fill={`url(#pv-gem-${uid})`} stroke={ink} strokeWidth="1.2" />
            )}

            {/* DBS Broly Ba Fur Waist Pelt */}
            {outfitStyle === 'dbs_broly_armor' && (
              <path
                d={`M ${130 - waistHalf - 3} 168 L ${130 + waistHalf + 3} 168 L ${130 + hipHalf + 6} 206 L 146 196 L 130 208 L 114 196 L ${130 - hipHalf - 6} 206 Z`}
                fill="#84CC16"
                stroke={ink}
                strokeWidth="1.6"
              />
            )}

            {/* Saiyan Armor Overlay if equipped */}
            {saiyanArmorStyle && saiyanArmorStyle !== 'none' && (
              <g>
                <path
                  d={`M ${130 - shoulderHalf + 4} 106 L ${130 + shoulderHalf - 4} 106 L ${130 + waistHalf + 2} 168 L ${130 - waistHalf - 2} 168 Z`}
                  fill={safeArmorColor}
                  stroke={ink}
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <rect
                  x="114"
                  y="106"
                  width="10"
                  height="24"
                  rx="2.5"
                  fill={saiyanArmorStyle === 'armor_broly' ? '#84CC16' : saiyanArmorStyle === 'armor_whis' ? '#1E293B' : '#FACC15'}
                  stroke={ink}
                  strokeWidth="1.2"
                />
                <rect
                  x="136"
                  y="106"
                  width="10"
                  height="24"
                  rx="2.5"
                  fill={saiyanArmorStyle === 'armor_broly' ? '#84CC16' : saiyanArmorStyle === 'armor_whis' ? '#1E293B' : '#FACC15'}
                  stroke={ink}
                  strokeWidth="1.2"
                />
                <path
                  d={`M ${130 - waistHalf + 4} 142 L ${130 + waistHalf - 4} 142 M ${130 - waistHalf + 5} 154 L ${130 + waistHalf - 5} 154`}
                  stroke={ink}
                  strokeWidth="1.2"
                  opacity="0.55"
                />
                {saiyanArmorStyle === 'armor_shoulder_pads' && (
                  <>
                    <path d={`M ${130 - shoulderHalf - 6} 108 L ${130 - shoulderHalf + 6} 98 L ${130 - shoulderHalf + 16} 112 Z`} fill={safeArmorColor} stroke={ink} strokeWidth="1.4" />
                    <path d={`M ${130 + shoulderHalf + 6} 108 L ${130 + shoulderHalf - 6} 98 L ${130 + shoulderHalf - 16} 112 Z`} fill={safeArmorColor} stroke={ink} strokeWidth="1.4" />
                  </>
                )}
              </g>
            )}

            {/* Sash / Obi Belt with Knot & Hanging Tails */}
            {outfitStyle !== 'dbs_broly_armor' && (
              <g>
                <rect
                  x={130 - waistHalf - 2}
                  y="170"
                  width={(waistHalf + 2) * 2}
                  height="11"
                  rx="2.5"
                  fill={outfitStyle === 'gt_goku_gi' ? '#F8FAFC' : outfit.belt}
                  stroke={ink}
                  strokeWidth="1.4"
                />
                {outfitStyle === 'dbz_majin_pants' || raceId === 'majin' ? (
                  <g>
                    <rect x="123" y="169" width="14" height="12" rx="2" fill="#FACC15" stroke={ink} strokeWidth="1.2" />
                    <path d="M 126 178 L 128 172 L 130 176 L 132 172 L 134 178" fill="none" stroke={ink} strokeWidth="1.2" strokeLinecap="round" />
                  </g>
                ) : (
                  <>
                    <circle cx="130" cy="176" r="5" fill={outfitStyle === 'gt_goku_gi' ? '#F8FAFC' : outfit.belt} stroke={ink} strokeWidth="1.3" />
                    <path d="M 127 180 L 120 202 L 127 204 L 130 181" fill={outfitStyle === 'gt_goku_gi' ? '#F8FAFC' : outfit.belt} stroke={ink} strokeWidth="1.3" strokeLinejoin="round" />
                    <path d="M 133 180 L 142 199 L 135 202 L 130 181" fill={outfitStyle === 'gt_goku_gi' ? '#F8FAFC' : outfit.belt} stroke={ink} strokeWidth="1.3" strokeLinejoin="round" />
                  </>
                )}
              </g>
            )}

            {/* Sculpted Muscular Neck & Tendons */}
            <path
              d={
                bodyType === 'BULKY'
                  ? 'M 118 88 Q 116 98 112 106 L 148 106 Q 144 98 142 88 Z'
                  : 'M 121 88 Q 120 98 117 106 L 143 106 Q 140 98 139 88 Z'
              }
              fill={skinPalette.shade}
              stroke={ink}
              strokeWidth="1.5"
            />
            <path
              d="M 123 91 L 128 103 M 137 91 L 132 103 M 130 96 L 130 104"
              stroke={ink}
              strokeWidth="1.15"
              opacity="0.55"
              strokeLinecap="round"
            />

            {/* Ears / Head accessories */}
            {raceId === 'god_of_destruction' ? (
              <>
                <polygon points="108,68 95,28 119,54" fill={skinPalette.skin} stroke={ink} strokeWidth="1.5" strokeLinejoin="round" />
                <polygon points="109,64 100,36 116,54" fill={skinPalette.shade} opacity="0.65" />
                <polygon points="152,68 165,28 141,54" fill={skinPalette.skin} stroke={ink} strokeWidth="1.5" strokeLinejoin="round" />
                <polygon points="151,64 160,36 144,54" fill={skinPalette.shade} opacity="0.65" />
                <circle cx="107" cy="70" r="2.2" fill="#FACC15" stroke={ink} strokeWidth="0.9" />
              </>
            ) : raceId === 'namekian' ? (
              <>
                <path d="M 107 66 L 97 56 L 101 74 L 108 78 Z" fill={skinPalette.skin} stroke={ink} strokeWidth="1.4" strokeLinejoin="round" />
                <path d="M 153 66 L 163 56 L 159 74 L 152 78 Z" fill={skinPalette.skin} stroke={ink} strokeWidth="1.4" strokeLinejoin="round" />
                <path d="M 116 50 Q 108 32 98 36" fill="none" stroke={skinPalette.shade} strokeWidth="4" strokeLinecap="round" />
                <path d="M 144 50 Q 152 32 162 36" fill="none" stroke={skinPalette.shade} strokeWidth="4" strokeLinecap="round" />
              </>
            ) : (
              <>
                <path d="M 107 65 C 101 64, 102 77, 108 78 Z" fill={skinPalette.shade} stroke={ink} strokeWidth="1.4" />
                <path d="M 153 65 C 159 64, 158 77, 152 78 Z" fill={skinPalette.shade} stroke={ink} strokeWidth="1.4" />
              </>
            )}

            {isHumanoidHairRace && gender === 'FEMALE' && (
              <g>
                <path
                  d="M 103 68 C 96 90, 96 116, 108 128 L 152 128 C 164 116, 164 90, 157 68 Z"
                  fill={safeHairColor}
                  stroke={ink}
                  strokeWidth="1.5"
                />
                <path d="M 104 86 Q 106 106 112 120 M 156 86 Q 154 106 148 120" fill="none" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.25" strokeLinecap="round" />
              </g>
            )}

            {/* Angular Anime Head & Jawline */}
            <path
              d={
                gender === 'FEMALE'
                  ? 'M 108 62 C 108 44, 152 44, 152 62 C 152 80, 142 94, 130 96 C 118 94, 108 80, 108 62 Z'
                  : 'M 106 60 C 106 42, 154 42, 154 60 L 152 77 L 140 92 L 130 96 L 120 92 L 108 77 Z'
              }
              fill={`url(#pv-skin-${uid})`}
              stroke={ink}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Cheekbone & Chin Cel-Shadow */}
            <path d="M 109 77 L 120 92 L 130 96 L 140 92 L 151 77 L 145 84 L 130 91 L 115 84 Z" fill={skinPalette.shade} opacity="0.52" />

            {raceId === 'frieza' ? (
              <g>
                <ellipse cx="130" cy="52" rx="16" ry="9" fill={`url(#pv-gem-${uid})`} stroke={ink} strokeWidth="1.4" />
                <path d="M 122 49 Q 130 46 138 49" fill="none" stroke="#FFFFFF" strokeWidth="1.3" opacity="0.6" strokeLinecap="round" />
              </g>
            ) : raceId === 'majin' ? (
              <path d="M 125 46 Q 130 22 144 28 Q 138 40 135 48 Z" fill={skinPalette.skin} stroke={ink} strokeWidth="1.5" />
            ) : isHumanoidHairRace ? (
              hairStyleId === 'bald' ? (
                <g>
                  <path d="M 112 56 C 112 40, 148 40, 148 56 Z" fill={`url(#pv-skin-${uid})`} stroke={ink} strokeWidth="1.6" />
                  <path d="M 122 46 Q 130 42 138 46" fill="none" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.65" strokeLinecap="round" />
                </g>
              ) : hairStyleId === 'vegeta_widow' ? (
                <g>
                  <path
                    d="M 106 62 L 96 36 L 112 38 L 118 16 L 130 30 L 142 16 L 148 38 L 164 36 L 154 62 C 146 50, 114 50, 106 62 Z"
                    fill={safeHairColor}
                    stroke={ink}
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <path d="M 118 42 L 122 24 M 142 42 L 138 24" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.32" strokeLinecap="round" />
                  <polygon points="124,52 130,62 136,52" fill={safeHairColor} stroke={ink} strokeWidth="1" />
                </g>
              ) : hairStyleId === 'gohan_teen' ? (
                <g>
                  <path
                    d="M 104 62 L 96 40 L 110 42 L 116 22 L 132 34 L 144 20 L 150 42 L 162 44 L 154 62 Z"
                    fill={safeHairColor}
                    stroke={ink}
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <path d="M 116 44 L 120 28 M 142 44 L 144 26" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.32" strokeLinecap="round" />
                  <path d="M 122 52 L 126 66 L 132 54 Z" fill={safeHairColor} stroke={ink} strokeWidth="1" />
                </g>
              ) : hairStyleId === 'broly_wild' ? (
                <g>
                  <path
                    d="M 96 62 L 90 38 L 108 42 L 114 18 L 130 32 L 146 18 L 152 42 L 170 38 L 164 62 Z"
                    fill={safeHairColor}
                    stroke={ink}
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  <path d="M 114 44 L 117 26 M 146 44 L 144 26" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.32" strokeLinecap="round" />
                </g>
              ) : hairStyleId === 'trunks_curtain' ? (
                <g>
                  <path d="M 106 62 L 100 46 L 114 44 L 130 46 L 146 44 L 160 46 L 154 62 Z" fill={safeHairColor} stroke={ink} strokeWidth="1.4" />
                  <path d="M 114 52 L 116 66 L 124 54 Z M 146 52 L 144 66 L 136 54 Z" fill={safeHairColor} stroke={ink} strokeWidth="1" />
                </g>
              ) : hairStyleId === 'slick_back' ? (
                <g>
                  <path d="M 106 62 L 102 46 L 114 38 L 130 36 L 146 38 L 158 46 L 154 62 Z" fill={safeHairColor} stroke={ink} strokeWidth="1.4" />
                  <path d="M 118 46 Q 130 40 142 46" fill="none" stroke="#FFFFFF" strokeWidth="1.3" opacity="0.32" strokeLinecap="round" />
                </g>
              ) : hairStyleId === 'short_spiky' ? (
                <path d="M 106 62 L 100 48 L 112 44 L 120 32 L 130 40 L 140 32 L 148 44 L 160 48 L 154 62 Z" fill={safeHairColor} stroke={ink} strokeWidth="1.4" />
              ) : (
                <g>
                  <path
                    d={
                      gender === 'FEMALE'
                        ? 'M 102 64 L 98 44 L 112 46 L 118 28 L 130 40 L 142 26 L 148 44 L 162 42 L 156 64 C 148 52, 112 52, 102 64 Z'
                        : 'M 98 62 L 94 42 L 110 44 L 112 22 L 128 36 L 136 18 L 146 38 L 164 28 L 158 48 L 166 58 L 154 64 C 146 50, 114 50, 106 64 Z'
                    }
                    fill={safeHairColor}
                    stroke={ink}
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <path d="M 114 42 L 116 28 M 134 38 L 137 24 M 150 42 L 157 34" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.32" strokeLinecap="round" />
                </g>
              )
            ) : (
              <path d="M 118 48 Q 130 42 142 48" fill="none" stroke={safeHairColor} strokeWidth="4" strokeLinecap="round" />
            )}

            {/* Eyebrows */}
            {faceStyleId === 'vegeta_royal' ? (
              <>
                <path d="M 112 64 L 126 69" stroke={safeHairColor} strokeWidth="2.8" strokeLinecap="round" />
                <path d="M 148 64 L 134 69" stroke={safeHairColor} strokeWidth="2.8" strokeLinecap="round" />
              </>
            ) : faceStyleId === 'stoic_warrior' ? (
              <>
                <path d="M 113 66 L 125 67" stroke={safeHairColor} strokeWidth="2.5" strokeLinecap="round" />
                <path d="M 147 66 L 135 67" stroke={safeHairColor} strokeWidth="2.5" strokeLinecap="round" />
              </>
            ) : (
              <>
                <path d="M 113 65 L 125 68" stroke={safeHairColor} strokeWidth="2.6" strokeLinecap="round" />
                <path d="M 147 65 L 135 68" stroke={safeHairColor} strokeWidth="2.6" strokeLinecap="round" />
              </>
            )}

            {/* Sharp Half-Lidded Anime Eyes */}
            <polygon points="113,68 125,70.5 124,75.5 114,75" fill="#FFFFFF" stroke={ink} strokeWidth="1.15" strokeLinejoin="round" />
            <polygon points="147,68 135,70.5 136,75.5 146,75" fill="#FFFFFF" stroke={ink} strokeWidth="1.15" strokeLinejoin="round" />
            <circle cx="119.5" cy="72.6" r={faceStyleId === 'broly_berserker' ? 2.9 : 2.5} fill={safeEyeColor} />
            <circle cx="140.5" cy="72.6" r={faceStyleId === 'broly_berserker' ? 2.9 : 2.5} fill={safeEyeColor} />
            <circle cx="119.5" cy="72.6" r="1.1" fill="#020617" />
            <circle cx="140.5" cy="72.6" r="1.1" fill="#020617" />
            <circle cx="118.6" cy="71.6" r="0.7" fill="#FFFFFF" />
            <circle cx="139.6" cy="71.6" r="0.7" fill="#FFFFFF" />

            {/* Sculpted Nose Bridge & Nostril Shadow */}
            <path d="M 130 73 L 128 78.5 L 132 79.5" fill="none" stroke={ink} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />

            {/* High-Tech Scouter Clamped Authentically to Ear Framing Eye */}
            {scouterStyle && scouterStyle !== 'none' && (
              <g>
                {/* Ear clamp casing */}
                <path d="M 151 66 C 156 64, 159 67, 159 73 C 159 78, 156 80, 151 78 Z" fill="#475569" stroke={ink} strokeWidth="1" />
                <circle cx="154.5" cy="72" r="2.2" fill="#1E293B" stroke="#64748B" strokeWidth="0.7" />
                <circle cx="156" cy="68" r="0.8" fill="#22C55E" />
                {/* Temple bracket boom */}
                <path d="M 152 69 L 147 69 L 148 67 L 153 67 Z" fill="#64748B" stroke={ink} strokeWidth="0.8" />
                {/* Visor lens squarely positioned over right eye */}
                <polygon points="135,67 147,67 146,77 136,78" fill={safeScouterColor} fillOpacity="0.75" stroke="#F8FAFC" strokeWidth="1" strokeLinejoin="round" />
                <rect x="135" y="66" width="12" height="1.5" fill="#334155" />
                <polygon points="137,68 141,68 138,75 136,75" fill="#FFFFFF" fillOpacity="0.45" />
                <circle cx="140.5" cy="72" r="1" fill="none" stroke="#FFFFFF" strokeWidth="0.6" />
              </g>
            )}

            {/* Mouth & Chin Shadow */}
            <path
              d={
                alignment === 'EVIL'
                  ? 'M 123 85 Q 132 82 138 86'
                  : 'M 124 85 Q 130 88 136 85'
              }
              fill="none"
              stroke={ink}
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <path d="M 127 89 Q 130 90 133 89" fill="none" stroke={skinPalette.shade} strokeWidth="1" opacity="0.75" />
          </g>
        </svg>
      </div>

      <div className="border-t border-slate-800 p-4 space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-2xl tracking-wide text-white truncate">
            {displayName}
          </h3>
          <span className={`text-xs font-semibold whitespace-nowrap ${race.accentText}`}>
            {race.shortName} · {outfitMeta.era}
          </span>
        </div>

        <p className="text-xs text-slate-400">
          {gender === 'FEMALE' ? 'Female' : 'Male'}
          <span aria-hidden="true"> · </span>
          <span className="font-mono tabular-nums text-slate-200">{ageYears} yrs</span>
          <span aria-hidden="true"> · </span>
          <span className="text-slate-200">{bodyMeta.label}</span>
          <span aria-hidden="true"> · </span>
          <span className={alignment === 'EVIL' ? 'text-rose-300' : 'text-emerald-300'}>
            {alignment === 'EVIL' ? 'Evil Soul' : 'Good Soul'}
          </span>
        </p>

        <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
          <div className="rounded-lg border border-slate-800/80 bg-[#060A12] px-3 py-2">
            <p className="text-slate-400">Height</p>
            <p className="font-mono tabular-nums font-semibold text-slate-100">
              {formatHeightDisplay(clampedHeight)}
            </p>
          </div>
          <div className="rounded-lg border border-slate-800/80 bg-[#060A12] px-3 py-2">
            <p className="text-slate-400">Weight</p>
            <p className="font-mono tabular-nums font-semibold text-slate-100">
              {formatWeightDisplay(clampedWeight)}
            </p>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-[#060A12] px-3 py-2">
            <span className="text-slate-400">Hair</span>
            <span className="flex items-center gap-1.5 font-mono tabular-nums text-slate-200">
              <span
                className="h-3.5 w-3.5 rounded-full border border-slate-500"
                style={{ backgroundColor: safeHairColor }}
              />
              {safeHairColor.toUpperCase()}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-[#060A12] px-3 py-2">
            <span className="text-slate-400">Eyes</span>
            <span className="flex items-center gap-1.5 font-mono tabular-nums text-slate-200">
              <span
                className="h-3.5 w-3.5 rounded-full border border-slate-500"
                style={{ backgroundColor: safeEyeColor }}
              />
              {safeEyeColor.toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
