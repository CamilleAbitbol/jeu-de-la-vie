# Le Jeu de la Vie : cahier des charges du personnage

Version 1, 9 décembre 2026. À valider par Ryann.

## 1. Le principe

Chaque joueur reçoit un **œuf mystère**. Il en sort un **animal totem**, qui grandit, devient une **créature mythique**, puis un **être divin**. Après ça, il continue de s'élever sans fin grâce aux **Ascensions**.

On ne voit jamais la forme suivante à l'avance : seulement sa silhouette « ??? ».

Le personnage ne meurt jamais et ne recule jamais.

## 2. Le cycle de jeu

1. Chaque geste coché rapporte **1 essence** de la couleur de son bloc : 🔴 Corps, 🔵 Esprit, 🟣 Âme.
2. Le joueur **nourrit** son personnage avec ses essences. Il fait glisser l'essence vers la créature, qui la mange avec une petite animation.
3. Quand la jauge du stade est pleine, une **animation d'évolution** se déclenche :
   - la créature s'entoure d'un cocon de lumière ;
   - le cocon tremble et se fissure ;
   - un éclat blanc remplit l'écran ;
   - la nouvelle forme est révélée et pousse son cri.
4. Si un bloc est délaissé longtemps, la créature le montre par son humeur : elle est fatiguée, ou son aura pâlit. Elle n'est jamais punie.

## 3. Les étapes d'évolution : 7 stades, puis l'infini

| Stade | Forme | Rythme indicatif (≈ 4 gestes par jour) |
|---|---|---|
| 0 | **Œuf** : la coquille se fissure petit à petit | ~1 semaine |
| 1 | **Nouveau-né** : bébé animal | ~1 semaine |
| 2 | **Jeune** | ~2 semaines |
| 3 | **Adulte** : l'animal à son apogée | ~1 mois |
| 4 | **Mythique** : la transformation, avec une branche selon le chemin | ~2 mois |
| 5 | **Légendaire** | ~3 mois |
| 6 | **Divin** : l'être suprême féérique | ~6 mois |
| 7 et + | **Ascension I, II, III…** sans limite | ~1 à 2 mois chacune |

Avec ce rythme, il faut environ un an pour atteindre la forme divine. Ensuite, les Ascensions continuent pendant des années.

## 4. Les branches : chaque chemin est unique

Au stade 4, la forme mythique dépend des essences données pendant les stades 1 à 3 :

- **Majorité Corps** : forme **Guerrière** (puissance, armure, feu). Exemple : loup → Fenrir.
- **Majorité Esprit** : forme **Arcane** (runes, cristaux, savoir). Exemple : loup → loup astral à runes.
- **Majorité Âme** : forme **Céleste** (ailes, lumière, chakras). Exemple : loup → loup ailé de lumière.
- **Les trois équilibrés** : forme **Harmonie**, rare, qui récompense l'équilibre.

## 5. La naissance mystère (effet Labubu)

- **L'animal** est tiré au sort parmi environ 10 totems au lancement : loup, renard, hibou, cerf, lion, ours, serpent, aigle, panthère, baleine…
- **La rareté** est tirée au sort à l'éclosion :
  - Commun : 60 %
  - Rare : 28 %
  - Légendaire : 10 %
  - Mythique : 2 %

  Elle change le pelage, les yeux et les effets de lumière (comme un Pokémon « shiny »).
- **La personnalisation** :
  - le **chemin de vie**, calculé à partir de la date de naissance en numérologie, donne l'**élément** : feu, eau, terre, air ou éther. L'élément décide de la palette et des particules ;
  - le **sexe** peut influencer certains traits (silhouette, ornements). C'est à définir.
- **Le résultat** : animal × rareté × élément × branche × couleurs, soit des milliers de combinaisons. Et chaque Ascension ajoute une couche : halo, constellations, matière cristal, or ou nébuleuse.

## 6. Le rendu : 3D réaliste et animée

