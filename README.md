# ALTERINNO AI HUB — V1 (démonstration)

Interface applicative premium présentant six agents IA personnalisés pour Alterinno.
Toutes les données sont fictives et toutes les interactions sont simulées localement (aucune API, aucune IA connectée).

## Démarrer

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Stack : Next.js 15 (App Router) · TypeScript 5 · Tailwind CSS 3 · Framer Motion · Lucide · polices Archivo / Manrope (via @fontsource, aucun appel réseau).

> TypeScript 7 n'est pas compatible avec Next 15 : garder `typescript@^5` (déjà fixé dans package.json).

## Pages

| Route | Contenu |
|---|---|
| `/` | Vue d'ensemble : accueil « Bonjour Lucie. », 4 statistiques, équipe, activité récente, heatmap d'activité |
| `/espace` | **Espace des agents** : scène animée (déplacements, réunions, transferts de documents, fin de mission), journal en direct, pause, trajectoires |
| `/agents` | Mes agents : grille bento, recherche, filtres par spécialité, disponibles uniquement |
| `/missions` | Missions : onglets par statut, recherche, filtre agent, détail, changement de statut, création |
| `/documents` | Bibliothèque : catégories, statuts, liste/grille, prévisualisation et téléchargement simulés, ajout local (glisser-déposer) |
| `/historique` | Timeline filtrable par période, agent et type |
| `/parametres`, `/aide` | Préférences de démonstration et FAQ |

La fiche agent (panneau latéral) s'ouvre depuis partout et propose « Lancer une démonstration » (traitement simulé pas à pas, notification, entrée d'historique ; l'agent rejoint son poste dans la scène).

## Architecture

```
app/                    pages (App Router)
components/shell/       Sidebar (desktop / tablette compacte / mobile), Header (recherche ⌘K, notifications, profil), AppShell (+ écran de chargement)
components/agents/      AgentFigure (personnages SVG animés : idle, walking, working, interacting, completed), AgentDrawer, DemoModal
components/scene/       sceneMap (plan, graphe de circulation, chorégraphie), useDirector (orchestrateur), AgentScene (rendu)
components/ui/          primitives (Card, Button, StatusPill, Modal, Sparkline, Toaster…)
lib/data.ts             données de démonstration
lib/store.tsx           état global local (statuts, missions, documents, notifications, toasts)
public/brand/           logo original (T_sansbaseline.png) + version transparente recadrée
```

### Scène animée
Les déplacements suivent un graphe de nœuds (couloirs, allées, postes, salle de réunion, archives, tableau) avec un plus court chemin et une vitesse constante — pas d'aléatoire. Une séquence de 6 « temps » se joue en boucle ; chaque temps démarre quand tous les agents sont arrivés. Pour modifier la chorégraphie : `BEATS` dans `components/scene/sceneMap.ts`.

Le réglage système « réduire les animations » est respecté (téléportation au lieu de la marche, animations décoratives coupées).

## Phase 2 (non incluse)
Portail client, connexion Google / Apple, authentification réelle, gestion des utilisateurs, backend de production.
