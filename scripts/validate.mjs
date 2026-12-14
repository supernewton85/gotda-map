// 유적 데이터 검사: node scripts/validate.mjs [파일]
// 문제가 있으면 한 줄씩 찍고 종료 코드 1로 끝난다.

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ERAS } from '../public/js/eras.js';

const STATUSES = ['현존', '일부 남음', '소실'];
// 한반도와 주변을 넉넉히 감싸는 범위. 좌표를 뒤바꿔 적은 실수를 잡는다.
const BOUNDS = { latMin: 32, latMax: 44, lngMin: 123, lngMax: 132 };

export function validateSites(sites) {
  const errors = [];
  if (!Array.isArray(sites)) return ['최상위가 배열이 아닙니다'];
  const seen = new Set();

  sites.forEach((s, i) => {
    const at = `#${i} ${s?.id ?? '(id 없음)'}`;
    const err = (msg) => errors.push(`${at}: ${msg}`);

    if (typeof s.id !== 'string' || !/^[a-z0-9-]+$/.test(s.id)) err('id는 영소문자·숫자·하이픈만');
    else if (seen.has(s.id)) err('id 중복');
    else seen.add(s.id);

    if (!s.name) err('name 없음');
    if (!ERAS.includes(s.era)) err(`모르는 era "${s.era}"`);
    for (const e of s.eras || []) if (!ERAS.includes(e)) err(`eras에 모르는 시대 "${e}"`);
    if (s.eras && !s.eras.includes(s.era)) err('eras에 대표 era가 빠짐');
    if (!STATUSES.includes(s.status)) err(`status는 ${STATUSES.join('/')} 중 하나`);

    const { lat, lng } = s.location || {};
    if (typeof lat !== 'number' || typeof lng !== 'number') err('location.lat/lng 숫자 아님');
    else if (lat < BOUNDS.latMin || lat > BOUNDS.latMax || lng < BOUNDS.lngMin || lng > BOUNDS.lngMax) err(`좌표가 범위 밖 (${lat}, ${lng})`);

    if (s.builtYear != null && !Number.isInteger(s.builtYear)) err('builtYear 정수 아님');
    if (s.lostYear != null && !Number.isInteger(s.lostYear)) err('lostYear 정수 아님');
    if (s.builtYear != null && s.lostYear != null && s.lostYear < s.builtYear) err('사라진 해가 지은 해보다 앞섬');
    if (s.status === '현존' && s.lostYear != null) err('현존인데 lostYear가 있음');
    if (s.status === '소실' && s.lostYear == null) err('소실인데 lostYear가 없음');

    for (const src of s.sources || []) {
      if (!src.title || !/^https?:\/\//.test(src.url || '')) err('sources 항목에 title·url 필요');
    }
  });
  return errors;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2] || 'public/data/sites.json';
  const errors = validateSites(JSON.parse(readFileSync(file, 'utf8')));
  if (errors.length) {
    for (const e of errors) console.error(e);
    console.error(`\n${errors.length}건 문제`);
    process.exit(1);
  }
  console.log(`${file}: 문제 없음`);
}
