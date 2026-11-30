const fs = require('fs');
const ExcelJS = require('exceljs');

const raw = fs.readFileSync('C:/Users/DELL/.claude/projects/C--Users-DELL/204464da-5c3b-42c7-9755-8784cd5733cd/tool-results/b1ryggyb8.txt', 'utf8');
const parsed = JSON.parse(raw);
const data = JSON.parse(parsed.result.content[0].text);
const offers = data.data.offers;

// Statut réel — basé sur ID offer exact
// LIVE = offer utilisée dans les articles avec lien affilié vérifié
// DRAFT = articles en DB mais sans lien affilié injecté
const LIVE_IDS   = [20246];          // NTE Steam — 5 articles LIVE avec tracking 2J2D6
const DRAFT_IDS  = [20333, 20331];   // Arknights Endfield — 5 articles DRAFT sans lien

function getStatus(name, id) {
  if (LIVE_IDS.includes(id))  return 'LIVE';
  if (DRAFT_IDS.includes(id)) return 'DRAFT';
  if (name.includes('Star Trek')) return 'COQUE VIDE';
  if (name.includes('Project Entropy')) return 'COQUE VIDE';
  if (name.includes('War Thunder')) return 'COQUE VIDE';
  if (name.includes('Enlisted')) return 'COQUE VIDE';
  if (name.includes('Rise of Kingdoms')) return 'COQUE VIDE';
  if (name.includes('Where Winds')) return 'COQUE VIDE';
  return 'ABSENT';
}

function getArticleCount(name, id) {
  if (LIVE_IDS.includes(id))  return 5;
  if (DRAFT_IDS.includes(id)) return 5;
  if (['Star Trek','Project Entropy','War Thunder','Enlisted','Rise of Kingdoms','Where Winds'].some(g => name.includes(g))) return 3;
  return 0;
}

function getClusterDetail(name, id) {
  // NTE — 5 articles LIVE
  if (id === 20246) return 'Pilier ✅ LIVE · S1 ✅ LIVE · S2 ✅ LIVE · S3 ✅ LIVE · S4 ✅ LIVE';
  // Arknights Endfield — 2 LIVE, 1 DRAFT, 2 non générés
  if (id === 20331 || id === 20333) return 'Pilier ✅ LIVE · S1 ✅ LIVE · S2 🟡 DRAFT · S3 ❌ Non généré · S4 ❌ Non généré';
  // Coques vides — articles créés sans body
  if (name.includes('Star Trek'))        return 'Pilier 🟡 Coque · S1 🟡 Coque · S2 🟡 Coque · S3 ❌ Non généré · S4 ❌ Non généré';
  if (name.includes('Project Entropy'))  return 'Pilier 🟡 Coque · S1 🟡 Coque · S2 🟡 Coque · S3 ❌ Non généré · S4 ❌ Non généré';
  if (name.includes('War Thunder'))      return 'Pilier 🟡 Coque · S1 🟡 Coque · S2 🟡 Coque · S3 ❌ Non généré · S4 ❌ Non généré';
  if (name.includes('Enlisted'))         return 'Pilier 🟡 Coque · S1 🟡 Coque · S2 🟡 Coque · S3 ❌ Non généré · S4 ❌ Non généré';
  if (name.includes('Rise of Kingdoms')) return 'Pilier 🟡 Coque · S1 🟡 Coque · S2 🟡 Coque · S3 ❌ Non généré · S4 ❌ Non généré';
  if (name.includes('Where Winds'))      return 'Pilier 🟡 Coque · S1 🟡 Coque · S2 🟡 Coque · S3 ❌ Non généré · S4 ❌ Non généré';
  return '❌ Cluster non démarré';
}

function getMaxPayout(o) {
  return Math.max(o.payout || 0, ...(o.payouts || []).map(p => p.payout));
}

function getRoiGate(payout) {
  if (payout >= 25) return '🔥 TOP';
  if (payout >= 22) return '✅ OK';
  if (payout >= 15) return '⚠️ LIMITE';
  return '❌ SOUS SEUIL';
}

