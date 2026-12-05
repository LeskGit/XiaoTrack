# Workouts — Architecture du front V1

> **Statut** : décidé couche par couche du 2026-12-01 au 2026-12-03. **Ce document fait foi** pour l'architecture du front Workouts. Il pose aussi l'organisation `features/`, qui vaut pour tous les domaines (reprise dans `docs/coding-conventions.md` §7).
> **Périmètre fonctionnel** : [`00-cadrage-v1.md`](00-cadrage-v1.md). **Plan de construction** : [`01-plan-v1.md`](01-plan-v1.md), phases 3 à 11. **Écrans** : [`../design/maquettes/`](../design/maquettes/README.md).
> Ce document décide **comment le code est organisé**, pas à quoi ressemblent les écrans. Les points visuels encore ouverts (charte, couleur de sélection, cadre desktop) n'en dépendent pas.

---

## 0. Vue d'ensemble

### La pile du front

Chaque niveau n'importe **que les niveaux du dessous**.

```
app/                  assemblage : providers techniques (query), routing (garde, routes, routeur)
layout/               le cadre de l'app (header, barre latérale) : il affiche l'utilisateur, donc au-dessus des features
features/<domaine>/   le métier, un dossier par domaine : auth, dashboard, workouts, nutrition…
components/           UI générique, sans domaine : NumberStepper, Toast, widgets…
shared/               transverse sans UI : request(), erreurs, types, utilitaires

packages/contracts/   types partagés entre l'API et le web (hors de apps/web)
```

`layout/` est passé au-dessus de `features/` le 2026-12-04, pendant la migration (§4.1 bis).

### Le trajet d'une donnée

```
Écran ── useSession(id) ──► cache Query ──(si absent ou périmé)──► sessionsApi.get(id)
                                                                    └─► request() ──► /api/sessions/:id ──► Nest
Bloc ── useUpdateSet().mutate() ──► sessionSetsApi.update() ──► PATCH ──► invalide ['sessions'] ──► l'écran se recharge
```

---

## 1. Couche API : comment le front parle au serveur

**Rôle :** traduire « je veux la séance X » en requête HTTP, et décrire en TypeScript ce qui part et ce qui revient. Elle ne connaît pas React et ne garde aucun état.

| # | Décision | Pourquoi |
|---|---|---|
| 1.1 | Les types (réponses, corps de requête, enums) vivent dans un paquet partagé **`packages/contracts`**, importé par l'API et le web | Aucune duplication. L'API annote ses retours avec ces types : si le serveur change de forme, le build casse des deux côtés au lieu d'un bug à l'écran |
| 1.2 | `GET /sessions` renvoie **`exerciseCount`** au lieu de `_count.sessionExercises` | Le front n'a pas à connaître la forme interne de Prisma |

Ce qui est réutilisé tel quel :
- `request()` (`shared/api/http.ts`) : préfixe `/api`, JSON, 204, annulation, `ApiError` (avec `status`) et `NetworkError`. Les 409 du cadrage arrivent comme `ApiError` de statut 409, sans rien ajouter.
- Le modèle de `authApi` : **un objet par controller Nest, une fonction par route** (`sessionsApi.start(id)`). Il y a 19 fonctions en tout : 4 exercices, 8 séances, 4 exercices de séance, 3 séries.

Les dates traversent le JSON en **texte**. Les types de `contracts` décrivent ce que renvoie le service (`Date`), et le web lit `Jsonify<T>`, qui transforme `Date` en `string` (§5.4).

---

## 2. Couche données : quand charger, où garder, comment rafraîchir

