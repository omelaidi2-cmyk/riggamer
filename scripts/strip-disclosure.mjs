import { execSync } from 'child_process';

const slugs = [
  'arknights-endfield-review',
  'neverness-to-everness-steam',
  'neverness-to-everness-review-2026',
  'neverness-to-everness-worth-playing-2026',
  'arknights-endfield-tier-list',
];

const REMOTE = process.argv.includes('--remote');
const flag = REMOTE ? '--remote' : '--local';

for (const slug of slugs) {
  // Get body
  const raw = execSync(
    `npx wrangler d1 execute riggamer-db ${flag} --command="SELECT body FROM articles WHERE slug='${slug}'" --json`,
    { cwd: process.cwd(), encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 }
  );
  const data = JSON.parse(raw);
  const body = data[0]?.results?.[0]?.body;
  if (!body) { console.log(`SKIP ${slug} (no body)`); continue; }

  const cleaned = body.replace(/<p[^>]*class="disclosure"[^>]*>[\s\S]*?<\/p>/gi, '');
  if (cleaned === body) { console.log(`SKIP ${slug} (no disclosure found)`); continue; }

  // Escape for SQL single-quote
  const escaped = cleaned.replace(/'/g, "''");
  execSync(
    `npx wrangler d1 execute riggamer-db ${flag} --command="UPDATE articles SET body='${escaped}' WHERE slug='${slug}'"`,
    { cwd: process.cwd(), encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024, stdio: 'pipe' }
  );
  console.log(`DONE ${slug}`);
}
console.log('All done.');
