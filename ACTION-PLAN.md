# RigGamer — plan d’action SEO priorisé

Audit de référence : [FULL-AUDIT-REPORT.md](FULL-AUDIT-REPORT.md) · 28 novembre 2026

## Critique — confirmer avant les autres corrections

1. **Unifier `www` et l’apex.** Tester les redirections HTTP, choisir le domaine canonique, et aligner canonicals, liens internes, sitemap et Search Console. Les instantanés d’indexation diffèrent, mais le problème doit être confirmé sur le site live avant modification.
2. **Contrôler l’indexabilité.** Vérifier `robots.txt`, sitemap, codes HTTP, canonicals et pagination sur accueil, catégories, guides, avis et routes d’affiliation.

## Haute — confiance et qualité éditoriale

3. **Réconcilier les auteurs.** Créer des profils d’auteurs réels et cohérents; lier chaque signature à sa bio, son expérience et, pour les tests, la configuration utilisée. Expliquer toute signature de marque ou nom de plume.
4. **Réécrire les contenus génériques.** Commencer par le guide Star Trek Fleet Command et les anciens avis qui partagent des paragraphes génériques. Donner des étapes propres au jeu, des exemples précis, des captures ou tableaux, et supprimer les promesses d’offres temporaires non vérifiées.
5. **Sourcer les chiffres et mécaniques.** Ajouter des liens vers les sources officielles/boutique/patch notes; séparer ressources récurrentes et récompenses ponctuelles; dater le patch; montrer les calculs de monnaie et de tirages.
6. **Corriger la langue du guide NTE F2P.** Harmoniser title, description, H1, texte et attribut `lang`; choisir une version linguistique par URL et ajouter les liens hreflang/canonicals adéquats si une traduction existe.
7. **Publier une méthode de notation.** Définir catégories, pondérations, arrondis et date du test. Expliquer les écarts entre pages répondant à des intentions différentes.

## Moyenne — architecture et mises à jour

8. **Attribuer une requête et une intention à chaque page de cluster.** Vérifier les pages NTE Review / Worth Playing / Steam et Arknights Best Operators / Tier List. Décider avec les données Search Console; ne pas fusionner sur la seule base des titres.
9. **Ajouter patch/date de vérification.** Sur les guides, tiers lists et pages d’offres, afficher la version de jeu, la date de dernière vérification et un court journal de mise à jour.
10. **Vérifier compteurs, pagination et liens de catégories** sur le domaine canonique live.
11. **Améliorer la citabilité.** Démarrer chaque section par une réponse courte, autonome et sourcée; présenter ensuite le détail, les conditions et la version concernée.

## Mesures techniques à collecter

12. **Mesurer Core Web Vitals** mobile/ordinateur pour les variantes `www` et apex puis l’URL canonique : LCP, INP, CLS, TTFB, éléments responsables et scripts tiers.
13. **Auditer les images** : format AVIF/WebP, poids, dimensions responsive, `width`/`height`, `srcset`, alt text et priorité de l’image LCP.
14. **Valider les données structurées** sur home, catégorie, guide et avis avec HTML brut et les validateurs; ne marquer que les informations visibles et exactes.
15. **Vérifier les robots de recherche et IA** dans `robots.txt` et les réponses réelles; confirmer séparément la présence et l’utilité de `llms.txt`.

## Contrôle après corrections

- Re-crawler le domaine canonique et un échantillon représentatif d’articles.
- Comparer les auteurs, titres, dates, canoniques, données structurées et liens entre domaines.
- Suivre dans Search Console les impressions/clics par requête/page pour détecter les chevauchements de cluster.
- Refaire les mesures PageSpeed et examiner l’évolution des données terrain CrUX quand elles sont disponibles.
