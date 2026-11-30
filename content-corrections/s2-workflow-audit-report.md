# Audit de conformité au workflow — S2 Star Trek Fleet Command

**Version auditée :** `star-trek-fleet-command-s2-mofu-v2.html`  
**Date :** 28 novembre 2026  
**Type :** satellite S2, MOFU commercial — aider un joueur déjà à OPS 15–35 à décider s’il continue, selon le rythme F2P, les achats, le PvP et les alliances.  
**Longueur mesurée :** 1 892 mots (hors commentaires de métadonnées et JSON-LD), conforme à la plage satellite de 1 500–2 500 mots.

## Verdict

**Conforme au seuil de publication du workflow : 75/79.** Les règles bloquantes vérifiées passent. Le texte, les métadonnées, les deux schémas JSON-LD, quatre captures de gameplay avec crédits, et le rendu local du composant sont préparés. Aucune modification de D1, aucun push GitHub et aucun déploiement Cloudflare n’ont été effectués.

### Contrôles bloquants

| Contrôle | Résultat |
|---|---|
| Mots interdits `install` / `download` | 0 occurrence dans le contenu analysé, le SEO et les CTA |
| Premier CTA | Position 138, avant la limite stricte de 150 mots |
| Accroche | Commence par le problème de routine à OPS 15–35, pas par une définition générique du jeu |
| Structure | 1 H1, 9 H2 avec identifiants, 4 H3 de FAQ, tableau comparatif et liste numérotée |
| CTA | 3 liens `/play/star-trek-fleet-command`, à 138, 1 062 et 1 887 mots; le CTA central se trouve vers 56 % |
| Liens CTA | `target="_blank"` et `rel` de sécurité/attribution présents |
| Schémas | `Article` et `FAQPage` JSON-LD parsés sans erreur; le script d’intégration retire le schéma Article en double |

## Score par module

| Module | Score | Observations |
|---|---:|---|
| M0 — Advertorial et type | 14/15 | Angle MOFU clair, longueur conforme, objections sur gratuité, achats et temps traitées. Verdict conditionnel et parcours F2P concrets. |
| M1 — Monétisation | 19/20 | Trois CTA espacés, mention gratuité, absence d’abonnement, plateformes, friction réduite, PvP pay-to-win, événement limité et preuve sociale basée sur les avis Google Play. Le nombre d’avis n’est pas assimilé à un nombre de joueurs. |
| M2 — Voix humaine | 13/15 | Deux opinions explicites, expérience revendiquée, contractions naturelles, paragraphes variés et détail de progression. Une vérification humaine de la voix de Marcus reste recommandée. |
| M3 — SEO | 11/11 | Mot-clé dans H1, intro et description; title 53 caractères; description 147 caractères terminée par l’action « play »; FAQ, maillage interne, alt et année présents. |
| M4 — E-E-A-T | 10/10 | Bio de Marcus Steel, expérience de 2 800+ heures, détails de progression, sources officielles, comparaison avec Genshin et Rise of Kingdoms, limites clairement exposées. |
| M5 — Design | 8/8 | Couverture, quatre captures d’écrans de jeu et CTA en WebP; images placées selon les sections, alt, légendes et dimensions présents. Les captures sont issues du guide Academy officiel de Scopely, créditées dans l’article et accompagnées de la date de la source. |
| **Total** | **75/79** | **Seuil requis : 72/79 — atteint.** |

## SEO et contenu préparés

- **Titre SEO (53 caractères) :** `Star Trek Fleet Command Worth Playing? F2P Guide 2026`
- **Description (147 caractères) :** `At OPS 15–35, is Star Trek Fleet Command worth playing? Compare F2P pace, spending, PvP and alliance demands in 2026. Decide if it fits, then play.`
- **H1 :** `Is Star Trek Fleet Command Worth Playing in 2026? OPS 15–35`
- **Route conservée :** `/guides/star-trek-fleet-command-worth-playing-2026/`
- **Auteur :** Marcus Steel. Le script préparé transmet aussi le nom à la colonne `editor` pour le composant de page.
- **Images :** couverture éditoriale, quatre captures de gameplay en WebP et bannière CTA WebP. Les quatre captures affichent les écrans de station, construction des vaisseaux, carte galactique et préparation au combat; elles sont créditées à Scopely Academy (mai 2023). Métadonnées XMP avec attribution et mots-clés ajoutées. La page de validation locale affiche l’ensemble.
- **Intégration locale :** `ArticlePage.astro` reconnaît « Star Trek Fleet Command » afin que la bannière de jeu mène à `/play/star-trek-fleet-command`. Le script retire du corps D1 le H1, la couverture et le schéma Article que le composant génère déjà; il conserve FAQPage.

## Fichiers de travail

- Article source dans le projet contenu : `D:\ADARBITRAGE\gaming\contents\star-trek-fleet-command\articles\s2-star-trek-fleet-command-worth-playing-2026.html`
- Package SEO : `D:\ADARBITRAGE\gaming\contents\star-trek-fleet-command\articles\s2-star-trek-fleet-command-worth-playing-2026-seo.md`
- Script d’intégration préparé, non exécuté : `D:\ADARBITRAGE\gaming\contents\star-trek-fleet-command\insert_stfc_satellites.cjs`
- Aperçu local : `http://localhost:4328/preview.html`
- Vérification des visuels : `http://localhost:4328/star-trek-fleet-command-s2-images-validation.html`

Le dossier `D:\ADARBITRAGE\gaming` contient le dépôt éditorial des contenus et médias; le composant Astro appartient au projet du site ouvert dans `D:\ADARBITRAGE\riggamer`. Le script D1 est uniquement préparé : ne pas l’exécuter avant une autorisation distincte de publication.
