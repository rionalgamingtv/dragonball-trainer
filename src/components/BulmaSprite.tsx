import React, { useId } from 'react';
import { BulmaVanityState } from '../types/game';
import { BossSpritePose } from './SagaBossSprite';

interface BulmaSpriteProps {
  bulma: BulmaVanityState;
  pose?: BossSpritePose;
  facingRight?: boolean;
  className?: string;
}

export const BulmaSprite: React.FC<BulmaSpriteProps> = ({
  bulma,
  pose = 'IDLE',
  facingRight = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const ink = '#0F172A';
  const skin = '#FBE0CE';
  const hair = '#22D3EE';
  const hairShade = '#0891B2';

  // Ridiculous wish visual multipliers
  const cakeBoost = Math.max(0, Math.min(5, bulma.cakeLevel)) * 3.8; // widens & rounds hip/rear silhouette
  const chestBoost = Math.max(0, Math.min(5, bulma.firmChestLevel)) * 2.6; // lifts & perks bust contour
  const youthSparkles = bulma.apparentAge <= 28 || bulma.wishesMade > 0;

  return (
    <svg
      viewBox="0 0 320 305"
      role="img"
      aria-label={`Bulma Briefs (${pose})`}
      className={`select-none h-full w-full ${className}`}
    >
      <defs>
        <linearGradient id={`bulma-aura-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#F472B6" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.05" />
        </linearGradient>
        <filter id={`bulma-glow-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Floor Shadow */}
      <ellipse cx="160" cy="288" rx="64" ry="11" fill="rgba(2, 6, 23, 0.78)" />

      {/* Youth / Capsule Glow */}
      {pose !== 'DEFEATED' && (pose === 'CHARGE' || pose === 'KI_BLAST' || youthSparkles) && (
        <path
          d="M 96 284 L 88 212 L 106 146 L 128 84 L 160 40 L 192 84 L 214 146 L 232 212 L 224 284 Z"
          fill={`url(#bulma-aura-${uid})`}
          opacity={pose === 'CHARGE' || pose === 'KI_BLAST' ? 0.95 : 0.45}
          className="animate-ki-flame-inner"
        />
      )}

      {/* Main Character Group (mirrors cleanly if facingRight) */}
      <g
        transform={`translate(160, 0) scale(${facingRight ? -1 : 1}, 1) translate(-160, 0) ${
          pose === 'DEFEATED' ? 'rotate(22 160 262) translate(16, 20)' : ''
        }`}
        opacity={pose === 'DEFEATED' ? 0.62 : 1}
        className={pose === 'IDLE' || pose === 'CHARGE' ? 'animate-aura-float' : undefined}
      >
        {/* Back Hair Bob */}
        <path
          d="M 124 54 C 110 74, 110 106, 126 116 L 194 116 C 210 106, 210 74, 196 54 Z"
          fill={hairShade}
          stroke={ink}
          strokeWidth="2"
        />

        {/* Contoured Legs & Stylish White Capsule Boots */}
        <path d="M 136 184 Q 130 216 129 248 L 150 248 Q 156 216 156 184 Z" fill={skin} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
        <path d="M 164 184 Q 164 216 172 248 L 193 248 Q 190 216 184 184 Z" fill={skin} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
        <path d="M 135 218 Q 140 222 145 218 M 175 218 Q 180 222 185 218" fill="none" stroke="#E2B094" strokeWidth="1.2" opacity="0.7" />
        {/* Stylish White Capsule Boots with Soles */}
        <path d="M 124 242 L 152 242 L 148 282 L 116 282 C 117 270, 122 256, 124 242 Z" fill="#F8FAFC" stroke={ink} strokeWidth="2" strokeLinejoin="round" />
        <path d="M 170 242 L 198 242 C 200 256, 204 270, 204 282 L 172 282 Z" fill="#F8FAFC" stroke={ink} strokeWidth="2" strokeLinejoin="round" />
        <path d="M 116 277 L 148 277 L 148 282 L 116 282 Z M 172 277 L 204 277 L 204 282 L 172 282 Z" fill="#334155" />
        <path d="M 124 242 L 152 242" stroke="#EC4899" strokeWidth="4" />
        <path d="M 170 242 L 198 242" stroke="#EC4899" strokeWidth="4" />

        {/* Shorts & Sculpted Cake Silhouette (visibly fuller with cakeLevel) */}
        <path
          d={`M 132 162 L 188 162 C ${194 + cakeBoost * 1.4} 174, ${198 + cakeBoost * 2.1} 194, ${
            188 + cakeBoost * 0.9
          } 202 L 164 202 L 160 188 L 156 202 L ${132 - cakeBoost * 0.4} 202 C ${
            124 - cakeBoost * 0.6
          } 192, ${126 - cakeBoost * 0.5} 174, 132 162 Z`}
          fill="#1D4ED8"
          stroke={ink}
          strokeWidth="2"
        />
        {bulma.cakeLevel > 0 && (
          <path
            d={`M ${184 + cakeBoost * 0.9} 172 C ${196 + cakeBoost * 1.9} 178, ${
              196 + cakeBoost * 1.9
            } 192, ${184 + cakeBoost * 0.8} 198`}
            fill="none"
            stroke="#93C5FD"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.85"
          />
        )}

        {/* Fitted Pink Capsule Top + Firmer Bust Contour (scales visibly with firmChestLevel) */}
        <path
          d={`M 136 106 L 184 106 L ${188 + chestBoost * 0.45} 138 L 186 164 L 134 164 L ${
            130 - chestBoost * 1.15
          } 134 C ${126 - chestBoost * 1.35} 122, ${130 - chestBoost * 0.6} 112, 136 106 Z`}
          fill="#EC4899"
          stroke={ink}
          strokeWidth="2"
        />
        {/* Firmer lifted bust highlight */}
        <path
          d={`M ${133 - chestBoost * 0.85} ${131 - chestBoost * 0.65} Q 146 ${
            139 - chestBoost * 0.75
          } 158 ${129 - chestBoost * 0.55}`}
          fill="none"
          stroke="#FBCFE8"
          strokeWidth={2 + chestBoost * 0.16}
          strokeLinecap="round"
        />
        {/* Capsule Corp Crest */}
        <circle cx="168" cy="126" r="7" fill="#F8FAFC" stroke={ink} strokeWidth="1.5" />
        <text x="165.5" y="129.5" fontSize="9" fontWeight="bold" fill="#0F172A">
          C
        </text>
        {/* Waist Scarf / Belt */}
        <rect x="133" y="156" width="54" height="10" rx="4" fill="#FACC15" stroke={ink} strokeWidth="1.6" />

        {/* Arms & Capsule Gadget / Dragon Radar */}
        {pose === 'ATTACK' || pose === 'KI_BLAST' ? (
          <g>
            {/* Aiming Capsule Stun Blaster LEFT */}
            <path
              d="M 134 112 L 78 118 L 80 132 L 136 128 Z"
              fill={skin}
              stroke={ink}
              strokeWidth="2"
            />
            <rect x="52" y="110" width="32" height="16" rx="4" fill="#E2E8F0" stroke={ink} strokeWidth="2" />
            <rect x="44" y="114" width="12" height="8" rx="2" fill="#22D3EE" stroke={ink} strokeWidth="1.5" />
            {pose === 'KI_BLAST' && (
              <g className="animate-ki-pulse" filter={`url(#bulma-glow-${uid})`}>
                <circle cx="42" cy="118" r="18" fill="#22D3EE" fillOpacity="0.65" />
                <circle cx="42" cy="118" r="9" fill="#FFFFFF" />
              </g>
            )}
            <path
              d="M 182 114 L 204 134 L 194 148 L 176 132 Z"
              fill={skin}
              stroke={ink}
              strokeWidth="2"
            />
          </g>
        ) : (
          <g>
            {/* Left Hand Holding Dragon Radar */}
            <path
              d="M 134 112 L 106 128 L 102 108 L 116 106 L 120 116 L 134 122 Z"
              fill={skin}
              stroke={ink}
              strokeWidth="2"
            />
            <circle cx="102" cy="100" r="11" fill="#E2E8F0" stroke={ink} strokeWidth="2" />
            <circle cx="102" cy="100" r="7.5" fill="#10B981" stroke={ink} strokeWidth="1.2" />
            <circle cx="100" cy="98" r="2" fill="#FACC15" />
            <circle cx="105" cy="103" r="1.8" fill="#FACC15" />
            {/* Right Hand on Hip */}
            <path
              d="M 182 114 L 204 136 L 188 158 L 176 150 L 188 136 L 178 126 Z"
              fill={skin}
              stroke={ink}
              strokeWidth="2"
            />
          </g>
        )}

        {/* Head, Neck & Hair */}
        <path d="M 152 88 Q 150 98 148 108 L 172 108 Q 170 98 168 88 Z" fill={skin} stroke={ink} strokeWidth="1.8" />
        <ellipse cx="160" cy="68" rx="22" ry="24" fill={skin} stroke={ink} strokeWidth="2" />
        <path d="M 142 78 Q 160 92 178 78 Q 172 90 160 92 Q 148 90 142 78 Z" fill="#E2B094" opacity="0.5" />

        {/* Turquoise Bob Hair & Red Bow Headband */}
        <path
          d="M 134 62 C 134 38, 186 38, 186 62 C 180 50, 166 48, 158 56 C 148 48, 140 52, 134 62 Z"
          fill={hair}
          stroke={ink}
          strokeWidth="2"
        />
        <path d="M 144 52 Q 158 46 174 52" fill="none" stroke="#CFFAFE" strokeWidth="1.8" opacity="0.7" strokeLinecap="round" />
        <path
          d="M 134 60 Q 124 88 136 106 L 142 96 Q 136 80 140 64 Z"
          fill={hair}
          stroke={ink}
          strokeWidth="1.8"
        />
        <path
          d="M 186 60 Q 196 88 184 106 L 178 96 Q 184 80 180 64 Z"
          fill={hair}
          stroke={ink}
          strokeWidth="1.8"
        />
        {/* Red Headband + Bow */}
        <path d="M 137 52 Q 160 44 183 52" fill="none" stroke="#EF4444" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="176" cy="48" r="5" fill="#EF4444" stroke={ink} strokeWidth="1.4" />

        {/* Expressive Eyes & Youthful Blush */}
        <ellipse cx="149" cy="69" rx="4.5" ry="5" fill="#FFFFFF" stroke={ink} strokeWidth="1.2" />
        <ellipse cx="167" cy="69" rx="4.5" ry="5" fill="#FFFFFF" stroke={ink} strokeWidth="1.2" />
        <circle cx="148" cy="69" r="2.6" fill="#06B6D4" />
        <circle cx="166" cy="69" r="2.6" fill="#06B6D4" />
        <circle cx="148" cy="69" r="1.1" fill="#020617" />
        <circle cx="166" cy="69" r="1.1" fill="#020617" />
        <circle cx="147" cy="67.8" r="0.85" fill="#FFFFFF" />
        <circle cx="165" cy="67.8" r="0.85" fill="#FFFFFF" />
        <path d="M 143 62 L 154 64" stroke={ink} strokeWidth="2" strokeLinecap="round" />
        <path d="M 162 64 L 173 62" stroke={ink} strokeWidth="2" strokeLinecap="round" />
        <path d="M 158 72 L 156.5 76.5 L 159.5 77.5" fill="none" stroke={ink} strokeWidth="1.1" strokeLinecap="round" />

        {/* Age-driven youthful rosy cheek blush when de-aged */}
        {bulma.apparentAge <= 33 && (
          <g opacity="0.55">
            <ellipse cx="143" cy="76" rx="4" ry="2" fill="#FB7185" />
            <ellipse cx="173" cy="76" rx="4" ry="2" fill="#FB7185" />
          </g>
        )}

        {/* Wink / Confident Smile */}
        <path
          d={
            pose === 'HIT'
              ? 'M 152 82 Q 158 78 164 82'
              : 'M 151 80 Q 158 86 166 79'
          }
          fill="none"
          stroke={ink}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>

      {/* Glam Sparkles when Bulma has made vanity wishes */}
      {youthSparkles && pose !== 'DEFEATED' && (
        <g fill="#FDE047" opacity="0.9">
          <polygon points="82,66 85,74 93,77 85,80 82,88 79,80 71,77 79,74" className="animate-ki-pulse" />
          <polygon points="236,120 239,127 246,130 239,133 236,140 233,133 226,130 233,127" className="animate-ki-pulse" />
        </g>
      )}
    </svg>
  );
};
