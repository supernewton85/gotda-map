import { ERA_GROUPS, ERA_GLYPH, eraColor } from './eras.js';
import { existsAt, isLost, filterSites, lifespanText } from './sites.js';

const state = {
  sites: [],
  groups: new Set(Object.keys(ERA_GROUPS)),
  year: 2026,
  showAbsent: true,
};

const map = L.map('map').setView([37.566, 126.985], 13);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors',
}).addTo(map);
const layer = L.layerGroup().addTo(map);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function pinIcon(site, present) {
  const cls = ['pin', isLost(site) ? 'lost' : '', present ? '' : 'absent'].join(' ');
  return L.divIcon({
    className: '',
    iconSize: [26, 26],
    html: `<div class="${cls}" style="background:${eraColor(site.era)}">${ERA_GLYPH[site.era] || '?'}</div>`,
  });
}

function render() {
  layer.clearLayers();
  const byEra = filterSites(state.sites, { groups: state.groups });
  for (const site of byEra) {
    const present = existsAt(site, state.year);
    if (!present && !state.showAbsent) continue;
    L.marker([site.location.lat, site.location.lng], { icon: pinIcon(site, present), title: site.name })
      .on('click', () => openPanel(site))
      .addTo(layer);
  }
}

function openPanel(site) {
  const sources = (site.sources || [])
    .map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a></li>`)
    .join('');
  document.getElementById('panelBody').innerHTML = `
    <h2>${esc(site.name)}</h2>
    <p class="meta">${esc(site.era)} · ${esc(site.district)} · ${esc(lifespanText(site))}</p>
    <p>${esc(site.summary)}</p>
    ${sources ? `<ul>${sources}</ul>` : ''}
    <p><a href="/s/${encodeURIComponent(site.id)}">자세히 보기</a></p>`;
  document.getElementById('panel').hidden = false;
}

function buildChips() {
  const box = document.getElementById('chips');
  for (const group of Object.keys(ERA_GROUPS)) {
    const b = document.createElement('button');
    b.className = 'chip';
    b.type = 'button';
    b.textContent = group;
    b.setAttribute('aria-pressed', 'true');
    b.addEventListener('click', () => {
      const on = state.groups.has(group);
      on ? state.groups.delete(group) : state.groups.add(group);
      b.setAttribute('aria-pressed', String(!on));
      render();
    });
    box.appendChild(b);
  }
}

function bindTimeline() {
  const slider = document.getElementById('year');
  const out = document.getElementById('yearOut');
  const sync = () => {
    state.year = Number(slider.value);
    out.textContent = `${state.year}년`;
    render();
  };
  slider.addEventListener('input', sync);
  document.getElementById('showLost').addEventListener('change', (e) => {
    state.showAbsent = e.target.checked;
    render();
  });
  out.textContent = `${state.year}년`;
}

document.getElementById('close').addEventListener('click', () => {
  document.getElementById('panel').hidden = true;
});

buildChips();
bindTimeline();
state.sites = await (await fetch('/data/sites.json')).json();
render();
