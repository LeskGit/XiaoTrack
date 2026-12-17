# Workouts — Plan de développement, étape 1 (séances libres)

> **Pour qui** : toi, clavier en main. **Spec de référence** : [`00-cadrage-v1.md`](00-cadrage-v1.md) (les renvois `§` sans autre précision pointent vers lui). **Modèle** : [`mcd-v1.md`](mcd-v1.md). **Architecture du front** : [`02-architecture-front.md`](02-architecture-front.md) (renvois `archi §`).
> **État au 2026-12-17** : phases 0 à 6 **terminées** (base, API Exercises, API Sessions, migration vers `features/`, contrats partagés, socle front, liste et création). Phase 7 en cours : étapes 1 et 2 faites, étape 3 à moitié (cartes et repos). Phases 3 à 11 réécrites le 2026-12-03 d'après l'architecture du front ; elles remplacent les anciennes phases 3 à 6.
> **Règle d'or** : chaque étape laisse une app **qui compile et qui tourne**. Ne passe à l'étape suivante que quand le « Terminé quand » est vrai. Un commit par étape.
> **Pas de corrigé** : chaque étape dit *quoi* faire, *où*, *quel piège* éviter et *comment savoir que c'est fini*. Le *comment* est à toi.
> **Qui écrit quoi** (règle de `CLAUDE.md`) : tu codes la logique. Le rangement (déplacements de fichiers, imports), la configuration du monorepo, le balisage et le style peuvent être écrits par Claude ; ces étapes sont marquées **[rangement]** ou **[config]**.

---

## Vue d'ensemble

```
PHASE 0  ─ Base de données          enums + 5 modèles, migration, seed                        ✅
PHASE 1  ─ API Exercises            lister, créer, modifier, préférences                      ✅
PHASE 2  ─ API Sessions             CRUD, transitions, exercices et séries                    ✅
   │
PHASE 3  ─ Migration features/      pages/ → features/, routes → app/routing, children        ✅
PHASE 4  ─ Contrats                 packages/contracts, exerciseCount, API annotée            ✅
PHASE 5  ─ Socle front Workouts     Query, appels API, hooks, toasts, routes et layout        ✅
PHASE 6  ─ Liste et création        liste des séances, nouvelle séance
PHASE 7  ─ Séance planifiée         aiguillage, préparation, sélecteur, Start
PHASE 8  ─ Séance en cours          panneau, saisie du réalisé, Skip / Done, Finish
PHASE 9  ─ Séance terminée          bilan, Correct (reopen)
PHASE 10 ─ Catalogue                exercices perso, favoris, archivage, repos par défaut
PHASE 11 ─ Recette                  scénario complet de bout en bout
```

Les phases 3 et 4 ne montrent rien de nouveau à l'écran : elles préparent le terrain pour que le front Workouts s'écrive directement dans sa forme finale.

---

## Décisions techniques

| Sujet | Décision |
|---|---|
| Forme de l'API | Ressources fines : une action = une petite requête (valider une série = un `PATCH`) |
| Modules Nest | `exercises/` et `workout-sessions/`, sur le modèle d'`auth/` et `users/` |
| Sécurité | Chaque requête est filtrée par l'utilisateur du token. Un id reçu du front n'est jamais utilisé sans vérifier qu'il lui appartient |
| Transitions de statut | Vérifiées dans le service, refus en 409 |
| Organisation du front | `features/<domaine>`, pile `app` → `features` → `components` → `shared` (archi §0, §4.1) |
| Types partagés | `packages/contracts`, lu en `.ts` sans build ; `import type` seulement côté API (archi §1.1, §5.4) |
| Données côté front | TanStack Query dès le départ, sans étape à la main (archi §2.1) |

---

## Phases 0 à 2 — terminées

