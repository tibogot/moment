# Transfert du site vers les comptes de Moment

À suivre dans l'ordre, en cochant. Préparé le 1er décembre 2026. Aucun secret
dans ce fichier : les valeurs sont dans le projet Vercel de test
(`tibos-projects/moment`) et dans `.env.local`.

**Le transfert n'est pas le lancement.** On déplace le code et l'hébergement
chez Moment (leur GitHub, leur Vercel), le site reste **privé**, sur une
adresse `…vercel.app`, et on continue à y travailler comme aujourd'hui. Le jour
du lancement (le domaine moment-lab.be, l'indexation, les vraies commandes),
c'est ensuite `docs/launch-runbook.md`.

Qui fait quoi : **(toi)** Thibault, **(Sofiane)** Moment, **(Claude)** depuis
le terminal. Durée : environ deux heures, dont l'essentiel en attente
d'invitations à accepter.

---

## 0. Déjà réglé — ne pas redemander

Tenu à jour ici : ce qui est acquis, pour ne plus le reposer.

- [x] **Vercel** : l'équipe **« Moment lab »** est en **Pro** (confirmé par
      Thibault). Thibault (tiboguerydev) en est membre depuis le 9 novembre.
      Elle n'a encore aucun projet.
- [x] **GitHub** : le compte de Moment est **`sofiane-moment`** ; le dépôt
      est aujourd'hui `tibogot/moment` (compte GitHub de Thibault : `tibogot`).
- [x] **Sanity** : projet `msn9ulmx`, déjà dans l'organisation de Moment
      depuis le 9 novembre ; membres administrateurs : Thibault, Sofiane
      (info@moment-lab.be), Rond Carré (hello@rondcarrestudio.com). Rien à
      transférer.
- [x] **Shopify** : boutique de Moment (`hhfesf-40`), accès collaborateur de
      Thibault ; l'app « Site moment » est celle de Moment. Rien à transférer.
- [x] **Canal de vente du site dans Shopify** : il s'appelle **« Site Moment »**
      dans l'admin (l'API le nomme « Ma Boutique Headless », catalogue
      391484342617). Chaque produit ne doit être publié que là.
- [x] **Resend** : équipe « moment-lab », domaine moment-lab.be vérifié, clé
      créée le 1er décembre, formulaires testés et reçus.
- [x] **Geoapify** : projet « moment » de Moment, clés déjà en place.
- [x] **Combell** (DNS) : accès donné à Thibault ; utile seulement au
      lancement.
- [x] Rien de secret dans l'historique du dépôt (vérifié le 1er décembre :
      `.env*` ignoré, seul `.env.example` suivi ; `DEVIS.md` et les notes
      pour Rond Carré jamais commités).

Ce qu'il faut de Sofiane (demandé le 2 décembre, via Ononto) : une seule
chose, créer l'organisation GitHub et t'y mettre Owner (étape 1). Google
Analytics : déjà donné, `G-43F991WPBG` (docs/shopify-setup.md) — ne pas
redemander. Le reste, tu le fais : tu es membre de
« Moment lab » sur Vercel — **vérifier que ton rôle permet de créer un
projet** (Owner ou Member, pas Viewer). Date : « le plus tôt possible »
(Sofiane) ; tests vendredi 4 décembre avec Ononto, mise en ligne dès qu'ils
sont concluants. Les fiches produits : ne plus demander.

## Où on en est (2 décembre 2026, soir)

Le compte Vercel perso (`tibos-projects`, gratuit) a été **mis en pause** :
quota « Fluid Active CPU » (4 h/mois) dépassé, jusqu'au 1er janvier 2027.
`moment-drab-ten.vercel.app` ne répond plus. On a donc fait l'étape 2 en
avance, **sans GitHub** :

- [x] Projet **`moment`** créé dans l'équipe **Moment lab** (Pro), Node 26.x,
      14 variables copiées (production et preview). Nouvelle adresse :
      **https://moment-coral.vercel.app** — publique (protection
      « prod_deployment_urls_and_all_previews » : les adresses de déploiement
      et les aperçus restent privés), toujours hors de Google.
