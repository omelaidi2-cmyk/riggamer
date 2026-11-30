# RigGamer — audit SEO et contenu

**Date :** 28 novembre 2026  
**Périmètre :** pages publiques de `riggamer.com`, échantillon de pages d’accueil, guides, avis et pages de marque. Audit en lecture seule, sans accès à Google Search Console, Analytics, Cloudflare Analytics, au HTML brut ni à un outil de mesure Core Web Vitals.

## Résumé exécutif

RigGamer a une structure éditoriale identifiable (guides, actualités, avis, configuration PC), des pages d’articles lisibles par thèmes, des liens entre certains articles, des pages de contact et de divulgation d’affiliation. Les contenus récents NTE et Arknights Endfield paraissent plus spécifiques que plusieurs anciens articles.

Les risques les plus importants observés sont :

1. **Des instantanés différents selon le domaine et la date de collecte.** La page `riggamer.com` récemment consultée présente une version différente de `www.riggamer.com` dans d’autres instantanés d’indexation. Cela peut être une différence de cache; la redirection, le domaine canonique et la cohérence des versions doivent être vérifiés directement.
2. **Des textes génériques répétés dans plusieurs anciens articles.** Le guide Star Trek et des avis War Thunder/RAID utilisent des formulations très similaires et restent peu concrets par rapport à leurs promesses.
3. **Des faits chiffrés sans sources visibles.** Les pages NTE donnent des chiffres de monnaie, de tirages, de performances et de notes de boutique sans fournir une traçabilité suffisante dans les extraits consultés.
4. **Des signatures et profils d’auteurs incohérents.** La page À propos présente David, alors que plusieurs pages sont attribuées à d’autres noms. La page d’accueil de certains instantanés affiche encore d’autres profils.
5. **Des contrôles techniques non mesurables dans cet audit.** Les fichiers robots/sitemap, le HTML source, les données structurées, les réponses HTTP, les Core Web Vitals et les captures mobiles n’ont pas pu être confirmés. Leur état est **inconnu**, pas considéré comme un échec.

### Score

**Je ne donne pas de score SEO global chiffré fiable** : les catégories techniques, schema, performance et images dépendent de mesures qui n’étaient pas accessibles. Le score de contenu indiqué par l’analyse éditoriale spécialisée est un jugement sur l’échantillon, pas une métrique Google : **43/100 pour la qualité/E-E-A-T**, et **58/100 pour la préparation aux moteurs de réponse**, avec confiance faible à moyenne.

## 1. Technique, exploration et indexation

### Observations

- Les résultats de recherche montrent que plusieurs pages du site sont indexées.
- Les instantanés récupérés de `https://riggamer.com/` et `https://www.riggamer.com/` diffèrent sensiblement en contenu et en présentation. Les dates de collecte ne sont pas identiques; cela peut être du cache. Il faut confirmer la chaîne de redirection et le canonical directement.
- L’outil de consultation n’a pas pu récupérer `robots.txt`, `sitemap.xml` ou `llms.txt`. Cela ne prouve pas leur absence.
- L’accès direct aux pages d’articles et au HTML source a échoué pour une partie des URL dans l’environnement d’audit. Impossible de vérifier les statuts HTTP, canonicals, directives robots, en-têtes de sécurité, pagination ou liens réellement suivis.

### À vérifier avec accès direct

1. Confirmer qu’un seul domaine est canonique (`www` ou apex), avec redirection permanente de l’autre.
2. Vérifier que canonical, sitemap, liens internes, hreflang éventuel et URL déclarées dans Search Console utilisent tous ce même domaine.
3. Ouvrir `robots.txt` et le sitemap en navigateur ou via une requête HTTP, vérifier qu’ils répondent correctement et couvrent les pages canoniques.
4. Tester les pages d’accueil, catégories, articles et `/play/[slug]` : code HTTP, redirection, canonical, indexabilité et profondeur de clic.

## 2. Contenu, expérience et confiance

### Points positifs

- La page À propos expose une ligne éditoriale, une adresse de contact et une promesse d’expérience pratique.
- Certains avis affichent clairement une divulgation d’affiliation.
- Les articles récents échantillonnés contiennent des sections, des tableaux, des FAQs et des recommandations concrètes, ce qui aide le lecteur à trouver une réponse.
- Les clusters NTE et Arknights Endfield présentent des liens croisés entre certains guides, tiers lists et avis.

### Problèmes observés

