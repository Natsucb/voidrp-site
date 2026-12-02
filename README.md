# VoidRP — Registre des villages

Site statique (GitHub Pages) protégé par **Firebase** :
- **Firebase Authentication** : 3 comptes (`admin`, `konoha`, `suna`). Sur le site, on tape juste l'identifiant ;
  Firebase reçoit `<identifiant>@voidrp.local`. Inscriptions publiques désactivées.
- **Firestore** : tout le contenu. Les règles (`firestore.rules`, à recopier dans la console Firebase) refusent
  toute lecture sans connexion, et toute écriture sauf à l'admin.
- Ce dépôt ne contient **aucun contenu** : seulement l'affichage. Le contenu est dans `prive/` (jamais publié).

## Pages
| Page | Fichier | Contenu (Firestore) |
|---|---|---|
| Accueil + connexion | `index.html` | — |
| Menu | `menu.html` (boutons : `js/sections.js`) | — |
| Fuinjutsu (runique) | `fuinjutsu.html` + `js/fuinjutsu.js` | `runique/meta`, `runique/c,s,k,t,r` (une catégorie de runes par document), `runique/acces` |
| Genjutsu, Bukijutsu, natures, Hôpital, Botanique, Scientifique, Forge | `art.html?p=<id>` (+ `genjutsu.html`) + `js/art.js` | `pages/<id>` (onglets) ; blocs admin seul : `admin/<id>` |
| Histoire (Monde ninja, Konoha, Suna) | `section.html?s=<id>` | `pages/<id>` (partie commune) + `villages/<konoha|suna>/pages/<id>` |

## Accès par village
- Runique : Konoha lit Commun + Konoha, Suna lit Commun + Suna (réglé dans `runique/acces`), l'admin lit tout.
- Histoire : chaque village ne lit que sa propre version de la partie « village ».
- Blocs admin (ex. toxine de chakra) : lisibles par l'admin seulement.

## Mettre à jour le contenu (admin)
1. Modifier le fichier voulu dans `prive/` (`*-contenu.js`, `lexique-donnees.js`, `histoire-contenu.js`).
2. Lancer `serveur-local.ps1`, se connecter en admin sur http://localhost:8080.
3. Ouvrir `prive/envoyer-lexique.html` (runique et pages à onglets) ou `prive/envoyer-histoire.html` (Histoire) et cliquer sur Envoyer.

Sur le site, l'admin peut aussi changer la catégorie des runes (Fuinjutsu) et écrire les pages d'Histoire (bouton « Modifier cette page »).

## Mots de passe
Console Firebase > Authentication > Utilisateurs > ⋮ > Réinitialiser le mot de passe.
