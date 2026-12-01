# Ce qui reste ouvert

**La seule liste à jour** de ce qui attend encore quelque chose. Elle ne garde
que l'ouvert : dès qu'un point est fait, il passe en « Fait récemment » avec sa
date (et le commit s'il y en a un), puis disparaît à la mise à jour suivante.
Avant d'écrire à Moment ou à Ononto, on part d'ici, et on vérifie dans le code
ou dans Shopify qu'un point est vraiment encore ouvert.

Mise à jour : **1er décembre 2026**. L'ancienne version (5 novembre) est dans
l'historique git.

Rappel du cadre : Rond Carré Studio commande le site pour son client Moment
(MOMENT LAB SRL). Pas de contrat de maintenance. Les messages au client passent
par Ononto.

---

## 1. En attente de Moment

Tout est dans le brouillon `docs/message-brouillon.md` (non versionné) : le message
final du 30 novembre et les ajouts du 1er déc., **pas encore envoyé** — le
designer l'enverra plus tard, quand le site sera plus avancé.

- [ ] **Horaires** : brouillon 8 h – 17 h tous les jours dans le Studio, jamais
      publié (publié : 8 h – 16 h). Confirmer et cliquer sur Publier.
- [ ] **Newsletter** : ajouter `read_customers,write_customers` à l'app
      « Site moment » (Dev Dashboard de Moment), puis accepter dans l'admin.
      Ensuite : nous testons une inscription et supprimons le client test.
      Le code est prêt (dbcbc0f) ; d'ici là, les inscriptions arrivent par e-mail.
- [ ] **Annulation** (24 h / 12 h / 50 %) : confirmation écrite du texte légal.
- [ ] **Mentions légales** : division néerlandophone du RPM Bruxelles, à faire
      confirmer par leur comptable.
- [ ] **Produits** :
  - photos du Mackerel Toast et du Radish toast. **Cachés du site depuis le
    30 nov.** (fac0ee9 : tout produit sans photo est caché, pour la
    conférence de Rond Carré du 2 déc.). Le 1er déc., vérifier dans Shopify
    si Moment a ajouté les photos : ils reviennent alors tout seuls. Sinon,
    après la conférence, décider : les remontrer sans photo, ou les laisser
    cachés jusqu'aux photos ;
  - Yoghurt Bowl : une deuxième option (yaourt grec) avec son prix ;
  - Avocado toast aussi en Lunch ?
  - allergènes à vérifier : ROA (amande), Banana bread (avoine et tag sans
    gluten, champ Régimes), Granola (pécan), Green Orzo (crème, moutarde),
    Matcha Latte (soja), Cookie noisettes (noix), Mackerel Toast (sans gluten
    comme le Radish ?) ;
  - Accroches manquantes ou qui répètent le nom ; ingrédients manquants ;
    Boules d'énergie (phrase dans Ingrédients) ; `retrait-veille` sur Cookie
    miso, Pain bio, Matcha.
- [ ] **Après leurs corrections** : retraduire en NL/EN les textes modifiés.
- [ ] **Photos qui manquent au site** (ajouté le 1er déc., au message final) :
      aujourd'hui toutes les photos d'ambiance sont des photos de banque, pas
      Moment. Demander d'abord à Ononto ce que Rond Carré a déjà (ils tiennent
      les photos de la marque), sinon proposer une demi-journée de prises de
      vue (l'atelier + un vrai événement). Par priorité :
  - la cuisine à Forest : l'équipe qui cuisine, les mains, le dressage ;
  - l'équipe / les fondateurs (au moins un portrait) — la page À propos
    l'attend (`SHOW_ABOUT_PHOTOS`) ;
  - le lieu : la façade ou l'intérieur de l'atelier, le comptoir de retrait ;
  - de vrais événements : un buffet installé, le comptoir café en service
    (avec du monde), un lunch d'entreprise livré ;
  - la livraison : les boîtes à l'arrivée, le vélo ou la camionnette.
- [ ] **Comptoir café** (au message final) : ce qu'ils apportent vraiment à un
      événement (boissons, pâtisseries, pour combien de personnes). La page
      montre pour l'instant leurs produits Shopify (Café Latte, Matcha Latte,
      Desserts & Sweets), sans prix ni lien.