function getTopGeo(o) {
  if (!o.payouts || o.payouts.length === 0) return '—';
  const sorted = [...o.payouts].sort((a, b) => b.payout - a.payout);
  return sorted.slice(0, 3).map(p => `${p.countries.slice(0,3).join('/')} $${p.payout}`).join(' | ');
}

// Sort: LIVE first, then DRAFT, then COQUE VIDE, then ABSENT, then by payout
const statusOrder = { 'LIVE': 0, 'DRAFT': 1, 'COQUE VIDE': 2, 'ABSENT': 3 };
offers.sort((a, b) => {
  const sA = statusOrder[getStatus(a.name, a.id)] ?? 4;
  const sB = statusOrder[getStatus(b.name, b.id)] ?? 4;
  if (sA !== sB) return sA - sB;
  return getMaxPayout(b) - getMaxPayout(a);
});

async function buildExcel() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'RIGGAMER';
  wb.created = new Date();

  const ws = wb.addWorksheet('Offers AFBOOSTER', {
    views: [{ state: 'frozen', ySplit: 2 }]
  });

  // Columns — sans headers (on les ajoute manuellement en row 2)
  ws.columns = [
    { key: 'empty',    width: 3  },
    { key: 'id',       width: 10 },
    { key: 'name',     width: 42 },
    { key: 'cluster',  width: 65 },
    { key: 'statut',   width: 14 },
    { key: 'num',      width: 5  },
    { key: 'flow',     width: 10 },
    { key: 'tracking', width: 38 },
    { key: 'payout',   width: 14 },
    { key: 'geo',      width: 40 },
    { key: 'roi',      width: 14 },
    { key: 'articles', width: 13 },
  ];

  // Ligne 1 — vraiment vide
  ws.addRow([]);
  ws.getRow(1).height = 10;

  // Ligne 2 — headers explicites
  ws.addRow(['', 'Offer ID', 'Nom du Jeu / Offer', 'État de cluster', 'Statut Articles', '#', 'Modèle', 'Lien Tracking', 'Payout Max ($)', 'GEO → Payout Top 3', 'ROI Gate', 'Articles en DB']);
  ws.getRow(2).height = 26;

  // Header style (row 2)
  ws.getRow(2).eachCell(cell => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F2937' } };
    cell.font = { bold: true, color: { argb: 'FFF97316' }, size: 10 };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: false };
    cell.border = { bottom: { style: 'medium', color: { argb: 'FFF97316' } } };
  });

  // Status colors — 4 couleurs clairement distinctes
  const statusColors = {
    'LIVE':       { bg: 'FF166534', fg: 'FF4ADE80' },  // vert
    'DRAFT':      { bg: 'FF854D0E', fg: 'FFFBBF24' },  // jaune/or
    'COQUE VIDE': { bg: 'FF1E40AF', fg: 'FF93C5FD' },  // bleu
    'ABSENT':     { bg: 'FF6B21A8', fg: 'FFE9D5FF' },  // violet
  };

  const roiColors = {
    '🔥 TOP':        { bg: 'FF7C2D12', fg: 'FFFED7AA' },
    '✅ OK':          { bg: 'FF14532D', fg: 'FF86EFAC' },
    '⚠️ LIMITE':      { bg: 'FF422006', fg: 'FFFDBA74' },
    '❌ SOUS SEUIL':  { bg: 'FF1F1F1F', fg: 'FF6B7280' },
  };

  const flowColors = {
    'CPP':      { bg: 'FF1E3A5F', fg: 'FF93C5FD' },
    'CPI':      { bg: 'FF3B1F5E', fg: 'FFC4B5FD' },
    'CPA':      { bg: 'FF1F3B2F', fg: 'FF6EE7B7' },
    'RevShare': { bg: 'FF3B2F00', fg: 'FFFCD34D' },
  };

  offers.forEach((o, i) => {
    const status = getStatus(o.name, o.id);
    const maxPayout = getMaxPayout(o);
    const roi = getRoiGate(maxPayout);
    const tracking = o.tracking_url || o.tracking_link || '';
    const sc = statusColors[status] || { bg: 'FF333333', fg: 'FFAAAAAA' };
    const rc = roiColors[roi] || { bg: 'FF333333', fg: 'FFAAAAAA' };
    const fc = flowColors[o.conversion_flow] || { bg: 'FF333333', fg: 'FFAAAAAA' };

    const row = ws.addRow({
      num:      i + 1,
      statut:   status,
      id:       `#${o.id}`,
      name:     o.name,
      flow:     o.conversion_flow,
      tracking: tracking,
      payout:   maxPayout,
      geo:      getTopGeo(o),
      roi:      roi,
      empty:    '',
      articles: getArticleCount(o.name, o.id) || '—',
      cluster:  getClusterDetail(o.name, o.id),
    });

    row.height = 22;

    // Row background alternating
    const rowBg = i % 2 === 0 ? 'FF0D1117' : 'FF161B22';

    row.eachCell((cell, colNum) => {
      cell.font = { size: 9, color: { argb: 'FFE6EDF3' } };
      cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: false };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rowBg } };
      cell.border = { bottom: { style: 'hair', color: { argb: 'FF21262D' } } };
    });

    // Statut cell
    const statutCell = row.getCell('statut');
    statutCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: sc.bg } };
    statutCell.font = { bold: true, size: 9, color: { argb: sc.fg } };
    statutCell.alignment = { vertical: 'middle', horizontal: 'center' };

    // Offer ID
    const idCell = row.getCell('id');
    idCell.font = { bold: true, size: 9, color: { argb: 'FFF97316' }, name: 'Courier New' };
    idCell.alignment = { vertical: 'middle', horizontal: 'center' };

    // Flow cell
    const flowCell = row.getCell('flow');
    flowCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fc.bg } };
    flowCell.font = { bold: true, size: 9, color: { argb: fc.fg } };
    flowCell.alignment = { vertical: 'middle', horizontal: 'center' };

    // Tracking link
    const linkCell = row.getCell('tracking');
    if (tracking) {
      linkCell.value = { text: tracking.replace('https://',''), hyperlink: tracking };
      linkCell.font = { size: 9, color: { argb: 'FF60A5FA' }, underline: true, name: 'Courier New' };
    }

    // Payout
    const payCell = row.getCell('payout');
    payCell.numFmt = '$#,##0.00';
    payCell.font = { bold: true, size: 9, color: { argb: maxPayout >= 22 ? 'FF34D399' : 'FF94A3B8' } };
    payCell.alignment = { vertical: 'middle', horizontal: 'right' };

    // ROI Gate
    const roiCell = row.getCell('roi');
    roiCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rc.bg } };
    roiCell.font = { bold: true, size: 9, color: { argb: rc.fg } };
    roiCell.alignment = { vertical: 'middle', horizontal: 'center' };

    // Articles count
    const artCell = row.getCell('articles');
    artCell.font = { bold: true, size: 9, color: { argb: 'FF60A5FA' } };
    artCell.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  // Auto filter
  // État de cluster column styling
  offers.forEach((o, i) => {
    const row = ws.getRow(i + 3);
    const clusterCell = row.getCell('cluster');
    clusterCell.font = { size: 9, color: { argb: 'FFE6EDF3' } };
    clusterCell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: false };
  });

  ws.autoFilter = { from: 'B2', to: 'L2' };

  const path = 'D:/ADARBITRAGE/riggamer/offers-afbooster-riggamer.xlsx';
  await wb.xlsx.writeFile(path);
  console.log('Excel généré :', path);
  console.log('Total offers :', offers.length);
  console.log('LIVE :', offers.filter(o => getStatus(o.name, o.id) === 'LIVE').length);
  console.log('DRAFT :', offers.filter(o => getStatus(o.name, o.id) === 'DRAFT').length);
  console.log('COQUE VIDE :', offers.filter(o => getStatus(o.name, o.id) === 'COQUE VIDE').length);
  console.log('ABSENT :', offers.filter(o => getStatus(o.name, o.id) === 'ABSENT').length);
}

buildExcel().catch(console.error);
