import type { APIRoute } from 'astro';
import { affiliateDestinations } from '../../data/affiliate-games';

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

export const GET: APIRoute = ({ params }) => {
  const url = REDIRECTS[params.slug ?? ''];
  if (!url) {
    return new Response('Not found', { status: 404 });
  }
  return new Response(null, {
    status: 302,
    headers: {
      'Location': url,
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
};
