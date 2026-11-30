const fs = require('fs');

const raw = fs.readFileSync('C:/Users/DELL/.claude/projects/C--Users-DELL/204464da-5c3b-42c7-9755-8784cd5733cd/tool-results/b1ryggyb8.txt', 'utf8');
const parsed = JSON.parse(raw);
const data = JSON.parse(parsed.result.content[0].text);
const offers = data.data.offers;

function getArticleInfo(name) {
  if (name.includes('NTE') || name.includes('Neverness')) return { count: 5, status: 'LIVE' };
  if (name.includes('Arknights') && name.includes('Endfield')) return { count: 5, status: 'DRAFT' };
  if (name.includes('Star Trek')) return { count: 3, status: 'COQUE VIDE' };
  if (name.includes('Project Entropy')) return { count: 3, status: 'COQUE VIDE' };
  if (name.includes('War Thunder')) return { count: 3, status: 'COQUE VIDE' };
  if (name.includes('Enlisted')) return { count: 3, status: 'COQUE VIDE' };
  if (name.includes('Rise of Kingdoms')) return { count: 3, status: 'COQUE VIDE' };
  if (name.includes('Where Winds')) return { count: 3, status: 'COQUE VIDE' };
  return { count: 0, status: 'ABSENT' };
}

function statusTag(s) {
  const map = {
    'LIVE':       ['#166534','#86efac'],
    'DRAFT':      ['#713f12','#fcd34d'],
    'COQUE VIDE': ['#1f2937','#6b7280'],
    'ABSENT':     ['#2d1515','#ef4444'],
  };
  const [bg, fg] = map[s] || ['#333','#aaa'];
  return `<span style="display:inline-block;padding:2px 6px;border-radius:3px;font-size:0.68rem;font-weight:600;background:${bg};color:${fg}">${s}</span>`;
}

function flowTag(f) {
  const map = {
    'CPP':      ['#1e3a5f','#93c5fd'],
    'CPI':      ['#3b1f5e','#c4b5fd'],
    'CPA':      ['#1f3b2f','#6ee7b7'],
    'RevShare': ['#3b2f00','#fcd34d'],
  };
  const [bg, fg] = map[f] || ['#333','#aaa'];
  return `<span style="display:inline-block;padding:2px 6px;border-radius:3px;font-size:0.68rem;font-weight:600;background:${bg};color:${fg}">${f}</span>`;
}

function roiTag(payout) {
  if (payout >= 25) return `<span style="display:inline-block;padding:2px 6px;border-radius:3px;font-size:0.68rem;font-weight:600;background:#7c2d12;color:#fed7aa">🔥 TOP ≥$25</span>`;
  if (payout >= 22) return `<span style="display:inline-block;padding:2px 6px;border-radius:3px;font-size:0.68rem;font-weight:600;background:#14532d;color:#86efac">✅ OK $22+</span>`;
  if (payout >= 15) return `<span style="display:inline-block;padding:2px 6px;border-radius:3px;font-size:0.68rem;font-weight:600;background:#422006;color:#fdba74">⚠️ LIMITE</span>`;
  return `<span style="display:inline-block;padding:2px 6px;border-radius:3px;font-size:0.68rem;font-weight:600;background:#1f1f1f;color:#6b7280">❌ SOUS SEUIL</span>`;
}

// Sort by max payout desc
offers.sort((a, b) => {
  const maxA = Math.max(a.payout || 0, ...(a.payouts || []).map(p => p.payout));
  const maxB = Math.max(b.payout || 0, ...(b.payouts || []).map(p => p.payout));
  return maxB - maxA;
});

