const ExcelJS = require('exceljs');

const clusters = [
  {
    id: '#20246',
    name: 'NTE — Neverness to Everness (CPP · Steam)',
    detail: [
      { label: 'Pilier', etat: 'LIVE' },
      { label: 'S1',     etat: 'LIVE' },
      { label: 'S2',     etat: 'LIVE' },
      { label: 'S3',     etat: 'LIVE' },
      { label: 'S4',     etat: 'LIVE' },
    ]
  },
  {
    id: '#20331',
    name: 'Arknights: Endfield (CPP · Desktop)',
    detail: [
      { label: 'Pilier', etat: 'LIVE'          },
      { label: 'S1',     etat: 'LIVE'          },
      { label: 'S2',     etat: 'DRAFT'         },
      { label: 'S3',     etat: 'NON GÉNÉRÉ'    },
      { label: 'S4',     etat: 'NON GÉNÉRÉ'    },
    ]
  },
  {
    id: '#20237',
    name: 'Star Trek Fleet Command (CPP)',
    detail: [
      { label: 'Pilier', etat: 'COQUE VIDE'    },
      { label: 'S1',     etat: 'COQUE VIDE'    },
      { label: 'S2',     etat: 'COQUE VIDE'    },
      { label: 'S3',     etat: 'NON GÉNÉRÉ'    },
      { label: 'S4',     etat: 'NON GÉNÉRÉ'    },
    ]
  },
  {
    id: '#20235',
    name: 'Rise of Kingdoms (CPI)',
    detail: [
      { label: 'Pilier', etat: 'COQUE VIDE'    },
      { label: 'S1',     etat: 'COQUE VIDE'    },
      { label: 'S2',     etat: 'COQUE VIDE'    },
      { label: 'S3',     etat: 'NON GÉNÉRÉ'    },
      { label: 'S4',     etat: 'NON GÉNÉRÉ'    },
    ]
  },
  {
    id: '#20110',
    name: 'Project Entropy (CPI)',
    detail: [
      { label: 'Pilier', etat: 'COQUE VIDE'    },
      { label: 'S1',     etat: 'COQUE VIDE'    },
      { label: 'S2',     etat: 'COQUE VIDE'    },
      { label: 'S3',     etat: 'NON GÉNÉRÉ'    },
      { label: 'S4',     etat: 'NON GÉNÉRÉ'    },
    ]
  },
  {
    id: '#20259',
    name: 'War Thunder (CPP)',
    detail: [
      { label: 'Pilier', etat: 'COQUE VIDE'    },
      { label: 'S1',     etat: 'COQUE VIDE'    },
      { label: 'S2',     etat: 'COQUE VIDE'    },
      { label: 'S3',     etat: 'NON GÉNÉRÉ'    },
      { label: 'S4',     etat: 'NON GÉNÉRÉ'    },
    ]
  },
  {
    id: '#20109',
    name: 'Where Winds Meet (CPI)',
    detail: [
      { label: 'Pilier', etat: 'COQUE VIDE'    },
      { label: 'S1',     etat: 'COQUE VIDE'    },
      { label: 'S2',     etat: 'COQUE VIDE'    },
      { label: 'S3',     etat: 'NON GÉNÉRÉ'    },
      { label: 'S4',     etat: 'NON GÉNÉRÉ'    },
    ]
  },
  {
    id: '#20258',
    name: 'Enlisted (CPP)',
    detail: [
      { label: 'Pilier', etat: 'COQUE VIDE'    },
      { label: 'S1',     etat: 'COQUE VIDE'    },
      { label: 'S2',     etat: 'COQUE VIDE'    },
      { label: 'S3',     etat: 'NON GÉNÉRÉ'    },
      { label: 'S4',     etat: 'NON GÉNÉRÉ'    },
    ]
  },
];

const etatColors = {
  'LIVE':         { bg: 'FF166534', fg: 'FF86EFAC', icon: '✅' },
  'DRAFT':        { bg: 'FF713F12', fg: 'FFFCD34D', icon: '🟡' },
  'COQUE VIDE':   { bg: 'FF1F2937', fg: 'FF94A3B8', icon: '🟠' },
  'NON GÉNÉRÉ':   { bg: 'FF1a1a1a', fg: 'FF6B7280', icon: '❌' },
};

async function build() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'RIGGAMER';

  const ws = wb.addWorksheet('État Clusters', {
    views: [{ state: 'frozen', ySplit: 2 }]
  });

  ws.getColumn('A').width = 3;
  ws.getColumn('B').width = 14;
  ws.getColumn('C').width = 44;
  ws.getColumn('D').width = 68;

  // Row 1 — vide
  ws.getRow(1).height = 10;

  // Row 2 — headers
  const hRow = ws.getRow(2);
  hRow.height = 26;
  ['', 'Offer ID', 'Nom du Jeu / Offer', 'État de Cluster'].forEach((h, i) => {
    const cell = hRow.getCell(i + 1);
    cell.value = h;
    if (i > 0) {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0D1117' } };
      cell.font = { bold: true, color: { argb: 'FFF97316' }, size: 11 };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.border = { bottom: { style: 'medium', color: { argb: 'FFF97316' } } };
    }
  });

  // Data rows — 1 row per cluster
  clusters.forEach((c, ci) => {
    const clusterText = c.detail.map(d => {
      const ec = etatColors[d.etat] || etatColors['NON GÉNÉRÉ'];
      return `${ec.icon} ${d.label} ${d.etat}`;
    }).join('   ·   ');

    const row = ws.addRow(['', c.id, c.name, clusterText]);
    row.height = 24;

    const rowBg = ci % 2 === 0 ? 'FF0D1117' : 'FF161B22';

    // A — vide
    row.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rowBg } };

    // B — Offer ID
    const idCell = row.getCell(2);
    idCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rowBg } };
    idCell.font = { bold: true, size: 10, color: { argb: 'FFF97316' }, name: 'Courier New' };
    idCell.alignment = { vertical: 'middle', horizontal: 'center' };
    idCell.border = { bottom: { style: 'hair', color: { argb: 'FF21262D' } } };

    // C — Nom du jeu
    const nameCell = row.getCell(3);
    nameCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rowBg } };
    nameCell.font = { size: 10, color: { argb: 'FFE6EDF3' } };
    nameCell.alignment = { vertical: 'middle', horizontal: 'left' };
    nameCell.border = { bottom: { style: 'hair', color: { argb: 'FF21262D' } } };

    // D — État de cluster
    const clusterCell = row.getCell(4);
    clusterCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rowBg } };
    clusterCell.font = { size: 10, color: { argb: 'FFE6EDF3' } };
    clusterCell.alignment = { vertical: 'middle', horizontal: 'left' };
    clusterCell.border = { bottom: { style: 'hair', color: { argb: 'FF21262D' } } };
  });

  const path = 'D:/ADARBITRAGE/riggamer/cluster-status.xlsx';
  await wb.xlsx.writeFile(path);
  console.log('✅ Excel généré :', path);
}

build().catch(console.error);
