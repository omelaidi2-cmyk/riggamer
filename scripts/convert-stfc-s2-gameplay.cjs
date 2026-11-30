'use strict';
const path = require('node:path');
const sharp = require('sharp');

const dir = path.resolve(__dirname, '../public/media');
const files = [
  ['../../tmp-stfc/stfc-gameplay-galaxy.png', 'star-trek-fleet-command-s2-galaxy-map.webp'],
  ['../../tmp-stfc/stfc-gameplay-ships.png', 'star-trek-fleet-command-s2-ship-construction.webp'],
  ['../../tmp-stfc/stfc-gameplay-station.png', 'star-trek-fleet-command-s2-station-interior.webp'],
  ['../../tmp-stfc/stfc-gameplay-combat.png', 'star-trek-fleet-command-s2-combat-screen.webp'],
];

(async () => {
  for (const [source, target] of files) {
    const input = path.resolve(dir, source);
    const output = path.join(dir, target);
    await sharp(input).webp({ quality: 86, effort: 6 }).toFile(output);
    console.log(`${path.basename(output)}: ${await sharp(output).metadata().then(m => `${m.width}x${m.height}`)}`);
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
