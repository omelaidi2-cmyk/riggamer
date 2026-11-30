const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const mediaDir = path.join(__dirname, '../public/media');

const images = [
  // === COVERS ===
  {
    file: 'arknights-endfield-review-2026.webp',
    title: 'Arknights Endfield Review 2026',
    description: 'Cinematic screenshot of Arknights Endfield on PC — Endministrator on Talos-II moon surface, Originium crystals, sci-fi anime art by HYPERGRYPH',
    alt: 'Arknights Endfield review 2026 — Endministrator standing on Talos-II moon surface with Originium crystals',
    figcaption: 'Arknights Endfield gameplay on PC — our full review for 2026',
  },
  {
    file: 'arknights-endfield-tier-list-2026.webp',
    title: 'Arknights Endfield Tier List 2026',
    description: 'Dynamic collage of Arknights Endfield operators ranked SS to B — best operators for 2026',
    alt: 'Arknights Endfield tier list 2026 — best operators ranked SS to B tier',
    figcaption: 'Best Arknights Endfield operators tier list — SS, S, A and B tier updated 2026',
  },
  {
    file: 'arknights-endfield-worth-playing-2026.webp',
    title: 'Is Arknights Endfield Worth Playing in 2026?',
    description: 'Split comparison — PC gaming setup showing Arknights Endfield vs in-game Talos-II combat scene',
    alt: 'Arknights Endfield worth playing in 2026 — PC gameplay vs in-game combat comparison',
    figcaption: 'Is Arknights Endfield worth playing in 2026? Our honest verdict after 100+ hours',
  },
  {
    file: 'arknights-endfield-f2p-guide-2026.webp',
    title: 'Arknights Endfield F2P Guide 2026',
    description: 'Gacha pull celebration scene — free 6-star operator Ardelia appearing from summoning portal with golden light burst',
    alt: 'Arknights Endfield F2P guide 2026 — Ardelia free 6-star operator gacha pull celebration',
    figcaption: 'Arknights Endfield free-to-play guide — how to get free pulls and 6-star operators in 2026',
  },
  {
    file: 'arknights-endfield-beginners-guide-2026.webp',
    title: 'Arknights Endfield Complete Beginner Guide 2026',
    description: 'New player first-person view of Arknights Endfield opening scene — Talos-II base at dawn with holographic UI tutorial prompts',
    alt: 'Arknights Endfield beginner guide 2026 — first day on Talos-II base with tutorial UI overlay',
    figcaption: 'Complete Arknights Endfield beginner guide 2026 — everything new players need to know',
  },

  // === SCREENSHOTS PILIER ===
  {
    file: 'arknights-endfield-base-building-gameplay.webp',
    title: 'Arknights Endfield Base Building Gameplay',
    description: 'Overhead isometric view of Endfield base on Talos-II — production facilities, operators assigned to stations, resource flow indicators',
    alt: 'Arknights Endfield base building gameplay — Talos-II production facilities with operators assigned 2026',
    figcaption: 'Arknights Endfield base management system on Talos-II — resource production and operator assignment',
  },
  {
    file: 'arknights-endfield-combat-realtime.webp',
    title: 'Arknights Endfield Real-Time Combat',
    description: 'Three operators fighting enemy faction in Talos-II dungeon — skill cooldown HUD, enemy HP bars, pause-combat interface visible',
    alt: 'Arknights Endfield real-time combat — three operators vs enemy faction with pause-combat HUD 2026',
    figcaption: 'Arknights Endfield tactical real-time combat — pause-and-command system in Talos-II dungeons',
  },
  {
    file: 'arknights-endfield-combat-gameplay.webp',
    title: 'Arknights Endfield Combat — Ultimate Skill',
    description: 'Operator unleashing ultimate skill — massive AOE explosion teal and orange over enemy units in Talos-II open landscape',
    alt: 'Arknights Endfield combat gameplay — operator ultimate skill AOE explosion in Talos-II 2026',
    figcaption: 'Arknights Endfield combat system — ultimate ability unleashed against enemies on Talos-II',
  },

  // === SCREENSHOTS S1 — TIER LIST ===
  {
    file: 'arknights-endfield-arcane-operator.webp',
    title: 'Arknights Endfield Arcane — SS Tier Operator',
    description: 'Operator Arcane full body portrait in combat pose — SS-tier badge glowing gold, skill effect particles, Talos-II background',
    alt: 'Arknights Endfield Arcane operator SS-tier showcase — best DPS character profile 2026',
    figcaption: 'Arcane — SS-tier DPS operator in Arknights Endfield, top pick for any team composition',
  },
  {
    file: 'arknights-endfield-argent-flow-operator.webp',
    title: 'Arknights Endfield Argent Flow — SS Tier Operator',
    description: 'Operator Argent Flow in silver and blue combat pose — SS-tier badge, flowing silver energy particles, Talos-II industrial background',
    alt: 'Arknights Endfield Argent Flow SS-tier operator — silver energy tactical combat pose 2026',
    figcaption: 'Argent Flow — SS-tier support operator in Arknights Endfield tier list 2026',
  },
  {
    file: 'arknights-endfield-team-comp.webp',
    title: 'Arknights Endfield Best Team Composition',
    description: 'Team formation screen — three operator slots with synergy indicators glowing, stats comparison panel, recommended team build UI',
    alt: 'Arknights Endfield best team composition — 3-operator synergy formation screen 2026',
    figcaption: 'Best team composition in Arknights Endfield — synergy indicators and operator formation guide',
  },

  // === SCREENSHOTS S2 — WORTH PLAYING ===
  {
    file: 'arknights-endfield-open-world-talos2.webp',
    title: 'Arknights Endfield Open World — Talos-II',
    description: 'Vast Talos-II moon landscape — ancient ruins in distance, Originium deposits glowing teal, alien sky with distant planet visible',
    alt: 'Arknights Endfield open world Talos-II — vast alien moon landscape with Originium deposits 2026',
    figcaption: 'Exploring the open world of Talos-II in Arknights Endfield — scale and atmosphere of the moon base',
  },
  {
    file: 'arknights-endfield-starter-operators.webp',
    title: 'Arknights Endfield Starter Operators',
    description: 'Starter operator selection screen — 4 beginner recommended operators highlighted with green border, stats comparison visible',
    alt: 'Arknights Endfield starter operators selection — 4 beginner recommended characters with stats 2026',
    figcaption: 'Best starter operators for new players in Arknights Endfield — recommended picks for beginners',
  },

  // === SCREENSHOTS S3 — F2P GUIDE ===
  {
    file: 'arknights-endfield-ardelia-free-operator.webp',
    title: 'Arknights Endfield Ardelia — Free 6-Star Operator',
    description: 'Operator Ardelia character reveal — warm golden glow, support class icon, free label badge, HYPERGRYPH anime art style',
    alt: 'Arknights Endfield Ardelia free 6-star operator — F2P beginner reward character profile 2026',
    figcaption: 'Ardelia — the free 6-star operator available to all F2P players in Arknights Endfield 2026',
  },

  // === SCREENSHOTS S4 — BEGINNER GUIDE ===
  {
    file: 'arknights-endfield-base-building-gameplay.webp',
    title: 'Arknights Endfield Base Building — Beginner Tutorial',
    description: 'Base building tutorial — first facility construction highlighted with arrow pointer, beginner layout step 1 of 5',
    alt: 'Arknights Endfield base building tutorial — step 1 beginner facility construction guide 2026',
    figcaption: 'Arknights Endfield base building tutorial — step-by-step guide for beginners on Talos-II',
  },

  // === BANNIÈRES SITE-WIDE (WebP uniquement — GIFs ne supportent pas EXIF) ===
  {
    file: 'arknights-endfield-b.webp',
    title: 'Arknights Endfield — Play Free on PC',
    description: 'Banner ad 300x250 — Arknights Endfield box rectangle, operator portrait, Play Free CTA button, Score 7.7/10',
    alt: 'Arknights Endfield — Play Free on PC, Strategy RPG 7.7/10',
    figcaption: 'Arknights Endfield box banner — play the free strategy RPG on PC',
  },
];

