# Bibliothèque — gestion de livres et d'emprunts

Application Node.js (Express 5) + React (Vite) + MySQL/MariaDB.

- Catalogue de livres
- Inscription / connexion (JWT en cookie `httpOnly`)
- **Emprunts** : un utilisateur connecté emprunte un livre disponible pour 30 jours maximum, consulte son historique et signale ses retours
- **Rappels automatiques par email** : 3 jours avant l'échéance, puis une fois par semaine en cas de retard

## Prérequis

- Node.js **21 ou plus** (utilise `process.loadEnvFile`)
- MySQL 8 ou MariaDB 10.5+
- OpenSSL (pour le certificat HTTPS local)

```shell
node -v
npm -v
```

## Installation

### 1. Dépendances

```shell
npm i
cd client && npm i && cd ..
```

### 2. Base de données

Importer le schéma initial puis les migrations, **dans cet ordre** :

```shell
mysql -u [username] -p [database_name] < ./config/library.sql
mysql -u [username] -p [database_name] < ./config/migrations/001_create_emprunts.sql
mysql -u [username] -p [database_name] < ./config/migrations/002_add_unique_email.sql
mysql -u [username] -p [database_name] < ./config/migrations/003_seed_emprunts.sql
```

Sans mot de passe sur la base, retirer `-p`. Exemple avec `root` et une base `library` :

```shell
mysql -u root library < ./config/library.sql
```

| Migration | Contenu |
|---|---|
| `001_create_emprunts.sql` | Table `emprunts` (clés étrangères vers `utilisateurs` et `livres`) |
| `002_add_unique_email.sql` | Contrainte d'unicité sur `utilisateurs.email` |
| `003_seed_emprunts.sql` | Données de démo : un emprunt en cours du livre 1 par Marc, à rendre dans 3 jours |

### 3. Variables d'environnement

```shell
cp .env.example .env
cp client/.env.example client/.env
```

Dans `.env`, renseigner au minimum :

| Variable | Description |
|---|---|
| `JWT_SECRET` | Secret de signature des tokens. Générer avec `openssl rand -hex 32` |
| `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Connexion à la base |

Le serveur refuse de démarrer si une variable obligatoire manque. Les autres variables (`PORT`, `CORS_ORIGINS`, SMTP, rappels) sont optionnelles et documentées dans `.env.example`.

### 4. Certificat HTTPS local

Le serveur tourne en HTTPS si un certificat est présent dans `certs/` (sinon il démarre en HTTP avec un avertissement).

```shell
mkdir -p certs
openssl req -x509 -newkey rsa:2048 -nodes -sha256 -days 825 \
  -keyout certs/key.pem -out certs/cert.pem \
  -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
```

Le certificat étant auto-signé, ouvrir une première fois https://localhost:3000 et accepter l'avertissement du navigateur, sinon les appels du front vers l'API échouent.

## Lancement

### En développement

Dans deux terminaux :

```shell
npm run dev
```

```shell
cd client
npm run dev
```

`npm run dev` à la racine lance le serveur avec nodemon (redémarrage automatique à chaque modification).

| URL | Rôle |
|---|---|
| http://localhost:5173 | Front React (serveur de dev Vite) |
| https://localhost:3000 | API (et front buildé après `npm run build` dans `client/`) |

### En production

```shell
cd client && npm run build && cd ..
npm ci --omit=dev
NODE_ENV=production npm start
```

Le front buildé (`webpub/`) est servi par Express sur la même origine que l'API. `NODE_ENV=production` active HSTS et désactive les origines CORS de développement.

### Comptes de démonstration

| Rôle | Email | Mot de passe |
|---|---|---|
| Admin | `john@smith.com` | `azerty` |
| Utilisateur | `marc@lord.com` | `azerty` |

## Emprunts

| Règle | Détail |
|---|---|
| Emprunter | Utilisateur connecté, livre disponible. Deux demandes simultanées sur le même livre : une seule aboutit (transaction + verrou `SELECT … FOR UPDATE`) |
| Durée | Retour prévu = date d'emprunt + 30 jours. L'utilisateur peut rendre avant |
| Rendre | Uniquement ses propres emprunts en cours |
| Historique | Page « Mes emprunts » : dates d'emprunt, de retour prévue et effective, statut (`en cours`, `en retard`, `rendu`) |

API (cookie de session requis) :

```
POST /api/loans              { "bookId": 4 }   emprunter
GET  /api/loans/me                             mon historique
POST /api/loans/:id/return                     signaler le retour
```

## Rappels par email

Une tâche planifiée (`node-cron`) tourne tous les jours à 9h (Europe/Paris) et envoie :

- un rappel **3 jours avant** la date de retour prévue ;
- un rappel de **retard le 1er jour de retard, puis chaque semaine** (8e, 15e, 22e jour…) tant que le livre n'est pas rendu.

Les envois passent par nodemailer :

- **sans configuration SMTP** : un compte de test [Ethereal](https://ethereal.email) jetable est créé, et chaque envoi affiche dans la console un lien pour visualiser le mail ;
- **avec une boîte Ethereal persistante** : créer un compte sur ethereal.email et renseigner `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` dans `.env` (modèle dans `.env.example`). Les mails sont alors consultables dans l'onglet *Messages* d'Ethereal.

Aucun mail n'est réellement délivré avec Ethereal.

Déclencher les rappels du jour manuellement (démo) :

```shell
npm run reminders
```

L'emprunt de démo de Marc (migration 003) étant à J-3 le jour de l'import, il reçoit un rappel d'échéance. Pour tester un retard, décaler sa date de retour :

```sql
UPDATE emprunts SET date_retour_prevue = CURDATE() - INTERVAL 1 DAY WHERE id = 1;
```

Pour vérifier le déclenchement automatique sans attendre 9h : `REMINDER_CRON=* * * * *` dans `.env` (une exécution par minute), à retirer ensuite.

## Tests

```shell
npm test
```

Tests unitaires Jest des règles métier des emprunts (`tests/unit/`) : emprunt, retour, historique, calendrier et envoi des rappels. Repositories et envoi d'email sont simulés : aucune base ni SMTP nécessaire.

## Architecture du back

```
app.js                  point d'entrée : connexion DB, serveur HTTPS, tâche de rappels
src/
├── app.js              application Express : middlewares, routes, gestion d'erreurs
├── config/env.js       lecture et vérification des variables d'environnement
├── db/                 pool mysql2 (requêtes préparées) et helper de transaction
├── routes/             URL + middlewares → controller
├── controllers/        lecture de la requête, appel du service, réponse HTTP
├── services/           règles métier
├── repositories/       requêtes SQL uniquement
├── middlewares/        authentification, rôle admin, gestion d'erreurs
├── mail/               envoi d'emails (nodemailer)
├── jobs/               tâches planifiées (node-cron)
├── constants/          valeurs partagées (statuts de livre)
└── utils/              erreurs HTTP, validation
config/migrations/      scripts SQL à appliquer après library.sql
scripts/                scripts ponctuels (npm run reminders)
tests/unit/             tests Jest
```