- [x] Déployé depuis une copie propre (`git archive HEAD` : aucun `.env`,
      `DEVIS.md`, notes). Vérifié : 44 produits, images Studio et Shopify,
      panier, robots « Disallow », un formulaire de contact envoyé.
- [x] Les 15 webhooks des réglages de livraison pointent aussi sur
      moment-coral (les anciens gardés jusqu'à la fin du transfert).
- [x] (remis le 2 déc. au soir : clé « Carte du site », origine
      moment-coral ajoutée chez Geoapify ; carte aux couleurs vérifiée)
      **`GEOAPIFY_MAP_KEY`** manquant (variable « sensitive », illisible) :
      sur une adresse `.vercel.app` la carte utilise OpenStreetMap, sans
      effet ; à remettre **avant le lancement** (compte Geoapify de Moment).
- [x] (2 déc. : webhook modifié par le designer, en-tête bypass retiré ;
      appel signé testé 200 / 401) **Webhook Sanity** : nouveau `SANITY_REVALIDATE_SECRET` sur le
      projet. Sur sanity.io/manage → projet → API → Webhooks : ajouter (ou
      modifier) le webhook vers `https://moment-coral.vercel.app/api/revalidate`
      avec ce secret (fichier local fourni au designer). D'ici là, un texte du
      Studio met jusqu'à 24 h à apparaître.
- [x] Commandes (orders/create, updated, cancelled → comptage des
      créneaux) : créés par l'app Admin vers moment-coral, 2 déc.
- [x] **Produits, collections, stock** (faits par le designer le 2 déc. en
      modifiant les anciens ; les 3 « Order » de l'admin supprimés ; appel
      signé testé : 200, mauvaise signature 401) : l'app Admin n'y a pas accès (pas de
      scope produits). À créer **à la main** dans l'admin Shopify → Settings
      → Notifications → Webhooks, format JSON, adresse
      `https://moment-coral.vercel.app/api/revalidate/shopify` : Product
      creation / update / deletion, Collection creation / update / deletion,
      Inventory level update. Signés avec le secret de la boutique (le même
      `SHOPIFY_WEBHOOK_SECRET`, déjà copié). D'ici là, jusqu'à 24 h.
- [ ] **Déployer** : en attendant le lien GitHub, un déploiement se fait
      depuis le terminal (copie propre + `vercel deploy --prod`, VERCEL_ORG_ID
      et VERCEL_PROJECT_ID du projet Moment lab). Un `git push` vers
      `tibogot/moment` ne déploie plus rien.

## 1. GitHub : une organisation Moment, un dépôt neuf

Décidé le 2 décembre 2026 : **pas de transfert** de `tibogot/moment`, et pas
de dépôt sur le compte personnel de Sofiane (seul lui pourrait y installer
l'app Vercel). Moment crée une **organisation GitHub** (gratuite) et y met
Thibault **Owner** : Thibault fait tout le reste lui-même, et garde le contrôle
complet pendant la période de lancement (une à deux semaines de suivi après la
mise en ligne). Le dépôt reçoit **un seul commit** (l'état du site, signé
`tiboguerydev@gmail.com`) ; l'historique complet (700+ commits, signés de
l'ancienne adresse, messages de travail) reste dans `tibogot/moment`, privé,
comme archive.

- [ ] **(Sofiane)** github.com → « + » → **New organization**, plan Free,
      nom **`moment-lab-be`** (`moment-lab` est déjà pris sur GitHub, depuis 2020) → **People → Invite member** → `tibogot`,
      rôle **Owner**. (Demandé le 2 décembre via Ononto.)
- [ ] **(toi)** Accepte l'invitation, puis dans l'organisation : **New
      repository** `moment`, **Private**, vide (sans README).
- [ ] **(Claude)** Depuis le dossier local, sans toucher à `main` :
      `git checkout --orphan handover` → `git add -A` (les fichiers ignorés
      restent dehors : `.env*`, `DEVIS.md`, notes) → vérifier `git status`
      → commit « Site Moment — version de lancement » avec
      `git -c user.email=tiboguerydev@gmail.com -c user.name="Thibault Guery"`
      → `git remote add moment https://github.com/<organisation>/moment.git`
      → `git push moment handover:main`. Vérifier sur GitHub : un commit,
      aucune trace de l'ancienne adresse.
- [ ] **(Claude)** Ensuite, travailler sur le dépôt de Moment : `origin` →
      `<organisation>/moment`, `user.email` du projet → tiboguerydev ;
      `tibogot/moment` gardé en `archive`, figé.

> Le projet Vercel de test reste lié à `tibogot/moment` : il ne reçoit plus
> rien après le passage. C'est voulu — le nouveau projet prend le relais.

### Ce qui part dans le commit (décidé le 2 décembre 2026)

- **Restent dehors** (notes de travail internes) : `docs/open-items.md`,
  `docs/handover-runbook.md`, `docs/tests-vendredi.md`, `docs/revue-pages.md`.
  Les fichiers ignorés (`DEVIS.md`, `docs/notes-rond-carre.md`,
  `docs/message-brouillon.md`, `.env*`) ne sont de toute façon pas suivis.
- Dans la copie exportée, **retirer les renvois** à ces fichiers :
  `README.md` (ligne du tableau `open-items`), `docs/dev-notes.md` (2
  mentions), `docs/launch-runbook.md` (2), `docs/shopify-setup.md` (1).
- **Les pages de test** (`/v1`, `/v2/...`, la présentation) **partent avec**
  et restent jusqu'au lancement ; on les retire le jour J.
- Vérifié le 2 décembre : la copie propre s'installe et se construit sans
  erreur, `npm run check` passe, aucune trace de `tibogotbeatz`, de clé ou
  de l'ancienne adresse (sauf ces notes internes).

## 2. Vercel : le projet chez Moment

Dans l'équipe **Moment lab** :

- [ ] **(toi)** **Add New → Project → Import** le dépôt
      `<organisation>/moment`. Si Vercel ne le voit pas : installer l'app
      Vercel sur l'organisation (tu es Owner, Vercel le propose à l'écran),
      avec accès à ce dépôt.
- [ ] **Framework** : Next.js (détecté). **Root** : la racine. Ne pas
      déployer tout de suite si Vercel le propose : mettre d'abord les
      variables (les `NEXT_PUBLIC_*` sont figées à la construction).
- [ ] **Settings → General → Node.js Version : 26.x.**
- [ ] **Settings → Environment Variables**, pour *Production* et *Preview*,
      en type **Secret** pour les clés. Copier depuis le projet de test :

| Variable | Valeur pendant le transfert |
|---|---|
| `SHOPIFY_STORE_DOMAIN` | copier (`hhfesf-40.myshopify.com`) |
| `SHOPIFY_STOREFRONT_ACCESS_TOKEN` | copier |
| `SHOPIFY_API_VERSION` | copier (`2026-10`) |
| `SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID` | copier |
| `SHOPIFY_ADMIN_CLIENT_ID` | copier |
| `SHOPIFY_ADMIN_CLIENT_SECRET` | copier |
| `SHOPIFY_WEBHOOK_SECRET` | copier |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | copier |
| `NEXT_PUBLIC_SANITY_DATASET` | copier (`production`) |
| `SANITY_REVALIDATE_SECRET` | copier |
| `GEOAPIFY_API_KEY` | copier |
| `GEOAPIFY_MAP_KEY` | copier |
| `RESEND_API_KEY` | copier (créée le 1er décembre dans le Resend de Moment) |
| `CONTACT_EMAIL_FROM` | `Moment <site@moment-lab.be>` |
| `CONTACT_EMAIL_TO` | `tiboguerydev@gmail.com` **jusqu'au lancement** (ensuite `info@moment-lab.be`) |
| `SHOPIFY_APP_URL` | la nouvelle adresse du projet, `https://<projet>.vercel.app` (voir plus bas) |
| `NEXT_PUBLIC_SITE_URL` | **ne pas la créer avant le lancement** : sans elle, le site prend son adresse vercel.app et reste non indexé |

- [ ] **Deploy.** Noter l'adresse de production donnée par Vercel
      (`https://<projet>.vercel.app`) ; la mettre dans `SHOPIFY_APP_URL`, puis
      **Redeploy**.
- [ ] **Settings → Deployment Protection : Standard Protection** (par défaut
      en Pro) : le site reste privé tant qu'il n'a pas de domaine. Pour y
      donner accès (Ononto, Moment) : les inviter dans l'équipe, ou le bouton
      **Share** de la barre Vercel.

## 3. Rebrancher les services sur la nouvelle adresse

Pendant le transfert, les deux adresses coexistent : on **ajoute** la
nouvelle, on ne retire pas l'ancienne (le site de test reste un filet).

- [ ] **(toi) Sanity** — sanity.io/manage → projet Moment → **API**:
  - **Webhooks** → dupliquer le webhook existant vers
    `https://<projet>.vercel.app/api/revalidate/sanity`, même secret, même
    filtre (il contient `eventsPage`, `coffeePage`, `aboutPage`).
  - **CORS origins** → ajouter `https://<projet>.vercel.app`, « Allow
    credentials » coché (le Studio à `/studio`).
- [ ] **(toi, ou Claude avec ton accord explicite) Shopify** — Paramètres →
      Notifications → **Webhooks** : recréer les 10 webhooks (produits,
      collections, stock, commandes) vers
      `https://<projet>.vercel.app/api/revalidate/shopify`, version 2026-10.
- [ ] **(Claude)** Les 15 webhooks des réglages de livraison, sans retirer
      les anciens : `npm run shopify:webhooks -- https://<projet>.vercel.app`
      (pas de `--prune` avant le lancement).
- [ ] **(toi)** Shopify → canal **Headless** → **Customer Account API** →
      adresses de retour : ajouter
      `https://<projet>.vercel.app/api/auth/callback` (connexion client).

## 4. Vérifier le nouveau site

Sur `https://<projet>.vercel.app`, connecté à Vercel :

- [ ] Accueil, boutique, une fiche produit, Événements, Comptoir café, en
      FR, NL et EN.
- [ ] Un panier en livraison jusqu'à la page de paiement Shopify (sans
      payer), un panier en retrait.
