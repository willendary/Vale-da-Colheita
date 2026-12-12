import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canWalkPlayer,
  checkInteriorExit,
  createInitialWorldState,
  describeFacingTarget,
  deserializeWorld,
  enterInterior,
  exitInterior,
  getVillagerLocation,
  performAction,
  serializeWorld,
} from './engine';
import {
  INTERIOR_LIST,
  INTERIORS,
  canWalkInterior,
  getInteriorEntryStatus,
  getInteriorOccupants,
  interiorTileAt,
  isInteriorWalkableChar,
} from './interiors';

test('v0.3.1: 8 interiores com grade retangular, entrada e porta de saída andáveis', () => {
  assert.equal(INTERIOR_LIST.length, 8);
  for (const def of INTERIOR_LIST) {
    const cols = def.grid[0].length;
    for (const row of def.grid) assert.equal(row.length, cols, `${def.id} grade irregular`);
    const entryCh = interiorTileAt(def, def.entry.x, def.entry.y);
    assert.ok(isInteriorWalkableChar(entryCh), `${def.id} entrada bloqueada`);
    assert.ok(canWalkInterior(def, def.entry.x, def.entry.y), `${def.id} entrada sem colisão livre`);
    const doorRow = def.grid[def.grid.length - 1];
    assert.ok(doorRow.includes('D'), `${def.id} sem porta de saída`);
    if (def.hostSpot) {
      assert.ok(
        isInteriorWalkableChar(interiorTileAt(def, def.hostSpot.x, def.hostSpot.y)),
        `${def.id} anfitrião dentro de móvel`
      );
    }
  }
});

test('v0.3.1: colisão interna bloqueia parede e balcão, libera piso e tapete', () => {
  const def = INTERIORS.armazem;
  assert.equal(canWalkInterior(def, 0, 0), false); // parede
  assert.equal(canWalkInterior(def, 7, 3), false); // balcão
  assert.equal(canWalkInterior(def, 7, 4), true); // piso em frente ao balcão
  assert.equal(canWalkInterior(def, 7, 9), true); // tapete da porta
});

test('v0.3.1: entrar na casa pela porta, andar, interagir com a cama e sair', () => {
  const world = createInitialWorldState();
  world.player.x = 5;
  world.player.y = 4.8;
  world.player.dir = 'up';
  const res = performAction(world, { kind: 'tool', id: 'mao' });
  assert.equal(res.ok, true);
  assert.equal(res.enteredInterior, 'casa_fazenda');
  assert.equal(world.interior, 'casa_fazenda');
  assert.equal(canWalkPlayer(world, world.player.x, world.player.y - 1), true);
  assert.equal(canWalkPlayer(world, 0, 0), false);

  // Cama abre a confirmação de dormir
  world.player.x = 2;
  world.player.y = 3;
  world.player.dir = 'up';
  const bed = performAction(world, { kind: 'tool', id: 'mao' }, { tx: 2, ty: 2 });
  assert.equal(bed.openModal?.type, 'sleep_confirm');

  // Pisar no tapete da porta sai para a frente da casa
  world.player.x = 7;
  world.player.y = 9;
  assert.equal(checkInteriorExit(world), true);
  const out = exitInterior(world);
  assert.equal(out.ok, true);
  assert.equal(world.interior, null);
  assert.equal(world.zone, 'farm');
  assert.equal(world.player.x, 5);
  assert.equal(world.player.y, 5.5);
});

test('v0.3.1: loja fechada no domingo/folga e aberta no horário com lojista dentro', () => {
  const world = createInitialWorldState();
  world.day = 7; // domingo
  world.minutes = 600;
  const closed = enterInterior(world, 'armazem');
  assert.equal(closed.ok, false);
  assert.match(closed.message, /folga/);
  assert.equal(world.interior, null);

  world.day = 1; // segunda
  world.minutes = 600; // 10:00, armazém aberto
  const open = enterInterior(world, 'armazem');
  assert.equal(open.ok, true);
  const jorge = getVillagerLocation(world, 'jeff');
  assert.equal(jorge.interior, 'armazem');
  // Balcão abre a loja de sempre
  world.player.x = 7;
  world.player.y = 4;
  world.player.dir = 'up';
  const counter = performAction(world, { kind: 'tool', id: 'mao' }, { tx: 7, ty: 3 });
  assert.equal(counter.openModal?.type, 'shop');
});

