import React, { useState } from 'react';
import {
  CheckCircle2,
  Hammer,
  Landmark,
  PartyPopper,
  Sparkles,
  Trees,
  X,
} from 'lucide-react';
import { ITEMS, SEASON_META } from '../game/data';
import { festivalKey, getFestivalOn, getFestivalsInSeason, getNextFestival } from '../game/festivals';
import {
  ARTISAN_RECIPES,
  MUSEUM_DONATABLE_ITEMS,
  SPRITE_CONTRACTS,
} from '../game/expansion';
import type { ItemId, SpriteRole, WorldState } from '../game/types';
import { MINE_CHECKPOINTS, MINE_MAX_FLOOR, mineFloorInfo } from '../game/depth';
import { ItemPixelIcon, SpeakerPortrait } from './PixelIcons';

const ModalShell: React.FC<{
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  onClose: () => void;
  testId?: string;
  children: React.ReactNode;
}> = ({ title, subtitle, icon, onClose, testId, children }) => (
  <div
    role="dialog"
    aria-modal="true"
    aria-label={title}
    data-testid={testId}
    className="fixed inset-0 z-40 flex items-center justify-center p-2.5 sm:p-4 bg-[#1a1008]/75"
    onClick={onClose}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className="hm-wood-panel w-full max-w-2xl max-h-[88vh] rounded-2xl flex flex-col overflow-hidden"
    >
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b-2 border-[#c7a670] bg-[#eed7aa] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#734520] text-[#ffe8b3] flex items-center justify-center shrink-0">
            {icon}
          </div>
          <div className="min-w-0">
            <h2 className="font-pixel text-xs sm:text-sm font-bold text-[#3f200b] truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-[11px] font-bold text-[#754d29] truncate">{subtitle}</p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="hm-btn-cream w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-3.5 sm:p-4 overflow-y-auto flex-1">{children}</div>
    </div>
  </div>
);

export const WorkshopModal: React.FC<{
  world: WorldState;
  onCraft: (recipeId: string) => void;
  onClose: () => void;
}> = ({ world, onCraft, onClose }) => {
  const hasWorkshop = world.upgrades.artisanWorkshop;
  return (
    <ModalShell
      title="Oficina Artesanal da Fazenda"
      subtitle={`Perícia Pecuária Nv.${world.skills.pecuaria.level} · Ouro: ${world.gold} G`}
      icon={<Hammer className="w-5 h-5" />}
      onClose={onClose}
      testId="workshop-modal"
    >
      <div className="flex flex-col gap-3">
        <div className="rounded-xl bg-[#fdf4df] border-2 border-[#cbb07d] p-3 text-xs font-bold text-[#5c391b] flex items-center justify-between gap-2">
          <span>
            Transforme leite, ovos, lã, frutas e minérios em produtos artesanais de altíssimo valor!
          </span>
          {hasWorkshop && (
            <span className="px-2 py-0.5 rounded-md bg-[#dff4df] border border-[#68b56c] text-[#226628] text-[10px] font-extrabold shrink-0">
              Oficina Expandida (+20%)
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {ARTISAN_RECIPES.map((r) => {
            const inputDef = ITEMS[r.inputItemId];
            const outputDef = ITEMS[r.outputItemId];
            const owned = world.inventory[r.inputItemId] ?? 0;
            const canCraft = owned >= r.inputQty;
            return (
              <div
                key={r.id}
                className="rounded-xl bg-[#fbf1d9] border-2 border-[#c7a772] p-3 flex flex-col justify-between gap-2"
              >
                <div className="flex items-start gap-2.5">
                  <div className="w-11 h-11 rounded-xl bg-[#eedcb6] border border-[#b38c52] flex items-center justify-center shrink-0">
                    <ItemPixelIcon itemId={r.outputItemId} className="w-8 h-8" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#8c5a24]">
                      {r.machineName}
                    </p>
                    <h3 className="font-pixel text-xs font-bold text-[#3f200b] truncate">
                      {outputDef.name}
                    </h3>
                    <p className="text-[11px] font-bold text-[#6e4b2b] mt-0.5 leading-snug">
                      {r.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#d9be8d]">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#4f2f16]">
                    <ItemPixelIcon itemId={r.inputItemId} className="w-4 h-4" />
                    <span>
                      {inputDef.name}:{' '}
                      <span className={canCraft ? 'text-[#287a32]' : 'text-[#b83228]'}>
                        {owned}/{r.inputQty}
                      </span>
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={!canCraft}
                    onClick={() => onCraft(r.id)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-extrabold cursor-pointer ${
                      canCraft ? 'hm-btn-green' : 'bg-[#d9c7a3] text-[#8c7352] cursor-not-allowed'
                    }`}
                  >
                    Produzir
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ModalShell>
  );
};

export const SpritesModal: React.FC<{
  world: WorldState;
  onHire: (role: SpriteRole) => void;
  onClose: () => void;
}> = ({ world, onHire, onClose }) => {
  const daysFor = (role: SpriteRole) =>
    role === 'water'
      ? world.sprites.waterDaysLeft
      : role === 'harvest'
      ? world.sprites.harvestDaysLeft
      : world.sprites.animalsDaysLeft;

  return (
    <ModalShell
      title="Casa dos Aprendizes Rurais"
      subtitle={`Amizade com a Cooperativa: ${world.sprites.hearts} ♥ · Ouro: ${world.gold} G`}
      icon={<Trees className="w-5 h-5" />}
      onClose={onClose}
      testId="sprites-modal"
    >
      <div className="flex flex-col gap-3">
        <div className="rounded-xl bg-[#e7f7ea] border-2 border-[#68b578] p-3 flex items-center gap-3">
          <SpeakerPortrait speakerId="sprite" mood="happy" className="w-14 h-14" />
          <p className="text-xs sm:text-sm font-bold text-[#1f4d28] leading-snug">
            “Olá, fazendeiro! Somos a cooperativa de aprendizes rurais do vale! Contrate nossa ajuda por 3 dias e trabalharemos na sua fazenda logo ao amanhecer!”
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {SPRITE_CONTRACTS.map((c) => {
            const activeDays = daysFor(c.role);
            const canAfford = world.gold >= c.costGold;
            return (
              <div
                key={c.role}
                className="rounded-xl bg-[#fbf1d9] border-2 border-[#c7a772] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-10 h-10 rounded-xl border-2 border-[#4f2c14] flex items-center justify-center text-white font-pixel text-sm font-bold shrink-0"
                    style={{ backgroundColor: c.color }}
                  >
                    {c.spriteName.slice(0, 1)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-pixel text-xs font-bold text-[#3f200b]">
                        {c.spriteName} — {c.title}
                      </h3>
                      {activeDays > 0 && (
                        <span className="px-2 py-0.5 rounded-md bg-[#dff4df] border border-[#68b56c] text-[#226628] text-[10px] font-extrabold">
                          Ativo: {activeDays} {activeDays === 1 ? 'dia' : 'dias'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-[#6b4827] mt-0.5">{c.desc}</p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onHire(c.role)}
                  className={`min-h-[42px] px-4 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer shrink-0 ${
                    canAfford ? 'hm-btn-green' : 'bg-[#d9c7a3] text-[#8c7352] cursor-not-allowed'
                  }`}
                >
                  {activeDays > 0 ? `+3 Dias (${c.costGold} G)` : `Contratar (${c.costGold} G)`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </ModalShell>
  );
};

export const MuseumModal: React.FC<{
  world: WorldState;
  onDonate: (itemId: ItemId) => void;
  onClose: () => void;
}> = ({ world, onDonate, onClose }) => {
  const total = MUSEUM_DONATABLE_ITEMS.length;
  const donatedCount = world.museumDonated.length;
  const pct = Math.round((donatedCount / total) * 100);

  return (
    <ModalShell
      title="Biblioteca & Museu do Vale (Marina)"
      subtitle={`Acervo Histórico: ${donatedCount}/${total} peças (${pct}%)`}
      icon={<Landmark className="w-5 h-5" />}
      onClose={onClose}
      testId="museum-modal"
    >
      <div className="flex flex-col gap-3">
        <div className="rounded-xl bg-[#f3ecfa] border-2 border-[#947bc2] p-3 flex items-center gap-3">
          <SpeakerPortrait speakerId="mary" mood="happy" className="w-14 h-14" />
          <div className="flex-1 min-w-0">
            <p className="text-xs sm:text-sm font-bold text-[#3b295c] leading-snug">
              “Cada gema, relíquia antiga ou peixe lendário doado preserva a história do Vale do Rio Claro — e recompensa você em ouro e prestígio!”
            </p>
            <div className="mt-2 h-2.5 w-full rounded-full bg-[#dcd0ed] overflow-hidden border border-[#7c62ab]">
              <div
                className="h-full bg-[#7c58c4] transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {MUSEUM_DONATABLE_ITEMS.map((entry) => {
            const donated = world.museumDonated.includes(entry.itemId);
            const owned = world.inventory[entry.itemId] ?? 0;
            const def = ITEMS[entry.itemId];
            return (
              <div
                key={entry.itemId}
                className={`rounded-xl border-2 p-3 flex flex-col justify-between gap-2 ${
                  donated
                    ? 'bg-[#eaf6ea] border-[#76b87b]'
                    : 'bg-[#fbf1d9] border-[#c7a772]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#eedcb6] border border-[#b38c52] flex items-center justify-center shrink-0">
                    <ItemPixelIcon itemId={entry.itemId} className="w-7 h-7" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#6e4e9e]">
                      {entry.category}
                    </span>
                    <h3 className="font-pixel text-xs font-bold text-[#3f200b] truncate">
                      {def.name}
                    </h3>
                    <p className="text-[11px] font-bold text-[#6b4827] mt-0.5 leading-snug">
                      {entry.lore}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#d9be8d]">
                  <span className="text-xs font-extrabold text-[#9c5a08]">
                    Prêmio: +{entry.rewardGold} G
                  </span>
                  {donated ? (
                    <span className="flex items-center gap-1 text-xs font-extrabold text-[#25732c]">
                      <CheckCircle2 className="w-4 h-4" /> Em Exposição
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={owned <= 0}
                      onClick={() => onDonate(entry.itemId)}
                      className={`min-h-[34px] px-3 rounded-lg text-xs font-extrabold cursor-pointer ${
                        owned > 0
                          ? 'hm-btn-green'
                          : 'bg-[#d9c7a3] text-[#8c7352] cursor-not-allowed'
                      }`}
                    >
                      {owned > 0 ? `Doar (${owned})` : 'Não possui'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ModalShell>
  );
};

export const FestivalModal: React.FC<{
  world: WorldState;
  onAttend: (offeringItemId?: ItemId) => void;
  onClose: () => void;
}> = ({ world, onAttend, onClose }) => {
  const seasonMeta = SEASON_META[world.season];
  const festival = getFestivalOn(world.season, world.day);
  const next = getNextFestival(world.season, world.day);
  const shown = festival ?? next?.festival ?? null;
  const alreadyAttended = shown
    ? (world.story.festivalAttendedKeys ?? []).includes(festivalKey(shown, world.year))
    : false;
  const isFestivalToday = Boolean(festival);

  const offeringCandidates = (Object.keys(world.inventory) as ItemId[]).filter((id) => {
    const qty = world.inventory[id] ?? 0;
    if (qty <= 0) return false;
    const cat = ITEMS[id].category;
    return ['crop', 'fruit', 'artisan', 'dish', 'animal', 'fish', 'seed', 'forage'].includes(cat);
  });

  const [selectedOffering, setSelectedOffering] = useState<ItemId | ''>(
    offeringCandidates.find(
      (id) => shown && shown.preferredCategories.includes(ITEMS[id].category)
    ) ??
      offeringCandidates[0] ??
      ''
  );

  if (!shown) return null;

  return (
    <ModalShell
      title={shown.name}
      subtitle={`${seasonMeta.name}, Dia ${shown.day} · Praça da Vila do Rio Claro`}
      icon={<PartyPopper className="w-5 h-5" />}
      onClose={onClose}
      testId="festival-modal"
    >
      <div className="flex flex-col gap-3.5">
        <div className="rounded-xl bg-[#fff4d4] border-2 border-[#d99d36] p-3.5 flex items-center gap-3">
          <SpeakerPortrait speakerId={shown.hostId} mood="happy" className="w-16 h-16" />
          <div className="flex-1 min-w-0">
            <h3 className="font-pixel text-xs font-bold text-[#5c3012]">{shown.hostName}</h3>
            <p className="text-xs sm:text-sm font-bold text-[#3f2410] mt-1 leading-snug">
              {alreadyAttended
                ? `“${shown.name} já foi celebrado neste ano! A próxima festa do vale já está no calendário.”`
                : !isFestivalToday
                ? `“${shown.name} acontece no Dia ${shown.day} de ${seasonMeta.name}. ${shown.offeringHint}”`
                : shown.hostLine}
            </p>
            <p className="text-[11px] font-bold text-[#8a5b24] mt-1">
              {shown.description} Atividade: {shown.activity}.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-[#f7ebd1] border border-[#cfb17e] p-2.5 text-xs font-bold text-[#6e4621]">
          <p className="font-extrabold uppercase tracking-wider text-[10px] mb-1">
            Calendário de {seasonMeta.name}
          </p>
          {getFestivalsInSeason(world.season).map((f) => (
            <p key={f.id}>
              Dia {f.day}: {f.name}
              {(world.story.festivalAttendedKeys ?? []).includes(festivalKey(f, world.year))
                ? ' ✓ celebrado'
                : f.day === world.day
                ? ' · hoje!'
                : ''}
            </p>
          ))}
        </div>

        {isFestivalToday && !alreadyAttended && (
          <>
            <div className="flex flex-col gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#6e4621]">
                Escolha sua oferenda (opcional) — {shown.offeringHint}
              </p>
              {offeringCandidates.length === 0 ? (
                <p className="text-xs font-bold text-[#7d5836] bg-[#f7ebd1] rounded-xl p-3 border border-[#cfb17e]">
                  Você não tem produtos na mochila agora, mas ainda pode participar da festa e
                  ganhar amizade com todos os moradores!
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                  {offeringCandidates.map((id) => {
                    const def = ITEMS[id];
                    const selected = selectedOffering === id;
                    const preferred = shown.preferredCategories.includes(def.category);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedOffering(selected ? '' : id)}
                        className={`p-2 rounded-xl border-2 flex items-center gap-2 text-left cursor-pointer ${
                          selected
                            ? 'bg-[#ffe49e] border-[#783f0d]'
                            : 'bg-[#fbf1d9] border-[#c7a772] hover:bg-[#fff6dc]'
                        }`}
                      >
                        <ItemPixelIcon itemId={id} className="w-6 h-6 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-[#3f200b] truncate">
                            {def.name}
                            {preferred ? ' ★' : ''}
                          </p>
                          <p className="text-[10px] font-bold text-[#8a5b24]">
                            {def.sellPrice} G · x{world.inventory[id]}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-xl bg-[#eef7e8] border border-[#72b86d] p-2.5 text-xs font-bold text-[#255e28] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#d48b11] shrink-0" />
              <span>
                Recompensas: +{shown.friendshipReward} Amizade com todos os 10 moradores,{' '}
                {shown.baseRewardGold} G de prêmio
                {shown.grantsPowerBerry
                  ? ' e um Fruto da Terra na sua primeira vitória em festival principal!'
                  : '!'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onAttend(selectedOffering || undefined)}
              className="hm-btn-green min-h-[46px] rounded-xl font-pixel text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <PartyPopper className="w-4 h-4" />
              <span>Celebrar {shown.name}!</span>
            </button>
          </>
        )}
      </div>
    </ModalShell>
  );
};

/** v0.5.0: escada/elevador da Mina de 30 andares. */
export const MineElevatorModal: React.FC<{
  world: WorldState;
  onTravel: (floor: number, viaElevator: boolean) => void;
  onClose: () => void;
}> = ({ world, onTravel, onClose }) => {
  const info = mineFloorInfo(world.mineFloor);
  const checkpoints = world.mineCheckpoints ?? [];
  const btn =
    'min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
  return (
    <ModalShell
      title={`Mina do Vale — Andar ${world.mineFloor}/${MINE_MAX_FLOOR}`}
      subtitle={`${info.name} · Energia ${Math.round(world.player.stamina)}/${world.player.maxStamina}`}
      icon={<Hammer className="w-5 h-5" />}
      onClose={onClose}
      testId="mine-elevator-modal"
    >
      <div className="flex flex-col gap-3">
        <p className="rounded-xl bg-[#efe0bd] border-2 border-[#b38f5c] p-3 text-xs sm:text-sm font-bold text-[#5c391b] leading-snug">
          {info.hint} Descer fundo cansa um pouco; leve comida e volte pelo
          elevador nos marcos (5, 10, 15, 20, 25, 30).
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={world.mineFloor <= 1}
            onClick={() => onTravel(world.mineFloor - 1, false)}
            className={`${btn} hm-btn-cream`}
          >
            ↑ Subir 1 andar
          </button>
          <button
            type="button"
            disabled={world.mineFloor >= MINE_MAX_FLOOR}
            onClick={() => onTravel(world.mineFloor + 1, false)}
            className={`${btn} hm-btn-green`}
          >
            ↓ Descer 1 andar
          </button>
        </div>
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8c5a24]">
          Elevador de marcos
        </p>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            disabled={world.mineFloor === 1}
            onClick={() => onTravel(1, true)}
            className={`${btn} hm-btn-cream`}
          >
            Andar 1 · Saída
          </button>
          {MINE_CHECKPOINTS.map((floor) => {
            const unlocked = checkpoints.includes(floor);
            const special = mineFloorInfo(floor);
            return (
              <button
                key={floor}
                type="button"
                disabled={!unlocked || world.mineFloor === floor}
                onClick={() => onTravel(floor, true)}
                className={`${btn} ${unlocked ? 'hm-btn' : 'bg-[#d9c7a3] text-[#8c7352]'}`}
                title={unlocked ? special.name : 'Desça pelas escadas até lá uma vez'}
              >
                {unlocked ? `Andar ${floor}` : `Andar ${floor} 🔒`}
                <span className="block text-[10px] font-bold opacity-80">
                  {unlocked ? special.name : 'não alcançado'}
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-[11px] font-semibold text-[#7c502b] leading-snug">
          Pistas do caderno do avô: tesouro no 10, fonte termal no 15, lago
          subterrâneo no 20, câmara antiga no 25 e o Coração de Cristal no 30.
        </p>
      </div>
    </ModalShell>
  );
};
