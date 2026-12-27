/** Games with offers in the RigGamer AFBOOSTER offer inventory.
 * Duplicate offers for the same game are intentionally represented once.
 */
export interface AffiliateGame {
  slug: string;
  name: string;
  aliases: string[];
  genre: string;
  platforms: string;
}

export const affiliateGames: AffiliateGame[] = [
  { slug: 'aniimo', name: 'Aniimo', aliases: ['Aniimo'], genre: 'Open-world creature-catching action RPG', platforms: 'Windows · PlayStation 5 · Xbox Series X/S · Android · iOS' },
  { slug: 'arknights', name: 'Arknights', aliases: ['Arknights'], genre: 'Tactical tower-defense RPG', platforms: 'Windows · Android · iOS' },
  { slug: 'arknights-endfield', name: 'Arknights: Endfield', aliases: ['Arknights: Endfield', 'arknights-endfield'], genre: 'Action RPG with industrial automation', platforms: 'Windows · PlayStation 5 · Android · iOS' },
  { slug: 'enlisted', name: 'Enlisted', aliases: ['Enlisted'], genre: 'Squad-based multiplayer WWII FPS', platforms: 'Windows · Linux · PlayStation 4/5 · Xbox One/Series X/S' },
  { slug: 'foundation-galactic-frontier', name: 'Foundation: Galactic Frontier', aliases: ['Foundation: Galactic Frontier', 'Foundation Galactic Frontier'], genre: 'Space strategy RPG with fleet and ground combat', platforms: 'Windows · macOS · Android · iOS' },
  { slug: 'genshin-impact', name: 'Genshin Impact', aliases: ['Genshin Impact'], genre: 'Open-world action RPG', platforms: 'Windows · PlayStation 5 · Xbox Series X/S · Android · iOS' },
  { slug: 'infinity-kingdom', name: 'Infinity Kingdom', aliases: ['Infinity Kingdom'], genre: 'Persistent multiplayer strategy game', platforms: 'Windows · macOS · Android · iOS' },
  { slug: 'mu-dark-epoch', name: 'MU: Dark Epoch', aliases: ['MU: Dark Epoch'], genre: 'Fantasy MMORPG with automatic progression', platforms: 'Windows · Android · iOS' },
  { slug: 'neverness-to-everness', name: 'Neverness to Everness', aliases: ['Neverness to Everness', 'neverness-to-everness', 'NTE'], genre: 'Urban open-world action RPG', platforms: 'Windows · macOS · PlayStation 5 · Android · iOS' },
  { slug: 'nikke', name: 'Goddess of Victory: NIKKE', aliases: ['Goddess of Victory: NIKKE', 'Nikke: Goddess of Victory', 'NIKKE'], genre: 'Squad-based RPG shooter', platforms: 'Windows · Android · iOS' },
  { slug: 'project-entropy', name: 'Project Entropy', aliases: ['Project Entropy'], genre: 'Science-fiction multiplayer strategy', platforms: 'Windows · Android · iOS' },
  { slug: 'raid-shadow-legends', name: 'Raid: Shadow Legends', aliases: ['Raid: Shadow Legends', 'Raid Shadow Legends', 'RSL'], genre: 'Fantasy turn-based RPG', platforms: 'Windows PC' },
  { slug: 'ragnarok-world-journey', name: 'Ragnarok Online: World Journey', aliases: ['Ragnarok Online: World Journey', 'Ragnarok World Journey'], genre: 'Regional fantasy MMORPG', platforms: 'Windows · Android · iOS' },
  { slug: 'rise-of-kingdoms', name: 'Rise of Kingdoms', aliases: ['Rise of Kingdoms', 'RoK'], genre: 'Persistent real-time 4X strategy', platforms: 'Windows · Android · iOS' },
  { slug: 'sea-of-conquest', name: 'Sea of Conquest', aliases: ['Sea of Conquest'], genre: 'Pirate fleet and flagship strategy', platforms: 'Windows · Android · iOS' },
  { slug: 'soul-land-awakening-world', name: 'Soul Land: Awakening World', aliases: ['Soul Land: Awakening World', 'Soul Land Awakening World'], genre: 'Open-world fantasy action MMORPG', platforms: 'Windows · Android · iOS' },
  { slug: 'stalzone', name: 'STALZONE', aliases: ['STALZONE'], genre: 'Persistent-world PvPvE shooter', platforms: 'Windows' },
  { slug: 'star-trek-fleet-command', name: 'Star Trek Fleet Command', aliases: ['Star Trek Fleet Command', 'Star Trek'], genre: 'Persistent space strategy MMO', platforms: 'Windows · macOS · Android · iOS' },
  { slug: 'three-kingdoms-strategy-for-the-world', name: 'Three Kingdoms: Strategy for the World', aliases: ['Three Kingdoms: Strategy for the World'], genre: 'Seasonal alliance strategy game', platforms: 'Windows · Android · iOS' },
  { slug: 'tiles-survive', name: 'Tiles Survive', aliases: ['Tiles Survive'], genre: 'Shelter-building survival strategy', platforms: 'Windows · Android · iOS' },
  { slug: 'war-thunder', name: 'War Thunder', aliases: ['War Thunder'], genre: 'Combined-arms vehicle combat', platforms: 'Windows · macOS · Linux · PlayStation 4/5 · Xbox One/Series X/S' },
  { slug: 'where-winds-meet', name: 'Where Winds Meet', aliases: ['Where Winds Meet'], genre: 'Open-world wuxia action RPG', platforms: 'Windows · PlayStation 5 · Xbox Series X/S · Android · iOS' },
  { slug: 'world-of-tanks', name: 'World of Tanks', aliases: ['World of Tanks'], genre: 'Team-based armored vehicle combat', platforms: 'Windows PC' },
  { slug: 'world-of-sea-battle', name: 'World of Sea Battle', aliases: ['World of Sea Battle'], genre: 'Open-world naval MMO', platforms: 'Windows' },
  { slug: 'world-of-tanks-heat', name: 'World of Tanks HEAT', aliases: ['World of Tanks HEAT'], genre: 'Team-based tank action with Agents', platforms: 'Windows · PlayStation 5 · Xbox Series X/S · Steam Deck · GeForce NOW' },
  { slug: 'wuthering-waves', name: 'Wuthering Waves', aliases: ['Wuthering Waves'], genre: 'Open-world action RPG', platforms: 'Windows · macOS · PlayStation 5 · Xbox Series X/S · Android · iOS' },
  { slug: 'zenless-zone-zero', name: 'Zenless Zone Zero', aliases: ['Zenless Zone Zero', 'ZZZ'], genre: 'Squad-based urban action RPG', platforms: 'Windows · PlayStation 5 · Xbox Series X/S · Android · iOS' },
];

