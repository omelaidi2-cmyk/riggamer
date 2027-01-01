import type { APIRoute } from 'astro';
import { affiliateDestinations, affiliateGames, getAffiliateGameSlug } from '../../data/affiliate-games';
import { getTopGamesForCountry, hasRotatingTopGamesOffer } from '../../data/top-games-geo';

export const prerender = false;

const REDIRECTS: Record<string, string> = {
  ...affiliateDestinations,
  // Keep previously published /play/ URLs working.
  'nte': affiliateDestinations['neverness-to-everness'],
  'nte-steam': affiliateDestinations['neverness-to-everness'],
  'ragnarok-online': affiliateDestinations['ragnarok-world-journey'],
  'ragnarok-steam': 'https://to.dordir.com/5C3A/2J2E6/',
  'foundation-galactic': affiliateDestinations['foundation-galactic-frontier'],
  'three-kingdoms': affiliateDestinations['three-kingdoms-strategy-for-the-world'],
  'soul-land': affiliateDestinations['soul-land-awakening-world'],
  'world-of-tanks': affiliateDestinations['world-of-tanks-heat'],
  'raid-shadow-legends': 'https://to.dordir.com/5C3A/2J3C0/',
  'delta-force': 'https://to.dordir.com/5C3A/2J2I0/',
};

// Tracking links confirmed against the current AFBOOSTER campaign inventory.
const MARKET_TRACKING_BY_OFFER: Record<string, string> = {
  '20330': 'https://to.dordir.com/5C3A/2J3C0/',
  '20350': 'https://to.dordir.com/5C3A/2J3E0/',
  '20333': 'https://to.dordir.com/5C3A/2J3C3/',
  '20331': 'https://to.dordir.com/5C3A/2J3C1/',
  '20335': 'https://to.dordir.com/5C3A/2J3C5/',
  '20302': 'https://to.dordir.com/5C3A/2J3J2/',
  '20235': 'https://to.dordir.com/5C3A/2J2C5/',
  '20111': 'https://to.dordir.com/5C3A/2J1A1/',
  '20109': 'https://to.dordir.com/5C3A/2J1J9/',
  '20126': 'https://to.dordir.com/5C3A/2J1B6/',
  '20242': 'https://to.dordir.com/5C3A/2J2D2/',
  '20298': 'https://to.dordir.com/5C3A/2J2I8/',
  '20260': 'https://to.dordir.com/5C3A/2J2F0/',
  '20259': 'https://to.dordir.com/5C3A/2J2E9/',
  '20258': 'https://to.dordir.com/5C3A/2J2E8/',
  '20264': 'https://to.dordir.com/5C3A/2J2F4/',
  '20265': 'https://to.dordir.com/5C3A/2J2F5/',
  '20261': 'https://to.dordir.com/5C3A/2J2F1/',
  '20270': 'https://to.dordir.com/5C3A/2J2G0/',
};

function articleFallback(request: Request, slug: string): string {
  const siteUrl = new URL(request.url);
  const referer = request.headers.get('referer');
  if (referer) {
    try {
      const refererUrl = new URL(referer);
      const articlePath = /^\/(?:guides|news|reviews|setup)\/[^/]+\/?$|^\/games\/[^/]+\/?$/;
      if (refererUrl.origin === siteUrl.origin && articlePath.test(refererUrl.pathname)) return refererUrl.toString();
    } catch {
      // Ignore malformed or external Referer values.
    }
  }

  const gameSlug = getAffiliateGameSlug(slug)
    ?? (affiliateGames.some((game) => game.slug === slug) ? slug : null);
  return new URL(gameSlug ? `/games/${gameSlug}/` : '/games/', siteUrl).toString();
}