let rows = '';
offers.forEach((o, i) => {
  const art = getArticleInfo(o.name);
  const maxPayout = Math.max(o.payout || 0, ...(o.payouts || []).map(p => p.payout));
  const link = o.tracking_url || o.tracking_link || '';
  const shortLink = link.replace('https://to.dordir.com/', '');

  const payoutsHtml = (o.payouts || []).filter(p => p.payout > 0).map(p =>
    `<span style="display:block;color:#94a3b8;font-size:0.7rem">${p.countries.slice(0,4).join('/')}${p.countries.length > 4 ? '…' : ''} → <strong style="color:#e2e8f0">$${p.payout}</strong></span>`
  ).join('');

  const roiClass = maxPayout >= 22 ? '' : 'opacity:0.6;';

  rows += `<tr style="${roiClass}">
    <td style="color:#6b7280">${i + 1}</td>
    <td style="font-family:monospace;color:#f97316;font-weight:700;white-space:nowrap">#${o.id}</td>
    <td style="font-weight:600;color:#f1f5f9;max-width:200px">${o.name}</td>
    <td>${flowTag(o.conversion_flow)}</td>
    <td style="font-family:monospace;font-size:0.7rem"><a href="${link}" target="_blank" style="color:#60a5fa;text-decoration:none">${shortLink}</a></td>
    <td style="font-weight:700;color:#34d399;white-space:nowrap">$${maxPayout.toFixed(2)}</td>
    <td>${payoutsHtml || '<span style="color:#4b5563">—</span>'}</td>
    <td>${roiTag(maxPayout)}</td>
    <td style="color:#60a5fa;font-weight:700;text-align:center">${art.count || '—'}</td>
    <td>${statusTag(art.status)}</td>
  </tr>`;
});

const top = offers.filter(o => Math.max(o.payout || 0, ...(o.payouts || []).map(p => p.payout)) >= 25).length;
const ok = offers.filter(o => { const m = Math.max(o.payout || 0, ...(o.payouts || []).map(p => p.payout)); return m >= 22 && m < 25; }).length;
const lim = offers.filter(o => { const m = Math.max(o.payout || 0, ...(o.payouts || []).map(p => p.payout)); return m >= 15 && m < 22; }).length;
const sous = offers.filter(o => Math.max(o.payout || 0, ...(o.payouts || []).map(p => p.payout)) < 15).length;

const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<title>RIGGAMER — Toutes les Offers AFBOOSTER</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', sans-serif; background: #0d1117; color: #e6edf3; padding: 24px; font-size: 0.82rem; }
  h1 { color: #f97316; font-size: 1.3rem; margin-bottom: 4px; }
  .meta { color: #8b949e; font-size: 0.75rem; margin-bottom: 20px; }
  table { width: 100%; border-collapse: collapse; }
  thead tr { background: #1f2937; }
  th { padding: 10px; text-align: left; color: #f97316; font-weight: 600; border-bottom: 2px solid #374151; white-space: nowrap; font-size: 0.75rem; }
  tbody tr { border-bottom: 1px solid #21262d; }
  tbody tr:hover { background: #161b22; }
  td { padding: 8px 10px; vertical-align: middle; }
  .summary { margin-top: 16px; padding: 14px 18px; background: #1f2937; border-radius: 6px; border-left: 3px solid #f97316; font-size: 0.8rem; color: #94a3b8; line-height: 2; }
</style>
</head>
<body>
<h1>RIGGAMER — Toutes les Offers AFBOOSTER</h1>
<p class="meta">Collecté le 07/11/2026 · ${offers.length} offers · Plancher ROI : $22 minimum · Trié par payout décroissant</p>
<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Offer ID</th>
      <th>Nom Offer</th>
      <th>Modèle</th>
      <th>Lien Tracking</th>
      <th>Payout Max</th>
      <th>GEO → Payout</th>
      <th>ROI Gate</th>
      <th>Articles DB</th>
      <th>Statut Articles</th>
    </tr>
  </thead>
  <tbody>
    ${rows}
  </tbody>
</table>
<div class="summary">
  <strong style="color:#f1f5f9">📊 Résumé ${offers.length} offers :</strong><br>
  🔥 <strong style="color:#fed7aa">${top} TOP (≥$25)</strong> &nbsp;·&nbsp;
  ✅ <strong style="color:#86efac">${ok} OK ($22–$24)</strong> &nbsp;·&nbsp;
  ⚠️ <strong style="color:#fdba74">${lim} LIMITE ($15–$21)</strong> &nbsp;·&nbsp;
  ❌ <strong style="color:#6b7280">${sous} SOUS SEUIL (&lt;$15)</strong>
</div>
</body>
</html>`;

fs.writeFileSync('D:/ADARBITRAGE/riggamer/tableau-offers-complet.html', html);
console.log('Généré : tableau-offers-complet.html');
console.log('Total:', offers.length, 'offers');
