# Ce qui reste ouvert

**La seule liste à jour** de ce qui attend encore quelque chose. Elle ne garde
que l'ouvert : dès qu'un point est fait, il passe en « Fait récemment » avec sa
date (et le commit s'il y en a un), puis disparaît à la mise à jour suivante.
Avant d'écrire à Moment ou à Ononto, on part d'ici, et on vérifie dans le code
ou dans Shopify qu'un point est vraiment encore ouvert.

Mise à jour : **2 décembre 2026**. L'ancienne version est dans l'historique
git.

Rappel du cadre : Rond Carré Studio commande le site pour son client Moment
(MOMENT LAB SRL). Pas de contrat de maintenance. Les messages au client passent
par Ononto.

---

## 1. En attente de Moment

Message **envoyé le 2 déc.** (via Ononto ; texte dans `docs/message-brouillon.md`,
non versionné). Il leur demande aussi de relire allergènes, régimes et
ingrédients avec une IA (Sidekick, ChatGPT, Claude) : on ne leur envoie plus de
liste d'erreurs, on ajuste après.

Réponse de Sofiane reçue le 2 déc. (le reste est appliqué, voir « Fait
récemment »).

- [ ] **Shopify, deux retouches dans l'admin (le designer)** : le lien
      « conditions de vente » a sauté dans la politique de remboursement FR,
      et une espace en trop avant « RPM » dans la page légale FR.
- [ ] **Fiches produits** : ils continuent la relecture ingrédients /
      allergènes / régimes. Noms anglais ou français : pas de réponse.
- [ ] **Photos** : Moment choisit avec Rond Carré (atelier, événements,
      comptoir en service, livraisons). **Pas de photos d'équipe** pour
      l'instant : la section équipe d'À propos reste vide.
- [ ] **Avis clients** : Moment les recueille et les ajoute lui-même dans le
      Studio.
- [ ] **Quand ils modifient des textes FR** : rien à promettre (pas de
      maintenance) ; on retraduit seulement ce qu'on voit avant la remise.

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
- [ ] Le jour J : `CONTACT_EMAIL_TO` (Vercel) de tiboguerydev@gmail.com à
      info@moment-lab.be, puis redéployer. (Formulaires et newsletter testés
      et reçus le 1er déc.)
- [ ] Commande test réelle, puis remboursée : livraison avec créneau, retrait,
      Bancontact, numéro de TVA.
- [ ] **Message à Moment ENVOYÉ le 2 déc. (via Ononto)** : créer
      l'organisation GitHub **`moment-lab-be`** (« moment-lab » est pris
      depuis 2020 par un inconnu) et y mettre `tibogot` Owner ; nouvelle
      adresse de test moment-coral.vercel.app donnée. En attente. Rien d'autre (GA4
      déjà donné : G-43F991WPBG). Le reste, nous le faisons. Après la mise en ligne, Thibault garde tous ses
      accès une à deux semaines pour le suivi.
- [ ] **Vendredi 4 décembre, avec Ononto** : tests ensemble, puis
      **transfert** vers le GitHub et le Vercel de Moment :
      `docs/handover-runbook.md`. (Le projet Vercel perso est limité à 100
      déploiements / 24 h : on groupe les push d'ici là.)
- [x] Réalisations d'exemple remplacées par des cartes modèles (1er déc.) :
      jamais sur le vrai domaine (`siteIsIndexable`), plus rien à éteindre.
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
- **Carte promo** (idée du designer, 2 déc.) : une carte modifiable dans le
  Studio, en plus du bandeau d'annonce — un produit de Noël, un rappel
  newsletter, un conseil. À dessiner d'abord sur une page `/v2`, puis les
  champs Studio (titre, texte, image, bouton, actif, dates) et
  `npx sanity deploy`.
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
- Page Comptoir café : le défilant photos seules est choisi (1er déc.) ; les
  deux autres essais sont en commentaire dans la page, à supprimer un jour.

---

## Fait récemment

- 2 déc. (soir) : **site passé sur le Vercel de Moment** (équipe Moment lab,
  Pro) après la mise en pause du compte perso : nouvelle adresse
  **moment-coral.vercel.app**, publique, hors Google. Restent : webhook
  Sanity, webhooks produits Shopify, GEOAPIFY_MAP_KEY avant le lancement —
  voir docs/handover-runbook.md « Où on en est ».

- 2 déc. : politiques Shopify à jour (remboursement 48 h / 24 h, registre
  « néerlandophone ») — FR par le designer dans l'admin, NL et EN par nous.

- 2 déc. : **adresse de test ouverte à tous** (`moment-drab-ten.vercel.app`,
  le designer : seuls Moment et Rond Carré l'ont) — protection Vercel passée
  de « all » à « prod_deployment_urls_and_all_previews » : l'adresse
  principale est publique, les adresses de déploiement et les aperçus restent
  privés. Toujours hors de Google (robots.txt Disallow + noindex). Les avis
  d'exemple et les cartes modèles y restent visibles (jamais sur le vrai
  domaine). Newsletter testée : client créé dans Shopify (abonné, tag
  newsletter-site, fr) puis supprimé.

- 2 déc., réponse de Moment appliquée : annulation 48 h / 24 h / 50 %
  (conditions, livraison, FAQ, fr/nl/en) ; registre « RPM Bruxelles,
  néerlandophone » ; comptoir café sans les lattes en canette (produit
  e-shop), décrit dans leurs mots. Vérifié dans Shopify : Yoghurt Bowl en deux
  variantes (7 € / 8 €), Avocado toast en Brunch et Lunch.

- 2 déc. : mail à Ononto envoyé (site prêt pour sa présentation, tests et
  transfert vendredi) avec le PDF de présentation (/v2/presentation, refait
  sur une seule grille, 10 pages).

- 2 déc. : message à Moment envoyé (via Ononto). Corrigé nous-mêmes dans
  Shopify : tags des 5 nouveaux produits, 22 accroches tirées de leurs
  ingrédients + ingrédients des Boules d'énergie (fr/nl/en) ; canaux limités à
  « Site Moment » (par le designer) ; horaires 8 h – 17 h publiés dans le Studio.

- 1er déc. : clé Resend en production ; les cinq formulaires (Contact,
  Événements, Comptoir café, Collaborations, newsletter) testés et reçus.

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
