import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SHOP_LIST,
  getShopStatus,
  getVillagerRoutineLocation,
  weekdayIndex,
} from './routines';
import { VILLAGER_LIST, ZONE_MAPS, isSolidTile } from './data';

const ctx = (over: Partial<Parameters<typeof getVillagerRoutineLocation>[1]> = {}) => ({
  day: 1, // segunda
  minutes: 600,
  weather: 'ensolarado' as const,
  season: 'primavera' as const,
  ...over,
});

test('weekdayIndex: dia 1 = segunda, dia 7 = domingo, repete a cada 7', () => {
  assert.equal(weekdayIndex(1), 0);
  assert.equal(weekdayIndex(6), 5);
  assert.equal(weekdayIndex(7), 6);
  assert.equal(weekdayIndex(8), 0);
  assert.equal(weekdayIndex(30), 1);
});

test('lojas: horário, folga semanal e mensagens', () => {
  // Armazém Seg–Sáb 09:00–17:00, folga domingo (dia 7)
  assert.equal(getShopStatus('armazem', 1, 540).open, true);
  assert.equal(getShopStatus('armazem', 1, 539).open, false);
  assert.equal(getShopStatus('armazem', 1, 1020).open, false);
  assert.equal(getShopStatus('armazem', 7, 600).open, false);
  assert.match(getShopStatus('armazem', 7, 600).reason ?? '', /folga/);
  // Forja abre mais cedo (08:00)
  assert.equal(getShopStatus('forja', 1, 480).open, true);
  assert.equal(getShopStatus('forja', 7, 600).open, false);
  // Carpintaria até 18:00
  assert.equal(getShopStatus('carpintaria', 2, 1079).open, true);
  assert.equal(getShopStatus('carpintaria', 2, 1080).open, false);
  // Biblioteca folga na segunda, abre domingo
  assert.equal(getShopStatus('biblioteca', 1, 600).open, false);
  assert.equal(getShopStatus('biblioteca', 7, 600).open, true);
  assert.equal(SHOP_LIST.length, 4);
});

test('rotina: lojistas estão na loja no horário de funcionamento', () => {
  const jorge = getVillagerRoutineLocation('jeff', ctx({ minutes: 600 }));
  assert.equal(jorge.zone, 'village');
  assert.match(jorge.activity, /Armazém/);
  const firmino = getVillagerRoutineLocation('saibara', ctx({ minutes: 540 }));
  assert.match(firmino.activity, /Forja/);
  const otavio = getVillagerRoutineLocation('gotz', ctx({ minutes: 600 }));
  assert.equal(otavio.zone, 'orchard');
  const marina = getVillagerRoutineLocation('mary', ctx({ day: 2, minutes: 600 }));
  assert.match(marina.activity, /Biblioteca/);
});

test('rotina: domingo é folga (Jorge fora do Armazém, Marina na Biblioteca)', () => {
  const jorgeDom = getVillagerRoutineLocation('jeff', ctx({ day: 7, minutes: 600 }));
  assert.doesNotMatch(jorgeDom.activity, /atendendo no Armazém/);
  const marinaSeg = getVillagerRoutineLocation('mary', ctx({ day: 1, minutes: 600 }));
  assert.doesNotMatch(marinaSeg.activity, /Biblioteca & Museu \(/);
});

test('rotina: NPCs mudam de zona ao longo do dia', () => {
  const floraManha = getVillagerRoutineLocation('popuri', ctx({ minutes: 600 }));
  const floraTarde = getVillagerRoutineLocation('popuri', ctx({ minutes: 1000 }));
  assert.equal(floraManha.zone, 'orchard');
  assert.equal(floraTarde.zone, 'lake');
  const nestor = getVillagerRoutineLocation('zack', ctx({ minutes: 500 }));
  assert.equal(nestor.zone, 'farm');
});

test('rotina: chuva abriga quem pode (Caio sai da praia)', () => {
  const caioChuva = getVillagerRoutineLocation(
    'kai',
    ctx({ minutes: 600, weather: 'chuvoso' })
  );
  assert.equal(caioChuva.zone, 'village');
  const caioSol = getVillagerRoutineLocation('kai', ctx({ minutes: 600 }));
  assert.equal(caioSol.zone, 'beach');
});

test('rotina: dia de festival reúne todos na Praça de manhã/tarde', () => {
  for (const vid of VILLAGER_LIST) {
    const loc = getVillagerRoutineLocation(
      vid,
      ctx({ minutes: 700, isFestivalDay: true })
    );
    assert.equal(loc.zone, 'village', vid);
    assert.match(loc.activity, /festival/);
  }
});

test('rotina: deslize suave dentro da mesma zona antes do próximo ponto', () => {
  // Helena: Clínica (4.6,5.6) -> almoço na Praça às 13:00 (780)
  const antes = getVillagerRoutineLocation('elli', ctx({ minutes: 745 }));
  assert.equal(antes.moving, false);
  const durante = getVillagerRoutineLocation('elli', ctx({ minutes: 765 }));
  assert.equal(durante.moving, true);
  assert.ok(durante.x > 4.6 && durante.x < 13.2);
  const depois = getVillagerRoutineLocation('elli', ctx({ minutes: 785 }));
  assert.equal(depois.x, 13.2);
});

test('rotina: nenhum ponto cai em tile sólido (água/parede/etc.)', () => {
  for (const vid of VILLAGER_LIST) {
    for (const day of [1, 2, 7]) {
      for (const weather of ['ensolarado', 'chuvoso'] as const) {
        for (let minutes = 360; minutes <= 1380; minutes += 30) {
          const loc = getVillagerRoutineLocation(
            vid,
            ctx({ day, minutes, weather, isFestivalDay: minutes === 700 })
          );
          const tile = ZONE_MAPS[loc.zone].tiles[Math.floor(loc.y)]?.[Math.floor(loc.x)];
          assert.ok(tile, `${vid} fora do mapa em ${loc.zone} ${loc.x},${loc.y}`);
          assert.equal(
            isSolidTile(tile),
            false,
            `${vid} em tile sólido ${tile} (${loc.zone} ${loc.x},${loc.y} dia ${day} ${minutes} ${weather})`
          );
        }
      }
    }
  }
});
