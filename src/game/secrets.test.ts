import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALLOWED_BACKING_INSTRUMENTS,
  ALLOWED_LEAD_INSTRUMENTS,
  ALLOWED_PERCUSSION_INSTRUMENTS,
  NOTE_FREQ,
  SOUNDTRACK_LIST,
  getAmbientProfile,
  resolveSceneTrack,
  type SceneAudioContext,
} from './audio';
import { SPRITE_CONTRACTS } from './expansion';
import { QUESTS } from './quests';
import { CUTSCENES } from './story';
import {
  addInventory,
  changeMineFloor,
  checkAmbientZoneSecrets,
  createInitialWorldState,
  deserializeWorld,
  jumpToSeason,
  performAction,
  resolveFishingCatch,
  serializeWorld,
  travelToZone,
  triggerKonamiSecret,
  triggerTvEasterEgg,
} from './engine';
import { SECRETS, checkKonamiMatch, mapKeyToKonamiDirection, unlockSecret } from './secrets';

function baseAudioCtx(overrides: Partial<SceneAudioContext> = {}): SceneAudioContext {
  return {
    phase: 'playing',
    season: 'primavera',
    zone: 'farm',
    weather: 'ensolarado',
    minutes: 540,
    isFestival: false,
    interior: 'none',
    hasAnimals: true,
    jukeboxOverride: 'auto',
    ...overrides,
  };
}

