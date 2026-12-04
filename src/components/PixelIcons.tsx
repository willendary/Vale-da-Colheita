import React from 'react';
import { ITEMS, VILLAGERS } from '../game/data';
import type { ItemId, Season, ToolId, VillagerId, Weather } from '../game/types';

export const ToolPixelIcon: React.FC<{ tool: ToolId; className?: string }> = ({
  tool,
  className = 'w-6 h-6',
}) => {
  switch (tool) {
    case 'mao':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            d="M11 15 V7.5 C11 6.2 13 6.2 13 7.5 V13 M13 13 V6 C13 4.7 15.5 4.7 15.5 6 V13 M15.5 13 V6.5 C15.5 5.2 18 5.2 18 6.5 V13.5 M18 13.5 V9 C18 7.7 20.5 7.7 20.5 9 V18 C20.5 23 17.5 26 13.5 26 C9.8 26 7.5 23.2 7.5 19.5 V14.5 C7.5 13 9.5 12.6 10.5 14 L11 15 Z"
            fill="#f9d4b2"
            stroke="#6b3e1d"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'enxada':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M7 25 L21 11" stroke="#8c5425" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M16 6 L25 9 L23 14 L15 11 Z" fill="#cfd8dc" stroke="#455a64" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M17 8 L23 10" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'regador':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M22 14 C27 14 27 22 22 22" fill="none" stroke="#256396" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M10 17 L4 13" stroke="#2f7ec0" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="4" cy="12.5" rx="2.2" ry="3.2" fill="#8fd3ff" stroke="#1e517a" strokeWidth="1.2" transform="rotate(-30 4 12.5)" />
          <rect x="10" y="12" width="13" height="13" rx="3.5" fill="#469ae0" stroke="#1e517a" strokeWidth="1.8" />
          <path d="M12 15 H21" stroke="#99d6ff" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'foice':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M8 25 L16 17" stroke="#8c5425" strokeWidth="3.8" strokeLinecap="round" />
          <path
            d="M15 17 C15 9 23 5 26 9 C24 10 21 12 20 17 Z"
            fill="#e0e7eb"
            stroke="#455a64"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'vara':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M6 26 Q13 13 23 6" fill="none" stroke="#8c5425" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M23 6 Q25 14 24 22" fill="none" stroke="#80c8f0" strokeWidth="1.5" />
          <circle cx="24" cy="23.5" r="3.2" fill="#e53946" stroke="#61141a" strokeWidth="1.4" />
          <path d="M21 23.5 H27" stroke="#ffffff" strokeWidth="1.2" />
        </svg>
      );
  }
};

export const ItemPixelIcon: React.FC<{ itemId: ItemId; className?: string }> = ({
  itemId,
  className = 'w-6 h-6',
}) => {
  const item = ITEMS[itemId];
  if (item.category === 'seed') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <path
          d="M9 10 C9 7 23 7 23 10 L25 24 C25 26.5 22 28 16 28 C10 28 7 26.5 7 24 Z"
          fill="#f2e1bc"
          stroke="#754c24"
          strokeWidth="1.8"
        />
        <path d="M10 11 H22" stroke="#b3874c" strokeWidth="2" strokeLinecap="round" />
        <circle cx="16" cy="19" r="5" fill={item.accentColor} />
        <path d="M16 14 C14 11 18 11 16 14" stroke="#43a047" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (itemId === 'ovo') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <ellipse cx="16" cy="17" rx="9" ry="11" fill="#fff9eb" stroke="#9e7f54" strokeWidth="1.8" />
        <ellipse cx="13" cy="13" rx="2.5" ry="4" fill="#ffffff" transform="rotate(-15 13 13)" />
      </svg>
    );
  }
  if (itemId === 'leite') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <path
          d="M12 6 H20 V10 L23 14 V25 C23 26.5 21.8 27.5 20 27.5 H12 C10.2 27.5 9 26.5 9 25 V14 L12 10 Z"
          fill="#ffffff"
          stroke="#467da6"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <rect x="11.5" y="4.5" width="9" height="3" rx="1.2" fill="#5da9db" />
        <rect x="10" y="16" width="12" height="6" rx="1" fill="#7ec2eb" />
      </svg>
    );
  }
  if (item.category === 'fish') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <path d="M8 16 L3 10 V22 Z" fill={item.color} stroke="#2a4c69" strokeWidth="1.5" strokeLinejoin="round" />
        <ellipse cx="17.5" cy="16" rx="10.5" ry="6.8" fill={item.color} stroke="#2a4c69" strokeWidth="1.6" />
        <ellipse cx="18" cy="14" rx="7" ry="2.6" fill={item.accentColor} opacity="0.65" />
        <circle cx="23" cy="14.5" r="1.5" fill="#1e242b" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M16 11 C12 6 8 7 10 11 C12 13 15 12 16 11 Z" fill="#3a943d" />
      <path d="M16 11 C20 6 24 7 22 11 C20 13 17 12 16 11 Z" fill="#52b84c" />
      <circle cx="16" cy="19" r="9" fill={item.color} stroke="#59351a" strokeWidth="1.7" />
      <path d="M9 16 C12 12 20 12 23 16" fill="none" stroke={item.accentColor} strokeWidth="2.6" strokeLinecap="round" opacity="0.7" />
      <ellipse cx="12.5" cy="16.5" rx="2" ry="3.2" fill="#ffffff" opacity="0.55" transform="rotate(-18 12.5 16.5)" />
    </svg>
  );
};

