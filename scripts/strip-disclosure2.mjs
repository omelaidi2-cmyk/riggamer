import { execSync } from 'child_process';
import { writeFileSync } from 'fs';

const slugs = [
  'arknights-endfield-review',
  'neverness-to-everness-steam',
  'neverness-to-everness-review-2026',
  'neverness-to-everness-worth-playing-2026',
  'arknights-endfield-tier-list',
];

const REMOTE = process.argv.includes('--remote');
const flag = REMOTE ? '--remote' : '--local';
const cwd = 'D:\ADARBITRAGE\riggamer';
const sqlFile = 'D:\ADARBITRAGE\riggamer\scripts\disclosure-update.sql';
const shell = '/usr/bin/bash';

let sqlStatements = '';

for (const slug of slugs) {
  const raw = execSync(
    `npx wrangler d1 execute riggamer-db ${flag} --json --command="SELECT body FROM articles WHERE slug='${slug}'"`,
    { cwd, encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024, shell }
  );
  
  let data;
  try { data = JSON.parse(raw); } catch(e) { console.error('Parse error for', slug, e.message); continue; }
  
  const body = data?.[0]?.results?.[0]?.body;
  if (!body) { console.log(`SKIP ${slug} (no body)`); continue; }

  const cleaned = body.replace(/<p[^>]*class="disclosure"[^>]*>[\s\S]*?<\/p>/gi, '');
  if (cleaned === body) { console.log(`SKIP ${slug} (no match)`); continue; }

  const escaped = cleaned.replace(/'/g, "''");
  sqlStatements += `UPDATE articles SET body='${escaped}' WHERE slug='${slug}';\n`;
  console.log(`QUEUED ${slug}`);
}

if (sqlStatements) {
  writeFileSync(sqlFile, sqlStatements, 'utf-8');
  console.log('Executing SQL file...');
  execSync(
    `npx wrangler d1 execute riggamer-db ${flag} --file="${sqlFile}"`,
    { cwd, encoding: 'utf-8', stdio: 'inherit', maxBuffer: 100 * 1024 * 1024, shell }
  );
  console.log('All done!');
} else {
  console.log('Nothing to update.');
}
