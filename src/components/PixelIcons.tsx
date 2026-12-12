import React from 'react';
import { ITEMS, VILLAGERS } from '../game/data';
import type { ItemId, PortraitMood, Season, SpeakerId, ToolId, VillagerId, Weather } from '../game/types';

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
    case 'picareta':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M9 26 L19 13" stroke="#8c5425" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M6 10 C12 4 22 4 27 10 L24 12 C19 8 13 8 9 13 Z" fill="#b8c4cf" stroke="#455a64" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M9 10 L6 14 M25 10 L27 14" stroke="#455a64" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'machado':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M10 27 L20 10" stroke="#8c5425" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M18 5 C24 5 27 9 26 14 C23 12 20 12 17 13 L16 7 Z" fill="#cfd8dc" stroke="#455a64" strokeWidth="1.8" strokeLinejoin="round" />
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
  if (itemId === 'ovo' || itemId === 'ovo_bom' || itemId === 'ovo_dourado') {
    const isGold = itemId === 'ovo_dourado' || itemId === 'ovo_bom';
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <ellipse
          cx="16"
          cy="17"
          rx="9"
          ry="11"
          fill={isGold ? '#ffda47' : '#fff9eb'}
          stroke={isGold ? '#9e6808' : '#9e7f54'}
          strokeWidth="1.8"
        />
        <ellipse cx="13" cy="13" rx="2.5" ry="4" fill="#ffffff" opacity="0.85" transform="rotate(-15 13 13)" />
        {isGold && <circle cx="23" cy="8" r="2.2" fill="#fff7b2" />}
      </svg>
    );
  }
  if (itemId === 'leite' || itemId === 'leite_bom' || itemId === 'leite_dourado') {
    const isGold = itemId === 'leite_dourado' || itemId === 'leite_bom';
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <path
          d="M12 6 H20 V10 L23 14 V25 C23 26.5 21.8 27.5 20 27.5 H12 C10.2 27.5 9 26.5 9 25 V14 L12 10 Z"
          fill={isGold ? '#fff7d6' : '#ffffff'}
          stroke={isGold ? '#b37b12' : '#467da6'}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <rect x="11.5" y="4.5" width="9" height="3" rx="1.2" fill={isGold ? '#f0b829' : '#5da9db'} />
        <rect x="10" y="16" width="12" height="6" rx="1" fill={isGold ? '#f7ca45' : '#7ec2eb'} />
      </svg>
    );
  }
  if (itemId === 'madeira') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <path d="M5 21 L23 11 L26 16 L8 26 Z" fill="#9c612d" stroke="#4f2d11" strokeWidth="1.7" strokeLinejoin="round" />
        <ellipse cx="24.5" cy="13.5" rx="2.5" ry="3.2" fill="#e6c493" stroke="#4f2d11" strokeWidth="1.4" transform="rotate(-28 24.5 13.5)" />
        <path d="M9 19 L19 13.5" stroke="#c78a4e" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (itemId === 'pedra') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <path
          d="M6 23 Q7 11 16 9 Q26 10 27 22 Q17 27 6 23 Z"
          fill="#9aa2a8"
          stroke="#464d52"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M10 15 Q15 11 20 13" fill="none" stroke="#dce2e6" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (itemId === 'buque_vale') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <path d="M16 30 L11 17 M16 30 L16 15 M16 30 L21 17" stroke="#2e8b47" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="10" cy="12" r="5" fill="#e85d75" stroke="#9d2c4a" strokeWidth="1.5" />
        <circle cx="16" cy="8" r="5.5" fill="#ffd166" stroke="#b8860b" strokeWidth="1.5" />
        <circle cx="22" cy="12" r="5" fill="#c084fc" stroke="#7e57c2" strokeWidth="1.5" />
        <circle cx="10" cy="12" r="1.8" fill="#fff3d6" />
        <circle cx="16" cy="8" r="2" fill="#fff3d6" />
        <circle cx="22" cy="12" r="1.8" fill="#fff3d6" />
        <path d="M12 24 Q16 21 20 24 L18 28 Q16 26 14 28 Z" fill="#f7d560" stroke="#b8860b" strokeWidth="1.3" />
      </svg>
    );
  }
  if (itemId === 'pena_azul') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <path
          d="M7 26 Q11 12 25 5 Q24 18 12 24 Z"
          fill="#3da5f5"
          stroke="#194d80"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path d="M6 27 L22 9" stroke="#d4f0ff" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="24" cy="7" r="2" fill="#fff8b0" />
      </svg>
    );
  }
  if (itemId === 'racao') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <rect x="7" y="9" width="18" height="17" rx="4" fill="#d9a557" stroke="#6b4319" strokeWidth="1.8" />
        <path d="M9 14 H23 M9 19 H23" stroke="#9c6827" strokeWidth="1.6" />
        <circle cx="16" cy="16.5" r="3.5" fill="#f7de88" stroke="#6b4319" strokeWidth="1.2" />
      </svg>
    );
  }
  if (itemId === 'la' || itemId === 'la_boa' || itemId === 'la_dourada') {
    const isGold = itemId === 'la_dourada' || itemId === 'la_boa';
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <g fill={isGold ? '#ffe57f' : '#fbf7ee'} stroke={isGold ? '#b87d14' : '#8c7e6a'} strokeWidth="1.6">
          <circle cx="11" cy="17" r="6" />
          <circle cx="21" cy="17" r="6" />
          <circle cx="16" cy="12.5" r="6.2" />
          <circle cx="16" cy="20" r="6" />
        </g>
        <circle cx="14" cy="12" r="2.2" fill="#ffffff" opacity="0.7" />
      </svg>
    );
  }
  if (itemId === 'concha_mar') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <path
          d="M16 26 C8 25 5 18 7 11 C10 7 22 7 25 11 C27 18 24 25 16 26 Z"
          fill="#f7c5d3"
          stroke="#8c4a60"
          strokeWidth="1.7"
        />
        <path d="M16 25 V9 M16 25 L10 11 M16 25 L22 11" stroke="#b56982" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (itemId === 'estrela_mar') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <path
          d="M16 5 L19.2 12.2 L27 13 L21.2 18.2 L22.8 26 L16 22.1 L9.2 26 L10.8 18.2 L5 13 L12.8 12.2 Z"
          fill="#f2784b"
          stroke="#8a3316"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="16" r="2.2" fill="#ffd9a8" />
      </svg>
    );
  }
  if (itemId === 'diamante') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <polygon points="10,7 22,7 27,14 16,27 5,14" fill="#9cecff" stroke="#1c6e8c" strokeWidth="1.7" strokeLinejoin="round" />
        <polygon points="12,7 20,7 21,14 11,14" fill="#e6fbff" />
        <path d="M5 14 H27 M11 14 L16 27 L21 14" stroke="#3ba8c9" strokeWidth="1.3" />
      </svg>
    );
  }
  if (item.category === 'ore') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <path
          d="M7 23 L6 14 L13 8 L23 9 L26 17 L21 25 Z"
          fill="#6d6964"
          stroke="#3b3835"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <polygon points="11,13 17,11 19,17 13,19" fill={item.color} stroke="#3b2c1e" strokeWidth="1.1" />
        <polygon points="18,18 23,16 24,21 19,23" fill={item.accentColor} />
        <circle cx="14" cy="14" r="1.4" fill="#ffffff" opacity="0.8" />
      </svg>
    );
  }
  if (item.category === 'dish') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <path d="M11 8 Q12 5 11 3 M16 7 Q17 4 16 2 M21 8 Q22 5 21 3" stroke="#d4c4a8" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <ellipse cx="16" cy="21" rx="11.5" ry="6.2" fill="#fbf5e6" stroke="#785432" strokeWidth="1.7" />
        <ellipse cx="16" cy="19.2" rx="8.5" ry="4.5" fill={item.color} />
        <circle cx="13.5" cy="18.5" r="2.1" fill={item.accentColor} />
        <circle cx="18.8" cy="19.5" r="1.8" fill={item.accentColor} />
      </svg>
    );
  }
  if (itemId === 'adubo') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <path d="M8 10 C8 7 24 7 24 10 L26 25 C26 27 23 28 16 28 C9 28 6 27 6 25 Z" fill="#8b633c" stroke="#472d14" strokeWidth="1.7" />
        <path d="M10 11 H22" stroke="#d4a96a" strokeWidth="2" strokeLinecap="round" />
        <path d="M16 22 V15 M16 17 C13 14 11 16 13 18 M16 16 C19 13 21 15 19 17" stroke="#85e066" strokeWidth="2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  if (itemId === 'mel_puro' || itemId === 'mel_floral') {
    const isFloral = itemId === 'mel_floral';
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <rect x="9" y="10" width="14" height="17" rx="5" fill={isFloral ? '#ffbf2b' : '#f2a418'} stroke="#78440a" strokeWidth="1.7" />
        <rect x="10" y="6" width="12" height="5" rx="2" fill="#e6c88c" stroke="#6e4517" strokeWidth="1.5" />
        <path d="M10 12 Q16 16 22 12" fill="#ffe173" />
        {isFloral && <circle cx="22" cy="19" r="3" fill="#ff7fa8" stroke="#8c2649" strokeWidth="1" />}
      </svg>
    );
  }
  if (itemId === 'cogumelo' || itemId === 'trufa_negra') {
    const isTruffle = itemId === 'trufa_negra';
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        {isTruffle ? (
          <>
            <path d="M8 21 Q6 12 16 9 Q26 11 25 21 Q18 27 8 21 Z" fill="#463532" stroke="#241816" strokeWidth="1.8" />
            <circle cx="13" cy="15" r="1.5" fill="#735b56" />
            <circle cx="20" cy="17" r="1.8" fill="#735b56" />
            <circle cx="16" cy="21" r="1.4" fill="#735b56" />
          </>
        ) : (
          <>
            <rect x="12.5" y="17" width="7" height="10" rx="2.5" fill="#f5ead4" stroke="#6e4b2b" strokeWidth="1.6" />
            <path d="M6 18 C6 10 26 10 26 18 Z" fill="#b86b35" stroke="#592e12" strokeWidth="1.7" />
            <circle cx="12" cy="14" r="1.6" fill="#fff2d6" />
            <circle cx="19" cy="13.5" r="1.4" fill="#fff2d6" />
          </>
        )}
      </svg>
    );
  }
  if (item.category === 'gem' || item.category === 'relic') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <polygon points="10,7 22,7 27,15 16,27 5,15" fill={item.color} stroke="#3c2640" strokeWidth="1.7" strokeLinejoin="round" />
        <polygon points="12,8 20,8 21,15 11,15" fill={item.accentColor} opacity="0.85" />
        <circle cx="13" cy="11" r="1.5" fill="#ffffff" />
      </svg>
    );
  }
  if (item.category === 'artisan') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <rect x="7" y="11" width="18" height="15" rx="4" fill={item.color} stroke="#633c18" strokeWidth="1.7" />
        <rect x="10" y="6" width="12" height="5" rx="2" fill={item.accentColor} stroke="#633c18" strokeWidth="1.4" />
        <circle cx="16" cy="18.5" r="4" fill={item.accentColor} opacity="0.85" />
        <circle cx="15" cy="17.5" r="1.3" fill="#ffffff" opacity="0.7" />
      </svg>
    );
  }
  if (item.category === 'fruit') {
    return (
      <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
        <path d="M16 10 V6" stroke="#6b3e1d" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M16 9 C20 5 24 6 22 10 C20 12 17 11 16 9 Z" fill="#49a844" />
        <circle cx="16" cy="19" r="9" fill={item.color} stroke="#592818" strokeWidth="1.7" />
        <ellipse cx="12.5" cy="16" rx="2.2" ry="3.4" fill="#ffffff" opacity="0.55" transform="rotate(-18 12.5 16)" />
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

export const SpeakerPortrait: React.FC<{
  speakerId: SpeakerId;
  mood?: PortraitMood;
  className?: string;
}> = ({ speakerId, mood = 'neutral', className = 'w-14 h-14' }) => {
  if (speakerId === 'player') {
    return (
      <svg
        viewBox="0 0 48 48"
        className={`${className} rounded-xl border-2 border-[#6b4120] bg-[#f4e4c1] shrink-0 shadow-sm`}
        aria-hidden="true"
      >
        <rect width="48" height="48" fill="#f2e2bc" />
        <path d="M8 48 C10 35 16 32 24 32 C32 32 38 35 40 48 Z" fill="#2d64b3" stroke="#1d3f75" strokeWidth="1.5" />
        <path d="M18 33 L24 40 L30 33 Z" fill="#e64e40" />
        <ellipse cx="24" cy="23" rx="10" ry="10.5" fill="#f7cfb0" stroke="#734828" strokeWidth="1.4" />
        {/* Farmer Cap */}
        <path d="M12 16 C13 8 35 8 36 16 Z" fill="#2a72d6" stroke="#184280" strokeWidth="1.3" />
        <rect x="10" y="14.5" width="28" height="3.2" rx="1.6" fill="#f2d64b" />
        <circle cx="19.5" cy="22.5" r="1.6" fill="#2c170a" />
        <circle cx="28.5" cy="22.5" r="1.6" fill="#2c170a" />
        <path d="M21 27 Q24 29.5 27 27" fill="none" stroke="#b55b4b" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (speakerId === 'sprite') {
    return (
      <svg
        viewBox="0 0 48 48"
        className={`${className} rounded-xl border-2 border-[#3e6e2e] bg-[#e6f4d8] shrink-0 shadow-sm`}
        aria-hidden="true"
      >
        <rect width="48" height="48" fill="#e6f4d8" />
        {/* Farm apprentice overalls */}
        <path d="M10 48 C12 37 17 34 24 34 C31 34 36 37 38 48 Z" fill="#3a6ea5" stroke="#1f4166" strokeWidth="1.5" />
        <rect x="17" y="34" width="14" height="14" fill="#d95f36" />
        <rect x="17.5" y="34" width="3" height="14" fill="#3a6ea5" />
        <rect x="27.5" y="34" width="3" height="14" fill="#3a6ea5" />
        <circle cx="19" cy="39" r="1.1" fill="#f7d560" />
        <circle cx="29" cy="39" r="1.1" fill="#f7d560" />
        {/* Cheerful face */}
        <ellipse cx="24" cy="24.5" rx="9.5" ry="9.5" fill="#fde0c4" stroke="#754c29" strokeWidth="1.3" />
        {/* Hair & rustic straw sun-cap */}
        <path d="M14.5 21 C15 14 33 14 33.5 21 C30 18 18 18 14.5 21 Z" fill="#6b4222" />
        <ellipse cx="24" cy="15.5" rx="13.5" ry="3.4" fill="#e5be63" stroke="#7a541d" strokeWidth="1.3" />
        <path d="M15.5 15 C16.5 8.5 31.5 8.5 32.5 15 Z" fill="#efd07c" stroke="#7a541d" strokeWidth="1.3" />
        <rect x="16" y="12.5" width="16" height="2.2" rx="1" fill="#3a8a47" />
        <circle cx="20.5" cy="24.5" r="1.6" fill="#24140a" />
        <circle cx="27.5" cy="24.5" r="1.6" fill="#24140a" />
        <path d="M21.2 28.6 Q24 31 26.8 28.6" fill="none" stroke="#c95b4b" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (speakerId === 'thomas') {
    return (
      <svg
        viewBox="0 0 48 48"
        className={`${className} rounded-xl border-2 border-[#6b4120] bg-[#f4e4c1] shrink-0 shadow-sm`}
        aria-hidden="true"
      >
        <rect width="48" height="48" fill="#f3e1ba" />
        <path d="M7 48 C9 35 16 32 24 32 C32 32 39 35 41 48 Z" fill="#3a4559" stroke="#222a38" strokeWidth="1.6" />
        <path d="M19 33 L24 41 L29 33 Z" fill="#f8f5ec" />
        <path d="M22 35 L26 35 L24 39 Z" fill="#c93a3a" />
        <ellipse cx="24" cy="23.5" rx="10.5" ry="10.5" fill="#f7cfb0" stroke="#734828" strokeWidth="1.4" />
        <rect x="11" y="13" width="26" height="3.2" rx="1.5" fill="#2b2f38" />
        <rect x="15" y="4" width="18" height="10" rx="2" fill="#343a46" stroke="#1e222a" strokeWidth="1.3" />
        <rect x="15" y="10.5" width="18" height="2.4" fill="#c93a3a" />
        <circle cx="19.5" cy="22" r="1.6" fill="#2c170a" />
        <circle cx="28.5" cy="22" r="1.6" fill="#2c170a" />
        <path d="M16 26.5 Q20 24.5 24 26.5 Q28 24.5 32 26.5 Q28 29.5 24 28 Q20 29.5 16 26.5 Z" fill="#f2efe9" stroke="#9e978e" strokeWidth="1" />
        {mood === 'happy' && <path d="M21 29.5 Q24 31.5 27 29.5" fill="none" stroke="#9e4d3e" strokeWidth="1.5" strokeLinecap="round" />}
      </svg>
    );
  }

  if (speakerId === 'goddess') {
    return (
      <svg
        viewBox="0 0 48 48"
        className={`${className} rounded-xl border-2 border-[#3c7352] bg-[#e6f3e8] shrink-0 shadow-sm`}
        aria-hidden="true"
      >
        <rect width="48" height="48" fill="#e6f3e8" />
        {/* Botanist Clara — natural sunlit garden sweater, scarf & chestnut hair */}
        <path d="M9 48 C11 36 17 33 24 33 C31 33 37 36 39 48 Z" fill="#4a8a63" stroke="#285239" strokeWidth="1.5" />
        <path d="M17 34 Q24 39 31 34 L29 40 Q24 43 19 40 Z" fill="#f2d680" stroke="#997728" strokeWidth="1" />
        <ellipse cx="24" cy="23" rx="13" ry="13.5" fill="#6b4428" />
        <ellipse cx="24" cy="22.5" rx="9.8" ry="10.2" fill="#fde3cf" stroke="#7a5138" strokeWidth="1.3" />
        <path d="M14 21 C15.5 11.5 22 10.5 24 10.5 C26 10.5 32.5 11.5 34 21 C30.5 16 27 15 24 15 C21 15 17.5 16 14 21 Z" fill="#7d4f2e" />
        {/* Wildflower pin in hair */}
        <circle cx="31.5" cy="14.5" r="2.6" fill="#fff6d6" stroke="#b58326" strokeWidth="0.9" />
        <circle cx="31.5" cy="14.5" r="1.1" fill="#e89a25" />
        {/* Friendly eyes & round botanical glasses */}
        <circle cx="19.8" cy="22.5" r="3" fill="none" stroke="#5c4228" strokeWidth="1.1" />
        <circle cx="28.2" cy="22.5" r="3" fill="none" stroke="#5c4228" strokeWidth="1.1" />
        <line x1="22.8" y1="22.5" x2="25.2" y2="22.5" stroke="#5c4228" strokeWidth="1.1" />
        <circle cx="19.8" cy="22.5" r="1.4" fill="#2c3e2e" />
        <circle cx="28.2" cy="22.5" r="1.4" fill="#2c3e2e" />
        <path d="M21 27 Q24 29.4 27 27" fill="none" stroke="#c9655b" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (speakerId === 'grandfather') {
    return (
      <svg
        viewBox="0 0 48 48"
        className={`${className} rounded-xl border-2 border-[#75512e] bg-[#ebd8b5] shrink-0 shadow-sm`}
        aria-hidden="true"
      >
        <rect width="48" height="48" fill="#e6cfa5" />
        <path d="M8 48 C10 35 16 32 24 32 C32 32 38 35 40 48 Z" fill="#7d5836" stroke="#4a311b" strokeWidth="1.5" />
        <ellipse cx="24" cy="22" rx="10" ry="10.5" fill="#edd1b2" stroke="#6e4b2c" strokeWidth="1.4" />
        <ellipse cx="24" cy="14" rx="15" ry="4" fill="#d9b25f" stroke="#7d5822" strokeWidth="1.3" />
        <path d="M15 13 C16 6 32 6 33 13 Z" fill="#e6c473" stroke="#7d5822" strokeWidth="1.3" />
        <path d="M17.5 21.5 Q19.5 19.5 21.5 21.5" fill="none" stroke="#422814" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M26.5 21.5 Q28.5 19.5 30.5 21.5" fill="none" stroke="#422814" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M15 25 C16 32 20 34 24 34 C28 34 32 32 33 25 C29 27 19 27 15 25 Z" fill="#f2ece1" stroke="#9e8f7b" strokeWidth="1" />
      </svg>
    );
  }

  const v = VILLAGERS[speakerId];
  return (
    <svg
      viewBox="0 0 48 48"
      className={`${className} rounded-xl border-2 border-[#6b4120] bg-[#f4e4c1] shrink-0 shadow-sm`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`vp-bg-${speakerId}`} cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fff9eb" />
          <stop offset="100%" stopColor="#e5cfa2" />
        </radialGradient>
      </defs>
      <rect width="48" height="48" fill={`url(#vp-bg-${speakerId})`} />
      <path d="M8 48 C9 35 16 32 24 32 C32 32 39 35 40 48 Z" fill={v.outfitColor} stroke="#4f2f17" strokeWidth="1.6" />
      <path d="M18 33 L24 41 L30 33 Z" fill={v.accentColor} />
      <rect x="20" y="27" width="8" height="7" rx="3" fill={v.skinColor} />
      <ellipse cx="24" cy="21" rx="14" ry="13.5" fill={v.hairColor} />
      <ellipse cx="24" cy="21.5" rx="10.5" ry="11" fill={v.skinColor} stroke="#734828" strokeWidth="1.4" />
      <path d="M13 19 C14 10 21 8 24 8 C27 8 34 10 35 19 C32 14 27 14 24 14 C21 14 16 14 13 19 Z" fill={v.hairColor} />
      {speakerId === 'kai' && (
        <path d="M12.5 16 Q24 11 35.5 16 L34.5 11.5 Q24 6.5 13.5 11.5 Z" fill="#6b3fa0" stroke="#3c1e63" strokeWidth="1.2" />
      )}
      {speakerId === 'saibara' && (
        <rect x="13" y="13" width="22" height="3.2" rx="1.4" fill="#e8e2d5" stroke="#6b645c" strokeWidth="1" />
      )}
      {speakerId === 'gotz' && (
        <rect x="13" y="12.5" width="22" height="3.5" rx="1.4" fill="#c94632" stroke="#6e2115" strokeWidth="1" />
      )}
      {mood === 'happy' ? (
        <>
          <path d="M17.5 22 Q19.5 19.5 21.5 22" fill="none" stroke="#2c170a" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M26.5 22 Q28.5 19.5 30.5 22" fill="none" stroke="#2c170a" strokeWidth="1.8" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="19.5" cy="21.5" rx={mood === 'surprised' ? 1.9 : 1.6} ry={mood === 'surprised' ? 2.5 : 2.2} fill="#2c170a" />
          <ellipse cx="28.5" cy="21.5" rx={mood === 'surprised' ? 1.9 : 1.6} ry={mood === 'surprised' ? 2.5 : 2.2} fill="#2c170a" />
          <circle cx="19" cy="20.6" r="0.7" fill="#ffffff" />
          <circle cx="28" cy="20.6" r="0.7" fill="#ffffff" />
        </>
      )}
      {speakerId === 'mary' && (
        <>
          <circle cx="19.5" cy="21.5" r="3.6" fill="none" stroke="#5c4278" strokeWidth="1.4" />
          <circle cx="28.5" cy="21.5" r="3.6" fill="none" stroke="#5c4278" strokeWidth="1.4" />
          <line x1="23.1" y1="21.5" x2="24.9" y2="21.5" stroke="#5c4278" strokeWidth="1.3" />
        </>
      )}
      {mood === 'sad' && (
        <>
          <path d="M17 18.5 L21.5 17.5" stroke="#5c361a" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M31 18.5 L26.5 17.5" stroke="#5c361a" strokeWidth="1.3" strokeLinecap="round" />
        </>
      )}
      <ellipse cx="16.5" cy="24.5" rx="2.4" ry="1.3" fill="#f07e7a" opacity={mood === 'blush' ? 0.85 : 0.45} />
      <ellipse cx="31.5" cy="24.5" rx="2.4" ry="1.3" fill="#f07e7a" opacity={mood === 'blush' ? 0.85 : 0.45} />
      {speakerId === 'saibara' ? (
        <path d="M16 25.5 C17 31 20.5 32.5 24 32.5 C27.5 32.5 31 31 32 25.5 C28 27 20 27 16 25.5 Z" fill="#dcd6cc" stroke="#8c857b" strokeWidth="1" />
      ) : speakerId === 'gotz' ? (
        <path d="M15.5 25 C16.5 31.5 20.5 33 24 33 C27.5 33 31.5 31.5 32.5 25 C28 27 20 27 15.5 25 Z" fill="#5e3a1e" stroke="#361f0e" strokeWidth="1" />
      ) : mood === 'surprised' ? (
        <circle cx="24" cy="27.2" r="2.1" fill="#c9655b" />
      ) : mood === 'sad' ? (
        <path d="M21.5 28 Q24 26.2 26.5 28" fill="none" stroke="#a65244" strokeWidth="1.6" strokeLinecap="round" />
      ) : (
        <path d="M21 26.2 Q24 28.8 27 26.2" fill="none" stroke="#b55b4b" strokeWidth="1.6" strokeLinecap="round" />
      )}
    </svg>
  );
};

export const VillagerPortrait: React.FC<{
  villagerId: VillagerId;
  mood?: PortraitMood;
  className?: string;
}> = ({ villagerId, mood = 'neutral', className = 'w-14 h-14' }) => (
  <SpeakerPortrait speakerId={villagerId} mood={mood} className={className} />
);

export const TitleEmblem: React.FC = () => (
  <svg
    viewBox="0 0 440 142"
    className="w-full max-w-[420px] h-auto drop-shadow-[0_10px_22px_rgba(18,12,6,0.52)]"
    role="img"
    aria-label="Vale da Colheita — Raízes do Rio Claro"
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
      RAÍZES DO RIO CLARO
    </text>
  </svg>
);