- [ ] **Un formulaire** (Contact) : l'e-mail arrive à tiboguerydev@gmail.com.
- [ ] **Studio** à `/studio` : une petite modification publiée apparaît sur
      le site en moins d'une minute (le webhook Sanity marche).
- [ ] **Shopify** : modifier une accroche de produit, elle apparaît en moins
      d'une minute (les webhooks Shopify marchent). Vercel → Logs : les
      appels `/api/revalidate/*` répondent 200.
- [ ] La connexion au compte client s'ouvre et revient sur le site.
- [ ] `/robots.txt` **interdit** l'indexation (normal avant le lancement).

## 5. Après le transfert

- [ ] On travaille comme avant : **(Claude)** pousse sur `main` du dépôt de
      Moment, leur Vercel déploie. Rien ne change pour toi.
- [ ] Le Studio hébergé (moment-lab.sanity.studio) ne change pas.
- [ ] **(toi)** Garder le projet Vercel de test jusqu'au lancement (filet de
      sécurité), puis le supprimer et retirer ses webhooks (`--prune` au
      lancement le fait pour ceux de livraison).
- [ ] Le jour du lancement : `docs/launch-runbook.md`, à partir de
      « Jour J — 1 », en sautant la création du projet (déjà fait) : ajouter
      `NEXT_PUBLIC_SITE_URL`, passer `SHOPIFY_APP_URL` et
      `CONTACT_EMAIL_TO` aux valeurs du lancement, le domaine, le DNS, puis
      repointer tous les webhooks sur www.
