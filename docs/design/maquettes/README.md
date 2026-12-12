# Maquettes XiaoTrack

> Export de la toile Claude Design. **La source vivante est l'artefact**, ce dossier en garde la trace dans git.
> Dernier export : 2026-11-30 (version `1796052506-bc1c` de la toile).

| Quoi | Où |
|---|---|
| Toile des maquettes (« XiaoTrack Mockups ») | https://claude.ai/artifact/JRuQYU7ywca9k7MbjSmR4T |
| Design system (« XiaoTrack ») | https://claude.ai/artifact/8eEDLkekqUK9GJgvHxFhRi, exporté dans [`../design-system/`](../design-system/) |

## Fonctionnement

1. On fait évoluer les maquettes **dans l'artefact** : une page de la toile par domaine, un artboard par écran.
2. Quand un écran est validé, on l'exporte ici (copie exacte des fichiers `project/` de la toile), puis on commit.
3. Le design system est construit depuis `apps/web/src/assets/css/index.css` et [`../charte-graphique.md`](../charte-graphique.md). Si la charte change, on met d'abord à jour le code, puis le design system, puis on réexporte.

## Contenu

- `canvas.json` : l'index de la toile (position de chaque artboard, pages, notes).
- `*.dc.html` : un écran par fichier, préfixé par son domaine (`workouts-…`). `Main.dc.html` est l'entrée de la toile (liste des séances, téléphone).
- `shared/xt-tokens.css` : les tokens en variables CSS (sans le préfixe `--color-` du code : `--accent` ici = `--color-accent` dans l'app).
- `shared/xt-modern.css` : le style validé le 2026-11-30, en classes partagées par tous les écrans. `m-*` pour le téléphone (titres, cartes, champs et boutons en pilule, compteurs), `d-*` pour le cadre desktop et ses fenêtres.
- Les écrans chargent aussi `ds/xiaotrack/components/bundle.css` : c'est la copie du design system installée sur la toile, identique à [`../design-system/components/bundle.css`](../design-system/components/bundle.css). Elle n'est pas dupliquée ici.

Les fichiers `.dc.html` ne s'ouvrent pas seuls dans un navigateur : ils ont besoin du moteur de la toile (`support.js`). Pour les **voir**, ouvrir l'artefact. Ici, ils servent de référence pour coder (structure, classes, textes).

## Écrans exportés

### Workouts V1 (séances libres, [cadrage](../../workouts/00-cadrage-v1.md))

| Écran | Téléphone | Desktop |
|---|---|---|
| Liste des séances | `Main.dc.html` | `workouts-sessions-desktop.dc.html` |
| Nouvelle séance | `workouts-session-new.dc.html` | `workouts-session-new-desktop.dc.html` (fenêtre) |
| Séance planifiée | `workouts-session-planned.dc.html` | `workouts-session-planned-desktop.dc.html` |
| Ajout d'exercice | `workouts-exercise-picker.dc.html` | `workouts-exercise-picker-desktop.dc.html` (fenêtre) |
| Séance en cours, vue d'ensemble | `workouts-session-live.dc.html` | `workouts-session-live-desktop.dc.html` (deux colonnes) |
| Séance en cours, un exercice | `workouts-session-exercise.dc.html` (panneau) | dans la colonne droite de l'écran ci-dessus |
| Terminer la séance | `workouts-session-finish.dc.html` | `workouts-session-finish-desktop.dc.html` (fenêtre) |
| Séance terminée | `workouts-session-done.dc.html` | `workouts-session-done-desktop.dc.html` |
| Catalogue d'exercices | `workouts-exercises.dc.html` | `workouts-exercises-desktop.dc.html` (avec la fiche) |
| Fiche exercice | `workouts-exercise-detail.dc.html` | dans la colonne droite du catalogue |
| Nouvel exercice perso | `workouts-exercise-new.dc.html` | `workouts-exercise-new-desktop.dc.html` (fenêtre) |
| Mode focus (**V2, mis de côté**) | `workouts-session-focus.dc.html` | |

`workouts-session-exercise.dc.html` et `workouts-session-focus.dc.html` sont des copies de `workouts-session-live.dc.html` réglées pour s'ouvrir sur le panneau d'un exercice ou sur le mode focus. Le brouillon focus est figé : il n'a pas suivi les dernières versions de l'écran en cours.

## Choix validés le 2026-11-30

**Langage visuel**
- Pas de texte d'aide : l'écran doit s'expliquer seul. Une info n'est jamais dite deux fois (le statut vient de la section ou de la couleur, pas d'un badge en plus).
- Les chiffres sont dessinés : anneau = séries faites, pastilles = séries (pointillés tant qu'elles sont à faire, vert objectif atteint, ambre en dessous), mini-barres sur une bande « objectif », jauge de ressenti en 10 segments, bande semaine avec un point par séance.
- Style « épuré, moderne » : pas de barre d'en-tête, grand titre (30 px téléphone, 34 px desktop), cartes sans bordure posées sur le fond, champs et boutons en pilule, un seul bouton dégradé par écran (flottant en bas sur téléphone).
- Sélection : indigo partout (fond `accent-soft`, texte `accent-strong`, liseré `accent-line`, comme `PillTabs`). Un choix fort (note de ressenti, bouton radio) prend l'`accent` plein. Aucun aplat `ink` : le mode focus est lui aussi sur le fond clair (tranché le 2026-12-12).

**Séance en cours**
- Vue d'ensemble : une carte par exercice avec ses séries prévues en pastilles. Poignée pour réordonner (`PATCH /sessions/:id/exercises/order`, permis en cours de séance, cadrage §4.4).
- Toucher une carte ouvre le panneau de l'exercice : compteurs reps et kg par série (ils partent de l'objectif), coche, RPE et note par série, conclusion, puis « Skip » ou « Done · next ».
- Rien n'est imposé : on peut sauter, revenir et tout modifier jusqu'à « Finish ». Sur desktop, le panneau est la colonne de droite.

**Desktop**
- Le cadre n'a plus d'en-tête : logo, navigation en pilules et utilisateur sont dans une colonne à gauche, sur le fond. **Ça change `MainLayout`** (en-tête et barre latérale en panneaux aujourd'hui) : à décider avant de coder.
- Nouvelle séance, Ajout d'exercice, Terminer et Nouvel exercice s'ouvrent en fenêtre par-dessus l'écran d'où on vient.

## Encore à faire avant de coder

- Mettre à jour la [charte](../charte-graphique.md) : grands titres et grands chiffres hors de l'échelle actuelle, arrondis en pilule, cadre sans en-tête.
- Décider du nouveau cadre desktop (`MainLayout`).