Le détail de ces phases est dans l'historique git (`git log -- docs/workouts/01-plan-v1.md`). Ce qui a changé en route, par rapport à l'ancienne rédaction :
- la « note durable » (`PUT /exercises/:id/note`) a été remplacée par les **préférences** (`PATCH /exercises/:id/preferences` : `state` et `defaultRestSeconds`, cadrage §3.6) ;
- le booléen `skipped` est devenu le statut `SessionExerciseStatus` (`PENDING`, `DONE`, `SKIPPED`) ;
- la transition **Reopen** a été ajoutée (cadrage §4.5).

### Choix de la phase 0 (2026-11-22), toujours valables

1. **Clé du seed** : colonne `slug String? @unique`, remplie pour les exercices fournis ; le seed fait un `upsert` par `slug`.
2. **Type de la charge** : `Decimal(6,2)`, converti en nombre à un seul endroit (`toSetView`).
3. **Suppressions** : séance → exercices → séries en `Cascade` ; exercice utilisé dans une séance en `Restrict` ; utilisateur → ses données en `Cascade`.

---

## Phase 3 — Migration vers `features/` [rangement] ✅

**But** : poser l'organisation du front **avant** Workouts, pour que son diff ne contienne que Workouts. Aucune fonctionnalité ne change.

### 3.1 La config des routes dans `app/routing/`

