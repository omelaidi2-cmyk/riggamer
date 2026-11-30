const fs = require('fs');

function xmlEscape(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function makeXmp({ description, copyright, creator, keywords }) {
  const kw = keywords.map(k => `<rdf:li>${xmlEscape(k)}</rdf:li>`).join('');
  return Buffer.from(`<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/">
<dc:description><rdf:Alt><rdf:li xml:lang="x-default">${xmlEscape(description)}</rdf:li></rdf:Alt></dc:description>
<dc:rights><rdf:Alt><rdf:li xml:lang="x-default">${xmlEscape(copyright)}</rdf:li></rdf:Alt></dc:rights>
<dc:creator><rdf:Seq><rdf:li>${xmlEscape(creator)}</rdf:li></rdf:Seq></dc:creator>
<dc:subject><rdf:Bag>${kw}</rdf:Bag></dc:subject><xmpRights:Marked>True</xmpRights:Marked><xmpRights:WebStatement>https://riggamer.com</xmpRights:WebStatement>
</rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`, 'utf8');
}

function subblocksEnd(buf, start) {
  let p = start;
  while (true) {
    if (p >= buf.length) throw new Error('GIF tronqué dans une extension');
    const n = buf[p++];
    if (n === 0) return p;
    p += n;
    if (p > buf.length) throw new Error('Sous-bloc GIF tronqué');
  }
}

function xmpExtension(packet) {
  // Adobe GIF XMP uses an Application Extension plus a 258-byte reader-safe trailer.
  const trailer = Buffer.from([1, ...Array.from({ length: 255 }, (_, i) => 255 - i), 0, 0]);
  const data = Buffer.concat([packet, trailer]);
  const chunks = [Buffer.from([0x21, 0xff, 0x0b]), Buffer.from('XMP DataXMP', 'ascii')];
  for (let p = 0; p < data.length; p += 255) {
    const part = data.subarray(p, Math.min(p + 255, data.length));
    chunks.push(Buffer.from([part.length]), part);
  }
  chunks.push(Buffer.from([0]));
  return Buffer.concat(chunks);
}

function inject(file, metadata) {
  const input = fs.readFileSync(file);
  const signature = input.toString('ascii', 0, 6);
  if (signature !== 'GIF87a' && signature !== 'GIF89a') throw new Error('Fichier non GIF');
  if (signature !== 'GIF89a') throw new Error('Le GIF 87a ne prend pas en charge XMP standard');
  let p = 13;
  const packed = input[10];
  if (packed & 0x80) p += 3 * (1 << ((packed & 0x07) + 1));
  const kept = [input.subarray(0, p)];
  let trailerAt = -1;
  while (p < input.length) {
    const start = p;
    const marker = input[p++];
    if (marker === 0x3b) { trailerAt = start; break; }
    if (marker === 0x21) {
      if (p >= input.length) throw new Error('Extension GIF tronquée');
      const label = input[p++];
      let end;
      let isXmp = false;
      if (label === 0xff) {
        const n = input[p++];
        if (n !== 11 || p + n > input.length) throw new Error('Extension application GIF invalide');
        isXmp = input.toString('ascii', p, p + 11) === 'XMP DataXMP';
        p += n;
        end = subblocksEnd(input, p);
      } else {
        end = subblocksEnd(input, p);
      }
      if (!isXmp) kept.push(input.subarray(start, end));
      p = end;
      continue;
    }
    if (marker === 0x2c) {
      if (p + 9 > input.length) throw new Error('Descripteur d’image GIF tronqué');
      const localPacked = input[p + 8];
      p += 9;
      if (localPacked & 0x80) p += 3 * (1 << ((localPacked & 0x07) + 1));
      p++; // LZW minimum code size
      p = subblocksEnd(input, p);
      kept.push(input.subarray(start, p));
      continue;
    }
    throw new Error(`Marqueur GIF inattendu 0x${marker.toString(16)}`);
  }
  if (trailerAt < 0) throw new Error('Marqueur final GIF introuvable');
  const packet = makeXmp(metadata);
  const output = Buffer.concat([...kept, xmpExtension(packet), input.subarray(trailerAt)]);
  fs.writeFileSync(file, output);
  const verify = fs.readFileSync(file);
  if (!verify.includes(Buffer.from('XMP DataXMP', 'ascii')) || !verify.includes(Buffer.from(metadata.keywords[0], 'utf8'))) {
    throw new Error('Vérification XMP du GIF échouée');
  }
  console.log(`OK ${file} — XMP + ${metadata.keywords.length} mots-clés`);
}

if (process.argv.length < 3) throw new Error('Usage: node inject-xmp-gif.cjs <fichier.gif> [fichier.gif ...]');
const metadata = {
  description: 'Star Trek Fleet Command — bannière de jeu pour le guide F2P RigGamer OPS 15–35.',
  copyright: 'RigGamer.com 2026 — All Rights Reserved',
  creator: 'RigGamer Editorial',
  keywords: ['star trek fleet command f2p guide', 'star trek fleet command ops 15 35', 'star trek fleet command play banner', 'star trek fleet command game', 'riggamer star trek fleet command']
};
for (const file of process.argv.slice(2)) inject(file, metadata);
