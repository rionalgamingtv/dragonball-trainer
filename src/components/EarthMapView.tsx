import React from 'react';
import { Compass, MapPin, ShoppingBag, Sparkles, Swords, Users } from 'lucide-react';
import {
  ASSETS,
  EARTH_LOCATIONS,
  EarthLocationMeta,
} from '../data/gameData';
import { EarthLocationId, PlayerProgress, TrainingLocationId } from '../types/game';
import { soundEngine } from '../utils/sound';

interface EarthMapViewProps {
  player: PlayerProgress;
  onSelectEarthLocation: (location: EarthLocationMeta) => void;
  onTrainAtLocation: (location: EarthLocationMeta) => void;
  onOpenShop: () => void;
  onSetTrainingLocation: (id: TrainingLocationId) => void;
}

export const EarthMapView: React.FC<EarthMapViewProps> = ({
  player,
  onSelectEarthLocation,
  onTrainAtLocation,
  onOpenShop,
  onSetTrainingLocation,
}) => {
  const activeId: EarthLocationId = player.activeEarthLocationId ?? 'west_city';
  const selectedLocation =
    EARTH_LOCATIONS.find((loc) => loc.id === activeId) ?? EARTH_LOCATIONS[0];
  const kamisLookout =
    EARTH_LOCATIONS.find((loc) => loc.id === 'kamis_lookout') ?? EARTH_LOCATIONS[0];

  const isSelectedStageActive =
    player.activeTrainingLocationId === selectedLocation.trainingLocationId;

  return (
    <div className="space-y-5">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-800/90 bg-[#0D1424] p-5 sm:p-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-emerald-400" />
            <h2 className="font-display text-2xl tracking-wide text-white">
              Dragon Ball Earth World Map
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Explore 12 iconic Earth landmarks, visit Kami&apos;s Lookout with Dende &amp; Mr. Popo, switch training stages, or shop in West City.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onOpenShop();
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
        >
          <ShoppingBag className="h-4 w-4" />
          West City Outfitter Shop
        </button>
      </div>

      {/* Kami's Lookout Featured Sanctuary Card */}
      <div className="grid gap-4 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 relative overflow-hidden rounded-3xl border border-emerald-500/40 bg-[#0D1424] min-h-[220px] flex flex-col justify-end">
          <img
            src={ASSETS.kamisLookout}
            alt="Kami's Lookout with Dende and Mr. Popo"
            className="absolute inset-0 h-full w-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080D1A] via-[#080D1A]/45 to-transparent" />
          <div className="relative z-10 p-5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                Guardian Sanctuary
              </span>
              <span className="font-mono-tabular text-[11px] font-semibold text-amber-300">
                {kamisLookout.trainingBonusLabel}
              </span>
            </div>
            <h3 className="font-display text-2xl text-white">
              Kami&apos;s Lookout · Dende &amp; Mr. Popo
            </h3>
            <p className="text-xs text-slate-200 leading-relaxed">
              Dende guards Earth&apos;s Dragon Balls while Mr. Popo oversees skyward Ki meditation and Hyperbolic Time Chamber training.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelectEarthLocation(kamisLookout);
                  onSetTrainingLocation('kamis_lookout');
                }}
                className="rounded-xl border border-emerald-400/60 bg-emerald-500/20 px-3.5 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/30 transition-all whitespace-nowrap"
              >
                Visit &amp; Set Stage
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTransform();
                  onTrainAtLocation(kamisLookout);
                }}
                className="rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 active:scale-[0.98] transition-all whitespace-nowrap"
              >
                Train at Lookout
              </button>
            </div>
          </div>
        </div>

        {/* Selected Landmark Detail Card */}
        <div className="lg:col-span-7 rounded-3xl border border-slate-800/90 bg-[#0D1424] overflow-hidden flex flex-col justify-between">
          <div className="relative h-40 sm:h-48 w-full bg-[#080D1A] overflow-hidden">
            <img
              src={selectedLocation.imageSrc}
              alt={selectedLocation.name}
              className="h-full w-full object-cover opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D1424] via-[#0D1424]/40 to-transparent" />
            <div className="absolute bottom-3 left-4 right-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                  {selectedLocation.region}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl text-white">
                  {selectedLocation.name}
                </h3>
              </div>
              <span className="font-mono-tabular text-xs font-bold text-emerald-300 whitespace-nowrap drop-shadow">
                {selectedLocation.trainingBonusLabel}
              </span>
            </div>
          </div>

          <div className="p-5 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <Users className="h-4 w-4 text-sky-400 shrink-0" />
              <span>
                Notable Characters:{' '}
                <strong className="text-white">{selectedLocation.characters}</strong>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {selectedLocation.description}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSetTrainingLocation(selectedLocation.trainingLocationId);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap ${
                  isSelectedStageActive
                    ? 'border border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                    : 'border border-slate-700 bg-slate-800 text-white hover:border-amber-400'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                {isSelectedStageActive ? 'Active Training Stage' : 'Set as Training Stage'}
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playTransform();
                  onTrainAtLocation(selectedLocation);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 active:scale-[0.98] transition-all whitespace-nowrap"
              >
                <Swords className="h-3.5 w-3.5" />
                Go &amp; Train Here
              </button>

              {selectedLocation.hasShop && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onOpenShop();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/50 bg-sky-500/15 px-3.5 py-2 text-xs font-bold text-sky-200 hover:bg-sky-500/25 transition-all whitespace-nowrap"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Open Clothing &amp; Gear Shop
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Dragon Ball Earth Map Canvas */}
      <div className="rounded-3xl border border-slate-800/90 bg-[#080D1A] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-slate-300">
            Interactive Earth Atlas — Select any landmark pin to travel or inspect
          </p>
          <span className="text-[11px] font-mono-tabular text-slate-400">
            Current Location: <strong className="text-amber-300">{selectedLocation.name}</strong>
          </span>
        </div>

        <div className="relative w-full aspect-[16/9] min-h-[300px] overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-b from-[#07182E] via-[#0B2542] to-[#061427]">
          {/* Stylized Dragon Ball World Continents & Oceans SVG */}
          <svg
            viewBox="0 0 1000 562"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <radialGradient id="earth-ocean-glow" cx="50%" cy="45%" r="65%">
                <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#020617" stopOpacity="0.55" />
              </radialGradient>
            </defs>
            <rect width="1000" height="562" fill="url(#earth-ocean-glow)" />
            {/* Lat/Lon Grid */}
            {[112, 224, 336, 448].map((y) => (
              <line key={`lat-${y}`} x1="0" y1={y} x2="1000" y2={y} stroke="#38BDF8" strokeOpacity="0.1" strokeDasharray="6 6" />
            ))}
            {[200, 400, 600, 800].map((x) => (
              <line key={`lon-${x}`} x1={x} y1="0" x2={x} y2="562" stroke="#38BDF8" strokeOpacity="0.1" strokeDasharray="6 6" />
            ))}
            {/* Northern Frozen Wastelands (Jingle Village / Muscle Tower) */}
            <path d="M 160 40 Q 320 20 440 70 Q 470 120 350 155 Q 200 150 130 95 Z" fill="#CBD5E1" fillOpacity="0.22" stroke="#94A3B8" strokeOpacity="0.4" strokeWidth="2" />
            {/* Main Western & Central Continent (West City, Wastelands, Korin, Cell Arena, Satan City) */}
            <path d="M 95 190 Q 220 145 390 175 Q 520 190 610 245 Q 635 335 550 400 Q 410 420 265 370 Q 130 345 95 265 Z" fill="#15803D" fillOpacity="0.45" stroke="#22C55E" strokeOpacity="0.45" strokeWidth="2.5" />
            {/* Central Rocky Wastelands & Crater Detail */}
            <path d="M 310 280 Q 410 265 495 335 Q 430 390 320 355 Z" fill="#B45309" fillOpacity="0.38" />
            {/* Eastern Continent (Mount Paozu, Gohan Cottage, Penguin Village) */}
            <path d="M 655 110 Q 795 85 900 155 Q 925 265 885 340 Q 790 360 700 285 Q 655 210 655 110 Z" fill="#166534" fillOpacity="0.48" stroke="#4ADE80" strokeOpacity="0.4" strokeWidth="2.5" />
            {/* Papaya Island & Kame House Tropical Archipelago */}
            <ellipse cx="640" cy="462" rx="68" ry="38" fill="#15803D" fillOpacity="0.52" stroke="#4ADE80" strokeOpacity="0.5" strokeWidth="2" />
            <circle cx="860" cy="416" r="26" fill="#D97706" fillOpacity="0.55" stroke="#FBBF24" strokeOpacity="0.6" strokeWidth="2" />
            {/* Sky Sanctuary Halo under Kami's Lookout */}
            <ellipse cx="480" cy="90" rx="54" ry="20" fill="#10B981" fillOpacity="0.22" stroke="#34D399" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="4 4" />
          </svg>

          {/* Interactive Location Pins */}
          {EARTH_LOCATIONS.map((loc) => {
            const isActive = loc.id === selectedLocation.id;
            const isStageHere = player.activeTrainingLocationId === loc.trainingLocationId;
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelectEarthLocation(loc);
                }}
                style={{ left: `${loc.mapX}%`, top: `${loc.mapY}%` }}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-0.5 focus:outline-none ${
                  isActive ? 'z-20' : 'z-10 hover:z-20'
                }`}
              >
                <span
                  className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border-2 shadow-lg transition-transform ${
                    isActive
                      ? 'scale-125 border-white bg-amber-500 text-slate-950'
                      : isStageHere
                      ? 'border-emerald-300 bg-emerald-600 text-white group-hover:scale-110'
                      : 'border-slate-900 bg-slate-900/90 text-amber-300 group-hover:scale-110 group-hover:border-amber-400'
                  }`}
                >
                  {loc.hasShop ? (
                    <ShoppingBag className="h-3.5 w-3.5" />
                  ) : (
                    <MapPin className="h-3.5 w-3.5" />
                  )}
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold shadow whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-950/90 text-slate-200 group-hover:text-white'
                  }`}
                >
                  {loc.name.split(' (')[0]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Landmark Quick Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1">
          {EARTH_LOCATIONS.map((loc) => {
            const active = loc.id === selectedLocation.id;
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelectEarthLocation(loc);
                }}
                className={`rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                  active
                    ? 'border-amber-400 bg-amber-500/15'
                    : 'border-slate-800/80 bg-[#0D1424] hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-bold truncate ${active ? 'text-amber-300' : 'text-white'}`}>
                    {loc.name}
                  </span>
                  {loc.hasShop && (
                    <span className="text-[10px] font-semibold text-sky-300 whitespace-nowrap">Shop</span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 truncate">{loc.characters}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
