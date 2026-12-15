const altBySlug: Record<string, string> = {
  'war-thunder-new-vehicles': 'War Thunder concept art of fighter jets and tanks at a mountain test range for the Sky Odyssey dev server',
  'star-trek-event-recap': 'Star Trek Fleet Command concept art of an orbital ship and glowing choice tokens for Update 94',
  'raid-new-champion': 'RAID Shadow Legends concept art of fantasy adventurers on a golden road to an emerald city for Echoes of Oz',
};
export function getNewsImageAlt(slug: string, title: string): string { return altBySlug[slug] ?? `${title} editorial illustration`; }
export function getNewsImageSrcSet(img?: string): string | undefined {
  if (!img?.startsWith('/media/news-') || !img.endsWith('.webp')) return undefined;
  return `${img.replace(/\.webp$/, '-640.webp')} 640w, ${img} 1200w`;
}