- **Quoi** : déplacer `shared/config/routes.ts` et `shared/config/router.tsx` dans `app/routing/`. Les types (`RouteConfig`, `DisplayMode`) partent dans `shared/types/` (ils n'importent rien). Mettre à jour `main.tsx` et les imports.
- **Pourquoi** : `shared/` est en bas de la pile, il ne doit importer ni `pages/` (c'est le cas aujourd'hui) ni les features (archi §5.3).
- **Terminé quand** : `shared/` n'importe plus rien de `pages/`, `app/` ni `layout/` ; l'app navigue comme avant.

### 3.2 Des routes enfants

- **Quoi** : ajouter à `RouteConfig` un champ facultatif `children`. Corriger `MainHeader` pour qu'il lise **la dernière route qui a un titre** au lieu de la dernière route tout court (archi §3).
- **Piège** : la barre latérale ne doit afficher que les entrées de premier niveau, jamais les enfants.
- **Terminé quand** : `npm run build` passe ; le titre du header ne change pas sur les pages actuelles.

### 3.3 Les pages deviennent des features

- **Quoi** :
  - un dossier par domaine dans `features/` : `auth` (Login, Register, `auth.api.ts`, `auth.types.ts`), `dashboard`, `workouts`, `nutrition`, `habits`, `notes`, `planning` ;
  - chaque feature exporte **sa route** par son barrel (`export { dashboardRoute }`), et `sidebarRoutes` / `authRoutes` deviennent des listes de ces routes ;
  - `pages/` disparaît ;
  - `shared/api/` ne garde que `http.ts` (`request`, `ApiError`, `NetworkError`) ;
  - ~~`AuthProvider` reste dans `app/providers/`~~ **révisé le 2026-12-04** (archi §4.1 bis) : toute l'auth part dans `features/auth` (contexte, `AuthProvider`, `useAuth`, `roleLabel`), `layout/` passe au-dessus des features, et `MainLayout` reçoit `sidebarRoutes` en props.
- **Pièges** :
  - `components/widgets` **ne bouge pas** : il est sans domaine ;
  - `shared/errors` importe `ApiError` depuis `shared/api` : vérifier que ça reste vrai après le déplacement de l'auth ;
  - une feature n'importe jamais les fichiers internes d'une autre feature, seulement son `index.ts`.
- **Terminé quand** : `npm run build`, `npm run lint` et `npm test` passent ; aucun import de `@/pages` ; connexion, déconnexion, Dashboard et navigation marchent comme avant.

**Fait le 2026-12-04.** Build, lint et 196 tests verts ; aucun import vers le haut de la pile ni dans les fichiers internes d'un feature. Les routes de domaine sont en `.ts` (`workouts.routes.ts`) : pas de JSX, et la règle react-refresh refuse un `.tsx` qui exporte autre chose que des composants.

---

## Phase 4 — Les contrats partagés ✅

### 4.1 Le paquet [config]

- **Quoi** : ajouter `packages/*` aux workspaces de la racine ; créer `packages/contracts` (`@xiaotrack/contracts`, qui pointe sur `src/index.ts`) ; le déclarer dans les dépendances de `apps/web` et `apps/api`.
- **Pièges** :
  - l'API compile en CommonJS : sa résolution de modules doit trouver les types du paquet (vérifier les champs `types` / `exports` et le `moduleResolution` de son tsconfig) ;
  - le web est en `erasableSyntaxOnly` : le paquet ne contient pas de TS `enum`, seulement le motif objet `const`.
- **Terminé quand** : un type bidon exporté par le paquet s'importe dans les deux apps, et `npm run build` passe à la racine.

### 4.2 Les types

- **Quoi** : dans `src/workouts/`, les enums, les types de réponse (`ExerciseView`, `SessionSummary`, `SessionDetail`, `SessionExerciseView`, `SessionSetView`) et les corps de requête ; dans `src/jsonify.ts`, le type `Jsonify<T>` (archi §5.4).
- **Pièges** :
  - les types décrivent **ce que renvoie le service** (avec des `Date`) ; le web lit `Jsonify<…>`, où les dates sont des `string` ;
  - `targetWeight` et `actualWeight` sont des `number | null` (déjà convertis par `toSetView`), pas des `Decimal` ;
  - `slug` et `ownerId` ne sont jamais renvoyés (cadrage §7.3).
- **Terminé quand** : chaque réponse et chaque corps de requête des 19 routes a son type.

### 4.3 L'API s'aligne

- **Quoi** :
  - `GET /sessions` renvoie `exerciseCount` au lieu de `_count` (archi §1.2) ;
  - les services annotent leur retour avec les types du paquet ;
  - les DTO déclarent `implements` le payload correspondant ;
  - un garde-fou de type compare les enums de Prisma à ceux du paquet.
- **Pièges** :
  - côté API, **uniquement des `import type`** depuis le paquet : un import de valeur charge le `.ts` à l'exécution, ce qui ne tient que grâce au *type stripping* de Node 26 (archi §5.4) ;
  - adapter les tests Jest qui vérifient la forme de la liste.
- **Terminé quand** : `npm run build` et `npm test` passent dans `apps/api` ; renommer un champ dans le paquet casse le build de l'API **et** celui du web (essaie, puis annule).

**Fait le 2026-12-05.**
- 4.1 : `packages/*` dans les workspaces, `--if-present` sur les scripts `dev` / `build` / `start` de la racine (un paquet sans ces scripts ne casse plus la commande).
- 4.2 : `jsonify.ts` et `workouts/` (enums, `exercises.types.ts`, `sessions.types.ts` en trois sections), plus un `tsconfig.json` et un script `typecheck` pour vérifier le paquet seul. Ajout de **`SessionView`** (la séance sans ses exercices), renvoyé par create / update / start / finish / reopen.
- 4.3 : `exerciseCount` dans la liste ; `ownerId` retiré de toutes les réponses de séance (`omit: SESSION_OMIT`) ; services annotés ; `ExerciseView` et `SessionSetView` locaux remplacés par ceux du paquet (`exercise-view.type.ts` devient `exercise-preferences.type.ts`) ; les 11 DTO en `implements` ; garde-fou `contracts.guard.ts`.
- Vérifié : build de l'API ; une séance créée puis lue (liste, détail) sur la base `dev` ne contient plus `ownerId` ; renommer `exerciseCount` ou une valeur d'enum dans le paquet casse le build de l'API. Le web n'importe pas encore le paquet (phase 5), donc l'essai côté web reste à faire. L'API n'a aucun test unitaire Jest : `npm test` s'arrête sur « No tests found ».

---

## Phase 5 — Le socle du front Workouts

### 5.1 TanStack Query

- **Quoi** : installer `@tanstack/react-query` ; un `QueryClientProvider` dans `app/providers/query/` ; les réglages globaux de l'archi §2.5 (`staleTime` 30 s, recharge au retour sur l'app, pas de nouvelle tentative sur un 4xx).
- **Pièges** :
  - **un 401** sur n'importe quelle requête doit faire passer l'auth en « non connecté » (archi §4.5), à régler une fois dans le `QueryClient` (`QueryCache` / `MutationCache`) ;
  - créer le `QueryClient` **hors** d'un composant, sinon chaque rendu repart d'un cache vide.
