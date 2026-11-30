/**
 * inject-windows-props.cjs
 * Injecte les propriétés Windows visibles dans l'onglet Détails de l'Explorateur :
 *   Titre, Objet, Mots clés, Auteurs, Copyright
 *
 * Méthode : écriture EXIF XP* tags (UTF-16LE) + rebuild WebP chunks
 * Tags Windows :
 *   0x9C9B = XPTitle
 *   0x9C9F = XPSubject
 *   0x9C9E = XPKeywords  (séparés par ; )
 *   0x9C9D = XPAuthor
 *   0x8298 = Copyright
 *   0x013B = Artist
 *   0x010E = ImageDescription
 */
const fs   = require('fs');
const path = require('path');

const mediaDir = path.join(__dirname, '../public/media');

// Encode string en UTF-16LE null-terminé (format XP* Windows)
function utf16le(str) {
  const buf = Buffer.alloc((str.length + 1) * 2);
  for (let i = 0; i < str.length; i++) buf.writeUInt16LE(str.charCodeAt(i), i * 2);
  buf.writeUInt16LE(0, str.length * 2);
  return buf;
}

// Encode string ASCII null-terminé (Copyright, ImageDescription)
function ascii(str) {
  return Buffer.from(str + '\0', 'ascii');
}

function writeUInt32LE(val) {
  const b = Buffer.alloc(4); b.writeUInt32LE(val, 0); return b;
}
function writeUInt16LE(val) {
  const b = Buffer.alloc(2); b.writeUInt16LE(val, 0); return b;
}

function buildEXIF(fields) {
  /**
   * Structure EXIF minimale :
   * - Exif header : "Exif\0\0"
   * - TIFF header : "II" (little-endian) + 0x002A + offset IFD0 (8)
   * - IFD0 : nb entries + entries (12 bytes each) + offset next IFD (0)
   * - Data area : valeurs > 4 bytes
   */
  const TIFF_HEADER_OFFSET = 6; // "Exif\0\0"
  const IFD_OFFSET = 8;         // après TIFF header

  // Trier les tags par ID (obligatoire EXIF)
  const tags = Object.entries(fields).sort((a,b) => a[0] - b[0]);

  // Calculer la zone data (valeurs > 4 bytes)
  const IFD_ENTRY_SIZE = 12;
  const ifdSize = 2 + tags.length * IFD_ENTRY_SIZE + 4; // nbEntries + entries + nextIFD
  let dataOffset = TIFF_HEADER_OFFSET + IFD_OFFSET + ifdSize; // offset depuis début du buffer EXIF

  const entries = [];
  const dataParts = [];

  for (const [tagId, { type, value }] of tags) {
    const tid   = parseInt(tagId);
    const ttype = type; // 2=ASCII, 1=BYTE(for XP UTF16), etc.
    const count = value.length;
    let offset4;

    if (count <= 4) {
      // Valeur tient dans 4 bytes
      const pad = Buffer.alloc(4); value.copy(pad); offset4 = pad;
    } else {
      offset4 = writeUInt32LE(dataOffset - TIFF_HEADER_OFFSET);
      dataParts.push(value);
      dataOffset += value.length + (value.length % 2); // padding pair
    }

    const entry = Buffer.alloc(12);
    entry.writeUInt16LE(tid, 0);
    entry.writeUInt16LE(ttype, 2);
    entry.writeUInt32LE(count, 4);
    offset4.copy(entry, 8);
    entries.push(entry);
  }

  // Assembler
  const exifHeader = Buffer.from('Exif\0\0', 'ascii');
  const tiffHeader = Buffer.from([0x49, 0x49, 0x2A, 0x00, 0x08, 0x00, 0x00, 0x00]);
  const nbEntries  = writeUInt16LE(tags.length);
  const nextIFD    = Buffer.alloc(4); // 0 = pas de IFD suivant

  const dataBufs = dataParts.map(d => {
    if (d.length % 2 === 0) return d;
    return Buffer.concat([d, Buffer.alloc(1)]);
  });

  return Buffer.concat([
    exifHeader,
    tiffHeader,
    nbEntries,
    ...entries,
    nextIFD,
    ...dataBufs
  ]);
}