const banners = [
  {
    file: 'arknights-endfield-banner-cta.gif',
    alt: 'Arknights Endfield — Play Free on PC 2026',
    ariaLabel: 'Play Arknights Endfield free on PC — Score 7.7/10',
  },
  {
    file: 'arknights-endfield-tier-list-banner-cta.gif',
    alt: 'Arknights Endfield Tier List 2026 — Best Operators, Play Free',
    ariaLabel: 'Arknights Endfield Tier List 2026 — discover the best operators and play free',
  },
  {
    file: 'arknights-endfield-f2p-banner-cta.gif',
    alt: 'Arknights Endfield F2P — 120 Free Pulls Available, Start Free',
    ariaLabel: 'Arknights Endfield — 120 free pulls available for new F2P players',
  },
  {
    file: 'arknights-endfield-beginners-banner-cta.gif',
    alt: 'Arknights Endfield Complete Beginner Guide 2026 — Play Free on PC',
    ariaLabel: 'Arknights Endfield complete beginner guide 2026 — start playing free on PC',
  },
  {
    file: 'arknights-endfield-worth-playing-banner-cta.gif',
    alt: 'Is Arknights Endfield Worth Playing in 2026? Download Free',
    ariaLabel: 'Arknights Endfield worth playing in 2026 — download and try for free on PC',
  },
  // === BANNIÈRES SITE-WIDE GIF (référence doc uniquement — pas d'EXIF sur GIF) ===
  {
    file: 'arknights-endfield-w.gif',
    alt: 'Arknights Endfield — Play Free on PC, Strategy RPG',
    ariaLabel: 'Play Arknights Endfield free on PC — leaderboard banner',
  },
  {
    file: 'arknights-endfield-sky.gif',
    alt: 'Arknights Endfield — Play Free on PC, Strategy RPG',
    ariaLabel: 'Play Arknights Endfield free on PC — skyscraper banner',
  },
];

