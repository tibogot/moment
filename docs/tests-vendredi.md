# Tests du vendredi 4 décembre — avec Ononto

Site : **https://moment-coral.vercel.app** (le Vercel de Moment). Une case par
vérification ; noter à côté ce qui cloche (page, appareil, capture).

Les règles testées sont celles de Shopify au 2 décembre (Contenu → Métaobjets).
Si Moment les a changées entre-temps, ce sont les nouvelles qui comptent.

> **Attention aux créneaux** : chaque créneau de livraison accepte 2 commandes,
> chaque créneau de retrait 1 seule. Une commande de test prend la place d'un
> vrai client : **l'annuler (ou la rembourser) dans Shopify juste après**, le
> créneau se libère tout seul. Choisir de préférence une date lointaine.

## 1. Sans commander (15 min)

- [ ] Accueil, Boutique, une fiche produit, À propos, Café, Événements, FAQ,
      Où nous trouver, Contact : tout s'affiche, photos comprises.
- [ ] Le même tour en **NL** et en **EN** (sélecteur en haut) : aucun texte
      resté en français.
- [ ] Une adresse qui n'existe pas (`/fr/xyz`) affiche la page 404.
- [ ] Le **menu** s'ouvre et se ferme ; la page derrière ne défile pas.
- [ ] Le **bandeau d'annonce** du Studio s'affiche (s'il est activé).

## 2. Les règles du panier (sans payer)

- [ ] Un produit sous **4 pièces** : le site demande d'en prendre au moins 4.
- [ ] **Livraison**, adresse proche (ex. Grand-Place 1, 1000 Bruxelles, zone 1) :
      frais **10 €**, minimum **100 €**, offerte dès **250 €**.
- [ ] Une adresse plus loin (ex. Malines ou Louvain, zone 3) : frais **35 €**,
      minimum **250 €** ; au-delà de 70 km à vol d'oiseau (ex. Liège) : le
      site propose de **demander un devis** au lieu de commander.
- [ ] Le premier jour proposé : **dans 2 jours** si on commande avant **16 h**,
      un jour de plus après.
- [ ] **Click & collect** : minimum **100 €**, créneaux de **11:30 à 15:00**.
- [ ] **Produits « la veille »** (cookies, cakes, snacks, épicerie, jus) seuls :
      retrait **le lendemain** si commande avant **15 h**, minimum **50 €**.
- [ ] Le panier garde son contenu après un rechargement de la page.

## 3. Les vraies commandes

- [ ] **Commande payée, en livraison** : paiement accepté, e-mail de
      confirmation reçu, commande dans Shopify avec **le jour et le créneau**,
      TVA à 6 %. → **Rembourser** ensuite dans Shopify.
- [ ] **Commande en click & collect** jusqu'à la page de paiement (sans payer) :
      le jour et l'heure de retrait sont bien repris.
- [ ] **Commande pro** : « Ajoutez votre numéro de TVA » dans le panier, un
      numéro belge valide (format `BE0123456789`) ; il apparaît sur la commande
      dans Shopify.
- [ ] Après remboursement ou annulation : le créneau est de nouveau libre sur
      le site (une minute plus tard).

## 4. Formulaires et compte

- [ ] **Contact** : envoyer un message ; il arrive à l'adresse de `CONTACT_EMAIL_TO`
      (aujourd'hui celle du designer ; `info@moment-lab.be` au lancement), et
      « Répondre » écrit bien à la personne qui l'a envoyé.
- [ ] **Newsletter** (pied de page) : s'inscrire avec une adresse de test ; elle
      apparaît dans Shopify → Clients, abonnée. La supprimer ensuite.
- [ ] **Se connecter** (compte client Shopify) : le code arrive par e-mail, on
      voit ses commandes.

## 5. Le Studio

- [ ] Sur https://moment-lab.sanity.studio, changer un petit texte (un
      témoignage), **Publier** : visible sur le site **en une minute**.
      Remettre le texte.
- [ ] Changer le prix ou la phrase d'un produit dans Shopify : visible sur le
      site en une minute. Remettre.

## 6. Sur un vrai iPhone (Safari)

- [ ] Le menu s'ouvre, la page derrière ne bouge pas.
- [ ] Le panier s'ouvre ; le calendrier se lit, le bouton « Choisir » est
      atteignable.
- [ ] Toucher un champ du formulaire : la page ne zoome pas.
- [ ] Défiler l'accueil lentement : rien ne saute quand la barre d'adresse
      apparaît ou disparaît.
- [ ] Les flèches à côté d'Instagram et Facebook (pied de page) sont fines, pas
      des cases bleues.

## Ce qu'on note

Pour chaque souci : la page, l'appareil (iPhone, Android, ordinateur), la
langue, et une capture. Le reste, je le corrige dans la foulée.
