import React from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { TitleEmblem } from './PixelIcons';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  hasSave: boolean;
  savedInfo?: string;
  onStartNew: () => void;
  onContinue: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSave,
  savedInfo,
  onStartNew,
  onContinue,
}) => {
  return (
    <div className="fixed inset-0 z-30 flex flex-col items-center justify-between px-4 py-6 sm:py-10 pointer-events-none">
      {/* Upper calm negative space with bespoke SVG wooden emblem */}
      <div className="w-full flex flex-col items-center mt-2 sm:mt-6 pointer-events-auto">
        <TitleEmblem />
      </div>

      {/* Lower-center action cluster keeping the live pixel farm visible in middle */}
      <div className="w-full max-w-xs flex flex-col items-center gap-3 mb-2 pointer-events-auto">
        {hasSave ? (
          <>
            <button
              type="button"
              data-start="true"
              onClick={onContinue}
              className="hm-btn-green w-full min-h-[52px] rounded-xl px-6 py-3 flex items-center justify-center gap-2.5 font-pixel text-sm sm:text-base font-bold cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current shrink-0" />
              <span>Continuar Fazenda</span>
            </button>
            {savedInfo && (
              <p className="text-xs font-bold text-[#fff8e0] text-stroke-dark text-center">
                {savedInfo}
              </p>
            )}
            <button
              type="button"
              onClick={onStartNew}
              className="hm-btn w-full min-h-[46px] rounded-xl px-5 py-2.5 flex items-center justify-center gap-2 text-sm font-extrabold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>Nova Fazenda</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            data-start="true"
            onClick={onStartNew}
            className="hm-btn-green w-full min-h-[54px] rounded-xl px-6 py-3 flex items-center justify-center gap-2.5 font-pixel text-sm sm:text-base font-bold cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current shrink-0" />
            <span>Começar Fazenda</span>
          </button>
        )}

        <PWAInstallButton />
      </div>

      {/* Single flat borderless control hint line in bottom safe margin */}
      <p className="bg-[#231308]/75 rounded-md px-3 py-1 text-[11px] sm:text-xs font-bold text-[#fff8e2] text-center whitespace-nowrap overflow-hidden text-ellipsis max-w-full">
        v0.6.0 · Anos 2–3, seca e assembleia · WASD / D-Pad Mover · Espaço / Botão A Ação · 1-7 Ferramentas · 8 Item · P Pausa
      </p>
    </div>
  );
};
