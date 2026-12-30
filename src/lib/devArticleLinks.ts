import { affiliateDestinations } from '../data/affiliate-games';
const linksByDestination = new Map(Object.entries({
  'genshin-impact': affiliateDestinations['genshin-impact'],
  'zenless-zone-zero': affiliateDestinations['zenless-zone-zero'],
  'war-thunder': affiliateDestinations['war-thunder'],
  'where-winds-meet': affiliateDestinations['where-winds-meet'],
  'top-games': 'https://to.dordir.com/5C3A/2J3E1/',
}).map(([slug,url])=>[url,`/play/${slug}`]));
export function gatedOfferLink(href: string) {
  try { const url = new URL(href); return !url.search && !url.hash ? linksByDestination.get(url.origin + url.pathname) ?? href : href; }
  catch { return href; }
}
// Keep hash links (TOC) in the same tab; mapped offer anchors go through eligibility routing.
export function devArticleLinks(html: string | undefined | null, pageTitle = "") {
  if (!html) return html;
  const plain = (v: string) => v.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim().toLowerCase();
  // The visual hero already supplies the single page H1. Preserve any distinct text as a section.
  html = html.replace(/<h1\b([^>]*)>([\s\S]*?)<\/h1>/gi, (_tag, attrs, inner) =>
    pageTitle && plain(inner) === plain(pageTitle) ? '' : `<h2${attrs}>${inner}</h2>`);
  return html.replace(/<a\b[^>]*>/gi, (tag) => {
    const href = tag.match(/\shref\s*=\s*(["'])(.*?)\1/i)?.[2];
    if (!href || href.startsWith('#')) return tag;
    let url: URL;
    try { url = new URL(href, 'https://riggamer.com'); } catch { return tag; }
    const site = ['riggamer.com','www.riggamer.com','localhost','127.0.0.1'].includes(url.hostname);
    const rel = tag.match(/\srel\s*=\s*(["'])(.*?)\1/i)?.[2]?.split(/\s+/).filter(Boolean) ?? [];
    const affiliate = (site && /^\/play\/[^/]/.test(url.pathname)) || url.hostname === 'to.dordir.com' || rel.includes('sponsored') || /\sdata-(?:inline-affiliate|offer-id|intended-route)=/i.test(tag);
    const article = site && (/^\/(?:guides|reviews|news|setup|local-review)\/[^/]/.test(url.pathname) || /^\/[a-z0-9]+(?:-[a-z0-9]+){2,}\/?$/.test(url.pathname));
    if (!affiliate && !article) return tag;
    const gated = affiliate ? gatedOfferLink(href) : href;
    if (gated !== href) tag = tag.replace(/\shref\s*=\s*(["'])(.*?)\1/i, ` href="${gated}"`);
    const tokens = [...new Set([...rel, 'noopener','noreferrer', ...(affiliate ? ['sponsored','nofollow'] : [])])].filter(t => t !== 'opener');
    return tag.replace(/\s(?:target|rel)\s*=\s*(["']).*?\1/gi,'').replace(/>$/, ' target="_blank" rel="'+tokens.join(' ')+'">');
  });
}
