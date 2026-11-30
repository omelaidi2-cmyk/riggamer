'use strict';
const { execSync } = require('child_process');
const fs   = require('fs');
const path = require('path');

const WRANGLER = 'npx wrangler';
const DB       = 'riggamer-db';
const RIGGAMER = 'D:/ADARBITRAGE/riggamer';
const ART      = path.join(__dirname, 'articles');

const esc = s => s.replace(/'/g, "''");

const satellites = [
  {
    id: 52, slug: 'star-trek-fleet-command-tier-list',
    title: 'Star Trek Fleet Command Tier List 2026 — Best Ships Ranked',
    excerpt: 'Star Trek Fleet Command tier list 2026 — every ship ranked S to C tier. Best explorers, battleships, survey ships and officer crews for PC. Updated November 2026.',
    cat: 'guides', date: '2026-11-21', readtime: 8,
    img: '/media/star-trek-fleet-command-tier-list.webp',
    score: null, game: 'Star Trek Fleet Command',
    file: 's1-star-trek-fleet-command-tier-list-2026.html',
  },
  {
    id: 53, slug: 'star-trek-fleet-command-worth-playing-2026',
    title: 'Is Star Trek Fleet Command Worth Playing in 2026? OPS 15–35',
    excerpt: 'At OPS 15–35, is Star Trek Fleet Command worth playing? Compare F2P pace, spending, PvP and alliance demands in 2026. Decide if it fits, then play.',
    cat: 'guides', date: '2026-11-22', readtime: 9,
    img: '/media/star-trek-fleet-command-worth-playing.webp',
    score: null, game: 'Star Trek Fleet Command', editor: 'Marcus Steel',
    file: 's2-star-trek-fleet-command-worth-playing-2026.html',
  },
  {
    id: 54, slug: 'star-trek-fleet-command-f2p-guide-2026',
    title: 'Star Trek Fleet Command F2P Guide 2026 — Beat Genshin Free',
    excerpt: 'Star Trek Fleet Command F2P guide 2026 — how to build a competitive fleet without spending a dollar. Resources, ships, officers and alliance strategy. Free on Windows & Mac.',
    cat: 'guides', date: '2026-11-24', readtime: 8,
    img: '/media/star-trek-fleet-command-f2p-guide.webp',
    score: null, game: 'Star Trek Fleet Command',
    file: 's3-star-trek-fleet-command-f2p-guide-2026.html',
  },
  {
    id: 55, slug: 'star-trek-fleet-command-beginners-guide-2026',
    title: 'Star Trek Fleet Command Beginners Guide 2026 — Day 1 Essentials',
    excerpt: 'Star Trek Fleet Command beginners guide 2026 — your complete Day 1 roadmap. Factions, first ships, alliance strategy and 7-day progression plan. Free on Windows & Mac.',
    cat: 'guides', date: '2026-11-26', readtime: 8,
    img: '/media/star-trek-fleet-command-beginners-guide.webp',
    score: null, game: 'Star Trek Fleet Command',
    file: 's4-star-trek-fleet-command-beginners-guide-2026.html',
  },
];

for (const a of satellites) {
  let body = fs.readFileSync(path.join(ART, a.file), 'utf8');

  // Keep the standalone editorial source complete, but avoid duplicating
  // elements that ArticlePage.astro renders around stored D1 article bodies.
  if (a.slug === 'star-trek-fleet-command-worth-playing-2026') {
    body = body
      .replace(/<div class="disclosure">[\s\S]*?<\/div>\s*/i, '')
      .replace(/<h1\b[^>]*>[\s\S]*?<\/h1>\s*/i, '')
      .replace(/<figure>\s*<img src="\/media\/star-trek-fleet-command-worth-playing\.webp"[\s\S]*?<\/figure>\s*/i, '')
      .replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi, (whole, json) => {
        try { return JSON.parse(json)['@type'] === 'Article' ? '' : whole; }
        catch { return whole; }
      });
  }

  // Vérifier si slug existe
  const checkResult = execSync(
    `cd "${RIGGAMER}" && ${WRANGLER} d1 execute ${DB} --local --command "SELECT id FROM articles WHERE slug='${esc(a.slug)}';"`,
    { encoding: 'utf8' }
  );
  const exists = checkResult.includes('"id"');

  let sql;
  const editorSet = a.editor ? `editor='${esc(a.editor)}', ` : '';
  const editorColumn = a.editor ? ',editor' : '';
  const editorValue = a.editor ? `,'${esc(a.editor)}'` : '';
  if (exists) {
    sql = `UPDATE articles SET ${editorSet}title='${esc(a.title)}', excerpt='${esc(a.excerpt)}', cat='${esc(a.cat)}', date='${esc(a.date)}', readtime=${a.readtime}, img='${esc(a.img)}', score=${a.score ? `'${esc(a.score)}'` : 'NULL'}, game='${esc(a.game)}', body='${esc(body)}', published=1 WHERE slug='${esc(a.slug)}';`;
    console.log(`UPDATE → ${a.slug}`);
  } else {
    sql = `INSERT INTO articles (id,slug,title,excerpt,cat,date,readtime,img,score,game${editorColumn},body,published) VALUES (${a.id},'${esc(a.slug)}','${esc(a.title)}','${esc(a.excerpt)}','${esc(a.cat)}','${esc(a.date)}',${a.readtime},'${esc(a.img)}',${a.score ? `'${esc(a.score)}'` : 'NULL'},'${esc(a.game)}'${editorValue},'${esc(body)}',1);`;
    console.log(`INSERT → ${a.slug} (ID ${a.id})`);
  }

  const sqlFile = path.join(__dirname, `tmp_${a.id}.sql`);
  fs.writeFileSync(sqlFile, sql, 'utf8');

  try {
    execSync(`cd "${RIGGAMER}" && ${WRANGLER} d1 execute ${DB} --local --file="${sqlFile}"`, { encoding: 'utf8' });
    console.log(`  ✅ OK`);
  } catch(e) {
    console.error(`  ❌ ${e.message.split('\n')[0]}`);
  }
  fs.unlinkSync(sqlFile);
}

// Vérification finale
console.log('\n=== Vérification cluster STFC ===');
const final = execSync(
  `cd "${RIGGAMER}" && ${WRANGLER} d1 execute ${DB} --local --command "SELECT id, slug, date FROM articles WHERE game='Star Trek Fleet Command' ORDER BY id;"`,
  { encoding: 'utf8' }
);
console.log(final);
