const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const SRC = 'D:/ADARBITRAGE/gaming/contents/arknights-endfield/images/';
const DEST = 'D:/ADARBITRAGE/riggamer/public/media/';

const MAP = [
  ['مراجعة إندفيلد_ أفق جديد.png',                     'arknights-endfield-review-2026.webp'],
  ['قائمة مستويات مشغّلي إندفيلد.png',                 'arknights-endfield-tier-list-2026.webp'],
  ['هل تستحق Arknights_ Endfield اللعب؟.png',          'arknights-endfield-worth-playing-2026.webp'],
  ['دليل المبتدئين في تالوس‑II彩票娱乐.png',            'arknights-endfield-beginners-guide-2026.webp'],
  ['مركز إنتاج إندفيلد على تالوس-2.png',               'arknights-endfield-base-building-gameplay.webp'],
  ['معركة ملحمية ضد آلة عملاقة.png',                   'arknights-endfield-combat-realtime.webp'],
  ['معركة ملحمية ضد ميكا فاسد.png',                    'arknights-endfield-combat-gameplay.webp'],
  ['واجهة شخصية آركين الغامضة في تالوس-2.png',         'arknights-endfield-starter-operators.webp'],
  ['احتفال سحب آرديليا الأسطوري.png',                   'arknights-endfield-ardelia-free-operator.webp'],
];

if (!fs.existsSync(DEST)) fs.mkdirSync(DEST, { recursive: true });

(async () => {
  let ok = 0, fail = 0;
  for (const [src, dest] of MAP) {
    const srcPath = path.join(SRC, src);
    const destPath = path.join(DEST, dest);
    try {
      await sharp(srcPath)
        .resize(1200, 630, { fit: 'cover', position: 'center' })
        .webp({ quality: 85 })
        .toFile(destPath);
      console.log(`✅ ${dest}`);
      ok++;
    } catch (e) {
      console.error(`❌ ${src} → ${e.message}`);
      fail++;
    }
  }
  console.log(`\nTerminé : ${ok} OK · ${fail} erreurs`);
})();