export const SeasonPixelIcon: React.FC<{ season: Season; className?: string }> = ({
  season,
  className = 'w-5 h-5',
}) => {
  if (season === 'primavera') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <circle cx="12" cy="6.5" r="4" fill="#f79bb9" />
        <circle cx="17.2" cy="10.5" r="4" fill="#f79bb9" />
        <circle cx="15.2" cy="16.5" r="4" fill="#f79bb9" />
        <circle cx="8.8" cy="16.5" r="4" fill="#f79bb9" />
        <circle cx="6.8" cy="10.5" r="4" fill="#f79bb9" />
        <circle cx="12" cy="12" r="3.2" fill="#ffe169" />
      </svg>
    );
  }
  if (season === 'verao') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="5.5" fill="#ffd147" stroke="#e08914" strokeWidth="1.5" />
        <path d="M12 2.5 V5 M12 19 V21.5 M2.5 12 H5 M19 12 H21.5 M5.3 5.3 L7.1 7.1 M16.9 16.9 L18.7 18.7 M18.7 5.3 L16.9 7.1 M7.1 16.9 L5.3 18.7" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (season === 'outono') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d="M12 3 C16 7 20 11 17 16 C15 18 13 18 12 18 C11 18 9 18 7 16 C4 11 8 7 12 3 Z" fill="#e06626" stroke="#85310f" strokeWidth="1.4" />
        <path d="M12 7 V21" stroke="#6e3616" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 3 V21 M3 12 H21 M5.6 5.6 L18.4 18.4 M18.4 5.6 L5.6 18.4" stroke="#9ad0f5" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="12" r="3" fill="#ffffff" />
    </svg>
  );
};

export const WeatherPixelIcon: React.FC<{ weather: Weather; className?: string }> = ({
  weather,
  className = 'w-4 h-4',
}) => {
  if (weather === 'ensolarado') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="5.5" fill="#ffcf33" stroke="#e08914" strokeWidth="1.4" />
        <path d="M12 3 V5.2 M12 18.8 V21 M3 12 H5.2 M18.8 12 H21" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (weather === 'chuvoso') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d="M6 14 H18 C20 14 21 12.5 21 11 C21 9.2 19.6 8 18 8 C17.4 5.5 15 4 12.2 4 C9.3 4 7 6.1 6.7 8.8 C5 9.1 4 10.4 4 11.8 C4 13.1 4.9 14 6 14 Z" fill="#9fb6c9" stroke="#5b748a" strokeWidth="1.3" />
        <path d="M8 17 L7 20.5 M12.5 17 L11.5 20.5 M17 17 L16 20.5" stroke="#3c9ae0" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (weather === 'nevando') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d="M6 13 H18 C20 13 21 11.6 21 10 C21 8.3 19.6 7 18 7 C17.3 4.7 15 3.5 12.2 3.5 C9.3 3.5 7 5.6 6.7 8.2 C5 8.5 4 9.7 4 11 C4 12.2 4.9 13 6 13 Z" fill="#dce8f2" stroke="#7d9ab3" strokeWidth="1.3" />
        <circle cx="8" cy="18" r="1.7" fill="#ffffff" />
        <circle cx="12.5" cy="20" r="1.7" fill="#ffffff" />
        <circle cx="17" cy="17.5" r="1.7" fill="#ffffff" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M3 10 H16 C18 10 19 8.8 19 7.5 C19 6.2 17.8 5.2 16.5 5.2 C15.4 5.2 14.6 5.9 14.4 6.8" fill="none" stroke="#8ab7db" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M5 15 H19 C20.6 15 21.5 16 21.5 17.2 C21.5 18.4 20.5 19.2 19.3 19.2" fill="none" stroke="#5c95c2" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
};

