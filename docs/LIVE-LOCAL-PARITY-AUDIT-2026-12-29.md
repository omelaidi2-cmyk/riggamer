# Live and localhost parity audit — 29 Dec 2026

## Findings

- The local review data had 20 complete article versions for Top Games, Genshin Impact, Zenless Zone Zero and War Thunder. D1 already had corresponding rows, but the first 15 Top Games/Genshin/Zenless rows did not have article bodies. The local UI hid this by overlaying the JSON review versions on guide, review, news, setup and game pages.
- The canonical localhost article routes redirected to `/local-review/` and used a separate preview template. Production rendered the D1 record and therefore showed incomplete or older article content.
- The preview article bodies and `cluster-day1.json` referenced `/local-review-assets/day2/`, which was a local-only media namespace. Preview article links also targeted `/local-review/` routes.
- Category and related-article queries ordered by auto-incrementing D1 IDs. Local and remote IDs can differ, so pages could show different card sequences despite matching article rows.

## Changes

- Synced all 20 complete article bodies and the matching title, description, category, date, reading time, hero image and game into both local and remote D1. Existing review scores were preserved.
- Published the required day-two images under `/media/day2/` and rewrote article-body media references to that public path.
- Rewrote internal review links to each article's canonical public category route and fixed canonical metadata in the cluster data.
- Removed local-only article overlays and redirects from category, game and canonical article routes. Localhost now reads the same D1 records and uses the same public article URLs as production.
- Replaced ID-based ordering with deterministic date and slug ordering for category, latest and related article queries.

## Verification before release

- D1 migration completed successfully in both local and remote databases: 20 statements, 20 article rows updated in each.
- Astro production build completed successfully.
- Local canonical article routes returned HTTP 200 and did not include `/local-review/` links.
- Top Games, Genshin Impact and Zenless Zone Zero hubs each showed five article cards. Guide, review and news category pages returned HTTP 200 without preview-only routes.
- Public media copies were checked against the local source files; all 115 files in the day-two media tree are present.

## Deployment follow-up

After Git push and Worker deployment, repeat the same route, card-order and media checks against `https://riggamer.com/`.