async function embedMetadata() {
  console.log('\n=== Embed métadonnées WebP ===');
  const processed = new Set();
  for (const img of images) {
    if (processed.has(img.file)) continue;
    processed.add(img.file);
    const filePath = path.join(mediaDir, img.file);
    if (!fs.existsSync(filePath)) {
      console.log(`⏭  ABSENT — ${img.file}`);
      continue;
    }
    const tmpPath = filePath + '.tmp';
    try {
      await sharp(filePath)
        .withMetadata({
          exif: {
            IFD0: {
              ImageDescription: img.alt,
              // XPTitle removed + '\0', 'ucs2'),
              // XPComment removed + '\0', 'ucs2'),
              Copyright: "RigGamer.com 2026",
            }
          }
        })
        .webp({ quality: 85 })
        .toFile(tmpPath);
      fs.renameSync(tmpPath, filePath);
      console.log(`✅ ${img.file}`);
    } catch(e) {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
      console.log(`❌ ${img.file} — ${e.message}`);
    }
  }
}

function generateReferenceDoc() {
  console.log('\n=== Génération référence métadonnées ===');
  let md = `# Métadonnées Images — Arknights Endfield\nGénéré le ${new Date().toISOString().slice(0,10)}\n\n`;
  md += `## Images WebP (articles)\n\n`;

  const done = new Set();
  for (const img of images) {
    if (done.has(img.file)) continue;
    done.add(img.file);
    const exists = fs.existsSync(path.join(mediaDir, img.file)) ? '✅' : '❌';
    md += `### ${exists} \`/media/${img.file}\`\n`;
    md += `- **Title :** ${img.title}\n`;
    md += `- **Alt :** ${img.alt}\n`;
    md += `- **Figcaption :** ${img.figcaption}\n`;
    md += `- **Description :** ${img.description}\n\n`;
  }

  md += `## Bannières GIF (CTA)\n\n`;
  for (const b of banners) {
    const exists = fs.existsSync(path.join(mediaDir, b.file)) ? '✅' : '❌';
    md += `### ${exists} \`/media/${b.file}\`\n`;
    md += `- **Alt :** ${b.alt}\n`;
    md += `- **aria-label :** ${b.ariaLabel}\n\n`;
  }

  const outPath = path.join(__dirname, '../docs/metadata-arknights-endfield.md');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, md, 'utf8');
  console.log(`✅ Référence sauvegardée : docs/metadata-arknights-endfield.md`);
}

(async () => {
  await embedMetadata();
  generateReferenceDoc();
  console.log('\n=== TERMINÉ ===');
})();