- [ ] **Comptoir café, détails pratiques** (au message final) : ce qui est
      compris, durée d'un service, besoins sur place (électricité, eau,
      place).
- [ ] **Événements** (au message final) : les photos de tables et de buffet
      qu'ils avaient promises ; « 20 à 200 invités, lancements, dîners
      assis » toujours vrai ?
- [ ] **Fournisseurs** (au message final) : noms des boulangeries ; accord
      pour nommer MOK Coffee, Matcha Mates (et les boulangeries) sur le site.
- [ ] **Chiffres pratiques** (au message final) : combien de personnes ils
      peuvent servir, minimum de commande pour un événement.
- [ ] **Avis clients** : quelques phrases de vrais clients (entreprises,
      événements), avec leur accord, quand ils en ont — la section reste
      cachée d'ici là.

## 2. En attente d'Ononto


- [ ] **Épaisseur des lignes de la grille** : Moment les veut plus fines, Ononto
      les voulait plus épaisses (mail du 28 nov.). À trancher entre eux.

## 3. À faire de notre côté, avant la mise en ligne

- [ ] Vérification sur un vrai iPhone (Safari) : accueil, panier, menu.
- [ ] **Références** (1er déc.) : relevé par le designer sur l'Instagram de
      Moment — un événement avec Rond Carré pour la Design Week, et des
      événements ou collaborations avec Archipel Magazine (@archipelmagazine),
      @anyulistudio, @unitedstatesoffuture, @claire.rdb,
      @angelicacreativestudio, @materiatek… Pour en faire des Réalisations
      (page Événements), il faut pour chacun : le type d'événement, le nombre
      d'invités, la commune, la date, 3 à 5 photos, et l'accord de Moment
      (et du client) pour le nommer. Demandé dans le message ; Rond Carré a
      sûrement les photos de la Design Week.
- [ ] Pages de test (`/v1`, `/v2/*`) : on n'y touche pas tant que le designer
      ne le demande pas (30 nov.) ; à faire au plus tard la veille du lancement.
- [ ] Test réel des formulaires : la clé Resend est en place depuis le 1er déc.
      (`CONTACT_EMAIL_TO` = tiboguerydev@gmail.com pour les tests ; le jour J,
      passer à info@moment-lab.be). Les quatre formulaires et la newsletter
      envoyés le 1er déc. (réponse « envoyé » du site) ; à confirmer à
      réception. La newsletter part par e-mail tant que l'app n'a pas
      `write_customers` (aucun client Shopify créé).
- [ ] Commande test réelle, puis remboursée : livraison avec créneau, retrait,
      Bancontact, numéro de TVA.
- [ ] Bascule sur le GitHub et le Vercel de Moment, environ une semaine avant.
- [ ] **Réalisations d'exemple** (page Événements, 1er déc.) : six cartes
      inventées (photos de banque, aucun client nommé) pour dessiner la
      section. Elles disparaissent dès la première vraie Réalisation du
      Studio ; sinon, `SAMPLE_REALISATIONS = false` dans
      `app/[lang]/events/page.tsx` avant la mise en ligne.
- [ ] Le jour J : `docs/launch-runbook.md`.
- [ ] Facultatif : Rond Carré déclaré comme `designer` dans les données
      structurées (le crédit en bas de page est fait).

## 4. Plus tard (décisions de design, à l'initiative du designer)

- Accueil, suite de la réorganisation (30 nov.) : section « Comment ça
  marche » (La cuisine + Livraison + calendrier, avec liens) à dessiner ;
  collections en 6 tuiles ou retirées ; bouton « Commander » dans le hero ou
  non ; titre « Pour chaque moment » des services, à revoir (il suit
  maintenant le carrousel « par moment »).