export const GET: APIRoute = ({ params, request }) => {
  const url = REDIRECTS[params.slug ?? ''];
  const slug = params.slug ?? '';
  const localGeoPreview = import.meta.env.DEV ? new URL(request.url).searchParams.get('geo') : null;
  const country = (localGeoPreview ?? request.cf?.country ?? '').toUpperCase();
  const userAgent = request.headers.get('user-agent') ?? '';
  const isWindows = /Windows NT/i.test(userAgent);
  const marketGame = country ? getTopGamesForCountry(country).find((game) => game.slug === slug) : undefined;
  const marketUrl = marketGame ? MARKET_TRACKING_BY_OFFER[marketGame.offerId] : undefined;
  const returnToArticle = articleFallback(request, slug);
  // The three Day 1 offers were verified in AF Booster 2026-12-29. Use actual CF country and Windows desktop only.
  const clusterOffers: Record<string,string> = {"top-games":"https://to.dordir.com/5C3A/2J3E1/","genshin-impact":"https://to.dordir.com/5C3A/2J2F5/","zenless-zone-zero":"https://to.dordir.com/5C3A/2J2F4/"};
  if (Object.hasOwn(clusterOffers,slug)) {
    const windowsDesktop=isWindows&&!/Android|iPhone|iPad|Mobile/i.test(userAgent);
    const expected=slug==="genshin-impact"?"20265":slug==="zenless-zone-zero"?"20264":"20351";
    const geoEligible=country&&(slug==="top-games"?hasRotatingTopGamesOffer(country):marketGame?.offerId===expected);
    const location=windowsDesktop&&geoEligible?clusterOffers[slug]:new URL("/games/",request.url).toString();
    return new Response(null,{status:302,headers:{Location:location,"Cache-Control":"no-store, no-cache, must-revalidate"}});
  }

  if (slug === 'war-thunder') {
    const desktop = !/Android|iPhone|iPad|iPod|Mobile/i.test(userAgent);
    const compatible = desktop && (isWindows || /Macintosh|Mac OS X/i.test(userAgent));
    const eligible = country && marketGame?.offerId === '20259' && marketUrl;
    return new Response(null, { status: 302, headers: {
      Location: compatible && eligible ? marketUrl : returnToArticle,
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    }});
  }

  // Enlisted offer #20258: verified active WW / Windows desktop CPP on 2026-12-29.
  // Dev localhost has no Cloudflare country. Use only the verified WW inventory
  // for that missing-country case; never synthesize a country for production.
  if (slug === 'enlisted') {
    const windowsDesktop = isWindows && !/Android|iPhone|iPad|iPod|Mobile/i.test(userAgent);
    const expected = affiliateDestinations.enlisted;
    const validCountry = /^[A-Z]{2}$/.test(country) && !['XX', 'ZZ'].includes(country);
    const marketEligible = validCountry && marketGame?.offerId === '20258' && marketUrl === expected;
    const worldwide = getTopGamesForCountry('WW').find((game) => game.slug === 'enlisted');
    const localWithoutCountry = import.meta.env.DEV && localGeoPreview === null && !country
      && worldwide?.offerId === '20258' && MARKET_TRACKING_BY_OFFER['20258'] === expected;
    const location = windowsDesktop && (marketEligible || localWithoutCountry) ? expected : returnToArticle;
    return new Response(null, { status: 302, headers: {
      'Location': location,
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    }});
  }

  // Aniimo #20350: verified Windows desktop non-Steam offer, explicit GEOs.
  if (slug === 'aniimo') {
    const eligibleCountries = new Set(['US','AU','CA','DE','GB','NZ','FR','ID','MY','PH','SG','TH','VN']);
    const desktop = isWindows && !/Android|iPhone|iPad|iPod|Mobile/i.test(userAgent);
    return new Response(null, { status: 302, headers: {
      Location: desktop && eligibleCountries.has(country) ? affiliateDestinations.aniimo : returnToArticle,
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    }});
  }

  // Infinity Kingdom #20111: only the assigned Windows desktop offer,
  // verified AF Booster GEOs DE, DK and US. Never use the Morocco fallback.
  if (slug === 'infinity-kingdom') {
    const desktop = isWindows && !/Android|iPhone|iPad|iPod|Mobile/i.test(userAgent);
    const eligibleCountries = new Set(['DE', 'DK', 'US']);
    const eligible = desktop && eligibleCountries.has(country)
      && marketGame?.offerId === '20111'
      && marketUrl === affiliateDestinations['infinity-kingdom'];
    return new Response(null, { status: 302, headers: {
      Location: eligible ? affiliateDestinations['infinity-kingdom'] : returnToArticle,
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    }});
  }

  // RAID #20330: exact active AF Booster offer, Windows desktop only.
  if (slug === 'raid-shadow-legends') {
    const desktop = isWindows && !/Android|iPhone|iPad|iPod|Mobile/i.test(userAgent);
    const allowed = new Set(['CA','DE','GB','JP','KR','US']);
    const expected = MARKET_TRACKING_BY_OFFER['20330'];
    const eligible = desktop && allowed.has(country) && marketGame?.offerId === '20330' && marketUrl === expected;
    return new Response(null,{ status:302, headers:{Location: eligible ? expected : returnToArticle,'Cache-Control':'no-store, no-cache, must-revalidate'} });
  }

  const destination = country === 'MA'
    ? (marketGame ? (marketUrl && isWindows ? marketUrl : returnToArticle) : (url && isWindows ? url : returnToArticle))
    : (marketUrl && isWindows ? marketUrl : returnToArticle);

  return new Response(null, {
    status: 302,
    headers: {
      'Location': destination,
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
};
