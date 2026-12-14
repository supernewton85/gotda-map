import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { handle } from '../src/worker.js';

const sitesJson = readFileSync(new URL('../public/data/sites.json', import.meta.url), 'utf8');

// ASSETS 바인딩 흉내: sites.json만 돌려준다.
const env = {
  ASSETS: {
    fetch: async (req) => {
      const path = new URL(req instanceof Request ? req.url : String(req)).pathname;
      if (path === '/data/sites.json') return new Response(sitesJson, { headers: { 'content-type': 'application/json' } });
      return new Response('asset:' + path);
    },
  },
};
const get = (path) => handle(new Request('https://example.test' + path), env);

test('/api/sites filters by group and year', async () => {
  const res = await get('/api/sites?groups=' + encodeURIComponent('삼국') + '&year=2026');
  assert.equal(res.status, 200);
  const ids = (await res.json()).map((s) => s.id).sort();
  assert.deepEqual(ids, ['achasan-boru', 'pungnap-toseong']);
});

test('/api/sites rejects a bad year', async () => {
  assert.equal((await get('/api/sites?year=abc')).status, 400);
});

test('/api/nearby needs lat and lng', async () => {
  assert.equal((await get('/api/nearby?lat=37.5')).status, 400);
  const res = await get('/api/nearby?lat=37.5796&lng=126.977&r=500');
  const ids = (await res.json()).map((s) => s.id);
  assert.equal(ids[0], 'gyeongbokgung');
});

test('/s/<id> renders an escaped page with JSON-LD', async () => {
  const res = await get('/s/hwangudan');
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /<h1>환구단<\/h1>/);
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /rel="canonical" href="https:\/\/example.test\/s\/hwangudan"/);
});

test('/s/<unknown> is 404, other paths go to assets', async () => {
  assert.equal((await get('/s/nope')).status, 404);
  assert.equal(await (await get('/style.css')).text(), 'asset:/style.css');
});
