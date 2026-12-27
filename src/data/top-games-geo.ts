import offerData from './top-games-geo.json';
import { affiliateGames, type AffiliateGame } from './affiliate-games';

interface GeoOfferRow {
  geo: string;
  rank: number | null;
  name: string;
  status: string;
  payout: number | null;
  unit: string;
  comparable: number | null;
  source: string;
  flow: string;
  offerId: string;
}

export interface RankedGame extends AffiliateGame {
  payout: number;
  payoutUnit: string;
  comparablePayout: number;
  offerId: string;
  rank: number;
}

const rows = (offerData.rows as GeoOfferRow[]).filter((row) => row.status === 'Active');

const GAME_BY_OFFER: Record<string, string> = {
  '20298': 'wuthering-waves',
  '20358': 'world-of-tanks',
  '20242': 'world-of-sea-battle',
  '20109': 'where-winds-meet',
  '20333': 'arknights-endfield',
  '20331': 'arknights-endfield',
  '20235': 'rise-of-kingdoms',
  '20259': 'war-thunder',
  '20126': 'mu-dark-epoch',
  '20258': 'enlisted',
  '20264': 'zenless-zone-zero',
  '20260': 'world-of-tanks-heat',
  '20350': 'aniimo',
  '20302': 'stalzone',
  '20265': 'genshin-impact',
  '20330': 'raid-shadow-legends',
  '20111': 'infinity-kingdom',
  '20335': 'arknights',
  '20261': 'three-kingdoms-strategy-for-the-world',
  '20270': 'soul-land-awakening-world',
};

function rowsForCountry(country: string): GeoOfferRow[] {
  const byOffer = new Map<string, GeoOfferRow[]>();
  for (const row of rows) {
    const list = byOffer.get(row.offerId) ?? [];
    list.push(row);
    byOffer.set(row.offerId, list);
  }

  const selected: GeoOfferRow[] = [];
  for (const [offerId, offerRows] of byOffer) {
    const exact = offerRows.filter((row) => row.geo === country);
    if (exact.length) {
      selected.push(...exact);
      continue;
    }
    const global = offerRows.filter((row) => row.geo === 'ALL' || row.geo === 'WW');
    if (global.length) selected.push(...global);
  }
  return selected;
}

export function getTopGamesForCountry(countryCode: string): RankedGame[] {
  const country = countryCode.toUpperCase();
  const bestByGame = new Map<string, GeoOfferRow>();

  for (const row of rowsForCountry(country)) {
    const slug = GAME_BY_OFFER[row.offerId];
    // 20351 is the rotating TOP GAMES RevShare campaign, not an individual game.
    if (!slug || row.offerId === '20351' || row.unit === '%' || row.comparable === null) continue;
    const current = bestByGame.get(slug);
    if (!current || (row.comparable ?? 0) > (current.comparable ?? 0)) bestByGame.set(slug, row);
  }

  return [...bestByGame.entries()]
    .map(([slug, row]) => {
      const game = affiliateGames.find((item) => item.slug === slug);
      if (!game || row.comparable === null || row.payout === null) return null;
      return { ...game, payout: row.payout, payoutUnit: row.unit, comparablePayout: row.comparable, offerId: row.offerId, rank: 0 };
    })
    .filter((game): game is RankedGame => game !== null)
    .sort((a, b) => b.comparablePayout - a.comparablePayout || a.name.localeCompare(b.name))
    .map((game, index) => ({ ...game, rank: index + 1 }));
}

export function hasRotatingTopGamesOffer(countryCode: string): boolean {
  return rowsForCountry(countryCode.toUpperCase()).some((row) => row.offerId === '20351' && row.unit === '%');
}

export function formatOfferPayout(game: Pick<RankedGame, 'payout' | 'payoutUnit'>): string {
  if (game.payoutUnit === 'EUR') return `€${game.payout.toFixed(2)}`;
  if (game.payoutUnit === 'USD') return `$${game.payout.toFixed(2)}`;
  return `${game.payout.toFixed(2)} ${game.payoutUnit}`;
}