function injectEXIFandXMPintoWebP(filePath, exifBuf, xmpStr) {
  const fileData = fs.readFileSync(filePath);
  if (fileData.toString('ascii', 0, 4) !== 'RIFF') throw new Error('Pas un fichier RIFF');
  if (fileData.toString('ascii', 8, 12) !== 'WEBP') throw new Error('Pas un fichier WEBP');

  // Lire tous les chunks existants sauf EXIF et XMP
  let chunks = [];
  let offset = 12;
  while (offset < fileData.length) {
    const fourCC = fileData.toString('ascii', offset, offset + 4);
    const size   = fileData.readUInt32LE(offset + 4);
    const paddedSize = size + (size % 2);
    if (fourCC !== 'EXIF' && fourCC !== 'XMP ') {
      chunks.push(fileData.slice(offset, offset + 8 + paddedSize));
    }
    offset += 8 + paddedSize;
    if (offset >= fileData.length) break;
  }

  function makeChunk(fourCC, data) {
    const header = Buffer.alloc(8);
    header.write(fourCC, 0, 'ascii');
    header.writeUInt32LE(data.length, 4);
    const pad = data.length % 2 === 1 ? Buffer.alloc(1) : Buffer.alloc(0);
    return Buffer.concat([header, data, pad]);
  }

  const exifChunk = makeChunk('EXIF', exifBuf);
  const xmpChunk  = makeChunk('XMP ', Buffer.from(xmpStr, 'utf8'));

  const allChunks = Buffer.concat([...chunks, exifChunk, xmpChunk]);
  const riffHeader = Buffer.alloc(12);
  riffHeader.write('RIFF', 0, 'ascii');
  riffHeader.writeUInt32LE(4 + allChunks.length, 4);
  riffHeader.write('WEBP', 8, 'ascii');

  fs.writeFileSync(filePath, Buffer.concat([riffHeader, allChunks]));
}

