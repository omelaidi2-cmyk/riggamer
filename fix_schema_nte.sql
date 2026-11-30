-- FIX SCHEMA JSON-LD — Tier List + F2P Guide — 07/11/2026
-- Ajouter schema Article + FAQPage + BreadcrumbList en tête de body

-- ============================================================
-- 1. TIER LIST
-- ============================================================
UPDATE articles
SET body = '<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      "headline": "NTE Tier List 2026 — Best Neverness to Everness Characters",
      "description": "Complete NTE tier list 2026 — all characters ranked from S to D tier, best F2P picks, and reroll guide for Neverness to Everness.",
      "author": { "@type": "Person", "name": "Ash Reeves" },
      "publisher": { "@type": "Organization", "name": "RigGamer", "url": "https://riggamer.com" },
      "datePublished": "2026-10-28",
      "dateModified": "2026-11-07",
      "url": "https://riggamer.com/guides/neverness-to-everness-tier-list",
      "image": "https://riggamer.com/media/neverness-to-everness-tier-list-2026.webp"
    },
    {
      "@type": "ImageObject",
      "url": "https://riggamer.com/media/neverness-to-everness-tier-list-2026.webp",
      "name": "NTE Tier List 2026",
      "description": "Neverness to Everness tier list 2026 — all characters ranked S to D",
      "width": 1200, "height": 630
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "La tier list NTE change souvent ?",
          "acceptedAnswer": { "@type": "Answer", "text": "Oui. NTE reçoit des mises à jour régulières qui peuvent buff ou nerf des personnages. Cette page est mise à jour chaque semaine sur la base du meta actuel." }
        },
        {
          "@type": "Question",
          "name": "Les personnages F2P peuvent clear l endgame ?",
          "acceptedAnswer": { "@type": "Answer", "text": "Oui avec Ren + un bon support. Le contenu endgame est faisable F2P mais demande plus de temps d optimisation." }
        },
        {
          "@type": "Question",
          "name": "Vaut-il la peine de dépenser sur NTE ?",
          "acceptedAnswer": { "@type": "Answer", "text": "Dépend de ton objectif. F2P = progression lente mais faisable. Consulte notre guide dédié pour décider." }
        }
      ]
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://riggamer.com" },
        { "@type": "ListItem", "position": 2, "name": "Guides", "item": "https://riggamer.com/guides" },
        { "@type": "ListItem", "position": 3, "name": "NTE Tier List 2026", "item": "https://riggamer.com/guides/neverness-to-everness-tier-list" }
      ]
    }
  ]
}
</script>

' || body
WHERE slug = 'neverness-to-everness-tier-list';

-- ============================================================
-- 2. F2P GUIDE
-- ============================================================
UPDATE articles
SET body = '<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      "headline": "NTE F2P Guide 2026 — How to Play Neverness to Everness Without Spending",
      "description": "Complete F2P guide for Neverness to Everness 2026 — resource management, best free characters, gacha strategy, and progression tips without spending.",
      "author": { "@type": "Person", "name": "Ash Reeves" },
      "publisher": { "@type": "Organization", "name": "RigGamer", "url": "https://riggamer.com" },
      "datePublished": "2026-10-28",
      "dateModified": "2026-11-07",
      "url": "https://riggamer.com/guides/neverness-to-everness-f2p-guide",
      "image": "https://riggamer.com/media/neverness-to-everness-f2p-guide-2026.webp"
    },
    {
      "@type": "ImageObject",
      "url": "https://riggamer.com/media/neverness-to-everness-f2p-guide-2026.webp",
      "name": "NTE F2P Guide 2026",
      "description": "Neverness to Everness F2P guide 2026 — how to play without spending",
      "width": 1200, "height": 630
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Can you play NTE completely free in 2026?",
          "acceptedAnswer": { "@type": "Answer", "text": "Yes. The main story and most PvE content is fully accessible F2P. The no-50/50 pull system makes NTE one of the most F2P-friendly gacha games available in 2026." }
        },
        {
          "@type": "Question",
          "name": "What is the best F2P character in NTE?",
          "acceptedAnswer": { "@type": "Answer", "text": "Ren is the top F2P pick — obtainable via story quests, A tier in PvE, and requires no additional investment to be effective throughout the game." }
        },
        {
          "@type": "Question",
          "name": "How much can a F2P player earn per month in NTE?",
          "acceptedAnswer": { "@type": "Answer", "text": "F2P players earn approximately 20-30 pulls per month through daily missions, events, and weekly content — below the genre average but sufficient for one S-rank per 2-3 months." }
        }
      ]
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://riggamer.com" },
        { "@type": "ListItem", "position": 2, "name": "Guides", "item": "https://riggamer.com/guides" },
        { "@type": "ListItem", "position": 3, "name": "NTE F2P Guide 2026", "item": "https://riggamer.com/guides/neverness-to-everness-f2p-guide" }
      ]
    }
  ]
}
</script>

' || body
WHERE slug = 'neverness-to-everness-f2p-guide';