export const VillagerPortrait: React.FC<{ villagerId: VillagerId; className?: string }> = ({
  villagerId,
  className = 'w-14 h-14',
}) => {
  const v = VILLAGERS[villagerId];
  return (
    <svg
      viewBox="0 0 48 48"
      className={`${className} rounded-xl border-2 border-[#6b4120] bg-[#f4e4c1] shrink-0 shadow-sm`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`vp-bg-${villagerId}`} cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fff9eb" />
          <stop offset="100%" stopColor="#e5cfa2" />
        </radialGradient>
      </defs>
      <rect width="48" height="48" fill={`url(#vp-bg-${villagerId})`} />
      {/* Shoulders & outfit */}
      <path d="M8 48 C9 35 16 32 24 32 C32 32 39 35 40 48 Z" fill={v.outfitColor} stroke="#4f2f17" strokeWidth="1.6" />
      <path d="M18 33 L24 41 L30 33 Z" fill={v.accentColor} />
      {/* Neck */}
      <rect x="20" y="27" width="8" height="7" rx="3" fill={v.skinColor} />
      {/* Back Hair */}
      <ellipse cx="24" cy="21" rx="14" ry="13.5" fill={v.hairColor} />
      {/* Face */}
      <ellipse cx="24" cy="21.5" rx="10.5" ry="11" fill={v.skinColor} stroke="#734828" strokeWidth="1.4" />
      {/* Front Hair Bangs */}
      <path d="M13 19 C14 10 21 8 24 8 C27 8 34 10 35 19 C32 14 27 14 24 14 C21 14 16 14 13 19 Z" fill={v.hairColor} />
      {/* Expressive Eyes & Smile */}
      <ellipse cx="19.5" cy="21.5" rx="1.6" ry="2.2" fill="#2c170a" />
      <ellipse cx="28.5" cy="21.5" rx="1.6" ry="2.2" fill="#2c170a" />
      <circle cx="19" cy="20.6" r="0.7" fill="#ffffff" />
      <circle cx="28" cy="20.6" r="0.7" fill="#ffffff" />
      <ellipse cx="16.5" cy="24.5" rx="2.2" ry="1.2" fill="#f0928d" opacity="0.55" />
      <ellipse cx="31.5" cy="24.5" rx="2.2" ry="1.2" fill="#f0928d" opacity="0.55" />
      <path d="M21 26.2 Q24 28.8 27 26.2" fill="none" stroke="#b55b4b" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
};

export const TitleEmblem: React.FC = () => (
  <svg
    viewBox="0 0 440 142"
    className="w-full max-w-[420px] h-auto drop-shadow-[0_10px_22px_rgba(18,12,6,0.52)]"
    role="img"
    aria-label="Vale da Colheita — Volta à Natureza"
  >
    <defs>
      <linearGradient id="woodBorder" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#9e602e" />
        <stop offset="100%" stopColor="#5c3314" />
      </linearGradient>
      <linearGradient id="parchmentFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fcf5e3" />
        <stop offset="100%" stopColor="#eed9b1" />
      </linearGradient>
    </defs>
    {/* Handcrafted Wooden Plaque */}
    <rect x="14" y="18" width="412" height="110" rx="22" fill="#3c200d" />
    <rect x="18" y="21" width="404" height="104" rx="19" fill="url(#woodBorder)" />
    <rect x="26" y="29" width="388" height="88" rx="13" fill="url(#parchmentFill)" stroke="#b37f42" strokeWidth="1.5" />
    {/* Brass corner rivets */}
    <circle cx="38" cy="41" r="4" fill="#8b5524" />
    <circle cx="402" cy="41" r="4" fill="#8b5524" />
    <circle cx="38" cy="105" r="4" fill="#8b5524" />
    <circle cx="402" cy="105" r="4" fill="#8b5524" />
    {/* Painted botanical leaf sprout crest */}
    <g transform="translate(220, 20)">
      <path d="M0 10 C-10 -2 -24 -4 -22 6 C-20 13 -8 13 0 11 Z" fill="#4aa446" stroke="#245c22" strokeWidth="1.5" />
      <path d="M0 10 C10 -2 24 -4 22 6 C20 13 8 13 0 11 Z" fill="#63bf54" stroke="#245c22" strokeWidth="1.5" />
      <path d="M0 12 C-3 -2 3 -2 0 12 Z" fill="#86db67" />
    </g>
    {/* Display Serif Title */}
    <text
      x="220"
      y="72"
      textAnchor="middle"
      fill="#3e200b"
      fontFamily="'Fraunces', Georgia, serif"
      fontWeight="800"
      fontSize="33"
    >
      Vale da Colheita
    </text>
    {/* Delicate divider */}
    <line x1="92" y1="84" x2="348" y2="84" stroke="#c79557" strokeWidth="1.6" strokeLinecap="round" />
    {/* Subtitle */}
    <text
      x="220"
      y="104"
      textAnchor="middle"
      fill="#3d732b"
      fontFamily="'Nunito', sans-serif"
      fontWeight="800"
      fontSize="14.5"
      letterSpacing="3.2"
    >
      VOLTA À NATUREZA
    </text>
  </svg>
);
