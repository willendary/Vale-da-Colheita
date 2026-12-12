import test from 'node:test';
import assert from 'node:assert/strict';
import { getFogStrength, getSunState, getWetGroundStrength } from './atmosphere';

test('sol: meio-dia tem elevação máxima, sombra curta e sem tom quente', () => {
  const noon = getSunState(765, 'ensolarado'); // ~12:45, meio do arco
  assert.ok(noon.elevation > 0.95);
  assert.ok(Math.abs(noon.azimuth) < 0.1);
  assert.ok(noon.shadowLength < 0.8);
  assert.equal(noon.warmth, 0);
  assert.equal(noon.darkness, 0);
  assert.ok(noon.shadowAlpha > 0.25);
});

test('sol: manhã e tarde têm sombras longas em direções opostas', () => {
  const morning = getSunState(480, 'ensolarado'); // 08:00
  const afternoon = getSunState(1050, 'ensolarado'); // 17:30
  assert.ok(morning.shadowLength > 1.4);
  assert.ok(afternoon.shadowLength > 1.4);
  // Sombra da manhã aponta para um lado, a da tarde para o outro
  assert.ok(morning.shadowDx > 0);
  assert.ok(afternoon.shadowDx < 0);
  assert.ok(morning.warmth > 0.2);
  assert.ok(afternoon.warmth > 0.2);
});

test('sol: noite sem sombra, escuridão total e lampiões acesos', () => {
  const night = getSunState(1320, 'ensolarado'); // 22:00
  assert.equal(night.elevation, 0);
  assert.equal(night.shadowAlpha, 0);
  assert.equal(night.darkness, 1);
  assert.equal(night.lampGlow, 1);
  const dusk = getSunState(1080, 'ensolarado'); // 18:00
  assert.ok(dusk.lampGlow > 0 && dusk.lampGlow < 1);
  assert.ok(dusk.darkness < 0.2);
});

test('sol: chuva achata a sombra (céu encoberto)', () => {
  const sunny = getSunState(720, 'ensolarado');
  const rainy = getSunState(720, 'chuvoso');
  assert.ok(rainy.shadowAlpha < sunny.shadowAlpha * 0.4);
  assert.equal(getWetGroundStrength('chuvoso'), 1);
  assert.equal(getWetGroundStrength('ensolarado'), 0);
});

test('neblina: forte ao amanhecer no lago, some até o meio da manhã', () => {
  const dawnLake = getFogStrength(420, 'ensolarado', 'lake', 'inverno');
  const lateMorning = getFogStrength(600, 'ensolarado', 'lake', 'inverno');
  assert.ok(dawnLake > 0.7);
  assert.equal(lateMorning, 0);
  // Lago tem mais neblina que a vila; mina nunca tem
  assert.ok(
    getFogStrength(420, 'ensolarado', 'lake', 'primavera') >
      getFogStrength(420, 'ensolarado', 'village', 'primavera')
  );
  assert.equal(getFogStrength(420, 'ensolarado', 'mine', 'inverno'), 0);
  // Vento dissipa; chuva mantém véu leve mesmo à tarde
  assert.ok(
    getFogStrength(420, 'ventando', 'lake', 'inverno') < dawnLake * 0.5
  );
  assert.ok(getFogStrength(900, 'chuvoso', 'lake', 'verao') > 0.1);
});
