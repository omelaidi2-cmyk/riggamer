# Archive — premier audit du brouillon Ph.08

> **Ce rapport est remplacé pour le contenu S2 par `star-trek-fleet-command-s2-mofu-v1-report.md`.** Après la clarification de l’intention MOFU par M. Abdelrahim, le brouillon Ph.08 a été réécrit et le score ci-dessous ne s’applique plus.

# Phase Ph.09 — Audit éditorial 12 points

**Article :** Star Trek Fleet Command Beginner Guide: A Mission-First Roadmap  
**Version auditée :** Ph.08  
**Résultat :** 7/12 points conformes — **RENVOI**, corrections à valider avant la suite.

> **Correction d’intention à appliquer :** M. Abdelrahim précise que le MOFU RigGamer a une intention commerciale; le BOFU est commercial, comparatif agressif et pousse au téléchargement; le pilier est lui aussi commercial, comparatif et agressif, orienté téléchargement. Le brouillon actuel, très informationnel, ne respecte pas cette intention. Le score 7/12 ci-dessous ne prend pas correctement cet écart en compte et ne doit pas être interprété comme une validation. Voir `regle-intention-editoriale-riggamer.md`.

## Résultat des 12 critères V4

| # | Critère | État | Observation |
|---|---|---|---|
| 1 | H1 | ✅ | Le titre contient le sujet et l’intention « Beginner Guide ». À finaliser en Ph.11 avec le mot-clé validé et la limite de longueur du workflow. |
| 2 | H2 | ✅ | Les sections suivent les besoins d’un débutant : missions, vaisseaux, routine, factions, erreurs et FAQ. |
| 3 | Introduction | ✅ | Le sujet et la recommandation principale sont annoncés immédiatement. |
| 4 | Conclusion | ❌ | Le texte se termine sur les sources, sans synthèse ni prochaine étape éditoriale. |
| 5 | CTAs | ❌ | Deux blocs sont présents, mais le premier arrive après environ 205 mots. Il manque le CTA de jeu `/play/[slug]` prévu par le workflow pour une conversion visible sur mobile. Le lien interne vers l’avis existant fonctionne. |
| 6 | Score RIGGAMER /10 | ❌ | Aucun score ni tableau n’apparaît dans le brouillon. Le workflow demande un score visible. |
| 7 | Maillage interne | ✅ | Le guide renvoie vers l’avis Star Trek Fleet Command existant sur RigGamer. |
| 8 | Images | ❌ | Aucun visuel, texte alternatif ou emplacement d’image n’est inclus dans le brouillon. |
| 9 | Disclosure affilié | ✅ sous réserve d’intégration | Le composant commun `ArticlePage.astro` affiche la mention d’affiliation. Elle n’apparaît pas dans l’aperçu autonome `preview.html`; il faudra la vérifier quand le contenu sera intégré au site local. |
| 10 | Lisibilité Flesch | ❌ | Le score n’a pas été calculé; le critère V4 de ≥50 reste donc non vérifié. |
| 11 | Mots interdits | ✅ | Aucun des termes interdits principaux repérés dans le texte, dont “install” et “download”. |
| 12 | Données vérifiées | ✅ avec réserve de fraîcheur | Les affirmations sur Missions, les factions/commendations et les vaisseaux correspondent aux pages officielles Scopely. Cependant, ces pages indiquent des mises à jour datant d’environ 396 à 428 jours; les exigences et événements doivent être revérifiés dans le jeu avant publication. [Guide de progression Scopely](https://scopely.helpshift.com/hc/en/19-star-trek-fleet-command/faq/2943-how-do-i-play/), [Fédération](https://scopely.helpshift.com/hc/en/19-star-trek-fleet-command/faq/7047-federation/), [Shipyard 1–20](https://scopely.helpshift.com/hc/en/19-star-trek-fleet-command/faq/7083-shipyard-level-1---20/). |

## Problème de longueur

Le brouillon fait environ **1 075 mots**. Le workflow V4 fixe **1 500 à 2 500 mots pour un satellite**; la fiche de cluster classe cet article comme **SAT 2 MOFU**. Il manque donc au moins environ 425 mots de contenu utile, sans remplissage.

## Corrections proposées

1. Ajouter une conclusion courte qui résume la première boucle de progression et invite à vérifier les exigences en jeu.
2. Remonter le premier CTA dans l’introduction et ajouter le CTA `/play/[slug]` prévu, après confirmation du slug de redirection local.
3. Ajouter le tableau HTML du score RIGGAMER; ne pas inventer de note sans appliquer la grille correspondante.
4. Prévoir la cover et les captures d’écran avec alt text et légendes en phase images.
5. Mesurer Flesch et viser le seuil V4 de 50.
6. Compléter le guide jusqu’à la longueur de 1 500–2 500 mots avec des conseils vérifiables et utiles aux débutants.
7. Au moment de l’intégration locale, vérifier le rendu de la disclosure et du CTA sur mobile.

Le workflow demande un renvoi si moins de 11/12 critères sont satisfaits. **Je n’ai pas appliqué ces corrections** : ce rapport sert à les examiner avant la prochaine modification. Aucun changement D1, push GitHub ou déploiement Cloudflare n’a été effectué.
