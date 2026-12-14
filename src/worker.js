// Cloudflare Worker: 정적 파일은 ASSETS가 내고, 여기서는 API와 유적 페이지만 맡는다.
//   GET /api/sites?groups=조선,현대&year=1900
//   GET /api/nearby?lat=37.57&lng=126.98&r=1000
//   GET /s/<id>

import { filterSites, nearby } from '../public/js/sites.js';
import { ERA_GROUPS } from '../public/js/eras.js';
import { sitePage } from './render.js';

let cache = null;

async function loadSites(request, env) {
  if (cache) return cache;
  const res = await env.ASSETS.fetch(new URL('/data/sites.json', request.url));
  if (!res.ok) throw new Error(`sites.json ${res.status}`);
  cache = await res.json();
  return cache;
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=300' },
  });
}

function numberParam(params, name) {
  const raw = params.get(name);
  if (raw == null || raw === '') return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : NaN;
}

export async function handle(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === '/api/sites') {
    const sites = await loadSites(request, env);
    const groupsRaw = url.searchParams.get('groups');
    const groups = groupsRaw ? new Set(groupsRaw.split(',').filter((g) => g in ERA_GROUPS)) : undefined;
    const year = numberParam(url.searchParams, 'year');
    if (Number.isNaN(year)) return json({ error: 'year must be a number' }, 400);
    return json(filterSites(sites, { groups, year: year ?? undefined }));
  }

  if (path === '/api/nearby') {
    const lat = numberParam(url.searchParams, 'lat');
    const lng = numberParam(url.searchParams, 'lng');
    const r = numberParam(url.searchParams, 'r') ?? 1000;
    if (lat == null || lng == null || [lat, lng, r].some(Number.isNaN)) {
      return json({ error: 'lat, lng are required numbers' }, 400);
    }
    const sites = await loadSites(request, env);
    return json(nearby(sites, lat, lng, Math.min(r, 20000)));
  }

  const m = path.match(/^\/s\/([a-z0-9-]+)\/?$/);
  if (m) {
    const sites = await loadSites(request, env);
    const site = sites.find((s) => s.id === m[1]);
    if (!site) return new Response('찾는 유적이 없습니다.', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    return new Response(sitePage(site, url.origin), {
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' },
    });
  }

  return env.ASSETS.fetch(request);
}

export default { fetch: handle };
