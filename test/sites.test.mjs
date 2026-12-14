import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { existsAt, filterSites, nearby, distMeters, lifespanText } from '../public/js/sites.js';
import { groupOf } from '../public/js/eras.js';
import { validateSites } from '../scripts/validate.mjs';

const sites = JSON.parse(readFileSync(new URL('../public/data/sites.json', import.meta.url), 'utf8'));
const byId = (id) => sites.find((s) => s.id === id);

test('sample data passes validation', () => {
  assert.deepEqual(validateSites(sites), []);
});

test('existsAt respects built and lost years', () => {
  const gate = byId('donuimun'); // 1396 ~ 1915
  assert.equal(existsAt(gate, 1395), false);
  assert.equal(existsAt(gate, 1396), true);
  assert.equal(existsAt(gate, 1914), true);
  assert.equal(existsAt(gate, 1915), false);
});

test('filterSites by era group uses every era a site lived through', () => {
  const modern = filterSites(sites, { groups: new Set(['현대']) }).map((s) => s.id);
  assert.ok(modern.includes('cheonggye-overpass'));
  assert.ok(modern.includes('gyeongbokgung')); // 조선에 지었지만 지금도 있다
  assert.ok(!modern.includes('pungnap-toseong'));
});

test('filterSites by year', () => {
  const in1920 = filterSites(sites, { year: 1920 }).map((s) => s.id);
  assert.ok(!in1920.includes('donuimun'));
  assert.ok(!in1920.includes('joseon-government-general'));
  assert.ok(in1920.includes('seodaemun-prison'));
});

test('distMeters is about right for a known pair', () => {
  // 숭례문 ~ 돈의문 터 는 약 1km
  const d = distMeters(37.56, 126.9753, 37.5684, 126.9697);
  assert.ok(d > 900 && d < 1200, String(d));
});

test('nearby sorts by distance and honours radius', () => {
  const near = nearby(sites, 37.56, 126.9753, 1500);
  assert.equal(near[0].id, 'sungnyemun');
  assert.ok(near.every((s, i) => i === 0 || near[i - 1].distance <= s.distance));
  assert.ok(near.every((s) => s.distance <= 1500));
});

test('lifespanText', () => {
  assert.equal(lifespanText(byId('donuimun')), '1396 지음 → 1915 사라짐');
  assert.equal(lifespanText(byId('gyeongbokgung')), '1395 지음 → 지금도 있음');
});

test('groupOf', () => {
  assert.equal(groupOf('가야'), '삼국');
  assert.equal(groupOf('없는시대'), '미정');
});

test('validateSites catches common mistakes', () => {
  const bad = [
    { id: 'A', name: '', era: '조선', status: '현존', location: { lat: 126.9, lng: 37.5 }, lostYear: 1900 },
    { id: 'x', name: 'x', era: '고대', status: '소실', location: { lat: 37, lng: 127 }, builtYear: 1900, lostYear: 1800 },
  ];
  const errors = validateSites(bad).join('\n');
  assert.match(errors, /id는/);
  assert.match(errors, /name 없음/);
  assert.match(errors, /범위 밖/);
  assert.match(errors, /현존인데/);
  assert.match(errors, /모르는 era/);
  assert.match(errors, /앞섬/);
});
