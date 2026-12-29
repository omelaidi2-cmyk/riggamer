import type { APIRoute } from 'astro';
import { getArticlesByCategory } from '../lib/db';
import { affiliateGames, normalizeGameName } from '../data/affiliate-games';

export const prerender = false;

export const GET: APIRoute = async ({ locals }) => {
  const db = (locals as any).runtime.env.DB;

  const [guides, news, reviews, setup] = await Promise.all([
    getArticlesByCategory(db, 'guides'),
    getArticlesByCategory(db, 'news'),
    getArticlesByCategory(db, 'reviews'),
    getArticlesByCategory(db, 'setup'),
  ]);

  const base = 'https://riggamer.com';

  const staticUrls = [
    { loc: `${base}/`,         priority: '1.0', changefreq: 'daily' },
    { loc: `${base}/games/`,   priority: '0.8', changefreq: 'daily' },
    { loc: `${base}/games/top-games/`, priority: '0.8', changefreq: 'weekly' },
    { loc: `${base}/guides/`,  priority: '0.8', changefreq: 'daily' },
    { loc: `${base}/news/`,    priority: '0.8', changefreq: 'daily' },
    { loc: `${base}/reviews/`, priority: '0.8', changefreq: 'weekly' },
    { loc: `${base}/setup/`,   priority: '0.8', changefreq: 'weekly' },
    { loc: `${base}/about/`,   priority: '0.4', changefreq: 'monthly' },
    { loc: `${base}/contact/`, priority: '0.3', changefreq: 'yearly' },
    { loc: `${base}/disclosure/`, priority: '0.3', changefreq: 'yearly' },
    { loc: `${base}/advertise/`, priority: '0.3', changefreq: 'yearly' },
  ];

  // D1 row IDs can differ between local and production imports. Sort by route so
  // both environments emit the same sitemap order regardless of insertion history.
  const articleUrls = [...guides, ...news, ...reviews, ...setup]
    .sort((a, b) => `${a.cat}/${a.slug}`.localeCompare(`${b.cat}/${b.slug}`))
    .map(a => ({
    loc: `${base}/${a.cat}/${a.slug}/`,
    priority: '0.7',
    changefreq: 'weekly',
    }));

  const gamesWithArticles = new Set(
    [...guides, ...news, ...reviews, ...setup]
      .map(article => article.game && normalizeGameName(article.game))
      .filter((game): game is string => Boolean(game)),
  );
  const gameHubUrls = affiliateGames
    .filter(game => [game.name, ...game.aliases].some(name => gamesWithArticles.has(normalizeGameName(name))))
    .map(game => ({ loc: `${base}/games/${game.slug}/`, priority: '0.6', changefreq: 'weekly' }));

  const allUrls = [...staticUrls, ...gameHubUrls, ...articleUrls];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
};
