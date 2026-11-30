const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const mediaDir = path.join(__dirname, '../public/media');
const tmpDir   = path.join(__dirname, '../public/media-meta');
fs.mkdirSync(tmpDir, { recursive: true });

function buildXMP(keywords, description, copyright) {
  const kw = keywords.map(k => `      <rdf:li>${k}</rdf:li>`).join('\n');
  return Buffer.from(`<?xpacket begin="\xef\xbb\xbf" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about=""
      xmlns:dc="http://purl.org/dc/elements/1.1/"
      xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/">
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
<?xpacket end="w"?>`, 'utf8');
}

const COPYRIGHT = 'RigGamer.com 2026 — All Rights Reserved';

const images = [
  { file: 'arknights-endfield-review-2026.webp',
    alt: 'Arknights Endfield review 2026 — Endministrator on Talos-II with Originium crystals',
    keywords: ['arknights endfield review 2026','arknights endfield pc review','arknights endfield gameplay','strategy rpg 2026 pc','arknights endfield score 7.7','arknights endfield hypergryph','riggamer review'] },

  { file: 'arknights-endfield-tier-list-2026.webp',
    alt: 'Arknights Endfield tier list 2026 — best operators ranked SS to B',
    keywords: ['arknights endfield tier list 2026','best arknights endfield operators','arknights endfield ss tier','arcane operator arknights endfield','argent flow arknights endfield','arknights endfield ranking 2026'] },

  { file: 'arknights-endfield-worth-playing-2026.webp',
    alt: 'Is Arknights Endfield worth playing in 2026 — PC gameplay comparison',
    keywords: ['arknights endfield worth playing 2026','arknights endfield is it good','arknights endfield honest review','arknights endfield f2p worth it','arknights endfield 2026 verdict'] },

  { file: 'arknights-endfield-f2p-guide-2026.webp',
    alt: 'Arknights Endfield F2P guide 2026 — Ardelia free 6-star operator',
    keywords: ['arknights endfield f2p guide 2026','arknights endfield free pulls','arknights endfield ardelia free','arknights endfield gacha f2p','free to play arknights endfield','arknights endfield orundum farming'] },

  { file: 'arknights-endfield-beginners-guide-2026.webp',
    alt: 'Arknights Endfield beginner guide 2026 — first day on Talos-II',
    keywords: ['arknights endfield beginner guide 2026','arknights endfield how to start','arknights endfield new player guide','arknights endfield talos-ii tutorial','arknights endfield tips 2026'] },

  { file: 'arknights-endfield-base-building-gameplay.webp',
    alt: 'Arknights Endfield base building gameplay — Talos-II production facilities',
    keywords: ['arknights endfield base building','arknights endfield talos-ii base','arknights endfield production facilities','arknights endfield base management','arknights endfield isometric base'] },

  { file: 'arknights-endfield-combat-realtime.webp',
    alt: 'Arknights Endfield real-time combat — pause-combat HUD with operators',
    keywords: ['arknights endfield combat system','arknights endfield real-time combat','arknights endfield pause combat','arknights endfield combat gameplay pc','arknights endfield operators fighting'] },

  { file: 'arknights-endfield-combat-gameplay.webp',
    alt: 'Arknights Endfield combat gameplay — ultimate skill AOE explosion',
    keywords: ['arknights endfield ultimate skill','arknights endfield aoe combat','arknights endfield combat abilities','arknights endfield skill system','arknights endfield boss fight'] },

  { file: 'arknights-endfield-arcane-operator.webp',
    alt: 'Arknights Endfield Arcane — SS tier best DPS operator 2026',
    keywords: ['arknights endfield arcane operator','arknights endfield best dps 2026','arknights endfield ss tier operator','arcane arknights endfield build','arknights endfield arcane skills'] },

  { file: 'arknights-endfield-argent-flow-operator.webp',
    alt: 'Arknights Endfield Argent Flow — SS tier support operator 2026',
    keywords: ['arknights endfield argent flow','arknights endfield support operator','argent flow build arknights endfield','arknights endfield ss support 2026','arknights endfield best support'] },

  { file: 'arknights-endfield-team-comp.webp',
    alt: 'Arknights Endfield best team composition — 3-operator synergy formation',
    keywords: ['arknights endfield team comp','arknights endfield best team 2026','arknights endfield synergy operators','arknights endfield team building guide','arknights endfield meta team'] },

  { file: 'arknights-endfield-open-world-talos2.webp',
    alt: 'Arknights Endfield open world Talos-II — alien moon landscape exploration',
    keywords: ['arknights endfield open world','arknights endfield talos-ii exploration','arknights endfield world map','arknights endfield originium moon','arknights endfield environment 2026'] },

  { file: 'arknights-endfield-starter-operators.webp',
    alt: 'Arknights Endfield starter operators — 4 best beginner picks 2026',
    keywords: ['arknights endfield starter operators','arknights endfield best starter','arknights endfield beginner operators','arknights endfield who to pick first','arknights endfield starting characters'] },

  { file: 'arknights-endfield-ardelia-free-operator.webp',
    alt: 'Arknights Endfield Ardelia — free 6-star F2P operator',
    keywords: ['arknights endfield ardelia','arknights endfield free 6 star','ardelia arknights endfield skills','arknights endfield free operator 2026','arknights endfield f2p 6 star'] },

  { file: 'arknights-endfield-b.webp',
    alt: 'Arknights Endfield — Play Free on PC, Strategy RPG 7.7/10',
    keywords: ['arknights endfield play free pc','arknights endfield download free','arknights endfield strategy rpg','arknights endfield 2026','arknights endfield riggamer'] },
];

(async () => {
  console.log('\n=== Injection XMP Keywords + EXIF ===');
  for (const img of images) {
    const src = path.join(mediaDir, img.file);
    const dst = path.join(tmpDir,   img.file);
    if (!fs.existsSync(src)) { console.log('ABSENT —', img.file); continue; }
    try {
      const xmp = buildXMP(img.keywords, img.alt, COPYRIGHT);
      await sharp(src)
        .withMetadata({
          exif: { IFD0: { ImageDescription: img.alt, Copyright: COPYRIGHT, Artist: 'RigGamer' } },
          xmp
        })
        .webp({ quality: 85 })
        .toFile(dst);
      console.log('OK', img.file, '—', img.keywords.length, 'keywords');
    } catch(e) { console.log('ERR', img.file, e.message); }
  }
  console.log('\nTermine — copier via PowerShell');
})();