test('v0.3.1: horários próprios de clínica/pousada/barraca e chuva na praia', () => {
  assert.equal(getInteriorEntryStatus(INTERIORS.clinica, 1, 600, 'ensolarado').open, true);
  assert.equal(getInteriorEntryStatus(INTERIORS.clinica, 1, 1200, 'ensolarado').open, false);
  assert.equal(getInteriorEntryStatus(INTERIORS.pousada, 1, 1260, 'ensolarado').open, true);
  assert.equal(getInteriorEntryStatus(INTERIORS.pousada, 1, 1380, 'ensolarado').open, false);
  assert.equal(getInteriorEntryStatus(INTERIORS.barraca_praia, 1, 600, 'chuvoso').open, false);
  assert.equal(getInteriorEntryStatus(INTERIORS.barraca_praia, 1, 600, 'ensolarado').open, true);
  assert.equal(getInteriorEntryStatus(INTERIORS.casa_fazenda, 1, 1380, 'nevando').open, true);
});

test('v0.3.1: chuva abriga moradores dentro da pousada e cônjuge fica em casa à noite', () => {
  const occupants = getInteriorOccupants({
    day: 2,
    minutes: 600,
    weather: 'chuvoso',
    season: 'primavera',
    isFestivalDay: false,
    spouseId: null,
  });
  const pousada = occupants.filter((o) => o.interior === 'pousada');
  assert.ok(pousada.length >= 3, `esperava hóspedes na pousada, veio ${pousada.length}`);
  assert.ok(pousada.some((o) => o.villagerId === 'ann'));

  const world = createInitialWorldState();
  world.story.spouseId = 'popuri';
  world.minutes = 1200; // 20:00
  const spouse = getVillagerLocation(world, 'popuri');
  assert.equal(spouse.interior, 'casa_fazenda');
  world.minutes = 540; // 09:00 ajudando na lavoura (v0.4.0)
  const morning = getVillagerLocation(world, 'popuri');
  assert.equal(morning.interior, null);
  assert.equal(morning.zone, 'farm');
  world.minutes = 420; // 07:00 em casa, café da manhã
  assert.equal(getVillagerLocation(world, 'popuri').interior, 'casa_fazenda');
});

test('v0.3.1: consulta na clínica restaura energia e cobra 50 G', () => {
  const world = createInitialWorldState();
  world.minutes = 600;
  world.gold = 200;
  world.player.stamina = 30;
  world.player.fatigue = 40;
  assert.equal(enterInterior(world, 'clinica').ok, true);
  const res = performAction(world, { kind: 'tool', id: 'mao' }, { tx: 7, ty: 3 });
  assert.equal(res.ok, true);
  assert.equal(world.gold, 150);
  assert.equal(world.player.stamina, world.player.maxStamina);
  assert.equal(world.player.fatigue, 0);
});

test('v0.3.1: save guarda o interior e save antigo abre ao ar livre', () => {
  const world = createInitialWorldState();
  world.day = 2; // terça: biblioteca aberta (folga na segunda)
  world.minutes = 600;
  enterInterior(world, 'biblioteca');
  const loaded = deserializeWorld(serializeWorld(world));
  assert.ok(loaded);
  assert.equal(loaded.interior, 'biblioteca');
  assert.equal(loaded.interiorReturn?.zone, 'village');

  const legacy = JSON.parse(serializeWorld(createInitialWorldState()));
  delete legacy.interior;
  delete legacy.interiorReturn;
  const loadedLegacy = deserializeWorld(JSON.stringify(legacy));
  assert.ok(loadedLegacy);
  assert.equal(loadedLegacy.interior, null);

  const broken = JSON.parse(serializeWorld(world));
  broken.interior = 'castelo_inventado';
  const loadedBroken = deserializeWorld(JSON.stringify(broken));
  assert.ok(loadedBroken);
  assert.equal(loadedBroken.interior, null);
});

test('v0.3.1: inspetor anuncia a porta do prédio encarado', () => {
  const world = createInitialWorldState();
  world.zone = 'village';
  world.minutes = 600;
  world.player.x = 12;
  world.player.y = 5.2;
  world.player.dir = 'up';
  const info = describeFacingTarget(world);
  assert.ok(info?.includes('Armazém do Jorge'));
  assert.ok(info?.includes('Entrar'));
});