| # | Décision | Pourquoi |
|---|---|---|
| 2.1 | **TanStack Query dès le départ**, sans étape « à la main » | Cache partagé entre écrans, invalidation, état propre à chaque écriture. L'étape à la main était pédagogique, et `AuthProvider` en a déjà couvert l'essentiel (`useEffect`, `AbortController`, états, Context comme mini-cache) |
| 2.2 | **L'écran lit, les blocs métier écrivent, les lignes sont pures** | Un seul `useSession(id)` par écran. Les blocs (vue, carte, panneau) appellent leurs hooks d'écriture et ne passent qu'un callback simple aux lignes. Même règle que les widgets (le Body nourri par le parent), sans passage de props en cascade |
| 2.3 | Après une écriture : **on invalide et on recharge** | Une seule règle partout. L'écran montre toujours l'état du serveur, y compris ce qu'il calcule (copie de l'objectif à la coche, titre par défaut, `SKIPPED` au *Finish*). Seule la donnée est rechargée : pas de démontage, l'état local est conservé |
| 2.3 bis | On invalide **toute la famille `['sessions']`** | Une règle impossible à oublier. Query ne recharge que ce qui est affiché, donc c'est gratuit |
| 2.4 | Compteurs : **debounce d'environ 500 ms**. Champs texte : **à la sortie du champ** (ou Entrée). Saisie en cours : **brouillon local** | Peu de requêtes, pas de valeur qui saute, et la séance reste à jour sur le serveur si l'app se ferme |
| 2.5 | Réglages globaux : `staleTime` **30 s** ; `refetchOnWindowFocus` **gardé** ; `retry` sur les lectures **sauf sur un 4xx** | Pas de rechargement à chaque aller-retour liste ↔ séance. Mise à jour en revenant sur l'app. Un 404 ou un 409 ne se rattrape pas en réessayant |

### Les clés du cache

Écrites une seule fois, dans `queries/queryKeys.ts`, jamais à la main dans un hook.

| Clé | Contenu |
|---|---|
| `['sessions']` | la liste des séances (préfixe de toute la famille) |
| `['sessions', id]` | une séance avec ses exercices et ses séries |
| `['exercises']` | le catalogue, avec les préférences |

### Ce que chaque écriture invalide

| Écriture | Invalide |
|---|---|
| Tout ce qui touche une séance, ses exercices ou ses séries (y compris *Start*, *Finish*, *Reopen*) | `['sessions']` |
| Créer un exercice, changer ses préférences (favori, archivé, repos) | `['exercises']` |
| Renommer un exercice | `['exercises']` **et** `['sessions']` : les séances affichent le nom actuel de l'exercice (cadrage §3.5) |

**La règle :** une écriture invalide toutes les données **qui l'affichent**, pas seulement la ressource qu'elle modifie.

---

## 3. Couche routes et écrans

