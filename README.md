# VoidRP — Registre des villages

Site statique hébergé sur GitHub Pages, protégé par **Firebase** :
- **Firebase Authentication** : 3 comptes (`admin`, `konoha`, `suna`), créés dans la console Firebase.
  Sur le site on tape juste l'identifiant ; Firebase reçoit `<identifiant>@voidrp.local`.
- **Firestore** : le contenu des pages (collection `pages`). Les règles (`firestore.rules`)
  refusent toute lecture sans être connecté à l'un des 3 comptes, et toute écriture sauf l'admin.
- Le code public (ce dépôt) ne contient **aucun contenu** : seulement l'affichage.

## Pages
- `index.html` : accueil + connexion.
- `menu.html` : les sections (liste dans `js/sections.js`).
- `fuinjutsu.html` : lexique des sceaux (l'admin change les moments d'apparition et enregistre).
- `section.html?s=<id>` : les autres sections ; l'admin écrit leur texte avec « Modifier cette page ».

## Dossier `prive/` (jamais sur GitHub)
- `lexique-donnees.js` : le lexique complet.
- `envoyer-lexique.html` : l'envoie dans Firestore (lancer `serveur-local.ps1`, se connecter en admin
  sur http://localhost:8080, puis ouvrir http://localhost:8080/prive/envoyer-lexique.html).

## Mots de passe
Console Firebase > Authentication > Utilisateurs > ⋮ > Réinitialiser le mot de passe.

## Configuration
- `js/firebase-config.js` : identifiants publics du projet Firebase.
- Inscription publique désactivée dans Authentication > Paramètres > Actions des utilisateurs.