- **Facultatif** : les TanStack Devtools, pour voir le cache vivre.
- **Terminé quand** : l'app tourne avec le Provider, et une requête d'essai apparaît dans les Devtools ou dans l'onglet Réseau.

### 5.2 Les appels API

- **Quoi** : `features/workouts/api/`, un fichier par controller Nest, un objet par fichier (`sessionsApi`…), une fonction par route, sur le modèle de `authApi` (archi §1, §5.2).
- **Pièges** : passer le `signal` aux lectures (Query annule ce qui ne sert plus) ; `DELETE` renvoie 204, donc `Promise<void>`.
- **Terminé quand** : les 19 fonctions existent et sont typées par les contrats.

### 5.3 Les hooks Query

- **Quoi** : `queries/queryKeys.ts`, puis un fichier `xxx.queries.ts` par controller : les lectures (`useSessions`, `useSession`, `useExercises`) et une mutation par écriture, chacune avec son invalidation (archi §2, tableaux des clés et des invalidations).
- **Pièges** :
  - jamais de clé écrite à la main dans un hook : toujours `workoutsKeys.…` ;
  - le renommage d'un exercice invalide aussi `['sessions']`.
- **Terminé quand** : chaque écriture du tableau d'archi §2 a son hook et sa règle d'invalidation.

### 5.4 Les toasts

