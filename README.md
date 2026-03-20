# MediaMoris - Agrégateur de presse mauricienne

Agrégateur de presse mauricienne en temps réel, développé avec Node.js, Express et SQLite.

## Installation via Docker (Recommandé)

Le projet inclut un fichier `docker-compose.yml` pour un déploiement rapide et isolé.

### Prérequis
- Docker et Docker Compose installés sur votre machine.

### Procédure d'installation
1. Clonez ce dépôt :
   ```bash
   git clone https://github.com/barthgit/mediamoris.git
   cd mediamoris
   ```
2. Lancez le conteneur :
   ```bash
   docker compose up -d
   ```
3. Accédez à l'application via votre navigateur : `http://localhost:3010`

### Configuration
Vous pouvez ajuster les variables d'environnement dans le fichier `docker-compose.yml` :
- `PORT` : Port d'écoute du serveur (par défaut : 3010).
- `TZ` : Fuseau horaire (ex: `Indian/Mauritius` pour GMT+4).
- `AUTH_USER` & `AUTH_PASS` : Identifiants pour l'accès Basic Auth.

## Installation Manuelle

Si vous préférez ne pas utiliser Docker :

1. Installez les dépendances :
   ```bash
   npm install
   ```
2. Lancez le serveur :
   ```bash
   npm start
   ```

## Améliorations Récentes
- Support du format **24h** sur l'interface utilisateur.
- Optimisation du **User-Agent** pour réduire les erreurs de récupération RSS (403 Forbidden).
- Conteneurisation complète avec gestion automatique des dépendances natives (SQLite).
