# Prompts ChatGPT — photos Maison Ondine

Prompts prêts à copier-coller dans ChatGPT (génération d'images). Formats et emplacements : voir [photos.md](photos.md).

## Mode d'emploi

1. **Une seule conversation** pour toutes les images : ChatGPT garde mieux le même style.
2. Envoie d'abord le **message de cadrage** ci-dessous, puis les prompts un par un.
3. **Formats** : ChatGPT produit du carré, du portrait (2:3) ou du paysage (3:2). Demande le format indiqué, puis recadre au ratio du site (3:4, 4:3 ou 4:5) : la marge prévue dans chaque prompt le permet.
4. Si une image dérive (couleurs trop vives, flash, sourire publicitaire), réponds simplement : « Plus calme, lumière plus douce, palette ivoire et sable, aucune couleur vive. »
5. Télécharge, convertis en WebP (qualité ~80) et dépose au chemin indiqué. Je m'occupe ensuite de les brancher dans `data/*.ts`.

---

## 0 · Message de cadrage (à envoyer en premier)

```
Je vais te demander une série de photographies pour le site d'un salon de coiffure parisien fictif, « Maison Ondine ». Garde exactement le même style pour toute la série :

- Photographie éditoriale réaliste, comme un reportage de magazine de décoration, pas une publicité.
- Lieu : ancien atelier de passementerie à Paris (3e arrondissement), très haute hauteur sous plafond, grandes fenêtres à petits carreaux, murs blanc cassé, boiseries claires, sol en carreaux de ciment anciens à motifs géométriques ivoire et bleu-vert.
- Lumière : lumière naturelle du nord, douce et diffuse, jamais de soleil direct, jamais de flash.
- Palette : ivoire, sable, lin, bois clair, avec des touches discrètes d'un bleu-vert profond (#1D5B63) : un fauteuil, une serviette, un vase. Aucune couleur vive.
- Ambiance : calme, peu de monde, gestes lents et précis. Les personnes sont de dos ou de trois-quarts, concentrées, jamais en train de poser ou de sourire à l'objectif.
- Rendu : 35 mm, faible profondeur de champ quand c'est pertinent, grain argentique fin, tons légèrement désaturés.
- Interdits : texte lisible, logos, marques, néons, sèche-cheveux en marche, mise en scène publicitaire.

Réponds juste « Compris » ; je t'envoie les demandes une par une.
```

---

## Accueil (`/`)

À faire dans la **même conversation** que le reste de la série, pour que la salle, les fauteuils et les visages de l'équipe correspondent. Dépose les PNG aux chemins indiqués (même nom, extension `.png`) : je les convertis et je remplace les anciennes images.

### A · Photo d'ouverture — `hero/salon.png`
Format à demander : **portrait 2:3** → recadrer en 3:4 (1200 × 1600)
> Sur mobile, la même image est affichée en bandeau paysage (≈ 4:3) : le sujet principal doit rester au **centre** de l'image.
```
Photo portrait (format vertical 2:3). L'intérieur du salon vu dans sa hauteur : la rangée de fauteuils de coiffure en cuir sable devant les grandes fenêtres à petits carreaux et les miroirs ronds sans cadre, suspensions en verre opalin, sol en carreaux de ciment ivoire et bleu-vert, plantes vertes. Une seule coiffeuse au travail au second plan, de dos. Le cœur de la scène (fauteuils et miroirs) doit être au centre de l'image, avec du plafond en haut et du sol en bas pour permettre un recadrage horizontal.
```

### B · L'équipe réunie — `team/team.png`
Format à demander : **portrait 2:3** → recadrer en 4:5 (1200 × 1500)
```
Photo portrait (format vertical 2:3). Les six membres de l'équipe réunis dans la salle de coupe, debout ou appuyés contre les fauteuils, de façon naturelle et détendue, comme une photo de reportage : Léa (femme d'environ 45 ans, cheveux mi-longs balayés miel, tablier en lin écru), Nour (environ 30 ans, cheveux bruns bouclés en chignon bas, pull sable), Basile (environ 35 ans, barbe courte, chemise en lin bleu-vert profond), Inès (environ 28 ans, cheveux noirs courts et lisses, tablier sable), Anouk (environ 50 ans, carré gris argenté, gilet écru) et Malo (environ 24 ans, cheveux châtains ondulés, tee-shirt écru et tablier). Ils échangent entre eux, regards hors champ, sourires discrets. Mêmes personnes, mêmes tenues et même lumière que les portraits individuels.
```

### C · Carte « Balayage Lumière » — `cards/balayage.png`
Format à demander : **paysage 3:2** → recadrer en 4:3 (1200 × 900)
```
Photo paysage (format horizontal 3:2). Léa, la coloriste aux cheveux balayés miel et au tablier en lin écru, réalise un balayage main levée sur une cliente assise de dos : elle applique au pinceau une décoloration sur des mèches longues châtain clair, sans papier aluminium, un bol en céramique dans l'autre main. Vue de trois-quarts arrière, devant une grande fenêtre. Gestes précis, ambiance calme.
```

### D · Carte « Rituel Ondine » — `cards/soin.png`
Format à demander : **paysage 3:2** → recadrer en 4:3 (1200 × 900)
```
Photo paysage (format horizontal 3:2). Au bac à shampooing en céramique blanche du bain de vapeur, une cliente allongée les yeux fermés, une légère vapeur qui s'élève ; Anouk (carré gris argenté, gilet écru) lui masse le cuir chevelu, une serviette bleu-vert profond posée sur l'épaule de la cliente. Cadrage serré sur les mains et le visage apaisé, lumière douce de la fenêtre côté cour.
```

### E · Carte « Coupe Ondine » — `cards/coupe.png`
Format à demander : **paysage 3:2** → recadrer en 4:3 (1200 × 900)
```
Photo paysage (format horizontal 3:2). Nour (cheveux bruns bouclés en chignon bas, pull sable) coupe aux ciseaux les cheveux mi-longs d'une cliente assise dans un fauteuil en cuir sable, peigne dans l'autre main, devant un miroir rond. Cadrage à hauteur des mains, de trois-quarts, cliente de dos ou de profil. Mèches qui tombent, lumière douce de fenêtre.
```

---

## Le salon (`/salon`)

### 1 · Façade et cour — `salon/facade.webp`
Format à demander : **portrait 2:3** → recadrer en 3:4 (1200 × 1600)
```
Photo portrait (format vertical 2:3). Une cour pavée parisienne au petit matin, au fond une grande porte vitrée d'ancien atelier aux montants en bois peint bleu-vert profond, plantes en pots de terre cuite de part et d'autre, une petite enseigne discrète en laiton sans texte lisible. Lumière douce et grise du matin, murs en pierre claire. Laisse de l'espace en haut et en bas pour un recadrage.
```

### 2 · Salle de coupe — `salon/salle-de-coupe.webp`
Format à demander : **paysage 3:2** → recadrer en 4:3 (1600 × 1200)
```
Photo paysage (format horizontal 3:2). Vue large de la salle de coupe : une rangée de fauteuils de coiffure en cuir sable, chacun devant sa propre grande fenêtre à petits carreaux et un miroir rond sans cadre, sol en carreaux de ciment anciens ivoire et bleu-vert, suspensions en verre opalin. Une seule coiffeuse au travail au fond, de dos, floue. Salle calme et lumineuse. Garde de la marge sur les côtés pour un recadrage en 4:3.
```

### 3 · Bain de vapeur — `salon/bain-de-vapeur.webp`
Format à demander : **paysage 3:2** → recadrer en 4:3 (1200 × 900)
```
Photo paysage (format horizontal 3:2). Au fond du salon, côté cour, un bac à shampooing en céramique blanche avec un fauteuil inclinable, une légère vapeur qui s'élève, une serviette bleu-vert profond pliée sur l'accoudoir, une plante verte et une petite fenêtre donnant sur la cour. Atmosphère de spa discrète, aucune personne.
```

### 4 · Atelier couleur — `salon/atelier-couleur.webp`
Format à demander : **paysage 3:2** → recadrer en 4:3 (1200 × 900)
```
Photo paysage (format horizontal 3:2). Une paillasse en bois clair dans un atelier, avec des bols en céramique artisanale, des pinceaux de coloration, des bocaux en verre remplis de poudres végétales (henné orangé, indigo profond, plantes séchées), une balance de précision en laiton, une blouse en lin accrochée au mur. Lumière de fenêtre latérale, aucune personne, aucun texte sur les bocaux.
```

### 5 · Détail des carreaux — `salon/carreaux.webp`
Format à demander : **paysage 3:2** → recadrer en 4:3 (1200 × 900)
```
Photo paysage (format horizontal 3:2), vue plongeante en gros plan sur un sol en carreaux de ciment anciens à motifs géométriques ivoire, sable et bleu-vert profond, légèrement usés par le temps. Au bord du cadre, le pied chromé d'un fauteuil de coiffure. Lumière douce rasante qui révèle la texture.
```

### 6 · Accueil — `salon/accueil.webp`
Format à demander : **paysage 3:2** → recadrer en 4:3 (1200 × 900)
```
Photo paysage (format horizontal 3:2). Un comptoir d'accueil en bois clair dans l'entrée du salon, avec un grand carnet de rendez-vous ouvert (écriture illisible), un stylo, un vase en céramique avec des branches sèches, un petit présentoir de flacons sans étiquette lisible. Derrière, un mur blanc cassé et une étagère sobre. Aucune personne.
```

### 7 · Préparation des couleurs — `salon/preparation-couleurs.webp`
Format à demander : **portrait 2:3** → recadrer en 4:5 (1200 × 1500)
```
Photo portrait (format vertical 2:3), gros plan sur les mains d'une coloriste qui mélange au pinceau une patine crémeuse dans un bol en céramique, sur une paillasse en bois clair. Autour : petits tas de poudres végétales (henné, indigo), une cuillère doseuse en laiton, un torchon en lin. On ne voit que les mains et les avant-bras, manches de lin retroussées. Faible profondeur de champ.
```

---

## L'équipe (`/equipe`)

Envoie d'abord ce message, puis les six portraits :
```
Pour les six prochains portraits, garde exactement le même décor et la même lumière : fond de mur blanc cassé de l'atelier légèrement flou, lumière douce de fenêtre venant de la gauche, cadrage à la taille, format portrait vertical 2:3. Personnes fictives, naturelles, regard hors champ ou de trois-quarts, expression calme et concentrée (pas de grand sourire). Tenues sobres : lin, coton, tablier sable ou écru.
```

Format à demander : **portrait 2:3** → recadrer en 4:5 (1200 × 1500)

### 8 · Léa — `equipe/lea.webp`
```
Portrait de Léa, fondatrice et coloriste, une femme d'environ 45 ans, cheveux mi-longs balayés miel et blond, tablier en lin écru sur une chemise blanche, tenant un pinceau de coloration.
```

### 9 · Nour — `equipe/nour.webp`
```
Portrait de Nour, coiffeuse d'environ 30 ans, cheveux bruns bouclés attachés en chignon bas, pull fin couleur sable, une paire de ciseaux de coupe à la main.
```

### 10 · Basile — `equipe/basile.webp`
```
Portrait de Basile, coiffeur d'environ 35 ans, barbe courte soignée, chemise en lin bleu-vert profond aux manches retroussées, en train de fixer une épingle dans un chignon (on ne voit que le chignon de la cliente, de dos, au bord du cadre).
```

### 11 · Inès — `equipe/ines.webp`
```
Portrait d'Inès, coloriste d'environ 28 ans, cheveux noirs courts et lisses, tablier sable, tenant un bol en céramique contenant du henné, quelques traces de poudre sur les doigts.
```

### 12 · Anouk — `equipe/anouk.webp`
```
Portrait d'Anouk, chargée de l'accueil et des soins, femme d'environ 50 ans aux cheveux gris argentés coupés au carré, gilet en maille écrue, une serviette bleu-vert profond pliée sur l'avant-bras.
```

### 13 · Malo — `equipe/malo.webp`
```
Portrait de Malo, assistant coloriste d'environ 24 ans, cheveux châtains ondulés, tee-shirt écru et tablier en lin, en train de peser une poudre végétale sur une petite balance en laiton.
```

---

## Plus tard (lots 3 et 5)

### 14 · Page Connexion — `connexion/salon-vertical.webp`
Format à demander : **portrait 2:3** → recadrer en 3:4 (1200 × 1600)
```
Photo portrait (format vertical 2:3). Un fauteuil de coiffure vide en cuir sable devant une grande fenêtre à petits carreaux, un miroir rond, une serviette bleu-vert pliée sur l'accoudoir, lumière douce du matin. Image très calme, beaucoup d'espace vide en haut.
```

### 15 · Image de partage — `og/ondine.jpg` (JPEG, 1200 × 630)
Format à demander : **paysage 3:2** → recadrer en 1200 × 630
```
Photo paysage (format horizontal 3:2). Vue large et lumineuse de la salle de coupe vue depuis l'entrée : fauteuils sable, fenêtres à petits carreaux, carreaux de ciment au sol. Le tiers gauche de l'image doit rester calme et peu chargé (mur clair) pour pouvoir y poser un titre. Aucune personne.
```
