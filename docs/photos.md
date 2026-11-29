# Photos à générer — Maison Ondine

Chaque emplacement hachuré des maquettes, avec le fichier attendu. Dépose les images dans `public/images/` au chemin indiqué : le composant `ImagePlaceholder` les affichera à la place des hachures dès que le chemin est renseigné dans `data/*.ts`.

Prompts prêts pour ChatGPT : [prompts-chatgpt.md](prompts-chatgpt.md).

Format : **WebP**, qualité ~80, en **double résolution** (dimensions ci-dessous). Nuxt Image produit ensuite les tailles réduites.

## Direction artistique commune

- **Lumière** : lumière du nord, douce et diffuse, sans soleil direct ; jamais de flash.
- **Lieu** : ancien atelier de passementerie à Paris 3ᵉ ; haute hauteur sous plafond, carreaux de ciment anciens, murs blanc cassé, boiseries claires.
- **Palette** : ivoire, sable, lin, touches de bleu-vert profond (Ondine `#1D5B63`) — un fauteuil, une serviette, un vase. Pas de couleurs vives.
- **Ambiance** : calme, peu de monde, gestes lents et précis ; personnes de dos ou de trois-quarts plutôt que des sourires face caméra.
- **À éviter** : logos, texte lisible, néons, sèche-cheveux en action, mise en scène « publicité ».

Préfixe de prompt suggéré :
> Photographie éditoriale, salon de coiffure parisien installé dans un ancien atelier, lumière naturelle du nord douce, carreaux de ciment anciens, palette ivoire sable et bleu-vert profond, ambiance calme, grain fin argentique, 35 mm, —

## Accueil (`/`)

| Fichier | Format | Taille | Sujet |
|---|---|---|---|
| `hero/salon.webp` | 3:4 vertical | 1200 × 1600 | À régénérer (prompt A) — intérieur du salon, miroirs ronds, suspensions |
| `team/team.webp` | 4:5 | 1200 × 1500 | À régénérer (prompt B) — les six membres réunis |
| `cards/balayage.webp` · `soin.webp` · `coupe.webp` | 4:3 | 1200 × 900 | À régénérer (prompts C à E) — balayage, rituel, coupe |

## Le salon (`/salon`)

| Fichier | Format | Taille | Sujet |
|---|---|---|---|
| `salon/facade.webp` | 3:4 vertical | 1200 × 1600 | Cour pavée et porte de l'atelier, enseigne discrète « Ondine », plantes en pot, matin |
| `salon/salle-de-coupe.webp` | 4:3 | 1600 × 1200 | Vue large de la salle : rangée de fauteuils, chaque poste devant sa fenêtre, carreaux au sol |
| `salon/bain-de-vapeur.webp` | 4:3 | 1200 × 900 | Bac à shampooing au fond, côté cour ; vapeur légère, serviette bleu-vert pliée |
| `salon/atelier-couleur.webp` | 4:3 | 1200 × 900 | Paillasse en bois, bols en céramique, poudres de henné et d'indigo, pinceaux |
| `salon/carreaux.webp` | 4:3 | 1200 × 900 | Gros plan sur les carreaux de ciment anciens, motif géométrique ivoire et bleu |
| `salon/accueil.webp` | 4:3 | 1200 × 900 | Comptoir d'accueil en bois clair, carnet de rendez-vous ouvert, bouquet de branches sèches |
| `salon/preparation-couleurs.webp` | 4:5 | 1200 × 1500 | Mains qui mélangent une patine dans un bol, gros plan, poudres végétales autour |

## L'équipe (`/equipe`)

Portraits **4:5**, 1200 × 1500, même fond (mur ivoire de l'atelier), même lumière, cadrage taille, regard hors champ ou de trois-quarts, tenue sobre (lin, tablier sable).

| Fichier | Sujet |
|---|---|
| `equipe/lea.webp` | Léa Vanneau, fondatrice et coloriste, la quarantaine, cheveux balayés, tablier en lin |
| `equipe/nour.webp` | Nour, coiffeuse, ciseaux à la main |
| `equipe/basile.webp` | Basile, coiffeur, en train de fixer un chignon |
| `equipe/ines.webp` | Inès, coloriste, bol de henné et pinceau |
| `equipe/anouk.webp` | Anouk, accueil et soins, serviette bleu-vert sur l'avant-bras |
| `equipe/malo.webp` | Malo, assistant coloriste, prépare un mélange à la paillasse |

## Plus tard (lots 3 et 5)

| Fichier | Format | Taille | Sujet |
|---|---|---|---|
| `connexion/salon-vertical.webp` | 3:4 vertical | 1200 × 1600 | Détail calme : fauteuil vide devant une fenêtre, lumière du matin |
| `og/ondine.jpg` | 1200 × 630 (JPEG) | 1200 × 630 | Image de partage : salle de coupe vue large, espace libre à gauche pour le titre |

Les vignettes « photo prestation » du tunnel réutilisent les images `cards/` (une par catégorie).