- **Quoi** : un composant générique `Toast` dans `components/` et un moyen de l'afficher depuis n'importe quel bloc ; les situations Workouts dans `situationErrorMessages` (`sessionStart`, `sessionFinish`, `setUpdate`…).
- **Piège** : le texte vient toujours de `getErrorMessage(error, situation)`, jamais en dur (conventions §7.6).
- **Terminé quand** : une écriture qui échoue (coupe l'API pour essayer) affiche un toast lisible.

### 5.5 Les routes et le layout

- **Quoi** : `workouts.routes.ts` (il existe déjà, sans enfants) avec `workoutsRoute` (`WorkoutsLayout`, onglets Sessions | Exercises, `<Outlet/>`) et trois écrans vides : `/workouts`, `/workouts/sessions/:id`, `/workouts/exercises` (archi §3.1).
- **Piège** : l'onglet Sessions doit rester actif sur `/workouts/sessions/:id`.
- **Terminé quand** : on passe d'un onglet à l'autre ; `/workouts/sessions/<un vrai id>` affiche le titre brut de la séance via `useSession`.

**Fait le 2026-12-06, complété le 2026-12-12.**
- 5.1 à 5.5 livrés le 2026-12-05 et le 2026-12-06 (un commit par étape). Ajouts en route : `refreshSessions`, qui invalide `['sessions']` après chaque écriture, qu'elle réussisse ou échoue ; un `toastStore` hors de React, suivi par `useSyncExternalStore` ; les onglets portés par `handle.tab` des routes enfants.
- Le piège 401 de 5.1 manquait : il a été corrigé le 2026-12-12 (`e6187a2`). `createQueryClient(onUnauthorized)` branche `QueryCache` et `MutationCache`, et un 401 appelle `expireSession` de l'auth. Le même commit vide le cache quand l'auth passe en non connecté (sinon le compte suivant voyait les données du précédent), et ajoute un index unique partiel en base : au plus une séance `IN_PROGRESS` par utilisateur, même si deux Start arrivent ensemble.

---

## Phase 6 — La liste des séances et la création

- **Quoi** : `SessionsScreen` (squelette, erreur avec Retry, liste avec date, titre, statut, `exerciseCount`, bande semaine), puis `NewSessionDialog` (titre et date facultatifs, formulaire contrôlé) qui crée la séance et **navigue vers elle**.
- **Pièges** :
  - titre vide = ne pas l'envoyer : c'est le serveur qui met le titre par défaut (§4.2) ;
  - en cas d'erreur, la fenêtre reste ouverte avec le message (archi §4.5) ;
  - les libellés de statut viennent de `workouts.labels.ts`.
- **Terminé quand** : créer une séance ouvre son écran, et en revenant elle est dans la liste sans recharger la page.

### Décisions de conception (2026-12-12)

- **Pas d'anneau « séries faites »** en V1 : `SessionSummary` n'a pas le nombre de séries. La carte en cours montre Live · durée · titre · Resume ; Done montre la durée et la jauge de ressenti.
- **Bande semaine calendaire**, du lundi au dimanche.
- **Jour d'une séance** : le jour local de `startedAt`, sinon `scheduledDate`, sinon aucun. Une fois commencée, c'est le jour réel qui compte : la bande et Done montrent ce qui a été fait, pas ce qui était prévu. Plusieurs séances le même jour : en cours > faite > prévue pour choisir le point.
- **Le formulaire repart de zéro** grâce à une `key` qui change à chaque ouverture : `Modal` reste monté et anime sa fermeture.
- **Date par défaut : Today.**
- **« Live · N min » figé au rendu**, mis à jour par les refetch, sans minuterie.
- Maquettes : la sélection est en indigo partout, plus d'aplat noir (README des maquettes).

### Étapes

1. ✅ **Les fonctions pures** (tests Vitest) : `toDayKey` dans `shared/utils/dates.ts` (réutilisable par tous les domaines), `sessionDayKey` et `groupSessions` dans `features/workouts/utils/`.
2. ✅ **La liste** : `SessionsScreen` (squelette, erreur avec Retry, état vide, sections), `LiveSessionCard`, `PlannedRow` / `DoneRow` (bloc `SessionDate` partagé), `FeelingGauge`, `Skeleton` générique (`components/skeleton`), `workouts.paths.ts`. Les outils de temps génériques (`formatDayLabel`, `minutesBetween`, `formatDuration`) sont dans `shared/utils/dates.ts` ; seul `sessionDayKey` reste dans `features/workouts/utils/sessionTime.ts`. Le « maintenant » de la durée en direct est `dataUpdatedAt` (heure du dernier fetch) : le rendu reste pur. `workouts.labels.ts` est reporté à l'étape 3.
3. ✅ **La bande semaine** : `buildWeek(now, sessions)` (pure, testée : lundi → dimanche, piège du dimanche de `getDay()`, jours fabriqués par le constructeur `Date` et pas en millisecondes) et `WeekStrip` (le point de chaque jour en `data-mark`, une phrase lue par jour pour les lecteurs d'écran). `workouts.labels.ts` nomme les statuts. La bande et la carte en cours partagent le même « maintenant » (`dataUpdatedAt`).
4. ✅ **La création** : `NewSessionButton` (garde `openedAt`, lu au clic : c'est le « aujourd'hui » de la fenêtre et sa `key`, qui remet le formulaire à zéro), `NewSessionDialog` (formulaire contrôlé, dates rapides en `aria-pressed`, erreur dans la fenêtre, navigation vers la séance créée). La logique pure est dans `utils/sessionForm.ts` (`quickDates`, `defaultSessionTitle`, `toCreatePayload`), et `addDays` / `fromDayKey` dans `shared/utils/dates.ts`. `SessionsScreen` assemble le bouton et `SessionsList`. `Modal` donne le focus au champ marqué `data-autofocus` après `showModal()`.
5. ✅ **Vérification** : build, lint, tests ; parcours dans le navigateur (créer → écran de la séance → retour → dans la liste sans recharger) ; panne réseau simulée : l'erreur de création reste dans la fenêtre, l'erreur de la liste propose Retry, qui la recharge. Un rechargement qui échoue garde la liste affichée, avec un bandeau d'erreur et Retry au-dessus.

## Phase 7 — La séance planifiée

- **Quoi** :
  - `SessionScreen` : chargement, écran « Session not found » pour un 404, aiguillage sur le statut avec `assertNever` (archi §3.3) ;
  - `PlannedSession` : titre et date modifiables, cartes en accordéon (une seule ouverte) avec repos, consigne et séries (`SetTargetRow` + `SetTargetFields`), ajout et retrait de série, retrait d'exercice ;
  - `ExercisePickerDialog` : favoris en tête, archivés masqués (`utils/exerciseList.ts`), nombre de séries à l'ajout ;
  - *Start*, avec le bandeau dédié si une autre séance est en cours (409, archi §4.5).
- **Pièges** :
  - fourchette de reps : `targetRepsMax` seulement avec `targetReps`, et strictement au-dessus (§4.2) ; le serveur refuse le reste ;
  - champ vide = `null`, distance jamais à 0 (`utils/setInput.ts`, testé) ;
  - les champs dépendent du `measureType` (archi §4.3).
- **Terminé quand** : préparer une séance de 2 exercices (un `REPS_WEIGHT`, un `DURATION_DISTANCE`), recharger la page sans rien perdre, puis la démarrer.

### Étapes

1. ✅ **L'aiguillage** (2026-12-15) : `SessionScreen` lit la séance puis aiguille sur le statut avec `assertNever` (`shared/utils`) vers `PlannedSession`, `LiveSession`, `DoneSession` et `SkippedSession` (titre seul pour l'instant). Ordre des gardes : chargement (`SessionSkeleton`) → 404 → pas de données (`LoadError`) → la vue, avec le bandeau `LoadError` si un rechargement échoue. Le 404 passe avant les données : une séance supprimée ailleurs ne reste pas modifiable. `NotFound` générique (`components/not-found`, `fullPage` hors du cadre), aussi branché sur une route `*` hors du cadre. `MainContent` n'a plus `content-start` : la racine d'une page fait au moins la hauteur de la zone. Côté API, `ParseIdPipe` (`common/`) : un id mal formé répond 404 comme un id inconnu.
2. ✅ **L'en-tête de `PlannedSession`** (2026-12-17) : `PlannedHeader` assemble la date, le titre et `planSummary` (« N exercises · N sets », `utils/sessionStats.ts`). Le titre se renomme sur place (crayon, texte sélectionné, Entrée enregistre, Échap annule) grâce à `EditableTitle`, générique dans `components/` (il ne connaît que `onSave`), branché par `SessionTitle` ; le crayon n'apparaît qu'en `PLANNED` et `IN_PROGRESS`, les statuts que l'API autorise. La date (`SessionDateField`) ouvre le calendrier du navigateur par `showPicker()` sur un input invisible ; une croix la retire ; libellé par `formatRelativeDay` (`shared/utils/dates.ts`). Pendant un enregistrement, l'écran montre la valeur envoyée (`mutation.variables`). `StartDock` : Start collé en bas, bandeau 409 avec lien vers la séance en cours (trouvée dans `useSessions()`), toast pour les autres erreurs. Le « maintenant » de l'écran est `dataUpdatedAt`. Non vérifié : un Start réussi (une séance était déjà en cours) et le calendrier sur iPhone.
3. **Les cartes en accordéon** (une seule ouverte) : repos, consigne, retirer l'exercice.
   - Fait le 2026-12-17 (commit `0f211f8`) : `PlannedExerciseList` (la carte ouverte suivie de son détail ; accordéon en étroit, deux colonnes au-delà de 46rem par container query), `PlannedExerciseCard`, `PlannedExerciseDetail`, la sélection dans `PlannedSession`, et le repos : `NumberStepper` générique branché par `RestField`, brouillon local + `useDebouncedCallback` (`shared/hooks/`) sur `createDebouncer` (`shared/utils/`, testé).
   - Reste : la consigne (`CueField`) et le retrait de l'exercice (`ConfirmDialog`, qui n'a encore ni état « en cours » ni zone d'erreur).
4. **Les séries cibles** : `SetTargetRow` + `SetTargetFields`, `utils/setInput.ts` testé, fourchette de reps, ajouter / retirer une série.
5. **`ExercisePickerDialog`** : `utils/exerciseList.ts` testé, filtres, recherche, nombre de séries.
6. **Vérification** : le « Terminé quand » dans le navigateur.

## Phase 8 — La séance en cours

- **Quoi** :
  - `LiveSession` : cartes compactes avec `SetDots`, réordonnancement (méthode encore ouverte, archi §7), ajout d'exercice ou de série **sans objectif** ;
  - `ExercisePanel` via `?exercise=<id>` (archi §3.2) : `SetActualRow` + `SetActualFields` avec compteurs, coche, RPE, remarque de série, conclusion, *Skip* et *Done · next* ;
  - `FinishDialog` : ressenti 1–10 et notes, avec un avertissement si des exercices sont encore `PENDING` (ils passeront en `SKIPPED`, §4.5) ;
  - l'abandon (supprimer la séance en cours), avec `ConfirmDialog`.
- **Pièges** :
  - compteurs avec **debounce** et brouillon local ; une valeur en attente part avec la coche (archi §2.4) ;
  - à la coche, n'envoyer que `completed: true` : **le serveur** copie l'objectif dans le réalisé vide ;
  - champs texte envoyés à la sortie du champ ; un rechargement en arrière-plan ne doit pas effacer une saisie en cours ;
  - une écriture discrète qui échoue = un toast, et l'écran revient à la valeur du serveur.
- **Terminé quand** : faire la séance de la phase 7 entièrement dans l'app, avec une série en dessous de l'objectif, un exercice sauté et un exercice ajouté en cours de route, puis la terminer.

## Phase 9 — La séance terminée

- **Quoi** : `DoneSession` en lecture seule : bilan (séries faites sur prévues, durée, ressenti, notes), résultats par exercice (objectif atteint, en dessous, manqué) et conclusions ; bouton *Correct* (reopen).
- **Piège** : *Correct* est refusé (409) si une autre séance est en cours : même traitement que pour *Start*.
- **Terminé quand** : rouvrir la séance, corriger une série, la terminer de nouveau ; `startedAt` et `endedAt` n'ont pas changé.

## Phase 10 — Le catalogue d'exercices

- **Quoi** : `ExercisesScreen` (filtre par catégorie, filtre pour revoir les archivés), `ExerciseDetail` via `?exercise=<id>` (favori, archivé, repos par défaut), `NewExerciseDialog`, modification du nom et de la description d'un exercice perso.
- **Pièges** :
  - favori et archivé s'excluent (un seul `state`, §3.6) ;
  - `defaultRestSeconds: null` = revenir au défaut de 90 s ;
  - le profil de mesure ne se modifie plus dès que l'exercice a servi ;
  - renommer invalide aussi les séances (archi §2).
- **Terminé quand** : créer un exercice perso, l'utiliser dans une séance, le renommer, l'archiver : il disparaît du sélecteur mais l'historique l'affiche sous son nouveau nom.

## Phase 11 — Recette

Le scénario du cadrage de bout en bout, sur téléphone et sur desktop, avec deux utilisateurs pour vérifier qu'aucun ne voit les données de l'autre.
