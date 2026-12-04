import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface Props {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<Props> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`hm-btn-cream inline-flex items-center justify-center gap-2 rounded-lg font-bold whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'min-h-[44px] px-3 py-2 text-xs' : 'min-h-[44px] px-4 py-2.5 text-sm'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Instalar App (Offline)</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`hm-btn-cream inline-flex items-center justify-center gap-2 rounded-lg font-bold whitespace-nowrap shrink-0 cursor-pointer ${
            compact ? 'min-h-[44px] px-3 py-2 text-xs' : 'min-h-[44px] px-4 py-2.5 text-sm'
          }`}
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>Instalar no iPhone</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 pointer-events-auto">
            <div className="hm-wood-panel w-full max-w-sm rounded-xl p-5 text-left">
              <h3 className="font-pixel text-base font-bold text-[#3a2314]">
                Instalar no iPhone / iPad
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#4f321c]">
                1. Toque no botão <strong>Compartilhar</strong> na barra do Safari.
                <br />
                2. Role para baixo e toque em <strong>Adicionar à Tela de Início</strong>.
                <br />
                3. Jogue em tela cheia mesmo sem internet!
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="hm-btn mt-4 w-full min-h-[44px] rounded-lg px-4 py-2 text-sm font-bold cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-2 left-1/2 -translate-x-1/2 z-50 hm-wood-dark rounded-md px-3 py-1 text-xs font-bold text-[#ffe599] whitespace-nowrap pointer-events-none"
    >
      Modo Offline · Fazenda salva localmente
    </div>
  );
};
