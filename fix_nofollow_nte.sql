-- FIX NOFOLLOW SPONSORED — Cluster NTE — 07/11/2026
-- Règle Google : tout lien affilié doit avoir rel="nofollow sponsored"
-- Cible : liens dordir.com avec rel="noopener" seul (sans nofollow)

-- ============================================================
-- PATTERN 1 : class="cta-btn" — présent dans Pilier + Review + Worth Playing
-- ============================================================
UPDATE articles
SET body = REPLACE(
  body,
  'class="cta-btn" target="_blank" rel="noopener">',
  'class="cta-btn" target="_blank" rel="noopener nofollow sponsored">'
)
WHERE game = 'neverness-to-everness';

-- ============================================================
-- PATTERN 2 : class="cta-btn-sec" — présent dans Pilier
-- ============================================================
UPDATE articles
SET body = REPLACE(
  body,
  'class="cta-btn-sec" target="_blank" rel="noopener">',
  'class="cta-btn-sec" target="_blank" rel="noopener nofollow sponsored">'
)
WHERE game = 'neverness-to-everness';

-- ============================================================
-- PATTERN 3 : lien sans class, sans aria-label — présent dans Pilier uniquement
-- Remplacement ciblé sur le slug pilier pour éviter faux positifs
-- ============================================================
UPDATE articles
SET body = REPLACE(
  body,
  'href="https://to.dordir.com/5C3A/2J2D6/" target="_blank" rel="noopener">',
  'href="https://to.dordir.com/5C3A/2J2D6/" target="_blank" rel="noopener nofollow sponsored">'
)
WHERE slug = 'neverness-to-everness-steam';
