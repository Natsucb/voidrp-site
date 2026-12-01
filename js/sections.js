/* Liste des boutons du menu.
   Pour ajouter une section : copier une ligne et changer id, nom, kanji, couleur, description.
   « page » : fichier dédié quand la section est prête ; sans page, le bouton ouvre
   section.html?s=<id> (page « à compléter »). */
const VOIDRP_GROUPES = [
  { titre: 'Arts ninja', sections: [
    { id: 'fuinjutsu',  nom: 'Fuinjutsu',  kanji: '封', couleur: 'var(--red)', description: 'Le runique : les runes de ton village et l\'apprentissage des sceaux.', page: 'fuinjutsu.html' },
    { id: 'genjutsu',   nom: 'Genjutsu',   kanji: '幻', couleur: 'light-dark(#6b3fa0,#b892e6)', description: 'Les illusions, leurs voies, leurs règles et la façon de les briser.', page: 'genjutsu.html' },
    { id: 'bukijutsu',  nom: 'Bukijutsu',  kanji: '武', couleur: 'light-dark(#4a5560,#a9b4bf)', description: 'Le maniement des armes.' },
  ]},
  { titre: 'Natures de chakra', sections: [
    { id: 'katon',  nom: 'Katon · Feu',      kanji: '火', couleur: 'light-dark(#c7451b,#f2794d)', description: 'Techniques de la nature Feu.' },
    { id: 'suiton', nom: 'Suiton · Eau',     kanji: '水', couleur: 'light-dark(#1f6aa8,#6fb0e6)', description: 'Techniques de la nature Eau.' },
    { id: 'futon',  nom: 'Fûton · Vent',     kanji: '風', couleur: 'light-dark(#2f8a78,#77d1bf)', description: 'Techniques de la nature Vent.' },
    { id: 'doton',  nom: 'Doton · Terre',    kanji: '土', couleur: 'light-dark(#7a5a32,#c9a36f)', description: 'Techniques de la nature Terre.' },
    { id: 'raiton', nom: 'Raiton · Foudre',  kanji: '雷', couleur: 'light-dark(#8a7a12,#e6d35a)', description: 'Techniques de la nature Foudre.' },
  ]},
  { titre: 'Métiers et lieux', sections: [
    { id: 'hopital',      nom: 'Hôpital',      kanji: '医', couleur: 'light-dark(#b8324a,#ee7c90)', description: 'Soins, médecine ninja et protocoles.' },
    { id: 'forge',        nom: 'Forge',        kanji: '鍛', couleur: 'light-dark(#8c4a1e,#e09a62)', description: 'Fabrication et réparation des armes.' },
    { id: 'scientifique', nom: 'Scientifique', kanji: '科', couleur: 'var(--ind)', description: 'Recherche, laboratoire et expériences.' },
    { id: 'botanique',    nom: 'Botanique',    kanji: '草', couleur: 'light-dark(#3b7a37,#86c97f)', description: 'Plantes, herbes médicinales et poisons.' },
  ]},
];
const VOIDRP_SECTIONS = VOIDRP_GROUPES.flatMap(g => g.sections);
