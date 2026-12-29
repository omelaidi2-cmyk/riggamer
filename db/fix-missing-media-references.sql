-- Replace missing NTE page imagery and use a neutral author icon where portraits are unavailable.
UPDATE articles
SET body = replace(body,
  'src="/media/nte-f2p-guide-cta-download-2026.gif"',
  'src="/media/guide-pillar/35-nte-f2p-cover.webp"')
WHERE slug = 'neverness-to-everness-f2p-guide';

UPDATE articles
SET body = replace(body,
  'src="/media/nte-tier-list-cta-download-2026.gif"',
  'src="/media/nte-guides.webp"')
WHERE slug = 'neverness-to-everness-tier-list';

UPDATE articles
SET body = replace(replace(body,
  '/media/ash-reeves-author.webp', '/media/author-profile-placeholder.svg'),
  'alt="Ash Reeves rédacteur gaming RigGamer"', 'alt=""')
WHERE slug = 'neverness-to-everness-f2p-guide';

UPDATE articles
SET body = replace(replace(body,
  '/media/jordan-lee-author.webp', '/media/author-profile-placeholder.svg'),
  'alt="Jordan Lee writer RigGamer"', 'alt=""')
WHERE slug = 'neverness-to-everness-worth-playing-2026';

UPDATE articles
SET body = replace(replace(body,
  '/media/marcus-webb-author.webp', '/media/author-profile-placeholder.svg'),
  'alt="Marcus Webb reviewer RigGamer"', 'alt=""')
WHERE slug = 'neverness-to-everness-review-2026';
