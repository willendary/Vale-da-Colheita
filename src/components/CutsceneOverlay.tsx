import React, { useEffect, useState } from 'react';
import { ChevronRight, FastForward, Sparkles } from 'lucide-react';
import type {
  CutsceneBackdrop,
  CutsceneChoice,
  CutsceneDef,
  PortraitMood,
  SpeakerId,
  VillagerId,
} from '../game/types';
import { SpeakerPortrait } from './PixelIcons';

interface CutsceneOverlayProps {
  cutscene: CutsceneDef;
  onChoiceBonus?: (villagerId: VillagerId, amount: number) => void;
  onStoryChoice?: (choice: NonNullable<CutsceneChoice['storyChoice']>) => void;
  onComplete: () => void;
}

const IllustratedBackdrop: React.FC<{ kind: CutsceneBackdrop }> = ({ kind }) => {
  switch (kind) {
    case 'sunset_farm':
      return (
        <svg viewBox="0 0 800 380" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="cs-sunset-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3c2a5c" />
              <stop offset="45%" stopColor="#c45c44" />
              <stop offset="85%" stopColor="#f5b864" />
              <stop offset="100%" stopColor="#ffe59c" />
            </linearGradient>
          </defs>
          <rect width="800" height="380" fill="url(#cs-sunset-sky)" />
          <circle cx="580" cy="195" r="54" fill="#fff0b8" opacity="0.92" />
          <circle cx="580" cy="195" r="85" fill="#ffd27d" opacity="0.28" />
          <path d="M0 250 Q160 185 330 235 T680 215 L800 245 L800 380 L0 380 Z" fill="#5e4038" />
          <path d="M0 280 Q210 235 420 270 T800 265 L800 380 L0 380 Z" fill="#466936" />
          {/* Grandfather's Farmhouse Silhouette */}
          <rect x="160" y="210" width="130" height="75" rx="4" fill="#d4b488" stroke="#523018" strokeWidth="3" />
          <polygon points="145,212 225,160 305,212" fill="#a83b28" stroke="#4d180e" strokeWidth="3" />
          <rect x="248" y="155" width="22" height="36" fill="#7c736a" />
          <rect x="182" y="228" width="28" height="24" rx="2" fill="#ffe68c" stroke="#523018" strokeWidth="2.5" />
          <rect x="234" y="236" width="26" height="48" rx="4" fill="#6b3e1d" />
          {/* Soft golden fence */}
          <path d="M40 318 H760 M40 334 H760" stroke="#7d4a22" strokeWidth="5" />
          {[90, 190, 290, 390, 490, 590, 690].map((x) => (
            <rect key={x} x={x} y="304" width="10" height="44" rx="2" fill="#8f5628" />
          ))}
        </svg>
      );

    case 'morning_porch':
      return (
        <svg viewBox="0 0 800 380" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="cs-morn-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6bb4e8" />
              <stop offset="65%" stopColor="#b9e2fa" />
              <stop offset="100%" stopColor="#fff4d6" />
            </linearGradient>
          </defs>
          <rect width="800" height="380" fill="url(#cs-morn-sky)" />
          <circle cx="150" cy="95" r="38" fill="#fff6bd" />
          <ellipse cx="320" cy="90" rx="68" ry="22" fill="#ffffff" opacity="0.82" />
          <ellipse cx="620" cy="115" rx="82" ry="24" fill="#ffffff" opacity="0.78" />
          <path d="M0 235 Q180 175 370 225 T800 210 L800 380 L0 380 Z" fill="#5da652" />
          <path d="M0 280 Q240 245 480 280 T800 275 L800 380 L0 380 Z" fill="#77bd59" />
          {/* Winding dirt lane */}
          <path d="M350 380 Q410 315 470 285 Q520 262 560 255 L615 262 Q550 285 510 380 Z" fill="#d9b67e" />
          {/* Cherry blossom boughs */}
          <circle cx="90" cy="190" r="78" fill="#eba0be" />
          <circle cx="140" cy="160" r="62" fill="#ffd0e3" />
          <circle cx="715" cy="195" r="82" fill="#4aa047" />
          <circle cx="670" cy="175" r="56" fill="#74c963" />
        </svg>
      );

    case 'goddess_lake':
      return (
        <svg viewBox="0 0 800 380" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="cs-lake-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5aa0d6" />
              <stop offset="58%" stopColor="#a7dbf2" />
              <stop offset="100%" stopColor="#e8f6e8" />
            </linearGradient>
          </defs>
          <rect width="800" height="380" fill="url(#cs-lake-sky)" />
          <circle cx="640" cy="88" r="40" fill="#fff6c7" opacity="0.9" />
          <path d="M0 215 Q200 130 400 190 T800 175 L800 380 L0 380 Z" fill="#3a7a4f" />
          <ellipse cx="400" cy="300" rx="340" ry="88" fill="#2c84ad" />
          <ellipse cx="400" cy="295" rx="280" ry="62" fill="#4eb2d4" />
          {/* Natural stone crystal spring fountain */}
          <rect x="368" y="218" width="64" height="36" rx="8" fill="#9ea8a3" stroke="#5b6661" strokeWidth="3" />
          <path d="M388 228 Q400 200 412 228" fill="none" stroke="#e4f9ff" strokeWidth="5" strokeLinecap="round" />
          {/* Lotus pads & warm sunbeams on water */}
          <ellipse cx="290" cy="305" rx="28" ry="12" fill="#3a9454" />
          <circle cx="290" cy="300" r="8" fill="#ffb8d4" />
          <ellipse cx="520" cy="312" rx="30" ry="13" fill="#3a9454" />
          <circle cx="520" cy="307" r="9" fill="#ffb8d4" />
          <ellipse cx="400" cy="272" rx="68" ry="8" fill="#d9f7ff" opacity="0.55" />
        </svg>
      );

    case 'village_square':
      return (
        <svg viewBox="0 0 800 380" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="cs-sq-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#74b9eb" />
              <stop offset="100%" stopColor="#e6f5ff" />
            </linearGradient>
          </defs>
          <rect width="800" height="380" fill="url(#cs-sq-sky)" />
          <rect x="0" y="230" width="800" height="150" fill="#d9c6a3" />
          {/* Village buildings */}
          <rect x="65" y="140" width="170" height="110" rx="4" fill="#f7eed9" stroke="#6b4120" strokeWidth="3" />
          <polygon points="50,142 150,86 250,142" fill="#4b9454" stroke="#2c5e32" strokeWidth="3" />
          <rect x="560" y="145" width="175" height="105" rx="4" fill="#f7f4ec" stroke="#5c6c78" strokeWidth="3" />
          <polygon points="545,147 648,92 750,147" fill="#5c8eb0" stroke="#355a73" strokeWidth="3" />
          {/* Stone Fountain Centerpiece */}
          <ellipse cx="400" cy="295" rx="115" ry="38" fill="#9ea6ad" stroke="#5d646b" strokeWidth="3" />
          <ellipse cx="400" cy="292" rx="96" ry="28" fill="#5ec2e8" />
          <rect x="386" y="236" width="28" height="54" rx="6" fill="#c4ccd2" />
          <path d="M400 236 Q350 205 335 280 M400 236 Q450 205 465 280" fill="none" stroke="#e0f7ff" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'clinic_room':
      return (
        <svg viewBox="0 0 800 380" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="800" height="380" fill="#f5efe1" />
          <rect x="0" y="265" width="800" height="115" fill="#d9ba8c" />
          {/* Warm sunlit clinic window */}
          <rect x="300" y="60" width="200" height="140" rx="8" fill="#bfe8ff" stroke="#7d522c" strokeWidth="8" />
          <line x1="400" y1="60" x2="400" y2="200" stroke="#7d522c" strokeWidth="6" />
          <line x1="300" y1="130" x2="500" y2="130" stroke="#7d522c" strokeWidth="6" />
          {/* Cozy bed & red cross wall plaque */}
          <rect x="95" y="205" width="215" height="90" rx="10" fill="#ffffff" stroke="#8097a8" strokeWidth="3" />
          <rect x="95" y="238" width="215" height="56" rx="6" fill="#7cb9d9" />
          <rect x="615" y="95" width="54" height="54" rx="10" fill="#ffffff" stroke="#8aa0b0" strokeWidth="2.5" />
          <rect x="636" y="106" width="12" height="32" rx="2" fill="#d94a4a" />
          <rect x="626" y="116" width="32" height="12" rx="2" fill="#d94a4a" />
        </svg>
      );

    case 'starry_valley':
      return (
        <svg viewBox="0 0 800 380" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="cs-night-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f1838" />
              <stop offset="65%" stopColor="#1f3466" />
              <stop offset="100%" stopColor="#3c5c8f" />
            </linearGradient>
          </defs>
          <rect width="800" height="380" fill="url(#cs-night-sky)" />
          <circle cx="620" cy="96" r="36" fill="#fff7d1" />
          <circle cx="606" cy="88" r="32" fill="#182752" />
          {[80, 160, 240, 310, 420, 510, 690, 740, 120, 460].map((x, i) => (
            <circle key={x + i} cx={x} cy={45 + (i % 4) * 32} r={i % 2 === 0 ? 2.4 : 1.6} fill="#fffce0" opacity="0.85" />
          ))}
          <path d="M0 245 Q200 185 410 235 T800 215 L800 380 L0 380 Z" fill="#1b3038" />
          <path d="M0 285 Q240 250 500 290 T800 280 L800 380 L0 380 Z" fill="#234242" />
          {/* Warm glowing farmhouse windows in distance */}
          <rect x="330" y="242" width="18" height="14" rx="2" fill="#ffe27a" />
          <rect x="358" y="242" width="18" height="14" rx="2" fill="#ffe27a" />
        </svg>
      );

    case 'crystal_mine':
      return (
        <svg viewBox="0 0 800 380" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="cs-mine-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1b1521" />
              <stop offset="55%" stopColor="#30242e" />
              <stop offset="100%" stopColor="#42322b" />
            </linearGradient>
            <radialGradient id="cs-torch" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffcf70" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#ff8822" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="800" height="380" fill="url(#cs-mine-bg)" />
          {/* Cave rocky arches & stalactites */}
          <path d="M0 0 H800 V110 L710 65 L620 120 L520 55 L410 115 L290 60 L170 110 L70 70 L0 120 Z" fill="#17111a" />
          {/* Underground crystal pool */}
          <ellipse cx="220" cy="300" rx="180" ry="52" fill="#237c9c" />
          <ellipse cx="220" cy="296" rx="140" ry="34" fill="#5ce0f5" opacity="0.65" />
          {/* Glowing ore veins */}
          <polygon points="560,210 595,165 628,225 585,250" fill="#7ce8ff" stroke="#d4fbff" strokeWidth="2" />
          <polygon points="620,235 650,195 675,245 640,262" fill="#f7c948" stroke="#fff2b0" strokeWidth="2" />
          <polygon points="485,255 512,225 540,265" fill="#d97a40" />
          {/* Flickering torch halos */}
          <circle cx="170" cy="170" r="95" fill="url(#cs-torch)" />
          <circle cx="640" cy="165" r="105" fill="url(#cs-torch)" />
          <rect x="165" y="170" width="10" height="40" rx="2" fill="#6b401e" />
          <circle cx="170" cy="165" r="9" fill="#ffd970" />
          <rect x="635" y="165" width="10" height="40" rx="2" fill="#6b401e" />
          <circle cx="640" cy="160" r="9" fill="#ffd970" />
        </svg>
      );

    case 'sunny_beach':
      return (
        <svg viewBox="0 0 800 380" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="cs-beach-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3ba4e8" />
              <stop offset="65%" stopColor="#92dcfa" />
              <stop offset="100%" stopColor="#fff4cf" />
            </linearGradient>
            <linearGradient id="cs-ocean" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e7bc2" />
              <stop offset="60%" stopColor="#33a8d6" />
              <stop offset="100%" stopColor="#72e0e8" />
            </linearGradient>
          </defs>
          <rect width="800" height="380" fill="url(#cs-beach-sky)" />
          <circle cx="640" cy="86" r="42" fill="#fff3b0" />
          <ellipse cx="230" cy="78" rx="75" ry="20" fill="#ffffff" opacity="0.82" />
          {/* Ocean & foam waves */}
          <rect x="0" y="175" width="800" height="120" fill="url(#cs-ocean)" />
          <path d="M0 265 Q120 245 240 265 T480 265 T720 265 L800 265 L800 380 L0 380 Z" fill="#f2d594" />
          <path d="M0 268 Q120 248 240 268 T480 268 T720 268 L800 268" fill="none" stroke="#ffffff" strokeWidth="6" opacity="0.85" />
          {/* Wooden Ocean Pier */}
          <rect x="330" y="215" width="140" height="82" fill="#b37840" stroke="#663c18" strokeWidth="3" />
          {/* Caio's Beach Shack */}
          <rect x="545" y="180" width="165" height="90" rx="5" fill="#e6be85" stroke="#6e421e" strokeWidth="3" />
          <polygon points="525,184 628,136 730,184" fill="#7c44a8" stroke="#421d61" strokeWidth="3" />
          <rect x="558" y="182" width="24" height="18" fill="#ffd25a" />
          <rect x="606" y="182" width="24" height="18" fill="#ffd25a" />
          <rect x="654" y="182" width="24" height="18" fill="#ffd25a" />
        </svg>
      );

    case 'orchard_hills':
      return (
        <svg viewBox="0 0 800 380" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="cs-orchard-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#58b0e6" />
              <stop offset="60%" stopColor="#bce8fa" />
              <stop offset="100%" stopColor="#fff6d4" />
            </linearGradient>
          </defs>
          <rect width="800" height="380" fill="url(#cs-orchard-sky)" />
          <circle cx="170" cy="88" r="42" fill="#fff3b5" />
          <path d="M0 225 Q180 155 390 215 T800 195 L800 380 L0 380 Z" fill="#4f9b48" />
          <path d="M0 275 Q260 230 520 270 T800 255 L800 380 L0 380 Z" fill="#70b956" />
          {/* Crystal Greenhouse Dome */}
          <path d="M120 245 Q230 140 340 245 Z" fill="rgba(195, 244, 255, 0.72)" stroke="#4c8c9e" strokeWidth="4" />
          <rect x="120" y="245" width="220" height="58" fill="rgba(220, 250, 255, 0.78)" stroke="#4c8c9e" strokeWidth="4" />
          <line x1="230" y1="168" x2="230" y2="303" stroke="#5d9cb0" strokeWidth="3" />
          <line x1="175" y1="196" x2="175" y2="303" stroke="#5d9cb0" strokeWidth="2.5" />
          <line x1="285" y1="196" x2="285" y2="303" stroke="#5d9cb0" strokeWidth="2.5" />
          {/* Sunlit Fruit Trees */}
          {[500, 620, 710].map((tx, idx) => (
            <g key={tx}>
              <rect x={tx - 10} y={225} width="20" height="72" rx="4" fill="#6b3e1b" />
              <circle cx={tx} cy={205} r="48" fill="#3a8c3c" />
              <circle cx={tx - 16} cy={195} r="32" fill="#5ab34e" />
              <circle cx={tx - 12} cy={208} r="7" fill={idx === 0 ? '#e84142' : idx === 1 ? '#ff9f68' : '#ffa726'} />
              <circle cx={tx + 16} cy={195} r="7" fill={idx === 0 ? '#e84142' : idx === 1 ? '#ff9f68' : '#ffa726'} />
              <circle cx={tx + 4} cy={222} r="7" fill={idx === 0 ? '#e84142' : idx === 1 ? '#ff9f68' : '#ffa726'} />
            </g>
          ))}
        </svg>
      );

    case 'wedding_chapel':
      return (
        <svg viewBox="0 0 800 380" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="cs-wed-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#85c4f2" />
              <stop offset="55%" stopColor="#fde3eb" />
              <stop offset="100%" stopColor="#fff7d9" />
            </linearGradient>
          </defs>
          <rect width="800" height="380" fill="url(#cs-wed-sky)" />
          <path d="M0 265 Q240 225 480 260 T800 245 L800 380 L0 380 Z" fill="#66b359" />
          {/* Floral Wedding Arch */}
          <path d="M270 320 V165 C270 95 530 95 530 165 V320" fill="none" stroke="#fff8eb" strokeWidth="18" strokeLinecap="round" />
          <path d="M270 320 V165 C270 95 530 95 530 165 V320" fill="none" stroke="#e0c290" strokeWidth="4" />
          {[282, 325, 380, 440, 495, 518].map((fx, i) => (
            <circle key={fx} cx={fx} cy={i === 0 || i === 5 ? 175 : i === 1 || i === 4 ? 132 : 112} r="14" fill={i % 2 === 0 ? '#ff9eb8' : '#ffe373'} />
          ))}
          {/* Golden Celebration Bell */}
          <path d="M384 148 Q400 120 416 148 L424 176 H376 Z" fill="#f5c23b" stroke="#99680e" strokeWidth="2.5" />
          <circle cx="400" cy="180" r="5" fill="#b37812" />
          {/* Red Carpet & Falling Petals */}
          <polygon points="340,380 370,260 430,260 460,380" fill="#c9384a" />
          {[140, 210, 310, 490, 590, 670].map((px, i) => (
            <ellipse key={px} cx={px} cy={90 + (i % 3) * 55} rx="7" ry="4" fill="#ffc4d9" transform={`rotate(${i * 28} ${px} ${90 + (i % 3) * 55})`} />
          ))}
        </svg>
      );

    case 'season_turn':
    default:
      return (
        <svg viewBox="0 0 800 380" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="cs-turn-sky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#46a3db" />
              <stop offset="50%" stopColor="#94dcf5" />
              <stop offset="100%" stopColor="#ffe89c" />
            </linearGradient>
          </defs>
          <rect width="800" height="380" fill="url(#cs-turn-sky)" />
          <circle cx="400" cy="145" r="56" fill="#fff2a8" />
          <path d="M0 255 Q210 195 420 245 T800 225 L800 380 L0 380 Z" fill="#4c9c43" />
          <path d="M0 295 Q280 255 550 295 T800 285 L800 380 L0 380 Z" fill="#6bc251" />
        </svg>
      );
  }
};

export const CutsceneOverlay: React.FC<CutsceneOverlayProps> = ({
  cutscene,
  onChoiceBonus,
  onStoryChoice,
  onComplete,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [choiceReply, setChoiceReply] = useState<{
    speaker: SpeakerId;
    speakerName: string;
    mood?: PortraitMood;
    text: string;
  } | null>(null);
  const [revealedChars, setRevealedChars] = useState(0);

  const step = cutscene.steps[stepIdx] ?? cutscene.steps[0];
  const activeSpeaker = choiceReply ? choiceReply.speaker : step.speaker;
  const activeSpeakerName = choiceReply ? choiceReply.speakerName : step.speakerName;
  const activeMood = choiceReply ? choiceReply.mood : step.mood;
  const activeText = choiceReply ? choiceReply.text : step.text;
  const isFullyRevealed = revealedChars >= activeText.length;

  useEffect(() => {
    setStepIdx(0);
    setChoiceReply(null);
    setRevealedChars(0);
  }, [cutscene.id]);

  useEffect(() => {
    setRevealedChars(0);
    const id = window.setInterval(() => {
      setRevealedChars((prev) => {
        if (prev >= activeText.length) {
          window.clearInterval(id);
          return prev;
        }
        return prev + 3;
      });
    }, 22);
    return () => window.clearInterval(id);
  }, [activeText]);

  const handleAdvance = () => {
    if (!isFullyRevealed) {
      setRevealedChars(activeText.length);
      return;
    }
    if (!choiceReply && step.choices && step.choices.length > 0) {
      return; // Wait for player choice
    }
    if (choiceReply) {
      setChoiceReply(null);
    }
    if (stepIdx + 1 < cutscene.steps.length) {
      setStepIdx((i) => i + 1);
    } else {
      onComplete();
    }
  };

  const handleSelectChoice = (choice: CutsceneChoice) => {
    if (choice.friendshipBonus && onChoiceBonus) {
      onChoiceBonus(choice.friendshipBonus.villagerId, choice.friendshipBonus.amount);
    }
    if (choice.storyChoice && onStoryChoice) {
      onStoryChoice(choice.storyChoice);
    }
    setChoiceReply({
      speaker: choice.replySpeaker,
      speakerName: step.speakerName,
      mood: choice.replyMood ?? 'happy',
      text: choice.reply,
    });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (!choiceReply && step.choices && step.choices.length > 0 && isFullyRevealed) return;
        handleAdvance();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        onComplete();
      }
    };
    const onGamepadAction = (ev: Event) => {
      const action = (ev as CustomEvent<string>).detail;
      if (action === 'confirm') {
        if (!choiceReply && step.choices && step.choices.length > 0 && isFullyRevealed) {
          const active = document.activeElement as HTMLElement | null;
          if (active && active.tagName === 'BUTTON') {
            active.click();
          } else {
            handleSelectChoice(step.choices[0]);
          }
          return;
        }
        handleAdvance();
      } else if (action === 'cancel' || action === 'pause') {
        onComplete();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('gamepad-action', onGamepadAction);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('gamepad-action', onGamepadAction);
    };
  });

  const showingChoices = !choiceReply && Boolean(step.choices && step.choices.length > 0) && isFullyRevealed;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Cena: ${cutscene.title}`}
      data-testid="cutscene-overlay"
      className="fixed inset-0 z-50 bg-[#120d09] flex flex-col justify-between overflow-hidden"
    >
      {/* Top Cinematic Letterbox Bar */}
      <div className="bg-[#120d09] px-4 py-2.5 sm:px-6 flex items-center justify-between gap-2 border-b border-[#3a2718] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-[#ffd166] shrink-0" />
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-[#e6c280] truncate">
              {cutscene.chapterLabel}
            </p>
            <h2 className="font-pixel text-xs sm:text-sm font-bold text-[#fff8e6] truncate">
              {cutscene.title}
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="min-h-[38px] px-3 rounded-lg bg-[#2e1e12] border border-[#6e4929] text-[#f5dfb3] text-xs font-bold flex items-center gap-1.5 hover:bg-[#3f2918] cursor-pointer shrink-0"
        >
          <FastForward className="w-3.5 h-3.5" />
          <span>Pular</span>
        </button>
      </div>

      {/* Illustrated 2D Cinematic Scene Stage */}
      <div
        onClick={handleAdvance}
        className="relative flex-1 min-h-0 flex items-end justify-center overflow-hidden cursor-pointer select-none"
      >
        <div className="absolute inset-0">
          <IllustratedBackdrop kind={step.backdrop} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#120d09] via-transparent to-[#120d09]/40 pointer-events-none" />

        {/* Classic Storybook Wooden Dialogue Panel */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            if (!showingChoices) handleAdvance();
          }}
          className="relative z-10 w-full max-w-2xl mx-3 mb-4 sm:mb-6 hm-wood-panel rounded-2xl p-4 sm:p-5 flex flex-col gap-3"
        >
          <div className="flex items-start gap-3 sm:gap-4">
            <SpeakerPortrait
              speakerId={activeSpeaker}
              mood={activeMood}
              className="w-16 h-16 sm:w-20 sm:h-20"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-pixel text-xs sm:text-sm font-bold text-[#5c3012]">
                  {activeSpeakerName}
                </span>
                <span className="text-[11px] font-extrabold text-[#8a6035] tabular-nums">
                  {stepIdx + 1}/{cutscene.steps.length}
                </span>
              </div>
              <p className="mt-1.5 text-sm sm:text-base font-bold leading-relaxed text-[#2b180b] min-h-[3.5rem]">
                {activeText.slice(0, revealedChars)}
              </p>
            </div>
          </div>

          {showingChoices && step.choices ? (
            <div className="flex flex-col gap-2 pt-1 border-t-2 border-[#cbb07d]">
              {step.choices.map((ch, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectChoice(ch)}
                  className="hm-btn-cream min-h-[44px] px-4 py-2 rounded-xl text-left text-xs sm:text-sm font-extrabold text-[#3a2314] hover:bg-[#fff6dc] cursor-pointer"
                >
                  {ch.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={handleAdvance}
                className="hm-btn-green min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>
                  {!isFullyRevealed
                    ? 'Completar'
                    : stepIdx + 1 < cutscene.steps.length
                    ? 'Continuar'
                    : 'Começar na Fazenda'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Cinematic Letterbox Bar */}
      <div className="h-4 sm:h-5 bg-[#120d09] border-t border-[#3a2718] shrink-0" />
    </div>
  );
};