| # | Décision | Pourquoi |
|---|---|---|
| 3.1 | Trois URL : `/workouts` (liste), `/workouts/sessions/:id` (une séance), `/workouts/exercises` (catalogue), sous un `WorkoutsLayout` (onglets + `<Outlet/>`) | Recharger garde l'écran ; le retour arrière revient à la liste ; on peut faire un lien vers une séance. `sessions/` évite de confondre « exercises » avec un id |
| 3.2 | **Fenêtres en état local** (`useState`), **panneaux dans l'URL** (`?exercise=<id>`) | Un panneau est un endroit où l'on travaille : le geste retour le ferme, un rechargement le rouvre sur le bon exercice, et le même paramètre pilote la colonne de droite sur desktop. Une fenêtre est une action ponctuelle : elle ne doit ni se rouvrir au rechargement, ni remplir l'historique |
| 3.3 | **Une route par séance, et un aiguillage** `switch (session.status)` vers `PlannedSession`, `LiveSession` ou `DoneSession`, avec `assertNever` | Le statut est une donnée, pas une URL : *Start*, *Finish* et *Reopen* changent de vue sans navigation. Chaque vue n'affiche que ce que le §4.4 du cadrage permet. `SKIPPED` (étape 2) doit être traité, sinon le build casse |
| 3.4 | `RouteConfig` accepte un champ facultatif **`children`** ; chaque domaine fournit sa route complète (`workoutsRoute`) | La liste `sidebarRoutes` reste la source de vérité pour le routeur et la barre latérale |
| 3.5 | Header et titre : **reporté** (cadre et header inchangés pour l'instant) | Le choix dépend du futur cadre desktop des maquettes (sans en-tête) |

Conséquence technique de 3.4 : `MainHeader` lit aujourd'hui le titre de la **dernière** route trouvée (`useMatches().at(-1)`). Les sous-routes n'ayant pas de `handle`, il doit lire **la dernière route qui a un titre**. C'est le correctif minimal, sans rien décider sur le fond.

---

## 4. Couche composants

| # | Décision | Pourquoi |
|---|---|---|
| 4.1 | Le **générique** va dans `components/` dès sa création ; le **métier** va dans `features/<domaine>/` (au pluriel). Tous les domaines migrent, `pages/` disparaît. Un feature n'importe que le **barrel public** d'un autre feature (exception utile au Dashboard). La migration est une **étape séparée, avant Workouts** | Un composant générique rangé hors du domaine reste sans notion métier. Un seul endroit pour le métier. La migration à part garde le diff de Workouts propre |
| 4.1 bis | (2026-12-04) **`layout/` au-dessus des features** ; **toute l'auth dans `features/auth`** (contexte, `AuthProvider`, `useAuth`, API, types, `roleLabel`, Login, Register) ; la barre latérale reçoit les routes **en props** depuis `app/routing` | Le cadre et l'écran de connexion importaient vers le haut (`useAuth` dans `app/providers`, `sidebarRoutes` dans `app/routing`). Cette solution rend la pile vraie sans exception ; écarté : une exception « services globaux » pour `app/` |
| 4.2 | Écran de séance : **trois vues indépendantes**, qui ne partagent que de petites pièces | Les trois maquettes se ressemblent très peu (accordéon, cartes compactes et panneau, résultats). Une liste commune « habillée » factoriserait des ressemblances de surface |
| 4.3 | Champs d'une série : **`SetTargetFields`** et **`SetActualFields`**, chacun avec un `switch (measureType)` et `assertNever` | Un fichier par contexte, un `switch` court, comme le dit le cadrage §3.1 |
| 4.4 | Formulaires en **état contrôlé** ; validation HTML minimale (`required`, `maxLength`…) ; le serveur reste juge | Valeurs typées tout de suite. La jauge de ressenti s'intègre naturellement. La mutation fournit déjà `isPending` et `error` |
| 4.5 | Lectures : **squelette** au premier chargement, rien pendant un rechargement, message + **Retry** en cas d'erreur, écran **« Session not found »** pour un 404. Écritures : l'erreur s'affiche **dans la fenêtre** (qui reste ouverte), ou en **toast** pour une écriture discrète | L'erreur est là où l'on regarde. Une écriture discrète (compteur, coche, réordonnancement) n'a pas de place naturelle pour un message |

### Les cas particuliers de 4.5

- **409 sur *Start*** (une autre séance est en cours) : un **bandeau dédié**, comme sur la maquette (« Push day is already in progress · Open »). `PlannedSession` le traite elle-même et retrouve la séance en cours dans la liste (`status === IN_PROGRESS`).
- **401 en cours d'utilisation** (cookie expiré) : réglé **une fois**, dans le `QueryClient`. Tout 401 fait passer l'auth en « non connecté », et `RequireAuth` redirige vers la connexion.
- Les messages viennent toujours de `getErrorMessage(error, situation)` : on ajoute des situations Workouts dans `situationErrorMessages` (par exemple `sessionStart` : `Conflict` → « Another session is already in progress. »).

### Les trois niveaux de composants

| Niveau | Où | Exemples |
|---|---|---|
| Générique | `components/` | `NumberStepper`, `ProgressRing`, `SegmentGauge` (ressenti), `PillTabs`, `Toast` |
| Domaine, partagé entre écrans | `features/workouts/components/` | `SetTargetFields`, `SetActualFields`, `SetDots`, `ExercisePicker` |
| Propre à un écran | `features/workouts/screens/<écran>/` | `SessionCard`, `ExercisePanel`, `FinishDialog` |

Un composant du domaine ne monte dans `features/workouts/components/` que quand un **deuxième écran** en a besoin.

### L'arbre de l'écran de séance

```
SessionScreen                      lit la séance (useSession), aiguille selon le statut
├─ PlannedSession                  écrit : titre/date, Start ; garde la carte ouverte (useState)
│   ├─ PlannedExerciseCard  ×n     écrit : repos, consigne, ajouter/retirer une série, retirer l'exercice
│   │   └─ SetTargetRow     ×n     pure (SetTargetFields)
│   └─ ExercisePickerDialog
├─ LiveSession                     écrit : réordonner, Finish ; lit ?exercise=
│   ├─ LiveExerciseCard     ×n     pure (nom, résumé, SetDots, poignée)
│   ├─ ExercisePanel               écrit : séries (debounce), conclusion, Skip / Done · next
│   │   └─ SetActualRow     ×n     pure (SetActualFields)
│   ├─ ExercisePickerDialog
│   └─ FinishDialog
└─ DoneSession                     écrit : Correct (reopen)
    ├─ SessionSummary              pure (bilan)
    └─ ExerciseResult       ×n     pure (barres + conclusion)
```

### Deux règles de saisie

- **Champ vide = `null`, jamais 0** (cadrage §3.3). Une fonction pure, testée, convertit la saisie : `""` → `null`, `"0"` → `0` pour les kg (poids du corps). La distance n'accepte jamais 0 (le DTO exige au moins 1).
- **Unités brutes à la saisie** (secondes, mètres), comme sur les maquettes. Les conversions (« 30:00 », « 5 km », « 1 h 04 ») ne servent qu'à l'affichage.

---

## 5. Couche rangement des fichiers

| # | Décision | Pourquoi |
|---|---|---|
| 5.1 | Un feature est rangé **par sorte de fichier** : `api/`, `queries/`, `utils/`, `components/`, `screens/` | On sait où chercher selon la nature du fichier. Les données (api, queries) servent à plusieurs écrans, donc elles ne suivent pas les écrans |
| 5.2 | **Un fichier par controller Nest**, des deux côtés (`sessionSets.api.ts`, `sessionSets.queries.ts`) ; clés dans `queryKeys.ts` | Un bug sur une route se retrouve des deux côtés par le même nom. Une faute de frappe dans une clé serait un bug silencieux |
| 5.3 | Le barrel public n'expose que **le strict nécessaire** (`workoutsRoute`). La config des routes migre de `shared/config/` vers **`app/routing/`** | La frontière reste nette. `shared/` est en bas de la pile : il ne peut pas importer les features (il importait `pages/` avant la migration, ce qui était une entorse) |
| 5.4 | `contracts` : **un dossier par domaine** ; lu **directement en `.ts`, sans build** ; l'API n'en importe **que des types** ; un **garde-fou** vérifie que ses enums restent identiques à ceux de Prisma | Même découpage que `features/`. Aucune étape de build à oublier. Un `import` de valeur ne tient que parce que Node 26 sait lire un `.ts` tout seul (*type stripping*, expérimental) : c'est fragile, d'où la règle (révisé le 2026-12-05, voir ci-dessous) |

### `features/workouts`

```
features/workouts/
  index.ts                     barrel public : export { workoutsRoute }
  workouts.routes.ts           WorkoutsLayout + 3 sous-routes
  workouts.labels.ts           SessionStatus → "Planned"… (même motif que roleLabel)
  api/
    exercises.api.ts           exercisesApi.list / create / update / setPreferences
    sessions.api.ts            sessionsApi.list / get / create / update / remove / start / finish / reopen
    sessionExercises.api.ts    sessionExercisesApi.add / reorder / update / remove
    sessionSets.api.ts         sessionSetsApi.add / update / remove
  queries/
    queryKeys.ts               workoutsKeys.sessions() · .session(id) · .exercises()
    exercises.queries.ts       useExercises, useCreateExercise, useUpdateExercise, useSetExercisePreferences
    sessions.queries.ts        useSessions, useSession, useCreateSession, useStartSession…
    sessionExercises.queries.ts
    sessionSets.queries.ts
  utils/                       fonctions pures + tests Vitest
    format.ts                  durée, distance, poids, résumé d'exercice
    exerciseList.ts            archivés masqués, favoris en tête (cadrage §7.3)
    setInput.ts                saisie → number | null
  components/                  SetTargetFields · SetActualFields · SetDots · ExercisePicker
  screens/
    WorkoutsLayout.tsx
    sessions/                  SessionsScreen · SessionCard · WeekStrip · NewSessionDialog
    session/                   SessionScreen
      planned/                 PlannedSession · PlannedExerciseCard · SetTargetRow · ExercisePickerDialog
      live/                    LiveSession · LiveExerciseCard · ExercisePanel · SetActualRow · FinishDialog
      done/                    DoneSession · SessionSummary · ExerciseResult
    exercises/                 ExercisesScreen · ExerciseDetail · NewExerciseDialog
```

`ExercisePickerDialog` sert en `PLANNED` et en `IN_PROGRESS` : il monte dans `screens/session/` (ou dans `components/` s'il sert ailleurs) au moment où le deuxième usage arrive.

### `packages/contracts`

```
packages/contracts/
  package.json                 name: "@xiaotrack/contracts", pointe sur src/index.ts ; script typecheck
  tsconfig.json                vérifie le paquet seul (strict, noEmit) : npm run typecheck -w @xiaotrack/contracts
  src/
    index.ts                   barrel
    jsonify.ts                 Jsonify<T> : Date → string, récursif
    workouts/
      enums.ts                 SessionStatus, SessionExerciseStatus, MeasureType, ExerciseCategory, UserExerciseState
      exercises.types.ts       ExerciseView, CreateExercisePayload, UpdateExercisePayload, ExercisePreferencesPayload
      sessions.types.ts        SessionView (la séance seule, renvoyée par create / update / start / finish / reopen),
                               SessionSummary, SessionDetail, SessionExerciseView, SessionSetView + leurs payloads
```

- **Le web** importe types et enums. Vite transforme le TypeScript du paquet comme le sien.
- **L'API** n'importe **que des types** (`import type`). Ses services annotent leur retour (`Promise<SessionDetail>`), et ses DTO respectent les payloads (`class CreateSessionDto implements CreateSessionPayload`). Ses enums d'exécution restent ceux de Prisma. Ses anciens types locaux (`ExerciseView`, `SessionSetView`) sont supprimés : le paquet est la seule source.
- **Pourquoi seulement des types** (précisé le 2026-12-05) : un import de valeur produit un `require('@xiaotrack/contracts')` dans le JS de Nest, qui charge alors le `.ts`. Sous Node 26, ça marche grâce au *type stripping* (le lien du workspace mène hors de `node_modules`) ; sans lui (`--no-experimental-strip-types`, Node plus ancien), Nest plante au démarrage. Et une image Docker devrait embarquer `packages/`. Trop fragile pour s'y fier.
- **Garde-fou** : `apps/api/src/contracts.guard.ts` compare chaque enum de Prisma à celui de `contracts` (type `Equal`, sans code exécuté). Un statut ajouté dans `schema.prisma` mais oublié dans `contracts` casse le build de l'API.
- **`ownerId` ne sort jamais** : chaque requête dont le résultat est renvoyé passe `omit: SESSION_OMIT` (`sessions.constants.ts`). Le type seul ne suffit pas : TypeScript tolère un champ en trop sur un objet qui n'est pas un littéral.

---

## 6. Options écartées

| Sujet | Écarté | Raison |
|---|---|---|
| Types | Recopie à la main ; `browser.ts` de Prisma ; génération OpenAPI | Duplication sans garde-fou ; types de la base et non de l'API (et `generated/` est ignoré par git) ; il faudrait décrire chaque réponse à la main |
| Outil de données | À la main ; loaders et actions de React Router | Cache réinventé au fil des besoins ; rechargement de tout après chaque coche, pas de cache entre écrans, debounce mal intégré |
| Qui lit, qui écrit | Tout à l'écran ; chacun lit et écrit | Callbacks sur trois niveaux ; plus aucun composant pur, appels réseau éparpillés |
| Après une écriture | Écrire la réponse dans le cache ; optimiste | Gardés en réserve pour la coche de série, si la latence se sent en vraie séance |
| Envoi de la saisie | À chaque clic ; à la coche seulement | Requêtes en rafale et valeurs qui sautent ; valeur perdue si l'on quitte sans cocher |
| URL | Une seule URL ; catalogue en domaine séparé | Rechargement et retour arrière cassés ; une entrée de barre latérale pour un écran propre à Workouts |
| Statuts | Une route par statut ; une vue avec des conditions partout | L'URL ment après *Start* ; conditions dans tout l'arbre |
| Routeur | Greffe dans `router.tsx` ; `<Routes>` dans la page | Routes écrites à deux endroits ; deux styles de routage, et `useMatches()` ne voit plus les sous-routes |
| Rangement | Par usage (§7.4 d'avant) ; boîte à outils d'abord | Un composant générique prend des props métier ; pièces fabriquées avant d'en connaître le besoin |
| Dashboard | Rester seul dans `pages/` | Un dossier pour un seul écran |
| Formulaires | Actions de formulaire de React 19 ; react-hook-form + zod | `FormData` en chaînes, et un état « en cours » qui double celui de la mutation ; une ou deux bibliothèques pour trois petits formulaires |
| Erreurs d'écriture | Toujours sur place ; toujours en toast | Pas de place pour une écriture discrète ; message loin du champ dans une fenêtre |
| Feature | Par écran ; à plat | Les données ne suivent pas les écrans ; 40 à 50 fichiers à la racine |
| `contracts` | À plat ; compilé avec `tsc` | Mélange dès le deuxième domaine ; étape de build à lancer et paquet compilé en retard sur les sources |

---

## 7. Points ouverts

1. **Header et cadre desktop** (3.5) : garder une barre d'en-tête (le titre est alors poussé par l'écran, par un Context ou un portal) ou suivre les maquettes sans en-tête (chaque écran rend son `PageHeader`). À trancher avec le nouveau cadre desktop des maquettes.
2. **Réordonner en séance** : la maquette prévoit une poignée de glisser-déposer. Il reste à choisir entre un hook de glisser-déposer propre à Workouts, la réutilisation d'une partie du moteur des widgets, ou des boutons monter/descendre en premier temps.
3. **Écriture directe dans le cache ou optimiste** pour la coche de série (2.3) : seulement si la latence se sent en vraie séance.
4. **Envoyer la valeur en attente quand l'app passe en arrière-plan** (`visibilitychange` + `fetch` avec `keepalive`) : non prévu, la perte d'un clic dans la dernière demi-seconde est acceptée.
5. **Widgets Workouts pour le Dashboard** : hors V1. Le jour venu, le barrel public de Workouts exposera ses entrées de catalogue.
6. **Types d'auth dans `contracts`** (`CurrentUser`…) : possible plus tard, pas nécessaire pour Workouts.
7. Restent ouverts côté maquettes, sans effet sur cette architecture : la mise à jour de la charte, la couleur de sélection.