function buildXMP(keywords, title, description, copyright) {
  const kw = keywords.map(k => `      <rdf:li>${k}</rdf:li>`).join('\n');
  return `<?xpacket begin="\xef\xbb\xbf" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about=""
      xmlns:dc="http://purl.org/dc/elements/1.1/"
      xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/"
      xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/">
      <dc:title><rdf:Alt><rdf:li xml:lang="x-default">${title}</rdf:li></rdf:Alt></dc:title>
      <dc:description><rdf:Alt><rdf:li xml:lang="x-default">${description}</rdf:li></rdf:Alt></dc:description>
      <dc:rights><rdf:Alt><rdf:li xml:lang="x-default">${copyright}</rdf:li></rdf:Alt></dc:rights>
      <dc:creator><rdf:Seq><rdf:li>RigGamer</rdf:li></rdf:Seq></dc:creator>
      <dc:subject>
        <rdf:Bag>
${kw}
        </rdf:Bag>
      </dc:subject>
      <xmpRights:Marked>True</xmpRights:Marked>
      <xmpRights:WebStatement>https://riggamer.com</xmpRights:WebStatement>
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;
}

const COPYRIGHT = 'RigGamer.com 2026';

const images = [
  { file: 'arknights-endfield-review-2026.webp',
    title: 'Arknights Endfield Review 2026',
    subject: 'Strategy RPG review — Score 7.7/10 — PC Free to Play',
    alt: 'Arknights Endfield review 2026 — Endministrator on Talos-II with Originium crystals',
    keywords: ['arknights endfield review 2026','arknights endfield pc review','arknights endfield gameplay','strategy rpg 2026 pc','arknights endfield score 7.7','arknights endfield hypergryph','riggamer review'] },

  { file: 'arknights-endfield-tier-list-2026.webp',
    title: 'Arknights Endfield Tier List 2026',
    subject: 'Best operators ranked SS to B — updated 2026',
    alt: 'Arknights Endfield tier list 2026 — best operators ranked SS to B',
    keywords: ['arknights endfield tier list 2026','best arknights endfield operators','arknights endfield ss tier','arcane operator arknights endfield','argent flow arknights endfield','arknights endfield ranking 2026'] },

  { file: 'arknights-endfield-worth-playing-2026.webp',
    title: 'Is Arknights Endfield Worth Playing in 2026',
    subject: 'Honest verdict after 100+ hours — F2P value analysis',
    alt: 'Is Arknights Endfield worth playing in 2026 — PC gameplay comparison',
    keywords: ['arknights endfield worth playing 2026','arknights endfield is it good','arknights endfield honest review','arknights endfield f2p worth it','arknights endfield 2026 verdict'] },

  { file: 'arknights-endfield-f2p-guide-2026.webp',
    title: 'Arknights Endfield F2P Guide 2026',
    subject: 'Free pulls, Orundum farming, free 6-star Ardelia',
    alt: 'Arknights Endfield F2P guide 2026 — Ardelia free 6-star operator',
    keywords: ['arknights endfield f2p guide 2026','arknights endfield free pulls','arknights endfield ardelia free','arknights endfield gacha f2p','free to play arknights endfield','arknights endfield orundum farming'] },

  { file: 'arknights-endfield-beginners-guide-2026.webp',
    title: 'Arknights Endfield Complete Beginner Guide 2026',
    subject: 'Everything new players need to know — Talos-II tutorial',
    alt: 'Arknights Endfield beginner guide 2026 — first day on Talos-II',
    keywords: ['arknights endfield beginner guide 2026','arknights endfield how to start','arknights endfield new player guide','arknights endfield talos-ii tutorial','arknights endfield tips 2026'] },

  { file: 'arknights-endfield-base-building-gameplay.webp',
    title: 'Arknights Endfield Base Building Gameplay',
    subject: 'Talos-II production facilities — operator assignment',
    alt: 'Arknights Endfield base building gameplay — Talos-II production facilities',
    keywords: ['arknights endfield base building','arknights endfield talos-ii base','arknights endfield production facilities','arknights endfield base management','arknights endfield isometric base'] },

  { file: 'arknights-endfield-combat-realtime.webp',
    title: 'Arknights Endfield Real-Time Combat System',
    subject: 'Pause-and-command combat with 3 operators — Talos-II dungeons',
    alt: 'Arknights Endfield real-time combat — pause-combat HUD with operators',
    keywords: ['arknights endfield combat system','arknights endfield real-time combat','arknights endfield pause combat','arknights endfield combat gameplay pc','arknights endfield operators fighting'] },

  { file: 'arknights-endfield-combat-gameplay.webp',
    title: 'Arknights Endfield Combat — Ultimate Skills',
    subject: 'Operator ultimate skill AOE explosion on Talos-II',
    alt: 'Arknights Endfield combat gameplay — ultimate skill AOE explosion',
    keywords: ['arknights endfield ultimate skill','arknights endfield aoe combat','arknights endfield combat abilities','arknights endfield skill system','arknights endfield boss fight'] },

  { file: 'arknights-endfield-arcane-operator.webp',
    title: 'Arknights Endfield Arcane — SS Tier DPS Operator',
    subject: 'Best DPS operator in Arknights Endfield — SS tier 2026',
    alt: 'Arknights Endfield Arcane — SS tier best DPS operator 2026',
    keywords: ['arknights endfield arcane operator','arknights endfield best dps 2026','arknights endfield ss tier operator','arcane arknights endfield build','arknights endfield arcane skills'] },

  { file: 'arknights-endfield-argent-flow-operator.webp',
    title: 'Arknights Endfield Argent Flow — SS Tier Support',
    subject: 'Best support operator in Arknights Endfield — SS tier 2026',
    alt: 'Arknights Endfield Argent Flow — SS tier support operator 2026',
    keywords: ['arknights endfield argent flow','arknights endfield support operator','argent flow build arknights endfield','arknights endfield ss support 2026','arknights endfield best support'] },

  { file: 'arknights-endfield-team-comp.webp',
    title: 'Arknights Endfield Best Team Composition 2026',
    subject: '3-operator synergy formation — meta team build guide',
    alt: 'Arknights Endfield best team composition — 3-operator synergy formation',
    keywords: ['arknights endfield team comp','arknights endfield best team 2026','arknights endfield synergy operators','arknights endfield team building guide','arknights endfield meta team'] },

  { file: 'arknights-endfield-open-world-talos2.webp',
    title: 'Arknights Endfield Open World — Talos-II Exploration',
    subject: 'Vast alien moon landscape — Originium deposits and ancient ruins',
    alt: 'Arknights Endfield open world Talos-II — alien moon landscape',
    keywords: ['arknights endfield open world','arknights endfield talos-ii exploration','arknights endfield world map','arknights endfield originium moon','arknights endfield environment 2026'] },

  { file: 'arknights-endfield-starter-operators.webp',
    title: 'Arknights Endfield Best Starter Operators 2026',
    subject: '4 recommended beginner operators — selection screen',
    alt: 'Arknights Endfield starter operators — 4 best beginner picks 2026',
    keywords: ['arknights endfield starter operators','arknights endfield best starter','arknights endfield beginner operators','arknights endfield who to pick first','arknights endfield starting characters'] },

  { file: 'arknights-endfield-ardelia-free-operator.webp',
    title: 'Arknights Endfield Ardelia — Free 6-Star Operator',
    subject: 'Free 6-star support operator available to all F2P players',
    alt: 'Arknights Endfield Ardelia — free 6-star F2P operator',
    keywords: ['arknights endfield ardelia','arknights endfield free 6 star','ardelia arknights endfield skills','arknights endfield free operator 2026','arknights endfield f2p 6 star'] },

  { file: 'arknights-endfield-b.webp',
    title: 'Arknights Endfield — Play Free on PC',
    subject: 'Strategy RPG free to play — Score 7.7/10 RIGGAMER',
    alt: 'Arknights Endfield — Play Free on PC, Strategy RPG 7.7/10',
    keywords: ['arknights endfield play free pc','arknights endfield download free','arknights endfield strategy rpg','arknights endfield 2026','arknights endfield riggamer'] },
];

console.log('\n=== Injection propriétés Windows (Titre / Objet / Mots clés / Auteurs / Copyright) ===\n');
let ok = 0;

for (const img of images) {
  const filePath = path.join(mediaDir, img.file);
  if (!fs.existsSync(filePath)) { console.log('ABSENT —', img.file); continue; }

  try {
    // Keywords Windows : séparés par " ; " en UTF-16LE
    const kwStr  = img.keywords.join('; ');
    const fields = {
      0x010E: { type: 2, value: ascii(img.alt) },           // ImageDescription
      0x013B: { type: 2, value: ascii('RigGamer') },        // Artist / Auteurs
      0x8298: { type: 2, value: ascii(COPYRIGHT) },         // Copyright
      0x9C9B: { type: 1, value: utf16le(img.title) },       // XPTitle → Titre
      0x9C9C: { type: 1, value: utf16le(img.alt) },         // XPComment → Commentaires
      0x9C9D: { type: 1, value: utf16le('RigGamer') },      // XPAuthor → Auteurs
      0x9C9E: { type: 1, value: utf16le(kwStr) },           // XPKeywords → Mots clés
      0x9C9F: { type: 1, value: utf16le(img.subject) },     // XPSubject → Objet
    };

    const exifBuf = buildEXIF(fields);
    const xmpStr  = buildXMP(img.keywords, img.title, img.alt, COPYRIGHT);
    injectEXIFandXMPintoWebP(filePath, exifBuf, xmpStr);

    console.log('OK', img.file);
    console.log('   Titre     :', img.title);
    console.log('   Objet     :', img.subject);
    console.log('   Mots clés :', kwStr.slice(0, 80) + '...');
    console.log('   Auteurs   : RigGamer');
    console.log('   Copyright :', COPYRIGHT);
    console.log();
    ok++;
  } catch(e) {
    console.log('ERR', img.file, '—', e.message);
  }
}

// Vérification finale
const test = fs.readFileSync(path.join(mediaDir, 'arknights-endfield-review-2026.webp'));
const str  = test.toString('utf8');
console.log('=== Vérification ===');
console.log('Chunk EXIF présent :', test.toString('ascii').includes('EXIF') ? 'OUI' : 'NON');
console.log('Chunk XMP présent  :', str.includes('<?xpacket') ? 'OUI' : 'NON');
console.log('XPKeywords présent :', test.toString('utf16le').includes('arknights endfield review') ? 'OUI' : 'NON');
console.log(`\nTotal : ${ok}/15 OK`);
