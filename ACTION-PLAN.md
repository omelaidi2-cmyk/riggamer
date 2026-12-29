# Plan d’action

## Terminé

1. Synchroniser depuis localhost les articles et champs D1 différents, puis comparer les 62 lignes avec les corps complets. Résultat : zéro différence.
2. Publier les cinq articles Enlisted et les cinq articles War Thunder avec leurs médias accessibles et leurs liens de production.
3. Corriger les cinq références média NTE en 404 et déployer l’icône auteur neutre.
4. Vérifier les 83 URL du sitemap, les H1 et les titres, puis confirmer l’ordre pilier/S1/S2/S3/S4 sur les cinq hubs.
5. Corriger l’URL du sitemap index, trier de façon déterministe les routes du sitemap et mettre à jour `llms.txt`.
6. Pousser sur GitHub et déployer le Worker Cloudflare. Dernier commit : `000ea89`; version Worker : `7746e8f2-6e40-49c4-ada1-e05db6d2bdf9`.

## Suivi conseillé

1. Dans Google Search Console, soumettre ou actualiser `https://riggamer.com/sitemap.xml` et inspecter les dix URL Enlisted/War Thunder corrigées.
2. Après collecte de données, contrôler les Core Web Vitals mobile et desktop avec les données de terrain et une mesure Lighthouse. Ce contrôle n’a pas été exécuté dans cet audit.
3. Lors des prochaines publications, relancer la comparaison des 83 URL et l’audit D1 pour détecter une dérive entre le hostlocal et le live.

## Fichiers de synchronisation

- `db/sync-hostlocal-content-parity.sql` : synchronisation des lignes D1 détectées différentes.
- `db/fix-missing-media-references.sql` : correctifs des médias NTE absents.
- `public/media/author-profile-placeholder.svg` : icône auteur neutre utilisée par les trois pages concernées.