- **Le personnage** est un vrai modèle 3D, réaliste et pas en particules. Il est animé en boucle : il respire, regarde autour de lui, réagit quand on le touche, mange et se réjouit.
- **La fabrication** : on génère une illustration par IA, puis un modèle 3D à partir de cette image. On lui pose ensuite un squelette, puis on lui donne ses animations. Ces outils sont disponibles dans Magnific.
- **Les effets** (aura, essences, cocon d'évolution, éclat) sont faits en code, dans le style de l'accueil.
- **Le volume au lancement** : par animal, 3 formes jeunes + 4 branches × 3 formes hautes = **15 modèles**, soit environ 150 pour 10 animaux. Les couleurs, la rareté et les Ascensions s'appliquent par-dessus, sans nouveau modèle.

## 7. Décisions de Ryann (9 décembre 2026)

- **Durée** : le jeu doit tenir **au moins 3 ans**. Il y aura donc beaucoup plus de stades : bébé, jeune enfant, enfant, pré-ado, ado, jeune adulte, adulte, etc. Le découpage précis viendra plus tard. Le tableau de la partie 3 est une première base, à étirer.
- **Sexe** : il influence beaucoup le personnage. Les personnages doivent être badass, dans une version masculine et dans une version féminine.
- **Un seul compagnon** jusqu'à 3 ans. Une collection d'œufs viendra peut-être plus tard.
- **Monétisation** : une garde-robe payante est envisageable (tenues, effets). **L'évolution reste entièrement au mérite**, elle ne s'achète jamais.
- **Anti-triche** : idéalement, les gestes mesurables sont reliés automatiquement aux données de santé du téléphone (pas, sommeil, sport…) au lieu d'être cochés à la main.
  - Conséquence technique : Apple Santé et Google Health Connect ne sont accessibles que depuis une **application native**. La version commerciale devra donc être une vraie appli installée depuis les stores, et non plus une page web.

## 8. Questions encore ouvertes

1. La dimension sociale : voir le compagnon de ses amis, se comparer, s'encourager ?
2. Le découpage exact des stades sur 3 ans.

## 9. Décisions du 9 décembre 2026 (suite)

- **Style des images** : A, réaliste cinéma. On fait des tests en 2D avant de passer à la 3D.
- **L'animal est donné par le chemin de vie**, avec 12 totems : 1 à 9, puis 11, 22 et 33. La proposition de correspondance est en cours de validation.
- **Totems validés** :
  - 1 Lion
  - 2 Cerf / Biche
  - 3 Renard
  - 4 Ours
  - 5 Cheval sauvage
  - 6 Loup
  - 7 Hibou
  - 8 Tigre
  - 9 Éléphant
  - 11 Aigle
  - 22 **Bison blanc** (à la place de la baleine : personne ne doit être déçu de son animal ; le gorille est l'alternative)
  - 33 Serpent, qui évolue ensuite en **dragon** (lien avec la guérison)

## 10. Décisions du 9 décembre 2026 (soir)

- **Style retenu** : héros de jeu vidéo. Réaliste, mais avec des animaux légèrement humanisés. Ils sont **trop mignons au début**, puis deviennent héros, guerriers et mythiques. L'armure et les accessoires ouvrent naturellement la porte à la garde-robe.
- **Tous les totems naissent d'un œuf**, même les mammifères. C'est un œuf d'âme, pas un œuf biologique.
- **Phrase d'ouverture**, mot pour mot : « si un œuf se brise par une force extérieure, la vie s'arrête ; s'il se brise par une force intérieure, la vie commence ». Elle rappelle que le changement vient de l'intérieur et marque la prise de décision de la première semaine.
- **Proposition de mécanique pour la première semaine** : seuls les gestes du joueur fissurent l'œuf, de l'intérieur. Si on tape sur l'œuf pour le forcer, il tremble, la phrase s'affiche et rien ne se casse. L'éclosion arrive au bout de la première semaine d'engagement.
- **22 : gorille dos argenté** (choix de Ryann), à la place du bison blanc.
- **3 : renard**, confirmé. Le singe et le paon ont été écartés.
- **Liste définitive des totems** :
  - 1 Lion
  - 2 Cerf / Biche
  - 3 Renard
  - 4 Ours
  - 5 Cheval sauvage
  - 6 Loup
  - 7 Hibou
  - 8 Tigre
  - 9 Éléphant
  - 11 Aigle
  - 22 Gorille
  - 33 Serpent, qui devient ensuite un dragon
- **Rhinocéros et panthère noire** : Ryann les aime aussi, mais ils ne remplacent aucun totem. Ils sont gardés en réserve pour plus tard.