- Hero : garder le voile, ou les mots sur des blocs crème (`/v2/hero-box`,
  option `boxed` de PhotoHero). Décision du designer, plus tard ; en ligne :
  le voile.

- Page À propos, puis `SHOW_ABOUT_PHOTOS=true` et `npx sanity deploy`.
- Section « Pourquoi nous » à retravailler.
- Bandeau cookies : la version 1 reste en ligne ; une version 2 sur la grille
  existe (`?cookies-preview=2`). Choisir, puis supprimer l'autre.
- Images mêlées à la grille de la boutique.
- Animation d'ouverture de l'accueil (pas de loader de page).
- **Galerie** (idée du designer, 1er déc.) : une galerie pure, des photos et
  rien d'autre (pas de texte, pas de légende). Dans le Studio, un seul
  document « Galerie » où Moment glisse ses photos ; c'est tout. Sur le
  site, les photos se posent sur la grille des cellules, chacune sur un
  nombre de cases différent (1×1, 2×2, 2×3, 3×2, 4×4…), réparties sans
  trou, l'air aléatoire mais stable (même mise en page à chaque visite).
  Mobile : formes simples sur 4 colonnes. Où : À propos d'abord, ou une
  page à part. À faire quand les vraies photos arrivent (avec des photos de
  banque, elle ferait faux). Changement Studio → `npx sanity deploy`.
- Page Comptoir café (1er déc.) : trois essais l'un sous l'autre pour les
  produits du comptoir — carrousel (cartes crème), défilant (cartes bleues),
  défilant photos seules. Le designer choisit, on retire les deux autres.

---

## Fait récemment

- 1er déc. : menus Nos produits / À propos à la Grape & Fig (liens à la taille
  de la barre, une photo à droite, `NAV_MENUS` « simple ») ; menu mobile aux
  liens plus petits (`text-heading`).
- 1er déc. : Comptoir café — hero plein écran avec titre et texte, section de
  texte, produits réels de Moment, formulaire au style de Contact avec son
  préavis ; l'ancienne intro et ses deux photos retirées.
- 1er déc. : Collaborations — bouton « Devenir partenaire » retiré, formulaire
  au style de Contact.

- 30 nov. : barre crème aussi sur le hero (`NAV_OVER_HERO` « solid ») et
  lignes du hero en bleu (`HERO_FRAME`), gardées. La barre en cases (version D
  de `/v2/nav`) a été essayée puis écartée par le designer : on garde la barre
  en ligne (`NAV_LAYOUT` « line »). La version D reste dans le code, avec son
  menu Événements (`components/EventsNavMenu.tsx`).

- 30 nov. : produits sur le seul canal « Site Moment » (les 12 retirés à la
  main dans l'admin) ; règle à donner à Moment pour les nouveaux produits.
- 30 nov. : politiques Shopify à jour en FR/NL/EN (remboursement 24 h / 12 h /
  50 %, mentions légales division néerlandophone) ; `--only` dans le script.
- 30 nov. : textes alternatifs des photos (nom du produit si vide).
- 30 nov. : newsletter vers les clients Shopify (Shopify Email), repli par
  e-mail (dbcbc0f).
- 30 nov. : descriptions des 14 collections, traduites NL/EN.
- 30 nov. : les 38 produits traduits NL/EN.
- 30 nov. : « Delivery » retiré du hero de l'accueil.
- 30 nov. : champ numéro de TVA dans le panier (Falco) ; Bancontact sur le site.
- 28 nov. : crédit « Design : Rond Carré Studio » en bas de page, lien vers
  rondcarre.com, trois langues (8a4683a).
- Livraison partout en Belgique : jusqu'à 70 km aux tarifs du site, au-delà
  sur devis (en place depuis le 27 nov.).
