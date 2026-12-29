# Audit de parité localhost / site live

Date : 29 décembre 2026  
Local : `http://127.0.0.1:4323/`  
Production : `https://riggamer.com/`  
Dernier commit déployé : `000ea89`  
Version Worker déployée : `7746e8f2-6e40-49c4-ada1-e05db6d2bdf9`

## Résultat général

La parité de contenu et de routes est rétablie. Les 83 URL du sitemap répondent en HTTP 200 en local et en production. Les titres et H1 sont identiques sur les 83 URL. Les 62 lignes D1, champs et corps d’article compris, sont identiques entre la base locale et la base distante.

Les hubs Top Games, Genshin Impact, Zenless Zone Zero, Enlisted et War Thunder affichent chacun cinq cartes dans le même ordre : pilier, S1, S2, S3, S4. Les 227 références média relevées sur les pages publiques répondent toutes en HTTP 200.

## Méthode

- Lecture du sitemap local et comparaison HTTP de toutes ses 83 URL avec le site public, avec contrôle du statut, du `<title>` et du premier `<h1>`.
- Comparaison des cartes et de leur ordre sur les cinq hubs.
- Export temporaire des 62 lignes D1 locales et distantes; comparaison exacte de `title`, `excerpt`, `cat`, `date`, `readtime`, `img`, `score`, `game`, `body`, `published` et `scheduled_at`. Les exports temporaires ont été supprimés après comparaison.
- Contrôle des URL canoniques et des `datePublished` JSON-LD sur les cinq articles Enlisted et les cinq articles War Thunder.
- Extraction des médias référencés par toutes les pages publiques, puis requêtes HEAD sur les 227 URL uniques.
- Comparaison du sitemap, du sitemap index, de `llms.txt` et de `robots.txt`.
- Build Astro et déploiement Wrangler du Worker de production.

## Écarts trouvés et corrections

### Articles et données D1

- Enlisted avait cinq articles locaux, mais trois anciens contenus seulement en production; les articles de téléchargement et de gratuité étaient absents du live. Les cinq lignes Enlisted ont été synchronisées depuis le hostlocal.
- Le hub War Thunder ne montrait pas les cinq versions locales et plusieurs routes publiques étaient anciennes ou incomplètes. Les cinq lignes ont été synchronisées et les images ont été placées sous `public/media/war-thunder-cluster/`.
- La comparaison complète de D1 a ensuite révélé des différences sur d’autres lignes, notamment des corps d’articles Arknights: Endfield, Neverness to Everness et Star Trek Fleet Command, ainsi que quelques champs de jeu et d’image. La migration de parité a synchronisé les valeurs locales. Un champ `game` de Rise of Kingdoms a aussi été normalisé.
- État final : 62 lignes locales et 62 distantes; aucune différence dans les champs comparés, y compris le corps complet. 61 articles sont publiés et un reste non publié, comme en local.

### Médias

- 43 médias War Thunder ont été copiés vers `public/media/war-thunder-cluster/`; les médias Enlisted du hostlocal sont inclus dans `public/media/enlisted-cluster/`.
- Deux images CTA NTE qui répondaient en 404 pointent maintenant vers des images présentes dans `public/media/`.
- Trois portraits auteur NTE inexistants utilisent maintenant une icône neutre partagée; leurs balises sont décoratives (`alt=""`).
- Les sept chemins `/local-review-assets/day2/war-thunder/` signalés par le contrôle combiné provenaient des routes de prévisualisation locales. Ils ne sont pas référencés par les pages publiques live et ne font donc pas partie des 227 médias publics vérifiés.

### SEO, routes et découverte

- Le sitemap index pointait vers l’ancien `/sitemap-0.xml`; il pointe maintenant vers `/sitemap.xml`.
- Le sitemap comprenait les catégories et les hubs, mais son ordre d’articles dépendait des identifiants D1, qui diffèrent selon l’ordre d’import. Les articles sont maintenant triés par route. Le corps du sitemap local et live est identique et contient 83 URL.
- `llms.txt` contenait une affirmation éditoriale trop large sur les tests matériels et omettait plusieurs hubs. Le texte a été rectifié et les pages de clusters ont été ajoutées.
- Le parseur de dates a été rendu indépendant du fuseau horaire. Les canoniques des dix pages Enlisted/War Thunder pointent vers leur URL publique; leurs dates JSON-LD sont cohérentes avec les dates D1.
- `robots.txt`, `llms.txt` et le sitemap index sont identiques entre local et production.

## Vérifications finales

| Contrôle | Résultat |
| --- | --- |
| URL du sitemap | 83 / 83 en HTTP 200 |
| Comparaison titre et H1 | 83 / 83 identiques |
| Hubs examinés | 5; cinq cartes chacun, ordre identique |
| Données D1 | 62 / 62 lignes identiques, corps compris |
| Médias référencés par les pages publiques | 227 / 227 en HTTP 200 |
| Sitemap local/live | Identique, 12 436 caractères |
| Sitemap index, `llms.txt`, `robots.txt` | Identiques |
| Build et déploiement Cloudflare | Réussis; version Worker `7746e8f2-6e40-49c4-ada1-e05db6d2bdf9` |

## Limites restantes

Le build affiche encore l’avertissement existant indiquant que l’adaptateur Cloudflare ne prend pas en charge le service d’image Sharp configuré. Le build reste réussi et les 227 médias publics vérifiés sont accessibles.

Je n’ai pas mesuré les Core Web Vitals avec des données CrUX ou un profil Lighthouse mobile/desktop. Le présent audit confirme l’accessibilité et la parité du contenu, pas les scores de performance terrain.

Le HTML brut localhost peut contenir des aides de prévisualisation réservées au mode développement. Les pages publiques ne contiennent pas d’URL `127.0.0.1` ni de route `/local-review/` dans les contenus synchronisés.
