import type { APIRoute } from 'astro';
import { affiliateDestinations } from '../../data/affiliate-games';
import { getTopGamesForCountry } from '../../data/top-games-geo';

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
  '20350': 'https://to.dordir.com/5C3A/2J3D9/',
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

/**
 * These eligibility rules come from offer details verified in AFBOOSTER.
 * Missing entries fail closed to the RigGamer home page until their current
 * GEO and platform terms are checked in AFBOOSTER.
 */
const ELIGIBILITY: Record<string, { countries: string[] | '*'; platform: 'windows' }> = {
  aniimo: { countries: ['US', 'AU', 'CA', 'DE', 'GB', 'NZ', 'FR', 'ID', 'MY', 'PH', 'SG', 'TH', 'VN'], platform: 'windows' },
  arknights: { countries: ['HK', 'MO', 'TW'], platform: 'windows' },
  'arknights-endfield': { countries: ['JP', 'AT', 'CH', 'DE', 'KR', 'HK', 'MO', 'TW', 'AU', 'BE', 'FR', 'GB', 'NZ', 'BG', 'CY', 'CZ', 'DK', 'EE', 'ES', 'FI', 'GR', 'HR', 'HU', 'IE', 'IS', 'IT', 'LT', 'LU', 'LV', 'MC', 'NL', 'NO', 'PL', 'PT', 'RO', 'SE', 'SI', 'SK', 'VA', 'BN', 'ID', 'KH', 'LA', 'MM', 'MY', 'SG', 'TH', 'TL', 'VN'], platform: 'windows' },
  'infinity-kingdom': { countries: ['US', 'DE', 'DK'], platform: 'windows' },
  'mu-dark-epoch': { countries: ['CA', 'US', 'AT', 'BE', 'CH', 'DE', 'GB', 'DK', 'FI', 'FR', 'IE', 'IT', 'LU', 'NL', 'NO', 'SE', 'RU', 'TH', 'ID', 'MY', 'PT', 'SG', 'BR', 'PH'], platform: 'windows' },
  'rise-of-kingdoms': { countries: ['AU', 'CA', 'GB', 'NZ', 'US', 'AT', 'CH', 'DE', 'DK', 'FI', 'NL', 'NO', 'SE', 'CZ', 'ES', 'IT', 'PL', 'PT', 'RO'], platform: 'windows' },
  stalzone: { countries: ['AU', 'CA', 'DE', 'GB', 'US', 'DK', 'ES', 'FI', 'FR', 'IT', 'NL', 'NO', 'SE', 'JP', 'KR', 'SG', 'TW', 'BG', 'CZ', 'EE', 'GR', 'HR', 'HU', 'LT', 'LV', 'PL', 'PT', 'RO', 'RS', 'SI', 'SK', 'TR', 'UA', 'ID', 'MY', 'PH', 'TH'], platform: 'windows' },
  'where-winds-meet': { countries: ['US', 'JP', 'CA', 'HK', 'MO', 'TW', 'CH', 'DE', 'FR', 'KR', 'DK', 'NO', 'SE', 'NZ', 'SG', 'AT', 'TH', 'MY', 'ID', 'VN', 'AR', 'BR', 'RU'], platform: 'windows' },
  'world-of-sea-battle': { countries: ['AT', 'AU', 'CA', 'CH', 'DE', 'DK', 'FI', 'FR', 'GB', 'HK', 'JP', 'KR', 'LU', 'NL', 'NO', 'NZ', 'SE', 'US', 'BE', 'IE', 'IL', 'MC', 'PR', 'TW', 'CZ', 'EE', 'GR', 'HU', 'IT', 'SI', 'SK', 'ES', 'HR', 'LT', 'LV', 'PL', 'PT', 'RO', 'RU', 'BA', 'BG', 'RS', 'TR', 'ZA', 'AM', 'AR', 'AZ', 'BR', 'BY', 'EG', 'KG', 'KZ', 'MD', 'TJ', 'TM', 'UA', 'UZ'], platform: 'windows' },
  'raid-shadow-legends': { countries: ['US', 'CA', 'DE', 'GB', 'JP', 'KR'], platform: 'windows' },
  'world-of-tanks-heat': { countries: '*', platform: 'windows' },
  'top-games': { countries: ['AT', 'AU', 'BE', 'BG', 'BN', 'BR', 'BY', 'CA', 'CH', 'CY', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'FR', 'GB', 'GR', 'HK', 'HR', 'HU', 'ID', 'IE', 'IL', 'IS', 'IT', 'JP', 'KH', 'KR', 'LA', 'LI', 'LT', 'LU', 'LV', 'MC', 'MM', 'MO', 'MX', 'MY', 'NL', 'NO', 'NZ', 'PH', 'PL', 'PT', 'RO', 'RU', 'SE', 'SG', 'SI', 'SK', 'SM', 'TH', 'TL', 'TR', 'TW', 'UA', 'US', 'VA', 'VN'], platform: 'windows' },
};

export const GET: APIRoute = ({ params, request }) => {
  const url = REDIRECTS[params.slug ?? ''];
  const slug = params.slug ?? '';
  const requirements = ELIGIBILITY[slug];
  const country = (request.cf?.country ?? '').toUpperCase();
  const userAgent = request.headers.get('user-agent') ?? '';
  const isWindows = /Windows NT/i.test(userAgent);
  const countryMatches = requirements?.countries === '*'
    || (Array.isArray(requirements?.countries) && requirements.countries.includes(country));
  const marketGame = country && country !== 'MA'
    ? getTopGamesForCountry(country).find((game) => game.slug === slug)
    : undefined;
  const marketUrl = marketGame ? MARKET_TRACKING_BY_OFFER[marketGame.offerId] : undefined;
  const destination = country && country !== 'MA'
    ? (marketUrl && isWindows ? marketUrl : new URL('/', request.url).toString())
    : (url && requirements && country && countryMatches && isWindows ? url : new URL('/', request.url).toString());

  return new Response(null, {
    status: 302,
    headers: {
      'Location': destination,
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
};
