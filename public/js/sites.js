// 유적 목록을 다루는 순수 함수들. DOM·네트워크에 기대지 않아서 Worker와 테스트에서도 쓴다.

import { ERA_GROUPS } from './eras.js';

// 그 해에 그 자리에 서 있었는가. 지은 해를 모르면 언제나 있었다고 본다.
export function existsAt(site, year) {
  if (site.builtYear != null && site.builtYear > year) return false;
  if (site.lostYear != null && site.lostYear <= year) return false;
  return true;
}

// 지금은 사라졌는가.
export function isLost(site) {
  return site.status === '소실';
}

// groups: 켜 둔 시대 묶음 이름들(Set). year: 시간 막대 값, 비우면 시간으로 거르지 않는다.
export function filterSites(sites, { groups, year } = {}) {
  const eras = groups ? new Set([...groups].flatMap((g) => ERA_GROUPS[g] || [])) : null;
  return sites.filter((s) => {
    if (eras) {
      const siteEras = s.eras && s.eras.length ? s.eras : [s.era];
      if (!siteEras.some((e) => eras.has(e))) return false;
    }
    if (year != null && !existsAt(s, year)) return false;
    return true;
  });
}

// 두 좌표 사이 거리(미터). 하버사인.
export function distMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLng = (lng2 - lng1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// 반경 안 유적을 가까운 순으로.
export function nearby(sites, lat, lng, radiusM, limit = 20) {
  return sites
    .map((s) => ({ site: s, dist: distMeters(lat, lng, s.location.lat, s.location.lng) }))
    .filter((r) => r.dist <= radiusM)
    .sort((a, b) => a.dist - b.dist)
    .slice(0, limit)
    .map((r) => ({ ...r.site, distance: Math.round(r.dist) }));
}

// 한 줄 연표: "1396 지음 → 1915 헐림"
export function lifespanText(site) {
  const parts = [];
  if (site.builtYear != null) parts.push(`${site.builtYear} 지음`);
  if (site.lostYear != null) parts.push(`${site.lostYear} 사라짐`);
  else parts.push(site.status === '일부 남음' ? '지금 일부 남음' : '지금도 있음');
  return parts.join(' → ');
}
