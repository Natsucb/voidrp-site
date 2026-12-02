/* Liste des boutons du menu.
   Pour ajouter une section : copier une ligne et changer id, nom, kanji, couleur, description.
   « page » : fichier dédié quand la section est prête ; sans page, le bouton ouvre
   section.html?s=<id> (page « à compléter »). */
const VOIDRP_GROUPES = [
  { titre: 'Arts ninja', sections: [
    { id: 'fuinjutsu',  nom: 'Fuinjutsu',  kanji: '封', couleur: 'var(--red)', description: 'Le runique : les runes de ton village et l\'apprentissage des sceaux.', page: 'fuinjutsu.html' },
    { id: 'genjutsu',   nom: 'Genjutsu',   kanji: '幻', couleur: 'light-dark(#6b3fa0,#b892e6)', description: 'Les illusions, leurs voies, leurs règles et la façon de les briser.', page: 'genjutsu.html' },
    { id: 'bukijutsu',  nom: 'Bukijutsu',  kanji: '武', couleur: 'light-dark(#4a5560,#a9b4bf)', description: 'Les armes ninja, poisons, bombes, apprentissage et rolls.', page: 'art.html?p=bukijutsu' },
  ]},
  { titre: 'Natures de chakra', sections: [
    { id: 'katon',  nom: 'Katon · Feu',      kanji: '火', couleur: 'light-dark(#c7451b,#f2794d)', description: 'Apprendre la nature Feu : niveaux, exercices et entraînements.', page: 'art.html?p=katon' },
    { id: 'suiton', nom: 'Suiton · Eau',     kanji: '水', couleur: 'light-dark(#1f6aa8,#6fb0e6)', description: 'Apprendre la nature Eau : niveaux, exercices et entraînements.', page: 'art.html?p=suiton' },
    { id: 'futon',  nom: 'Fûton · Vent',     kanji: '風', couleur: 'light-dark(#2f8a78,#77d1bf)', description: 'Apprendre la nature Vent : niveaux, exercices et entraînements.', page: 'art.html?p=futon' },
    { id: 'doton',  nom: 'Doton · Terre',    kanji: '土', couleur: 'light-dark(#7a5a32,#c9a36f)', description: 'Apprendre la nature Terre : niveaux, exercices et entraînements.', page: 'art.html?p=doton' },
    { id: 'raiton', nom: 'Raiton · Foudre',  kanji: '雷', couleur: 'light-dark(#8a7a12,#e6d35a)', description: 'Apprendre la nature Foudre : niveaux, exercices et entraînements.', page: 'art.html?p=raiton' },
  ]},
  { titre: 'Métiers et lieux', sections: [
    { id: 'hopital',      nom: 'Hôpital',      kanji: '医', couleur: 'light-dark(#b8324a,#ee7c90)', description: 'Ninjutsu médical : techniques par rang, opérations et formation.', page: 'art.html?p=hopital' },
    { id: 'forge',        nom: 'Forge',        kanji: '鍛', couleur: 'light-dark(#8c4a1e,#e09a62)', description: 'Métaux, raffinage, composants, cours et scènes de l\'atelier.', page: 'art.html?p=forge' },
    { id: 'scientifique', nom: 'Scientifique', kanji: '科', couleur: 'var(--ind)', description: 'Le laboratoire : médicaments, pilules et poisons.', page: 'art.html?p=scientifique' },
    { id: 'botanique',    nom: 'Botanique',    kanji: '草', couleur: 'light-dark(#3b7a37,#86c97f)', description: 'Graines, récoltes, herbier et légendes des plantes.', page: 'art.html?p=botanique' },
  ]},
  // « parVillage » : la page a une partie commune + une partie propre au village du compte.
  { titre: 'Histoire', sections: [
    { id: 'monde',          nom: 'Monde ninja', kanji: '史', couleur: 'var(--silver)', description: 'Les grandes ères, les guerres et les pays du monde shinobi.', parVillage: true },
    { id: 'histoire-konoha', nom: 'Konoha',     kanji: '木', couleur: 'var(--konoha)', description: 'Le village caché de la Feuille, vu par ses habitants.', parVillage: true },
    { id: 'histoire-suna',   nom: 'Suna',       kanji: '砂', couleur: 'var(--suna)',   description: 'Le village caché du Sable, vu par ses habitants.', parVillage: true },
  ]},
];
const VOIDRP_SECTIONS = VOIDRP_GROUPES.flatMap(g => g.sections);
