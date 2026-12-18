// Data definitions for the 17 named guild houses of the Grand-Place.
// Each house is defined by its real-world position, dimensions, architectural style,
// stone material, and distinctive emblem/sculpture.
//
// Layout (matching the real Grand-Place):
//   South frontage (z=+36, facing north): Town Hall + L'Étoile + Le Cygne
//   North frontage (z=-36, facing south): Broodhuis + 6 guild houses
//   West frontage (x=-55, facing east): 6 guild houses (nos. 1-7)
//   East frontage (x=+55, facing west): 3 guild houses (Maison des Ducs de Brabant)
//
// Stone materials reference keys in the materials library.
// Gable styles: 'gable' (triangular), 'stepped', 'bell', 'scroll', 'neck'

export const GUILD_HOUSES = {
  south: [
    {
      name: 'Guild House – L\'Étoile',
      x: -30, width: 13, height: 21, floors: 3,
      style: 'stepped', stone: 'gobertange', emblem: 'star',
      note: 'The Star. Everard \'t Serclaes memorial plaque on facade.',
    },
    {
      name: 'Guild House – Le Cygne',
      x: -44, width: 12, height: 23, floors: 4,
      style: 'bell', stone: 'gobertange', emblem: true, terrace: true, swan: true,
      note: 'The Swan. Sculptured swan above doorway. Brewers\' house.',
    },
  ],

  north: [
    {
      name: 'Guild House – Le Heaume',
      x: -27, width: 11, height: 20,
      style: 'gable', stone: 'euville', emblem: 'helmet',
      note: 'The Helmet.',
    },
    {
      name: 'Guild House – Le Paon',
      x: -38, width: 12, height: 22, floors: 3,
      style: 'neck', stone: 'paleStone', emblem: 'peacock',
      note: 'The Peacock. 18th-century neck gable (halsgevel).',
    },
    {
      name: 'Guild House – Sainte-Barbe',
      x: -48.5, width: 10, height: 19,
      style: 'stepped', stone: 'gobertange', saintStatue: true,
      note: 'Saint Barbara. St Barbara niche statue.',
    },
    {
      name: 'Guild House – Le Cerf',
      x: 23.5, width: 11, height: 21,
      style: 'stepped', stone: 'warmStone', emblem: 'stag',
      note: 'The Stag.',
    },
    {
      name: 'Guild House – L\'Ange',
      x: 34, width: 11, height: 23, floors: 4,
      style: 'scroll', stone: 'plaster', emblem: 'angel',
      note: 'The Angel.',
    },
    {
      name: 'Guild House – La Chaloupe d\'Or',
      x: 46.5, width: 11, height: 24,
      style: 'bell', stone: 'euville', emblem: 'boat', terrace: true,
      note: 'The Golden Boat.',
    },
  ],

  west: [
    {
      name: 'Guild House – Le Roy d\'Espagne',
      x: 23, width: 8.5, height: 24, floors: 4,
      style: 'bell', stone: 'plaster', emblem: 'vane',
      balustradeStatues: true, terrace: true, medallions: true, pilasters: true,
      note: 'The King of Spain. Roman emperor medallions, St Aubert bust. Bakers\' house.',
    },
    {
      name: 'Guild House – La Brouette',
      x: 13.5, width: 8.5, height: 20,
      style: 'stepped', stone: 'plaster', brouette: true, pilasters: true,
      note: 'The Wheelbarrow. St Giles in gable niche, Anno 1697 cartouches. Tallow chandlers\'.',
    },
    {
      name: 'Guild House – Le Sac',
      x: 4, width: 8.5, height: 22,
      style: 'gable', stone: 'warmStone', guildTools: true, garlands: true,
      note: 'The Bag. Carpenter tool cartouches, globe-compass finial. Carpenters\' house.',
    },
    {
      name: 'Guild House – La Louve',
      x: -5.5, width: 8.5, height: 23, floors: 3,
      style: 'scroll', stone: 'ochre', emblem: true, terrace: true, louve: true,
      note: 'The She-Wolf. Romulus and Remus relief, Apollo pediment. Archers\' house.',
    },
    {
      name: 'Guild House – Le Cornet',
      x: -15, width: 8.5, height: 21,
      style: 'scroll', stone: 'ochre', emblem: 'horse', cornet: true,
      note: 'The Horn. Gilded horn and anchor of the boatmen. Boatmen\' house.',
    },
    {
      name: 'Guild House – Le Renard',
      x: -24.5, width: 8.5, height: 20,
      style: 'gable', stone: 'warmStone', continents: true, caryatids: true,
      note: 'The Fox. Justice with four continents, St Nicholas, fox sign. Haberdashers\'.',
    },
  ],

  east: [
    {
      name: 'Guild House – L\'Arbre d\'Or',
      x: -18, width: 15, height: 22,
      style: 'stepped', stone: 'ochre', terrace: true,
      equestrian: true, dukeBusts: true, emblem: 'barley',
      note: 'The Golden Tree. Equestrian statue of Charles of Lorraine on roof. Brewers\'.',
    },
    {
      name: 'Guild House – La Rose',
      x: 1, width: 16, height: 24,
      style: 'bell', stone: 'paleStone', emblem: 'rose',
      dukeBusts: true, abundance: true,
      note: 'The Rose. Abundance allegory. Part of Maison des Ducs de Brabant.',
    },
    {
      name: 'Guild House – Le Mont Thabor',
      x: 20, width: 15, height: 20,
      style: 'gable', stone: 'paleStone', terrace: true, dukeBusts: true,
      emblem: 'flags', blueStone: true, stoneVase: true,
      note: 'Mount Thabor. Blue-stone croisillons. Part of Maison des Ducs de Brabant.',
    },
  ],
};

// Frontage transforms: position and rotation for each side of the square.
// The square is 110m (E-W) x 68m (N-S). Facades face inward toward the center.
export const FRONTAGES = {
  south: { position: [0, 0, 36], rotation: Math.PI, name: 'South frontage' },
  north: { position: [0, 0, -36], rotation: 0, name: 'North frontage' },
  west: { position: [-55, 0, 0], rotation: Math.PI / 2, name: 'West frontage' },
  east: { position: [55, 0, 0], rotation: -Math.PI / 2, name: 'East frontage' },
};

// The seven street entrances to the Grand-Place, each with a bronze UNESCO plaque.
export const STREET_ENTRANCES = [
  { frontage: 'west', x: 30, street: 'Rue au Beurre' },
  { frontage: 'west', x: -31, street: 'Rue de la Tête d\'or' },
  { frontage: 'south', x: -17, street: 'Rue des Chapeliers' },
  { frontage: 'south', x: -52.5, street: 'Rue Charles Buls' },
  { frontage: 'east', x: 30, street: 'Rue de la Colline' },
  { frontage: 'east', x: -30, street: 'Rue d\'Arenberg' },
  { frontage: 'north', x: 17, street: 'Rue Chair et Pain' },
];
