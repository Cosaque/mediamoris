# MediaMoris

## Vision

Agrégateur de presse mauricienne en temps réel. Une page unique qui affiche chronologiquement les grands titres des principaux médias en ligne de l'île Maurice, alimentée par leurs flux RSS/XML.

Référence : [webmauritius.com](https://webmauritius.com/)

---

## Concept

L'utilisateur arrive sur une page épurée et découvre un flux continu d'actualités mauriciennes classées de la plus récente à la plus ancienne. Il scrolle vers le bas pour remonter dans le temps (scrolling infini). Le design est **textuel et minimaliste** — pas d'images, pas de fioritures.

### Layout de référence (basé sur webmauritius.com)

```
┌──────────────────────────────────────────────────────────────────┐
│  [Logo] MediaMoris          HOME | JOURNAUX | DERNIÈRES ACTUS   │
├──────────────────────────────────────────────────────────────────┤
│              ACTUALITÉS MAURICIENNES AGRÉGÉES                    │
│     Tous les grands titres mauriciens en un seul endroit.        │
│                                                                  │
│  Filtrer : [L'Express] [DefiMedia] [Le Mauricien] [Ion News]    │
│                                                                  │
├──────────────────────────────────────┬───────────────────────────┤
│                                      │ Sources :                 │
│  Titre de l'article en gras          │  ○ 5Plus                  │
│  source (couleur) · il y a 1h · Aut. │  ○ Advance.mu             │
│  Début de l'extrait du texte qui     │  ○ Channel News           │
│  donne un aperçu du contenu...       │  ○ Defi Media             │
│  ─────────────────────────────────── │  ○ DefiSports             │
│  Titre du deuxième article           │  ○ Discovery.mu           │
│  source · il y a 2h · Auteur        │  ○ Inside News             │
│  Extrait du texte de l'article...    │  ○ Ion News               │
│  ─────────────────────────────────── │  ○ Koze.mu                │
│  Titre du troisième article          │  ○ La Case Magazine       │
│  source · il y a 3h · Auteur        │  ○ Le Mauricien           │
│  Extrait...                          │  ○ ...                    │
│           ↓ scroll infini ↓          │                           │
└──────────────────────────────────────┴───────────────────────────┘
```

### Chaque article affiche :

- **Titre** en gras (lien cliquable vers l'article original)
- **Source** du média, en couleur distinctive (chaque source a sa couleur)
- **Temps relatif** ("il y a 1h", "il y a 2h"...)
- **Auteur** (si disponible dans le flux RSS)
- **Extrait** du début de l'article (jusqu'à 10 lignes maximum, on affiche tout ce que le flux fournit)

### Deux modes de filtrage :

1. **Boutons rapides** en haut de page pour les sources principales (L'Express, DefiMedia, Le Mauricien, Ion News)
2. **Sidebar droite** avec la liste complète de toutes les sources

Aucun contenu n'est hébergé — MediaMoris redirige toujours vers la source originale.

---

## Sources (médias mauriciens)

Liste des médias cibles configurés et validés dans l'application :

### Configuration des Flux RSS et Méthodes de Contournement (WAF/CDN)

Afin de contourner les blocages stricts de type Cloudflare, StackPath WAF ou la mise en cache CDN agressive, plusieurs stratégies de récupération ont été mises en œuvre :

| Média | Site | Flux RSS Configuré | Statut / Technique de contournement |
| :--- | :--- | :--- | :--- |
| **L'Express** | [lexpress.mu](https://lexpress.mu) | `https://allafrica.com/tools/headlines/rdf/mauritius/headlines.rdf` | **Fonctionnel** : Récupéré via AllAfrica et filtré localement pour n'inclure que les articles taggués `[L'Express]`. |
| **Le Mauricien** | [lemauricien.com](https://lemauricien.com) | `https://www.lemauricien.com/feed/` | **Fonctionnel** : Utilisation d'un paramètre dynamique de cache-busting (`?_t=timestamp`) pour contourner le cache CDN. |
| **ION News** | [ionnews.mu](https://ionnews.mu) | `https://ionnews.mu/feed/` | **Fonctionnel** : Contournement du blocage Cloudflare (JA3 TLS fingerprint) via un fallback d'appel en Python `urllib` (plus permissif que Node). |
| **MBC** | [mbcradio.tv](https://mbcradio.tv) | `https://www.mbcradio.tv/rss.xml` | **Fonctionnel** : Récupération directe sans blocage. |
| **Mauritius Times** | [mauritiustimes.com](https://mauritiustimes.com) | `https://www.mauritiustimes.com/mt/feed/` | **Fonctionnel** : Utilisation d'un paramètre dynamique de cache-busting (`?_t=timestamp`). |
| **ICT.io** | [ict.io](https://ict.io) | `https://ict.io/feed/` | **Fonctionnel** : Récupération directe sans blocage. |
| **BIZweek** | [bizweek.mu](https://bizweek.mu) | `https://bizweek.mu/feed/` | **Fonctionnel** : Contournement du blocage Cloudflare (JA3 TLS fingerprint) via le fallback d'appel Python `urllib`. |
| **INFORMUS** | [informus.mu](https://informus.mu) | `https://news.google.com/rss/search?q=site:informus.mu&hl=fr&gl=MU&ceid=MU:fr` | **Fonctionnel** : Contournement du blocage WAF (401) via une recherche Google News RSS et nettoyage des titres. |
| **L'Eco Austral** | [ecoaustral.com](https://ecoaustral.com) | `https://ecoaustral.com/feed/` | **Fonctionnel** : Contournement du blocage Cloudflare (JA3 TLS fingerprint) via le fallback d'appel Python `urllib`. |
| **Scoop MU** | [scoop.mu](https://scoop.mu) | `https://scoop.mu/feed/` | **Fonctionnel** : Récupération directe sans blocage. |

---

## Fonctionnalités — MVP

### 1. Agrégation des flux RSS
- Récupération périodique (toutes les 5-15 min) des flux RSS/XML de chaque source
- Parsing des éléments : titre, description/extrait, lien, date de publication, source
- Déduplication des articles (même URL = même article)
- Stockage en base de données avec horodatage normalisé

### 2. Page d'accueil — Flux chronologique
- Affichage des articles du plus récent au plus ancien
- Design textuel épuré, fond blanc, pas d'images
- Chaque article : titre cliquable en gras, source en couleur, temps relatif, auteur, extrait
- Couleur distinctive par source (ex: L'Express = bleu, DefiMedia = vert, Ion News = orange)
- Scrolling infini : chargement automatique d'articles plus anciens au fur et à mesure du défilement
- Clic sur un article → ouverture de l'article original dans un nouvel onglet du navigateur (target="_blank")

### 3. Filtrage par source (double système)
- **Boutons rapides** en haut de page pour les 4 sources principales
- **Sidebar droite** avec la liste exhaustive de toutes les sources
- Clic sur une source → affichage uniquement des articles de cette source
- Bouton "reset" pour revenir à l'affichage complet

### 4. Navigation
- Header : logo + liens HOME | JOURNAUX MAURICIENS (dropdown) | DERNIÈRES ACTUS
- Boutons de partage social sur le côté (Facebook, Twitter, WhatsApp)

### 5. Design responsive

**Desktop** (2 colonnes) :
- Header avec logo + navigation (HOME | JOURNAUX | DERNIÈRES ACTUS)
- Colonne principale : flux d'articles avec extraits
- Sidebar droite : liste des sources
- Boutons filtres rapides visibles
- Boutons de partage social sur le côté (Facebook, Twitter, WhatsApp)

**Mobile** (1 colonne, simplifié) :
- Header coloré (bandeau rouge/rose) avec titre "Latest News" + bouton Refresh
- Sidebar masquée, filtres masqués
- Flux d'articles en pleine largeur, séparés par des lignes fines
- Chaque article : titre en gras bleu, puis source (couleur) · auteur · temps relatif
- Extraits parfois absents pour gagner en compacité — seuls titre + métadonnées
- Expérience ultra-simple : scroller et cliquer

```
┌────────────────────────┐
│ ██ Latest News  [↻]    │  ← header coloré + refresh
├────────────────────────┤
│                        │
│ Titre de l'article     │
│ source · auteur · 1h   │
│ ────────────────────── │
│ Titre de l'article     │
│ source · auteur · 2h   │
│ ────────────────────── │
│ Titre de l'article     │
│ source · auteur · 3h   │
│ ────────────────────── │
│        ↓ scroll ↓      │
└────────────────────────┘
```

---

## Fonctionnalités — Futures (post-MVP)

- **Recherche** par mots-clés dans les titres et extraits
- **Catégorisation** automatique (politique, sport, économie, faits divers...)
- **Mode sombre**
- **Notifications** (alerte pour breaking news)
- **Favoris / bookmarks** côté utilisateur
- **API publique** pour que d'autres développeurs puissent consommer le flux agrégé

---

## Architecture technique envisagée

```
┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│  Flux RSS   │────>│   Backend    │────>│   Base de    │
│  (médias)   │     │  (fetcher +  │     │   données    │
│             │     │   parser)    │     │              │
└─────────────┘     └──────┬───────┘     └──────┬───────┘
                           │                     │
                           v                     v
                    ┌──────────────┐     ┌──────────────┐
                    │     API      │<────│   Articles   │
                    │   REST/JSON  │     │   stockés    │
                    └──────┬───────┘     └──────────────┘
                           │
                           v
                    ┌──────────────┐
                    │  Frontend    │
                    │  (SPA)       │
                    │  scrolling   │
                    │  infini      │
                    └──────────────┘
```

### Stack technique (à valider)
- **Frontend** : HTML/CSS/JS (framework léger type Vue, React ou Svelte)
- **Backend** : Node.js ou Python (tâche cron de récupération des flux)
- **Base de données** : SQLite (MVP) ou PostgreSQL
- **Déploiement** : VPS simple ou plateforme type Vercel/Railway

---

## Contraintes et principes

1. **Respect du droit d'auteur** — On n'affiche que le titre et l'extrait fourni par le flux RSS. On renvoie toujours vers la source. Aucune reproduction intégrale.
2. **Légèreté** — La page doit charger vite, même sur une connexion mobile mauricienne.
3. **Fiabilité** — Si un flux RSS est indisponible, les autres continuent de s'afficher normalement.
4. **Simplicité** — Pas de compte utilisateur pour le MVP. L'accès est public et gratuit.

---

## Nom du projet

**MediaMoris** — contraction de "média" et "Moris" (nom créole de l'île Maurice).