describe('Scene-Specific Soundtracks & Ambient Soundscapes', () => {
  it('exposes 17 distinct original tracks covering every scene and context', () => {
    assert.equal(SOUNDTRACK_LIST.length, 17);
    const ids = new Set(SOUNDTRACK_LIST.map((s) => s.id));
    assert.equal(ids.size, 17);

    // Every single major scene resolves to its own distinct song
    assert.equal(resolveSceneTrack(baseAudioCtx({ phase: 'title' })), 'title');
    assert.equal(resolveSceneTrack(baseAudioCtx({ zone: 'farm', season: 'primavera' })), 'primavera');
    assert.equal(resolveSceneTrack(baseAudioCtx({ zone: 'farm', season: 'verao' })), 'verao');
    assert.equal(resolveSceneTrack(baseAudioCtx({ zone: 'farm', season: 'outono' })), 'outono');
    assert.equal(resolveSceneTrack(baseAudioCtx({ zone: 'farm', season: 'inverno' })), 'inverno');
    assert.equal(resolveSceneTrack(baseAudioCtx({ zone: 'village' })), 'village');
    assert.equal(resolveSceneTrack(baseAudioCtx({ zone: 'lake' })), 'lake');
    assert.equal(resolveSceneTrack(baseAudioCtx({ zone: 'orchard' })), 'orchard');
    assert.equal(resolveSceneTrack(baseAudioCtx({ zone: 'beach' })), 'beach');
    assert.equal(resolveSceneTrack(baseAudioCtx({ zone: 'mine' })), 'mine');
    assert.equal(resolveSceneTrack(baseAudioCtx({ interior: 'house' })), 'house');
    assert.equal(resolveSceneTrack(baseAudioCtx({ interior: 'shop' })), 'shop');
    assert.equal(resolveSceneTrack(baseAudioCtx({ minutes: 1200 })), 'night');
    assert.equal(resolveSceneTrack(baseAudioCtx({ zone: 'village', isFestival: true })), 'festival');
    assert.equal(resolveSceneTrack(baseAudioCtx({ phase: 'cutscene' })), 'cutscene');
    assert.equal(resolveSceneTrack(baseAudioCtx({ phase: 'cutscene', interior: 'wedding' })), 'wedding');
    assert.equal(resolveSceneTrack(baseAudioCtx({ jukeboxOverride: 'secret_theme' })), 'secret_theme');
  });

  it('enforces late-1990s PS1 JRPG General MIDI acoustic instrumentation and valid 64-step melodies on all 17 tracks', () => {
    for (const song of SOUNDTRACK_LIST) {
      assert.ok(
        ALLOWED_LEAD_INSTRUMENTS.includes(song.leadInstrument),
        `${song.id} leadInstrument must be an allowed acoustic solo instrument`
      );
      assert.ok(
        ALLOWED_BACKING_INSTRUMENTS.includes(song.backingInstrument),
        `${song.id} backingInstrument must be nylon_guitar, pizzicato, or harp`
      );
      if (song.secondaryBackingInstrument) {
        assert.ok(ALLOWED_BACKING_INSTRUMENTS.includes(song.secondaryBackingInstrument));
      }
      assert.equal(song.bassInstrument, 'upright_bass', `${song.id} must use upright_bass`);
      assert.ok(
        ALLOWED_PERCUSSION_INSTRUMENTS.includes(song.percussion),
        `${song.id} percussion must be none, marimba, glockenspiel, or tambourine`
      );
      assert.equal(song.lead.length, 64, `${song.id} lead must have 64 steps`);
      assert.equal(song.backing.length, 64, `${song.id} backing must have 64 steps`);
      assert.equal(song.bass.length, 64, `${song.id} bass must have 64 steps`);

      // Verify every pitch token resolves cleanly in NOTE_FREQ
      for (const note of [...song.lead, ...song.backing, ...song.bass, ...(song.secondaryBacking ?? [])]) {
        if (note !== '_' && note !== '~') {
          assert.ok(NOTE_FREQ[note] !== undefined, `Unknown note ${note} in ${song.id}`);
        }
      }
      if (song.percPattern && (song.percussion === 'marimba' || song.percussion === 'glockenspiel')) {
        assert.equal(song.percPattern.length, 64, `${song.id} percPattern must have 64 steps`);
        for (const p of song.percPattern) {
          if (p !== '_') {
            assert.ok(NOTE_FREQ[p] !== undefined, `Unknown pitched perc note ${p} in ${song.id}`);
          }
        }
      }
    }

    // Main theme specifically uses wood_flute + nylon_guitar + harp + upright_bass with zero percussion
    const mainTheme = SOUNDTRACK_LIST.find((s) => s.id === 'title')!;
    assert.equal(mainTheme.leadInstrument, 'wood_flute');
    assert.equal(mainTheme.backingInstrument, 'nylon_guitar');
    assert.equal(mainTheme.secondaryBackingInstrument, 'harp');
    assert.equal(mainTheme.percussion, 'none');
  });

  it('contains zero spiritual, supernatural, or occult terminology in user-visible game catalogs', () => {
    const forbidden = /\b(deusa|duende|duendes|kappa|oculto|ocultismo|esp[íi]rito|esp[íi]ritos|esp[íi]rita|m[áa]gic[ao]s?|altar|oferenda|elixir|canal 444)\b/i;
    const corpus: string[] = [
      ...SOUNDTRACK_LIST.flatMap((s) => [s.title, s.subtitle]),
      ...SECRETS.flatMap((s) => [s.title, s.hint, s.lore, s.badge, s.rewardDesc]),
      ...SPRITE_CONTRACTS.flatMap((c) => [c.spriteName, c.title, c.desc]),
      ...QUESTS.flatMap((q) => [q.title, q.description]),
      ...Object.values(CUTSCENES).flatMap((c) => [
        c.title,
        c.chapterLabel,
        ...c.steps.flatMap((s) => [s.speakerName, s.text]),
      ]),
    ];
    for (const text of corpus) {
      assert.equal(forbidden.test(text), false, `Forbidden spiritual/occult term found in: "${text}"`);
    }
  });

  it('produces accurate ambient nature profiles for birds, animals, wind, rain, ocean, night, and mine', () => {
    const springFarm = getAmbientProfile(baseAudioCtx({ zone: 'farm', season: 'primavera' }));
    assert.ok(springFarm.birdsRate > 0.7, 'spring farm should have active songbirds');
    assert.ok(springFarm.animalsRate > 0.5, 'farm with animals should have animal ambience');
    assert.equal(springFarm.rainLevel, 0);

    const rainyLake = getAmbientProfile(baseAudioCtx({ zone: 'lake', weather: 'chuvoso' }));
    assert.ok(rainyLake.rainLevel > 0.7, 'rainy weather should activate rain soundscape');
    assert.ok(rainyLake.frogsRate > 0.5, 'rainy lake should have frogs');
    assert.equal(rainyLake.birdsRate, 0, 'birds stay sheltered in heavy rain');

    const beachDay = getAmbientProfile(baseAudioCtx({ zone: 'beach', season: 'verao' }));
    assert.ok(beachDay.surfLevel > 0.5, 'beach should have ocean waves');
    assert.ok(beachDay.seagullsRate > 0.5, 'beach should have seagulls');

    const autumnWind = getAmbientProfile(baseAudioCtx({ zone: 'farm', season: 'outono', weather: 'ventando' }));
    assert.ok(autumnWind.windLevel > 0.7, 'windy weather should boost wind bed');

    const nightOut = getAmbientProfile(baseAudioCtx({ zone: 'farm', season: 'verao', minutes: 1260 }));
    assert.ok(nightOut.cricketsRate > 0.6, 'summer night should have crickets and owls');
    assert.equal(nightOut.birdsRate, 0);

    const indoorsRain = getAmbientProfile(baseAudioCtx({ interior: 'house', weather: 'chuvoso' }));
    assert.equal(indoorsRain.indoorsMuffled, true);
    assert.ok(indoorsRain.rainLevel > 0 && indoorsRain.rainLevel < rainyLake.rainLevel);

    const mine = getAmbientProfile(baseAudioCtx({ zone: 'mine' }));
    assert.ok(mine.caveDripLevel > 0.7, 'mine should have echoing water drips');
    assert.equal(mine.birdsRate, 0);
  });
});

