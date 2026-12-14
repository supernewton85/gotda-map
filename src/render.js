// /s/<id> 유적 한 곳의 서버 렌더 페이지. 검색엔진과 링크 미리보기가 읽을 수 있게 HTML로 바로 낸다.

import { eraColor } from '../public/js/eras.js';
import { lifespanText } from '../public/js/sites.js';

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// </script> 로 JSON-LD 블록을 깨지 못하게 한다.
function safeJson(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

export function siteJsonLd(site, url) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LandmarksOrHistoricalBuildings',
    name: site.name,
    description: site.summary,
    url,
    geo: { '@type': 'GeoCoordinates', latitude: site.location.lat, longitude: site.location.lng },
    address: { '@type': 'PostalAddress', addressRegion: site.district, addressCountry: 'KR' },
  };
}

export function sitePage(site, origin) {
  const url = `${origin}/s/${encodeURIComponent(site.id)}`;
  const sources = (site.sources || [])
    .map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a></li>`)
    .join('');
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(site.name)} — 같은 자리, 다른 기억</title>
<meta name="description" content="${esc(site.summary)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:title" content="${esc(site.name)}">
<meta property="og:description" content="${esc(site.summary)}">
<script type="application/ld+json">${safeJson(siteJsonLd(site, url))}</script>
<style>body{max-width:680px;margin:40px auto;padding:0 18px;font-family:system-ui,sans-serif;line-height:1.7;color:#2b2925}
.era{display:inline-block;padding:2px 10px;border-radius:999px;color:#fff;font-size:13px}</style>
</head>
<body>
<p><a href="/">← 지도로</a></p>
<h1>${esc(site.name)}</h1>
<p><span class="era" style="background:${eraColor(site.era)}">${esc(site.era)}</span> ${esc(site.district)} · ${esc(lifespanText(site))}</p>
<p>${esc(site.summary)}</p>
${sources ? `<h2>출처</h2><ul>${sources}</ul>` : ''}
<p><a href="/?s=${encodeURIComponent(site.id)}">지도에서 보기</a></p>
</body>
</html>`;
}