/** Current AFBOOSTER destinations, keyed by the canonical game slug above. */
export const affiliateDestinations: Record<string, string> = {
  aniimo: 'https://to.dordir.com/5C3A/2J3D9/',
  arknights: 'https://to.dordir.com/5C3A/2J3C5/',
  'arknights-endfield': 'https://to.dordir.com/5C3A/2J3C3/',
  enlisted: 'https://to.dordir.com/5C3A/2J2E8/',
  'foundation-galactic-frontier': 'https://to.dordir.com/5C3A/2J2E7/',
  'genshin-impact': 'https://to.dordir.com/5C3A/2J2F5/',
  'infinity-kingdom': 'https://to.dordir.com/5C3A/2J1A1/',
  'mu-dark-epoch': 'https://to.dordir.com/5C3A/2J1B6/',
  'neverness-to-everness': 'https://to.dordir.com/5C3A/2J2D6/',
  nikke: 'https://to.dordir.com/5C3A/2J2C6/',
  'project-entropy': 'https://to.dordir.com/5C3A/2J1A0/',
  'ragnarok-world-journey': 'https://to.dordir.com/5C3A/2J2F3/',
  'rise-of-kingdoms': 'https://to.dordir.com/5C3A/2J2C5/',
  'sea-of-conquest': 'https://to.dordir.com/5C3A/2J2F6/',
  'soul-land-awakening-world': 'https://to.dordir.com/5C3A/2J2G0/',
  stalzone: 'https://to.dordir.com/5C3A/2J3J2/',
  'star-trek-fleet-command': 'https://to.dordir.com/5C3A/2J2C7/',
  'three-kingdoms-strategy-for-the-world': 'https://to.dordir.com/5C3A/2J2F1/',
  'tiles-survive': 'https://to.dordir.com/5C3A/2J1A4/',
  'war-thunder': 'https://to.dordir.com/5C3A/2J2E9/',
  'where-winds-meet': 'https://to.dordir.com/5C3A/2J1J9/',
  'world-of-sea-battle': 'https://to.dordir.com/5C3A/2J2D2/',
  'world-of-tanks-heat': 'https://to.dordir.com/5C3A/2J2F0/',
  'wuthering-waves': 'https://to.dordir.com/5C3A/2J2I8/',
  'zenless-zone-zero': 'https://to.dordir.com/5C3A/2J2F4/',
};

// Retained offers used by articles outside the current public game catalog.
const legacyGameSlugs: Record<string, string> = {
  raid: 'raid-shadow-legends',
  'raid shadow legends': 'raid-shadow-legends',
  rsl: 'raid-shadow-legends',
};

export function getAffiliateGameSlug(value: string): string | undefined {
  const normalized = normalizeGameName(value);
  return affiliateGames.find((game) => game.aliases.some((alias) => normalizeGameName(alias) === normalized))?.slug
    ?? legacyGameSlugs[normalized];
}

export function normalizeGameName(value: string): string {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}