**Priorité haute — contenu générique et répétitif.** Le guide [Star Trek Fleet Command: Complete Beginner Roadmap](https://www.riggamer.com/guides/star-trek-fleet-command-guide/) promet une feuille de route complète, mais l’échantillon contient surtout des appréciations génériques (« combat fluide », progression gratifiante) et peu d’éléments propres au jeu : noms de vaisseaux, ordre des factions, ressources, seuils de niveau, captures ou calendrier concret. Il affirme aussi qu’une offre de nouveaux joueurs est exceptionnelle et temporaire sans détailler les récompenses ni dater l’offre. Des formulations comparables apparaissent dans les pages [War Thunder](https://riggamer.com/reviews/war-thunder-review/) et [RAID](https://riggamer.com/reviews/raid-shadow-legends-review/). Cela affaiblit la différenciation et la confiance.

**Priorité haute — chiffres et mécaniques sans preuves faciles à suivre.** L’[avis NTE](https://www.riggamer.com/reviews/neverness-to-everness-review-2026/) avance notamment une expérience de trois mois, des chiffres Steam, des mécaniques de pity, des comparaisons de revenus F2P et des résultats de performance GPU. Le [guide F2P NTE](https://riggamer.com/guides/neverness-to-everness-f2p-guide/) chiffre les cristaux et tirages, mais le calcul des ressources récurrentes, des récompenses d’histoire et des événements n’est pas clairement séparé. Ajouter pour chaque donnée volatile une source primaire, une date, la version/patch et le calcul.

**Priorité haute — incohérence de langue.** Le guide F2P NTE présente un titre/meta en anglais tandis que le corps de l’article est en français. Aligner langue du title, meta description, H1, contenu, liens et attribut `lang` de la page.

**Priorité haute — auteur et expérience difficiles à valider.** La page [À propos](https://www.riggamer.com/about/) présente David comme éditeur; d’autres pages publiques sont signées Marcus Webb ou Ash Reeves, et l’accueil a affiché plusieurs profils différents selon les instantanés consultés. Créer une page canonique par auteur, relier les bylines, documenter expérience, plateforme/test setup et rôle; expliquer toute signature de marque ou nom de plume.

**Priorité moyenne — méthodologie des notes.** Les avis affichent une note globale et parfois des sous-notes, mais le barème et les pondérations ne sont pas toujours explicités. Dans l’avis NTE, les catégories listées ne produisent pas clairement la note totale sans pondération annoncée; une autre page sur le même jeu affiche 7.2/10, l’avis 8.2/10. Les intentions peuvent différer, mais la méthode devrait rendre l’écart compréhensible.

**Priorité moyenne — fraîcheur.** Les promesses « kept current with every patch » et « updated for the latest meta » créent une exigence de mise à jour. Afficher le patch/version couvert, la date de vérification et un changelog court; retirer ou dater les offres temporaires et les chiffres périmés.

## 3. SEO on-page et architecture

- Les catégories Guides, News, Reviews et Setup sont visibles et compréhensibles.
- La page d’accueil relie les catégories et articles récents; des liens croisés existent dans des clusters récents.
- Risque de chevauchement à surveiller : les pages NTE « Review », « Is it worth playing? » et « Steam/free PC » répondent à des intentions proches. Les pages Arknights « Best Operators for New Players » et « Tier List » peuvent également viser la même décision utilisateur.
- La cannibalisation n’est **pas confirmée** sans données Search Console par requête/page. Définir une requête primaire et une intention distincte par article, puis inspecter impressions/clics/position avant fusion ou canonicalisation.
- Certains extraits de recherche montrent des pages de catégories et volumes différents selon les instantanés. Valider les compteurs affichés, la pagination et le maillage sur le site live avant correction.

## 4. Schema et données structurées

**Non vérifié.** L’extracteur ne donne pas le HTML brut; je ne peux donc pas déclarer les données structurées présentes ou absentes.

À valider sur la page d’accueil, une catégorie, un avis et un guide : `Organization`/`WebSite`, `BreadcrumbList`, `Article` ou `BlogPosting`, auteur `Person`, et `Review`/note uniquement quand la note est visible et justifiée par le contenu. Contrôler la cohérence auteur/date/titre/URL avec le contenu affiché et passer les URL dans les validateurs Google et Schema.org.

## 5. Performance, expérience mobile et images

**Non mesuré.** Aucun score PageSpeed ni LCP, INP ou CLS fiable n’a pu être obtenu. L’extraction textuelle ne permet pas non plus de vérifier le rendu mobile, la taille des images, les formats, `srcset`, le chargement différé ou les dimensions réservées.

Tester PageSpeed Insights et CrUX sur les deux versions d’accueil et sur au moins un article récent, en mobile et ordinateur. Identifier le LCP réel, les tâches longues, les déplacements de mise en page et le coût des scripts tiers, puis vérifier les images WebP/AVIF, dimensions responsives, `width`/`height`, alt text et priorité de chargement du visuel principal.

## 6. Préparation aux moteurs de réponse (GEO)

- Les titres et intertitres décrivent bien les sujets; les tableaux et FAQ améliorent l’extraction des réponses.
- La citabilité reste limitée lorsque les affirmations chiffrées ne sont pas liées à leurs sources ou ne précisent pas patch, date et méthode.
- Les biographies, signatures et preuves d’expérience doivent être cohérentes.
- L’accès des robots IA, `llms.txt` et les directives de licence n’a pas été confirmé. Ne pas conclure qu’ils sont bloqués ou absents sans vérifier les réponses HTTP et `robots.txt`.
- Commencer les sections par une réponse courte et autonome, puis préciser conditions, version et sources.

## Limites de l’audit

Audit fondé sur les pages publiques accessibles, résultats d’indexation et échantillons textuels au 28 novembre 2026. Il ne remplace pas une analyse Search Console/Analytics, un crawl HTTP exhaustif, une validation du code source, ni un audit Core Web Vitals. Les différences entre instantanés peuvent provenir du cache et doivent être revérifiées sur le site live.
