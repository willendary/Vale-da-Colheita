import React, { useState } from 'react';
import { Check, Gift, Heart, Moon, Save, ShoppingBag, Sparkles, X } from 'lucide-react';
import {
  DAYS_PER_SEASON,
  FESTIVAL_DAY,
  ITEMS,
  SEASON_META,
  VILLAGERS,
  VILLAGER_LIST,
  getHeartLevel,
  getShopItemsForSeason,
} from '../game/data';
import type { DaySummary, ItemId, VillagerId, WorldState } from '../game/types';
import {
  ItemPixelIcon,
  SeasonPixelIcon,
  VillagerPortrait,
  WeatherPixelIcon,
} from './PixelIcons';
import { PWAInstallButton } from './PWAInstallButton';

export type ActiveModal =
  | null
  | { type: 'dialogue'; villagerId: VillagerId; text: string; reaction?: 'love' | 'like' | 'neutral' }
  | { type: 'bag'; tab: 'bag' | 'village' | 'calendar' }
  | { type: 'shop' }
  | { type: 'sleep_confirm' }
  | { type: 'summary'; summary: DaySummary }
  | { type: 'pause' };

interface GameModalsProps {
  modal: ActiveModal;
  world: WorldState;
  onClose: () => void;
  onEquipItem: (itemId: ItemId) => void;
  onEatItem: (itemId: ItemId) => void;
  onGiftVillager: (villagerId: VillagerId, itemId: ItemId) => void;
  onOpenShop: () => void;
  onBuyItem: (itemId: ItemId, qty: number) => void;
  onSellItem: (itemId: ItemId, qty: number) => void;
  onConfirmSleep: () => void;
  onSaveNow: () => void;
  onRestartFarm: () => void;
  onReturnTitle: () => void;
}

const WEATHER_LABELS = {
  ensolarado: 'Ensolarado',
  chuvoso: 'Chuvoso (rega automática!)',
  ventando: 'Brisa Forte',
  nevando: 'Nevando',
};

