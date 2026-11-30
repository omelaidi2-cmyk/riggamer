# S2 MOFU — Rapport de rédaction et audit local

**Article :** Star Trek Fleet Command Beginner Guide 2026: F2P at OPS 15–35  
**Type :** SAT 2 MOFU  
**Slug de travail V4 :** `star-trek-fleet-command-beginners-guide`  
**État :** rédaction et contrôles éditoriaux locaux terminés; aperçu disponible. L’intégration dans le site et la vérification de la ligne D1 restent en attente; aucune insertion D1 ni publication n’a été faite.

## Intention appliquée

Le texte conserve le guide débutant, mais traite une décision commerciale : les joueurs autour d’OPS 15–35 évaluent le temps demandé, les achats intégrés, la progression gratuite, les alliances et leur propre style de jeu avant de poursuivre. Cette cible suit la fiche de Marcus Steel, qui s’adresse aux joueurs OPS 15–35 plutôt qu’aux comptes tout juste créés. Le CTA mène au lien suivi `/play/star-trek-fleet-command`. Les commentaires individuels restent présentés comme des témoignages, pas comme un consensus.

## Contrôle Ph.09 — 12 critères

| Critère | Résultat | Détail |
|---|---|---|
| H1 | ✅ | Mot-clé principal, jeu, année et cible OPS 15–35 inclus. |
| H2 | ✅ | Sections structurées autour de l’adéquation commerciale, du coût, de la progression, du PvP et des alliances. |
| Intro | ✅ | Verdict de fit et coût réel en temps/achats annoncés immédiatement. |
| Conclusion | ✅ | Recommandation conditionnelle et prochaine étape commerciale. |
| CTAs | ✅ | 3 blocs CTA et 1 bannière vers le lien suivi `/play/star-trek-fleet-command`; premier CTA placé tôt dans l’article. |
| Score /10 | ✅ | Tableau visible : 6,4/10, repris de l’avis RigGamer existant. |
| Maillage | ✅ | Lien vers l’avis Star Trek existant. |
| Images | ✅ | Cover illustrée, 3 images officielles de la fiche Google Play et une bannière CTA; alt text et légendes présents. Les images promotionnelles ne sont pas présentées comme des captures brutes de session. |
| Disclosure | ✅ aperçu | Disclosure commerciale affichée dans l’aperçu. Le composant commun du site la gère également pour les articles intégrés. |
| Flesch | ✅ approx. | Environ 56/100 par calcul syllabique automatique simple; le résultat reste une estimation, pas une mesure éditoriale certifiée. |
| Mots interdits | ✅ | Aucun terme interdit relevé dans le corps éditorial selon le contrôle du workflow. |
| Données vérifiées | ✅ avec limites | Sources officielles Scopely et stores consultées le 28 novembre 2026; 3 références communautaires datées 2025, présentées comme expériences individuelles. Les données de prix et d’événements restent à revérifier avant publication. |

**Longueur :** environ 2 000 mots, dans la plage V4 de 1 500–2 500 mots pour un satellite. L’angle est MOFU commercial : aider les joueurs déjà engagés (OPS 15–35) à évaluer le coût en temps, la progression F2P, la monétisation et l’adéquation du jeu avant de poursuivre.  
**Visuels WebP :** les 3 images de la fiche Google Play ont été converties en WebP; métadonnées XMP ajoutées avec les mots-clés et l’attribution de la source. Les JPEG sources restent dans `public/media` pour la traçabilité.

## Phases et éléments à confirmer avant toute insertion

- **Ph.10 E-E-A-T :** bio de Marcus Steel ajoutée depuis la fiche locale du rédacteur (2 800+ heures, OPS 47, alliance tier 1, expertise F2P et ressources). `public/llms.txt` a été aligné localement sur ce profil.
- **Ph.11 SEO :** lecture distante D1 effectuée le 28 novembre 2026. La route `star-trek-fleet-command-beginners-guide-2026` est déjà publiée avec un article distinct « Day 1 Essentials »; `star-trek-fleet-command-f2p-guide-2026` est également publiée avec un guide général F2P; `star-trek-fleet-command-worth-playing-2026` couvre déjà l’avis général « worth playing ». Aucun n’est ce brouillon OPS 15–35. Route recommandée pour ce S2 : `star-trek-fleet-command-f2p-ops-15-35`, à créer comme entrée distincte pour éviter d’écraser les articles existants. Le slug `star-trek-fleet-command-guide` existe aussi comme entrée publiée, mais son body est vide dans la requête. Title, description et canonical ne sont pas intégrés au site.
- **Ph.12 visuels :** cover et trois visuels promotionnels sont dans `public/media`; leurs fichiers WebP et métadonnées locales sont prêts. Vérification de droits/licence et validation éditoriale des visuels à faire avant publication.
- **Ph.13 D1 :** non exécutée. L’insertion ou le remplacement dans D1, le push GitHub et le déploiement Cloudflare restent hors de ce travail local et nécessitent l’autorisation explicite prévue dans le workflow.

## Accès à l’aperçu

Ouvrir `http://localhost:4328/preview.html` pendant que le serveur d’aperçu local tourne. Le serveur Astro des médias répond sur `http://localhost:4321`; les contrôles HTTP effectués à la clôture ont renvoyé 200 pour l’aperçu et un visuel WebP.

## Références utilisées

- Scopely Help Center : progression, Missions, factions/commendations et niveaux de chantier.
- Apple App Store US et Google Play : accès gratuit et achats intégrés.
- Google Play review individuelle (septembre 2025) et fils r/startrekfleetcommand (juin, novembre et décembre 2025) : avis anecdotiques sur grind, F2P, PvP et alliances.

Le fichier de contenu est `star-trek-fleet-command-s2-mofu-v1.html`. L’aperçu local le charge via `preview.html`.
