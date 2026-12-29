import { readFileSync, writeFileSync } from 'node:fs';

const articles = JSON.parse(readFileSync('src/data/cluster-day1.json', 'utf8'));
// US Eastern is UTC-5 on these January dates; D1 scheduled_at is stored in UTC.
const schedule = [
  ['best-pc-games-to-play', '2026-12-30 14:00:00'],
  ['new-pc-games-to-play-right-now', '2026-12-31 19:00:00'],
  ['genshin-impact-review', '2027-01-01 14:00:00'],
  ['genshin-impact-beginner-guide', '2027-01-02 19:00:00'],
  ['zenless-zone-zero-review', '2027-01-03 14:00:00'],
  ['zenless-zone-zero-pc-requirements', '2027-01-04 19:00:00'],
];

function sql(value) {
  if (value === null || value === undefined) return 'NULL';
  return `'${String(value).replaceAll("'", "''")}'`;
}

function readtime(html) {
  const words = html.replace(/<[^>]*>/g, ' ').replace(/&\w+;/g, ' ').trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 220));
}

const statements = schedule.map(([slug, scheduledAt]) => {
  const article = articles.find((candidate) => candidate.slug === slug);
  if (!article) throw new Error(`Scheduled article not found: ${slug}`);

  const values = [
    article.slug,
    article.title,
    article.description,
    article.category,
    scheduledAt.slice(0, 10),
    readtime(article.body),
    article.hero?.poster,
    null,
    article.game,
    null,
    0,
    scheduledAt,
  ].map(sql);

  return `INSERT INTO articles (slug,title,excerpt,cat,date,readtime,img,score,game,body,published,scheduled_at) VALUES (${values.join(',')});`;
});

writeFileSync('db/schedule-day1-articles.sql', `${statements.join('\n\n')}\n`, 'utf8');
console.log('Wrote db/schedule-day1-articles.sql');