export const GameModals: React.FC<GameModalsProps> = ({
  modal,
  world,
  onClose,
  onEquipItem,
  onEatItem,
  onGiftVillager,
  onOpenShop,
  onBuyItem,
  onSellItem,
  onConfirmSleep,
  onSaveNow,
  onRestartFarm,
  onReturnTitle,
}) => {
  const [bagTab, setBagTab] = useState<'bag' | 'village' | 'calendar'>(
    modal?.type === 'bag' ? modal.tab : 'bag'
  );
  const [shopTab, setShopTab] = useState<'buy' | 'sell'>('buy');
  const [showGiftList, setShowGiftList] = useState(false);

  React.useEffect(() => {
    if (modal?.type === 'bag') setBagTab(modal.tab);
    if (modal?.type !== 'dialogue') setShowGiftList(false);
  }, [modal]);

  if (!modal) return null;

  // 1. DIALOGUE MODAL (Classic Bottom RPG Frame)
  if (modal.type === 'dialogue') {
    const def = VILLAGERS[modal.villagerId];
    const vState = world.villagers[modal.villagerId];
    const heart = getHeartLevel(vState.friendship);
    const giftableItems = (Object.entries(world.inventory) as [ItemId, number][]).filter(
      ([id, count]) => count > 0 && ITEMS[id].category !== 'seed'
    );

    return (
      <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/45 p-3 sm:p-6 pointer-events-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Conversa com ${def.name}`}
          className="hm-wood-panel w-full max-w-xl rounded-2xl p-4 sm:p-5 flex flex-col gap-3"
        >
          <div className="flex items-start gap-3">
            <VillagerPortrait villagerId={modal.villagerId} className="w-16 h-16" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-pixel text-sm sm:text-base font-bold text-[#3a2314]">
                    {def.name}
                  </h2>
                  <p className="text-xs font-bold text-[#7c502b]">{def.role}</p>
                </div>
                <div className="flex items-center gap-1" aria-label={`${heart.hearts} de 5 corações`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Heart
                      key={i}
                      className="w-4 h-4"
                      style={{
                        color: i < heart.hearts ? heart.color : '#b89f7d',
                        fill: i < heart.hearts ? heart.color : 'transparent',
                      }}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-2 text-sm sm:text-base font-bold leading-relaxed text-[#2d1a0d]">
                “{modal.text}”
              </p>
            </div>
          </div>

          {showGiftList && !vState.giftedToday && (
            <div className="border-t-2 border-[#cbb07d] pt-2.5">
              <p className="text-xs font-extrabold text-[#6b4222] mb-2">
                Escolha um presente da sua mochila:
              </p>
              {giftableItems.length === 0 ? (
                <p className="text-xs text-[#7c502b]">
                  Colha vegetais, flores, ovos ou pesque peixes para presentear!
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                  {giftableItems.map(([id, qty]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        onGiftVillager(modal.villagerId, id);
                        setShowGiftList(false);
                      }}
                      className="hm-btn-cream min-h-[40px] px-2.5 py-1 rounded-lg flex items-center gap-1.5 text-xs font-bold cursor-pointer"
                    >
                      <ItemPixelIcon itemId={id} className="w-5 h-5" />
                      <span>{ITEMS[id].shortName}</span>
                      <span className="tabular-nums text-[#7c502b]">×{qty}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            {modal.villagerId === 'jeff' && (
              <button
                type="button"
                onClick={onOpenShop}
                className="hm-btn-green min-h-[44px] px-4 rounded-xl flex items-center gap-2 text-xs sm:text-sm font-bold cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Abrir Armazém</span>
              </button>
            )}
            {!vState.giftedToday && (
              <button
                type="button"
                onClick={() => setShowGiftList((s) => !s)}
                className="hm-btn-cream min-h-[44px] px-3.5 rounded-xl flex items-center gap-1.5 text-xs sm:text-sm font-bold cursor-pointer"
              >
                <Gift className="w-4 h-4 text-[#c94a5a]" />
                <span>Presentear</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="hm-btn min-h-[44px] px-5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. BAG, VILLAGE JOURNAL & SEASONS CALENDAR MODAL
  if (modal.type === 'bag') {
    const ownedItems = (Object.entries(world.inventory) as [ItemId, number][]).filter(
      ([, qty]) => qty > 0
    );
    const seasonMeta = SEASON_META[world.season];

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-3 sm:p-5 pointer-events-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mochila e Diário da Fazenda"
          className="hm-wood-panel w-full max-w-lg max-h-[86vh] rounded-2xl p-4 sm:p-5 flex flex-col gap-3 overflow-hidden"
        >
          {/* Header & Tabs */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 bg-[#dfca9d] p-1 rounded-xl border-2 border-[#8c5d30]">
              {(
                [
                  { id: 'bag', label: 'Mochila' },
                  { id: 'village', label: 'Vila' },
                  { id: 'calendar', label: 'Estações' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setBagTab(t.id)}
                  className={`min-h-[38px] px-3 rounded-lg text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap ${
                    bagTab === t.id
                      ? 'bg-[#5b361a] text-[#fff8e0]'
                      : 'text-[#4f321c] hover:bg-[#ecdab4]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar mochila"
              className="hm-btn-cream min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto pr-1 space-y-2.5">
            {bagTab === 'bag' && (
              <>
                <p className="text-xs font-bold text-[#6b4222]">
                  Selecione uma semente para plantar, uma colheita para enviar na Caixa, ou coma
                  alimentos para recuperar energia.
                </p>
                {ownedItems.length === 0 ? (
                  <div className="py-10 text-center text-sm font-bold text-[#7c502b]">
                    Sua mochila está vazia. Visite o Armazém do Jeff na Vila para comprar sementes!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ownedItems.map(([id, qty]) => {
                      const def = ITEMS[id];
                      const isEquipped = world.player.heldItem === id;
                      return (
                        <div
                          key={id}
                          className={`rounded-xl p-2.5 border-2 flex flex-col gap-2 ${
                            isEquipped
                              ? 'bg-[#fff3ce] border-[#b86419]'
                              : 'bg-[#efe0bd] border-[#b38f5c]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-10 h-10 rounded-lg bg-[#e2cda2] border border-[#8c5d30] flex items-center justify-center shrink-0">
                              <ItemPixelIcon itemId={id} className="w-7 h-7" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-sm font-extrabold text-[#3a2314] truncate">
                                  {def.name}
                                </span>
                                <span className="font-pixel text-xs font-bold tabular-nums text-[#6b4222]">
                                  ×{qty}
                                </span>
                              </div>
                              <p className="text-[11px] font-semibold text-[#6b4222] leading-snug">
                                {def.sellPrice} G · {def.description}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onEquipItem(id);
                                onClose();
                              }}
                              className="hm-btn-green flex-1 min-h-[38px] px-2.5 rounded-lg text-xs font-bold cursor-pointer"
                            >
                              {isEquipped ? 'Equipado' : 'Equipar [6]'}
                            </button>
                            {def.staminaRestore && (
                              <button
                                type="button"
                                onClick={() => onEatItem(id)}
                                className="hm-btn-cream min-h-[38px] px-2.5 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap"
                              >
                                Comer (+{def.staminaRestore})
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {bagTab === 'village' && (
              <div className="space-y-2.5">
                {VILLAGER_LIST.map((vid) => {
                  const def = VILLAGERS[vid];
                  const state = world.villagers[vid];
                  const heart = getHeartLevel(state.friendship);
                  return (
                    <div
                      key={vid}
                      className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 flex items-start gap-3"
                    >
                      <VillagerPortrait villagerId={vid} className="w-12 h-12" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-pixel text-xs sm:text-sm font-bold text-[#3a2314]">
                            {def.name}
                          </span>
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Heart
                                key={i}
                                className="w-3.5 h-3.5"
                                style={{
                                  color: i < heart.hearts ? heart.color : '#bda583',
                                  fill: i < heart.hearts ? heart.color : 'transparent',
                                }}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs font-bold text-[#7c502b]">
                          {def.role} · {heart.label}
                        </p>
                        <p className="text-xs text-[#4f321c] mt-1">{def.scheduleHint}</p>
                        <p className="text-[11px] font-bold text-[#6b4222] mt-1">
                          Ama: {def.lovedItems.map((i) => ITEMS[i].shortName).join(', ')}
                          {state.talkedToday ? ' · Conversou hoje' : ''}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {bagTab === 'calendar' && (
              <div className="space-y-3">
                <div className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <SeasonPixelIcon season={world.season} className="w-8 h-8" />
                    <div>
                      <h3 className="font-pixel text-sm font-bold text-[#3a2314]">
                        {seasonMeta.name} · Ano {world.year}
                      </h3>
                      <p className="text-xs font-bold text-[#6b4222]">
                        Dia {world.day} de {DAYS_PER_SEASON}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center justify-end gap-1.5 text-xs font-extrabold text-[#3a2314]">
                      <span>Amanhã:</span>
                      <WeatherPixelIcon weather={world.tomorrowWeather} className="w-4 h-4" />
                    </div>
                    <p className="text-[11px] font-bold text-[#6b4222]">
                      {WEATHER_LABELS[world.tomorrowWeather]}
                    </p>
                  </div>
                </div>

                {/* 15-Day Seasonal Grid */}
                <div className="grid grid-cols-5 gap-1.5">
                  {Array.from({ length: DAYS_PER_SEASON }, (_, idx) => {
                    const d = idx + 1;
                    const isToday = d === world.day;
                    const isFestival = d === FESTIVAL_DAY;
                    return (
                      <div
                        key={d}
                        className={`rounded-lg p-2 text-center border-2 ${
                          isToday
                            ? 'bg-[#ffd88a] border-[#4a2711]'
                            : isFestival
                            ? 'bg-[#f8d7da] border-[#c94a5a]'
                            : 'bg-[#efe0bd] border-[#c4a678]'
                        }`}
                      >
                        <div className="font-pixel text-xs font-bold tabular-nums text-[#3a2314]">
                          {d}
                        </div>
                        <div className="text-[10px] font-bold text-[#6b4222] truncate">
                          {isFestival ? 'Festival' : isToday ? 'Hoje' : ''}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 text-xs leading-relaxed text-[#4f321c]">
                  <p className="font-extrabold text-[#3a2314]">
                    Dia {FESTIVAL_DAY}: {seasonMeta.festivalName}
                  </p>
                  <p className="mt-0.5">{seasonMeta.festivalDesc}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 3. JEFF'S GENERAL STORE (ARMAZÉM)
  if (modal.type === 'shop') {
    const shopItems = getShopItemsForSeason(world.season);
    const sellableItems = (Object.entries(world.inventory) as [ItemId, number][]).filter(
      ([, qty]) => qty > 0
    );

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-3 sm:p-5 pointer-events-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Armazém do Jeff"
          className="hm-wood-panel w-full max-w-lg max-h-[86vh] rounded-2xl p-4 sm:p-5 flex flex-col gap-3 overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-pixel text-sm sm:text-base font-bold text-[#3a2314]">
                Armazém do Jeff
              </h2>
              <p className="text-xs font-bold text-[#7c502b]">
                Sementes de {SEASON_META[world.season].name} · Seu Ouro:{' '}
                <strong className="tabular-nums text-[#9c5a08]">{world.gold} G</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar armazém"
              className="hm-btn-cream min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 bg-[#dfca9d] p-1 rounded-xl border-2 border-[#8c5d30] self-start">
            <button
              type="button"
              onClick={() => setShopTab('buy')}
              className={`min-h-[38px] px-4 rounded-lg text-xs sm:text-sm font-extrabold cursor-pointer ${
                shopTab === 'buy' ? 'bg-[#5b361a] text-[#fff8e0]' : 'text-[#4f321c]'
              }`}
            >
              Comprar
            </button>
            <button
              type="button"
              onClick={() => setShopTab('sell')}
              className={`min-h-[38px] px-4 rounded-lg text-xs sm:text-sm font-extrabold cursor-pointer ${
                shopTab === 'sell' ? 'bg-[#5b361a] text-[#fff8e0]' : 'text-[#4f321c]'
              }`}
            >
              Vender Direto
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 space-y-2">
            {shopTab === 'buy' ? (
              shopItems.map((id) => {
                const def = ITEMS[id];
                const price = def.buyPrice ?? 0;
                const canAfford = world.gold >= price;
                const owned = world.inventory[id] ?? 0;
                return (
                  <div
                    key={id}
                    className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-[#e2cda2] border border-[#8c5d30] flex items-center justify-center shrink-0">
                        <ItemPixelIcon itemId={id} className="w-7 h-7" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-[#3a2314] truncate">
                          {def.name}{' '}
                          {owned > 0 && (
                            <span className="text-xs font-bold text-[#6b4222]">(Tem {owned})</span>
                          )}
                        </p>
                        <p className="text-[11px] font-semibold text-[#6b4222]">
                          {def.description}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyItem(id, 1)}
                      className={`min-h-[42px] px-3.5 rounded-xl font-pixel text-xs font-bold tabular-nums whitespace-nowrap shrink-0 ${
                        canAfford
                          ? 'hm-btn-green cursor-pointer'
                          : 'bg-[#cbb893] text-[#7c6a4e] border-2 border-[#a89572] cursor-not-allowed'
                      }`}
                    >
                      {price} G
                    </button>
                  </div>
                );
              })
            ) : sellableItems.length === 0 ? (
              <p className="py-10 text-center text-sm font-bold text-[#7c502b]">
                Nenhum item na mochila para vender agora.
              </p>
            ) : (
              sellableItems.map(([id, qty]) => {
                const def = ITEMS[id];
                return (
                  <div
                    key={id}
                    className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ItemPixelIcon itemId={id} className="w-7 h-7 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-[#3a2314] truncate">
                          {def.name} ×{qty}
                        </p>
                        <p className="text-xs font-bold text-[#7c502b] tabular-nums">
                          {def.sellPrice} G cada
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSellItem(id, 1)}
                      className="hm-btn min-h-[40px] px-3.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap"
                    >
                      Vender 1 (+{def.sellPrice} G)
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  }

  // 4. SLEEP CONFIRMATION MODAL
  if (modal.type === 'sleep_confirm') {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4 pointer-events-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dormir e encerrar o dia"
          className="hm-wood-panel w-full max-w-sm rounded-2xl p-5 text-center space-y-4"
        >
          <div className="mx-auto w-12 h-12 rounded-xl bg-[#3c2d5e] border-2 border-[#23193b] flex items-center justify-center">
            <Moon className="w-6 h-6 text-[#ffe082]" />
          </div>
          <div>
            <h2 className="font-pixel text-base font-bold text-[#3a2314]">Dormir até amanhã?</h2>
            <p className="mt-1.5 text-sm font-semibold text-[#5a3b22]">
              Suas plantações regadas vão crescer, Zack pagará pela Caixa de Envio e sua fazenda
              será salva offline automaticamente.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="hm-btn-cream flex-1 min-h-[46px] rounded-xl text-sm font-extrabold cursor-pointer"
            >
              Continuar Dia
            </button>
            <button
              type="button"
              onClick={onConfirmSleep}
              className="hm-btn-green flex-1 min-h-[46px] rounded-xl text-sm font-extrabold cursor-pointer"
            >
              Dormir e Salvar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 5. END-OF-DAY SUMMARY MODAL (RESUMO DO DIA)
  if (modal.type === 'summary') {
    const { summary } = modal;
    const nextSeasonMeta = SEASON_META[summary.nextSeason];
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#141a2e]/85 p-4 pointer-events-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Resumo do Dia"
          className="hm-wood-panel w-full max-w-md rounded-2xl p-5 space-y-4"
        >
          <div className="text-center border-b-2 border-[#cbb07d] pb-3">
            <h2 className="font-pixel text-base sm:text-lg font-bold text-[#3a2314]">
              Resumo do Dia {summary.completedDay}
            </h2>
            <p className="text-xs font-bold text-[#6b4222] mt-0.5">
              {SEASON_META[summary.completedSeason].name} · Ano {summary.completedYear}
            </p>
          </div>

          {/* Shipped breakdown */}
          <div className="space-y-1.5 max-h-36 overflow-y-auto">
            {summary.shipped.length === 0 ? (
              <p className="text-sm font-semibold text-[#7c502b] text-center py-2">
                Nenhum item enviado na Caixa de Envio hoje.
              </p>
            ) : (
              summary.shipped.map((entry) => (
                <div
                  key={entry.itemId}
                  className="flex items-center justify-between text-sm font-bold text-[#3a2314] bg-[#efe0bd] rounded-lg px-3 py-1.5"
                >
                  <span className="flex items-center gap-2">
                    <ItemPixelIcon itemId={entry.itemId} className="w-5 h-5" />
                    {ITEMS[entry.itemId].name} ×{entry.quantity}
                  </span>
                  <span className="font-pixel text-xs tabular-nums text-[#9c5a08]">
                    +{entry.total} G
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Key Overnight Metrics */}
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-[#efe0bd] border border-[#b38f5c] p-2.5">
              <div className="text-[11px] font-bold text-[#6b4222]">Ganho na Caixa</div>
              <div className="font-pixel text-base font-bold tabular-nums text-[#9c5a08]">
                +{summary.totalEarned} G
              </div>
            </div>
            <div className="rounded-xl bg-[#efe0bd] border border-[#b38f5c] p-2.5">
              <div className="text-[11px] font-bold text-[#6b4222]">Plantas Cresceram</div>
              <div className="font-pixel text-base font-bold tabular-nums text-[#3b7d31]">
                {summary.cropsGrown}
              </div>
            </div>
          </div>

          {/* Tomorrow Preview */}
          <div className="rounded-xl bg-[#e7d3aa] border border-[#a8824c] p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SeasonPixelIcon season={summary.nextSeason} className="w-6 h-6" />
              <div>
                <div className="text-xs font-extrabold text-[#3a2314]">
                  Amanhã: {nextSeasonMeta.name}, Dia {summary.nextDay}
                </div>
                <div className="text-[11px] font-bold text-[#6b4222]">
                  Clima: {WEATHER_LABELS[summary.nextWeather]}
                </div>
              </div>
            </div>
            <WeatherPixelIcon weather={summary.nextWeather} className="w-6 h-6 shrink-0" />
          </div>

          {summary.isFestivalTomorrow && summary.festivalName && (
            <div className="rounded-xl bg-[#f8d7da] border border-[#c94a5a] p-2.5 flex items-center gap-2 text-xs font-extrabold text-[#7a1c28]">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Hoje é {summary.festivalName} na Praça da Vila!</span>
            </div>
          )}

          <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#3b7d31]">
            <Check className="w-4 h-4" />
            <span>Progresso salvo offline no dispositivo</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="hm-btn-green w-full min-h-[48px] rounded-xl font-pixel text-sm font-bold cursor-pointer"
          >
            Acordar no Dia {summary.nextDay}
          </button>
        </div>
      </div>
    );
  }

  // 6. PAUSE MODAL
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4 pointer-events-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Jogo Pausado"
        className="hm-wood-panel w-full max-w-sm rounded-2xl p-5 space-y-4 text-center"
      >
        <h2 className="font-pixel text-lg font-bold text-[#3a2314]">Pausa</h2>

        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-[#efe0bd] border border-[#b38f5c] p-2">
            <div className="text-[10px] font-bold text-[#6b4222]">Estação</div>
            <div className="font-pixel text-xs font-bold text-[#3a2314]">
              {SEASON_META[world.season].short} {world.day}
            </div>
          </div>
          <div className="rounded-xl bg-[#efe0bd] border border-[#b38f5c] p-2">
            <div className="text-[10px] font-bold text-[#6b4222]">Ouro</div>
            <div className="font-pixel text-xs font-bold tabular-nums text-[#9c5a08]">
              {world.gold} G
            </div>
          </div>
          <div className="rounded-xl bg-[#efe0bd] border border-[#b38f5c] p-2">
            <div className="text-[10px] font-bold text-[#6b4222]">Colheitas</div>
            <div className="font-pixel text-xs font-bold tabular-nums text-[#3b7d31]">
              {world.totalHarvested}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="hm-btn-green w-full min-h-[46px] rounded-xl font-pixel text-sm font-bold cursor-pointer"
          >
            Continuar
          </button>

          <button
            type="button"
            onClick={onSaveNow}
            className="hm-btn-cream w-full min-h-[44px] rounded-xl flex items-center justify-center gap-2 text-sm font-extrabold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Salvar Agora (Offline)</span>
          </button>

          <PWAInstallButton compact />

          <button
            type="button"
            onClick={onRestartFarm}
            className="hm-btn-cream w-full min-h-[44px] rounded-xl text-sm font-extrabold text-[#8b3a24] cursor-pointer"
          >
            Reiniciar Fazenda
          </button>

          <button
            type="button"
            onClick={onReturnTitle}
            className="hm-btn w-full min-h-[44px] rounded-xl text-sm font-extrabold cursor-pointer"
          >
            Tela Inicial
          </button>
        </div>
      </div>
    </div>
  );
};
