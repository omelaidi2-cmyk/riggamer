/**
 * publish.cjs — Workflow local → Cloudflare
 *
 * Usage:
 *   node scripts/publish.cjs local  <slug>   → INSERT dans D1 locale (preview sur localhost:4321)
 *   node scripts/publish.cjs remote <slug>   → Publie sur D1 remote + git push (Cloudflare live)
 *   node scripts/publish.cjs status          → Montre les articles en local vs remote
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '..');
const SQL_DIR = path.join(ROOT, 'db', 'articles');

function run(cmd, silent = false) {
  try {
    const out = execSync(cmd, { cwd: ROOT, encoding: 'utf8' });
    if (!silent) process.stdout.write(out);
    return out;
  } catch (e) {
    console.error('❌ Erreur :', e.message);
    process.exit(1);
  }
}

function wranglerQuery(sql, remote = false) {
  const flag = remote ? '--remote' : '--local';
  const cmd = `npx wrangler d1 execute riggamer-db ${flag} --json --command "${sql.replace(/"/g, '\\"')}"`;
  try {
    const out = execSync(cmd, { cwd: ROOT, encoding: 'utf8' });
    const json = JSON.parse(out);
    return json[0]?.results || [];
  } catch (e) {
    return [];
  }
}

function wranglerFile(file, remote = false) {
  const flag = remote ? '--remote' : '--local';
  run(`npx wrangler d1 execute riggamer-db ${flag} --file="${file}"`, true);
}

const [,, action, slug] = process.argv;

// ─────────────────────────────────────────────
// STATUS — comparer local vs remote
// ─────────────────────────────────────────────
if (action === 'status') {
  console.log('\n📊 Comparaison LOCAL vs REMOTE\n');

  const local  = wranglerQuery('SELECT id, slug, title, published FROM articles ORDER BY id DESC', false);
  const remote = wranglerQuery('SELECT id, slug, title, published FROM articles ORDER BY id DESC', true);

  const remoteMap = new Map(remote.map(a => [a.slug, a]));
  const localMap  = new Map(local.map(a => [a.slug, a]));

  console.log('┌─────────────────────────────────────────────────────────────┐');
  console.log('│ SLUG                                        LOCAL   REMOTE  │');
  console.log('├─────────────────────────────────────────────────────────────┤');

  const allSlugs = new Set([...local.map(a => a.slug), ...remote.map(a => a.slug)]);
  for (const s of allSlugs) {
    const l = localMap.get(s);
    const r = remoteMap.get(s);
    const lStatus = l ? (l.published ? '✅ LIVE' : '📝 DRAFT') : '❌ ABSENT';
    const rStatus = r ? (r.published ? '✅ LIVE' : '📝 DRAFT') : '❌ ABSENT';
    const diff = JSON.stringify(l) !== JSON.stringify(r) ? ' ⚠️ DIFF' : '';
    console.log(`│ ${s.padEnd(44)} ${lStatus.padEnd(8)} ${rStatus.padEnd(8)}${diff}│`);
  }
  console.log('└─────────────────────────────────────────────────────────────┘');
  console.log(`\nLocal: ${local.length} articles | Remote: ${remote.length} articles\n`);
  process.exit(0);
}

// ─────────────────────────────────────────────
// LOCAL — INSERT dans D1 locale
// ─────────────────────────────────────────────
if (action === 'local') {
  if (!slug) { console.error('Usage: node scripts/publish.cjs local <slug>'); process.exit(1); }

  const sqlFile = path.join(SQL_DIR, `${slug}.sql`);
  if (!fs.existsSync(sqlFile)) {
    console.error(`❌ Fichier SQL introuvable : db/articles/${slug}.sql`);
    console.error('   Crée le fichier SQL de l\'article d\'abord.');
    process.exit(1);
  }

  console.log(`\n📝 INSERT local : ${slug}`);
  wranglerFile(sqlFile, false);

  const rows = wranglerQuery(`SELECT id, title, published FROM articles WHERE slug='${slug}'`, false);
  if (rows.length) {
    console.log(`✅ Article en local — ID ${rows[0].id} · "${rows[0].title}"`);
    console.log(`\n👁  Voir sur : http://localhost:4321/reviews/${slug}`);
    console.log('   (ou /guides/ /news/ selon la cat)\n');
    console.log('Quand validé → node scripts/publish.cjs remote', slug);
  }
  process.exit(0);
}

// ─────────────────────────────────────────────
// REMOTE — Publier sur D1 remote + git push
// ─────────────────────────────────────────────
if (action === 'remote') {
  if (!slug) { console.error('Usage: node scripts/publish.cjs remote <slug>'); process.exit(1); }

  const sqlFile = path.join(SQL_DIR, `${slug}.sql`);
  if (!fs.existsSync(sqlFile)) {
    console.error(`❌ Fichier SQL introuvable : db/articles/${slug}.sql`);
    process.exit(1);
  }

  // Vérifier que l'article est bien en local
  const localRows = wranglerQuery(`SELECT id FROM articles WHERE slug='${slug}'`, false);
  if (!localRows.length) {
    console.error(`❌ Article "${slug}" pas encore en local. Lance d'abord :`);
    console.error(`   node scripts/publish.cjs local ${slug}`);
    process.exit(1);
  }

  console.log(`\n🚀 Publication remote : ${slug}`);

  // 1. INSERT remote D1
  console.log('  → INSERT D1 remote...');
  wranglerFile(sqlFile, true);
  const remoteRows = wranglerQuery(`SELECT id, title FROM articles WHERE slug='${slug}'`, true);
  if (remoteRows.length) {
    console.log(`  ✅ D1 remote — ID ${remoteRows[0].id} · "${remoteRows[0].title}"`);
  }

  // 2. git add + commit + push
  console.log('\n  → Git push...');
  run('git add public/media/', true);
  run(`git add db/articles/${slug}.sql`, true);
  run('git status --short');

  const msg = `feat: publish ${slug}`;
  run(`git commit -m "${msg}" --allow-empty`, true);
  console.log(`  ✅ Commit : ${msg}`);

  console.log('\n  ⚠️  Pour pousser vers GitHub (déclenche Cloudflare deploy) :');
  console.log('     git push\n');
  console.log('  Ou si tu veux pousser maintenant :');
  console.log(`     node scripts/publish.cjs push\n`);
  process.exit(0);
}

// ─────────────────────────────────────────────
// PUSH — git push uniquement
// ─────────────────────────────────────────────
if (action === 'push') {
  console.log('\n📤 Git push → GitHub → Cloudflare deploy...');
  run('git push');
  console.log('\n✅ Push effectué. Cloudflare Pages rebuild en cours (~2 min).');
  console.log('   Vérifier : https://dash.cloudflare.com → Pages → riggamer\n');
  process.exit(0);
}

console.log(`
📋 PUBLISH — Workflow local → Cloudflare

Commandes :
  node scripts/publish.cjs local  <slug>   Prévisualiser en local
  node scripts/publish.cjs remote <slug>   Publier sur Cloudflare
  node scripts/publish.cjs push            Git push → Cloudflare deploy
  node scripts/publish.cjs status          Comparer local vs remote

Workflow complet :
  1. Écrire le SQL dans db/articles/<slug>.sql
  2. node scripts/publish.cjs local <slug>
  3. Ouvrir http://localhost:4321 et valider
  4. node scripts/publish.cjs remote <slug>
  5. node scripts/publish.cjs push
`);