describe('12 Playable Secrets, Easter Eggs & 4 Seasons System', () => {
  it('defines 12 unique secrets and unlocks idempotently with rewards', () => {
    assert.equal(SECRETS.length, 12);
    const world = createInitialWorldState();
    const startGold = world.gold;
    const first = unlockSecret(world, 'kappa_lake');
    assert.ok(first?.unlocked);
    assert.equal(world.gold, startGold + 600);
    assert.ok(world.discoveredSecrets.includes('kappa_lake'));

    // Second call is idempotent
    const second = unlockSecret(world, 'kappa_lake');
    assert.equal(second?.unlocked, false);
    assert.equal(world.gold, startGold + 600);
  });

  it('triggers Konami code, TV 16:44 Easter egg, Well treasure, Mine Floor 5, Kappa, and Ambient Secrets', () => {
    const world = createInitialWorldState();

    // Konami sequence matching
    const keys = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight'];
    const dirs = keys.map(mapKeyToKonamiDirection).filter(Boolean) as string[];
    assert.equal(checkKonamiMatch(dirs), true);
    const konami = triggerKonamiSecret(world);
    assert.equal(konami.unlocked, true);
    assert.ok(world.discoveredSecrets.includes('konami_code'));

    // TV 16:44 Easter egg
    world.minutes = 1004; // 16:44
    const tv = triggerTvEasterEgg(world);
    assert.equal(tv.unlocked, true);
    assert.ok(world.discoveredSecrets.includes('grandfather_clock_0444'));
    assert.equal(world.inventory.reliquia_vale, 1);

    // Farm Well 3x treasure
    performAction(world, { kind: 'tool', id: 'regador' }, { tx: 10, ty: 4 });
    performAction(world, { kind: 'tool', id: 'regador' }, { tx: 10, ty: 4 });
    const well3 = performAction(world, { kind: 'tool', id: 'regador' }, { tx: 10, ty: 4 });
    assert.equal(well3.secretUnlocked, 'chimney_treasure');
    assert.equal(world.inventory.barra_ouro, 1);

    // Morning animal whisper (06:30)
    world.minutes = 390;
    const dog = world.animals.find((a) => a.type === 'dog')!;
    world.player.x = dog.x;
    world.player.y = dog.y + 0.5;
    world.player.dir = 'up';
    const petRes = performAction(world, { kind: 'tool', id: 'mao' }, { tx: Math.round(dog.x), ty: Math.round(dog.y) });
    assert.equal(petRes.secretUnlocked, 'golden_chicken_whisper');
    assert.equal(world.inventory.trufa_negra, 1);

    // Kappa offering at Lake
    travelToZone(world, 'lake');
    addInventory(world, 'nabo', 1);
    const kappaRes = performAction(world, { kind: 'item', id: 'nabo' }, { tx: 15, ty: 8 });
    assert.equal(kappaRes.secretUnlocked, 'kappa_lake');

    // Rainbow in Rain
    world.weather = 'chuvoso';
    const rainbow = checkAmbientZoneSecrets(world);
    assert.equal(rainbow?.secretId, 'rainbow_rain');

    // Midnight Meteor
    world.weather = 'ensolarado';
    world.minutes = 1280;
    const meteor = checkAmbientZoneSecrets(world);
    assert.equal(meteor?.secretId, 'midnight_meteor');

    // Beach bottle
    travelToZone(world, 'beach', 2.5, 10, 'left');
    const bottle = checkAmbientZoneSecrets(world);
    assert.equal(bottle?.secretId, 'bottle_beach');

    // Mine floor 5
    travelToZone(world, 'mine');
    world.mineFloor = 4;
    changeMineFloor(world, 1);
    assert.ok(world.discoveredSecrets.includes('mine_crystal_echo'));
    assert.equal(world.inventory.fossil_antigo, 1);

    // Fishing at Lake in Rain (already unlocked kappa, still catches cleanly)
    travelToZone(world, 'lake');
    world.weather = 'chuvoso';
    const catchRes = resolveFishingCatch(world, 'lake', 'perfect', () => 0.2);
    assert.equal(catchRes.ok, true);
  });

  it('switches cleanly across all 4 seasons and unlocks Four Seasons Master + persists in save', () => {
    const world = createInitialWorldState();
    assert.deepEqual(world.visitedSeasons, ['primavera']);

    jumpToSeason(world, 'verao');
    assert.equal(world.season, 'verao');
    assert.equal(world.day, 1);

    jumpToSeason(world, 'outono');
    assert.equal(world.season, 'outono');
    assert.equal(world.weather, 'ventando');

    const winterRes = jumpToSeason(world, 'inverno');
    assert.equal(world.season, 'inverno');
    assert.equal(world.weather, 'nevando');
    assert.equal(winterRes.secretUnlocked, 'four_seasons_master');
    assert.ok(world.discoveredSecrets.includes('four_seasons_master'));
    assert.equal(world.inventory.elixir_dourado, 1);

    // Save/load round-trip preserves secrets, visited seasons, and ambientVolume
    world.settings.ambientVolume = 0.6;
    const restored = deserializeWorld(serializeWorld(world));
    assert.ok(restored);
    assert.equal(restored.settings.ambientVolume, 0.6);
    assert.ok(restored.discoveredSecrets.includes('four_seasons_master'));
    assert.equal(restored.visitedSeasons.length, 4);
  });
});
