import fs from 'node:fs';

const articles = JSON.parse(fs.readFileSync('src/data/local-review-day2.json', 'utf8'));
const syncPath = 'db/sync-day2-preview-articles.sql';
let sql = fs.readFileSync(syncPath, 'utf8');
const paths = {
  'best-pc-games-to-play': ['/guides/best-pc-games-to-play/'],
  'new-pc-games-to-play-right-now': ['/news/new-pc-games-to-play-right-now/'],
  'genshin-impact-review': ['/reviews/genshin-impact-review/'],
  'genshin-impact-beginner-guide': ['/guides/genshin-impact-beginner-guide/'],
  'zenless-zone-zero-review': ['/reviews/zenless-zone-zero-review/'],
  'zenless-zone-zero-pc-requirements': ['/guides/zenless-zone-zero-pc-requirements/'],
  'best-games-for-low-end-pc': ['/guides/best-games-for-low-end-pc/'],
  'best-free-pc-games': ['/guides/best-free-pc-games/'],
  'genshin-impact-free-to-play': ['/guides/genshin-impact-free-to-play/'],
  'genshin-impact-system-requirements': ['/guides/genshin-impact-system-requirements/'],
  'zenless-zone-zero-beginner-guide': ['/guides/zenless-zone-zero-beginner-guide/'],
  'is-zenless-zone-zero-free-to-play': ['/guides/is-zenless-zone-zero-free-to-play/'],
  'how-to-download-pc-games-safely': ['/guides/how-to-download-pc-games-safely/'],
  'genshin-impact-pc-setup': ['/guides/genshin-impact-pc-setup/'],
  'zenless-zone-zero-vs-genshin-impact': ['/guides/zenless-zone-zero-vs-genshin-impact/'],
  'war-thunder-review': ['/reviews/war-thunder-review/'],
  'war-thunder-best-nation': ['/guides/war-thunder-best-nation/'],
  'war-thunder-beginner-guide': ['/guides/war-thunder-beginner-guide/'],
  'war-thunder-system-requirements': ['/setup/war-thunder-system-requirements/'],
  'war-thunder-new-vehicles': ['/news/war-thunder-new-vehicles/'],
};
const bySlug = new Map(articles.map(article => [article.slug, article]));

for (const [slug, tokens] of Object.entries({
  'best-pc-games-to-play':['REPLACE_BODY_BEST_PC_GAMES'], 'new-pc-games-to-play-right-now':['REPLACE_BODY_NEW_PC_GAMES'],
  'genshin-impact-review':['REPLACE_BODY_GI_REVIEW'], 'genshin-impact-beginner-guide':['REPLACE_BODY_GI_BEGINNER'],
  'zenless-zone-zero-review':['REPLACE_BODY_ZZZ_REVIEW'], 'zenless-zone-zero-pc-requirements':['REPLACE_BODY_ZZZ_REQUIREMENTS'],
  'best-games-for-low-end-pc':['REPLACE_BODY_LOW_END'], 'best-free-pc-games':['REPLACE_BODY_FREE_PC'],
  'genshin-impact-free-to-play':['REPLACE_BODY_GI_F2P'], 'genshin-impact-system-requirements':['REPLACE_BODY_GI_SPECS'],
  'zenless-zone-zero-beginner-guide':['REPLACE_BODY_ZZZ_BEGINNER'], 'is-zenless-zone-zero-free-to-play':['REPLACE_BODY_ZZZ_F2P'],
  'how-to-download-pc-games-safely':['REPLACE_BODY_SAFE_DOWNLOAD'], 'genshin-impact-pc-setup':['REPLACE_BODY_GI_SETUP'],
  'zenless-zone-zero-vs-genshin-impact':['REPLACE_BODY_ZZZ_VS_GI'], 'war-thunder-review':['REPLACE_BODY_WT_REVIEW'],
  'war-thunder-best-nation':['REPLACE_BODY_WT_NATION'], 'war-thunder-beginner-guide':['REPLACE_BODY_WT_BEGINNER'],
  'war-thunder-system-requirements':['REPLACE_BODY_WT_SPECS'], 'war-thunder-new-vehicles':['REPLACE_BODY_WT_NEWS'],
})) {
  const article = bySlug.get(slug);
  if (!article) throw new Error(`Missing source article: ${slug}`);
  let body = article.body ?? '';
  body = body.replaceAll('/local-review-assets/day2/', '/media/day2/');
  body = body.replaceAll('/local-review-assets/enlisted-review-video/', '/media/enlisted-review-video/');
  body = body.replaceAll(`http://127.0.0.1:4323/local-review/${slug}/`, `https://riggamer.com${paths[slug][0]}`);
  body = body.replaceAll('http://127.0.0.1:4323/local-review/', 'https://riggamer.com/');
  body = body.replace(/href="\/local-review\/([^"#?]+)\//g, (all, otherSlug) => `href="${paths[otherSlug]?.[0] ?? '/'}`);
  for (const other of articles) {
    const route = paths[other.slug]?.[0];
    if (!route) continue;
    body = body.replaceAll(`data-intended-route="/local-review/${other.slug}/"`, `data-intended-route="${route}"`);
    body = body.replaceAll(`data-planned-href="/local-review/${other.slug}/"`, `data-planned-href="${route}"`);
  }
  const escaped = body.replaceAll("'", "''");
  const ending = `WHERE slug='${slug}';`;
  const statementEnd = sql.indexOf(ending);
  const statementStart = statementEnd < 0 ? -1 : sql.lastIndexOf('UPDATE articles SET ', statementEnd);
  const statement = statementStart < 0 ? '' : sql.slice(statementStart, statementEnd + ending.length);
  if (!statement) throw new Error(`Missing update statement for ${slug}`);
  const bodyPattern = /body='(?:''|[^'])*'(?=,| WHERE)/;
  if (!bodyPattern.test(statement)) throw new Error(`Missing body field for ${slug}`);
  const wordCount = body.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  const fields = {
    title: article.h1,
    excerpt: article.description,
    cat: article.category,
    date: 'Dec 29, 2026',
    readtime: String(Math.max(1, Math.ceil(wordCount / 220))),
    img: article.hero.poster.replace('/local-review-assets/day2/', '/media/day2/'),
    game: article.game,
  };
  let updated = statement.replace(bodyPattern, `body='${escaped}'`);
  for (const [field, value] of Object.entries(fields)) {
    const replacement = typeof value === 'string' ? `'${value.replaceAll("'", "''")}'` : String(value);
    const fieldPattern = new RegExp(`${field}=(?:'(?:''|[^'])*'|NULL|[0-9]+)`);
    if (fieldPattern.test(updated)) updated = updated.replace(fieldPattern, `${field}=${replacement}`);
    else updated = updated.replace('UPDATE articles SET ', `UPDATE articles SET ${field}=${replacement},`);
  }
  sql = sql.slice(0, statementStart) + updated + sql.slice(statementEnd + ending.length);
}
fs.writeFileSync(syncPath, sql);
console.log(`Generated normalized SQL for ${articles.length} local review articles.`);
