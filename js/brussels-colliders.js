// Pure world-frame collider definitions for the Brussels landmark models.
// Coordinates and dimensions are metres in each landmark's local frame.

/** Return the two side wings of a retaining wall with a clear central passage. */
export function splitMontDesArtsWall(width, opening = 18) {
  if (!Number.isFinite(width) || !Number.isFinite(opening) || width <= opening || opening <= 0) {
    throw new RangeError('Wall width must exceed a positive central opening');
  }
  const halfWidth = (width - opening) / 4;
  const centre = (width + opening) / 4;
  return [-1, 1].map(side => ({ x: side * centre, halfWidth }));
}

const palaisDeJustice = [
  // The four occupied courthouse ranges and the central hall; the courtyards remain open.
  // Plan 160 x 150 m on a 186 x 177 m podium (local +Z = north toward Place Poelaert,
  // local +X = west toward rue des Minimes).
  { name: 'rear range', x: 0, z: -66.5, hx: 80, hz: 8.5, maxY: 33 },
  // Split the entrance-facing range around the broad principal stair and portico.
  { name: 'entrance range west wing', x: -57, z: 66.5, hx: 23, hz: 8.5, maxY: 33 },
  { name: 'entrance range east wing', x: 57, z: 66.5, hx: 23, hz: 8.5, maxY: 33 },
  // Mansard roof cap strips only (the flat zinc roofs elsewhere top out at 34.2; the strips
  // reach 37.8), so _roofUnder is not held above the flat roofs.
  { name: 'north mansard roof strip', x: 0, z: 61.5, hx: 76, hz: 4.3, maxY: 37.8 },
  { name: 'south mansard roof strip', x: 0, z: -61.5, hx: 76, hz: 4.3, maxY: 37.8 },
  { name: 'west range', x: 71.5, z: 0, hx: 8.5, hz: 58, maxY: 33 },
  { name: 'east range', x: -71.5, z: 0, hx: 8.5, hz: 58, maxY: 33 },
  { name: 'central hall', x: 0, z: 0, hx: 28, hz: 11, maxY: 48 },
  { name: 'dome drum', x: 0, z: 0, hx: 20, hz: 20, maxY: 122 },
  // The four corner pavilions with their hipped roofs (top ~47.3 m).
  { name: 'corner pavilion', x: -66, z: 64, hx: 14, hz: 15, maxY: 48 },
  { name: 'corner pavilion', x: 66, z: 64, hx: 14, hz: 15, maxY: 48 },
  { name: 'corner pavilion', x: -66, z: -61.5, hx: 14, hz: 13.5, maxY: 48 },
  { name: 'corner pavilion', x: 66, z: -61.5, hx: 14, hz: 13.5, maxY: 48 },
  // Podium retaining edges. The north edge is split around the principal stair corridor.
  { name: 'west podium edge', x: 93, z: 0, hx: 0.9, hz: 88.5, maxY: 1.2 },
  { name: 'east podium edge', x: -93, z: 0, hx: 0.9, hz: 88.5, maxY: 1.2 },
  { name: 'south podium edge', x: 0, z: -88.5, hx: 93, hz: 0.9, maxY: 1.2 },
  // North retaining wall wings: aligned with the rendered wall (x 38..93 / -93..-38, z 88.5..91.5),
  // leaving the 76 m-wide central stair corridor open.
  { name: 'north wall west wing', x: -65.5, z: 90, hx: 27.5, hz: 1.5, maxY: 2.5 },
  { name: 'north wall east wing', x: 65.5, z: 90, hx: 27.5, hz: 1.5, maxY: 2.5 },
  // Cour d'honneur wrought-iron grille at the stair head (z=93.5), with a traversable
  // central gate (|x| < 8) aligned with the stair corridor.
  { name: 'cour d\'honneur grille west run', x: -22.5, z: 93.5, hx: 14.5, hz: 0.3, maxY: 2.6 },
  { name: 'cour d\'honneur grille east run', x: 22.5, z: 93.5, hx: 14.5, hz: 0.3, maxY: 2.6 },
  // Twin Poelaert lift shafts on the esplanade west edge (maxY = roof cap top 14.6).
  { name: 'ascenseur Place Poelaert shaft north', x: 88, z: 118, hx: 2.2, hz: 2.2, maxY: 14.6 },
  { name: 'ascenseur Place Poelaert shaft south', x: 88, z: 124, hx: 2.2, hz: 2.2, maxY: 14.6 },
  // Surrounding buildings of the place: Mérode-Westerloo hôtel (east side) and the former
  // hôtel La Régence (north side toward rue de la Régence).
  // Hipped roofs slope from peak to eaves, so landing bounds are concentric rings whose maxY
  // follows the cone slope (roof height at each ring's outer edge), not the peak across all.
  // Mérode cone: peak 32, eaves 25, R 15.5. La Régence cone: peak 30.2, eaves 22.2, R 14.
  { name: 'hôtel de Mérode-Westerloo roof r15.5', x: -88, z: 138, hx: 15.5, hz: 17, maxY: 25 },
  { name: 'hôtel de Mérode-Westerloo roof r12', x: -88, z: 138, hx: 12, hz: 13, maxY: 26.58 },
  { name: 'hôtel de Mérode-Westerloo roof r8.5', x: -88, z: 138, hx: 8.5, hz: 9.5, maxY: 28.19 },
  { name: 'hôtel de Mérode-Westerloo roof r5', x: -88, z: 138, hx: 5, hz: 6, maxY: 29.74 },
  { name: 'hôtel de Mérode-Westerloo roof r2', x: -88, z: 138, hx: 2, hz: 2.5, maxY: 31.1 },
  { name: 'ancien hôtel La Régence roof r14', x: -30, z: 172, hx: 18, hz: 14, maxY: 22.2 },
  { name: 'ancien hôtel La Régence roof r10.5', x: -30, z: 172, hx: 10.5, hz: 10.5, maxY: 24.2 },
  { name: 'ancien hôtel La Régence roof r7', x: -30, z: 172, hx: 7, hz: 7, maxY: 26.2 },
  { name: 'ancien hôtel La Régence roof r3.5', x: -30, z: 172, hx: 3.5, hz: 3.5, maxY: 28.2 },
  { name: 'ancien hôtel La Régence roof r1', x: -30, z: 172, hx: 1, hz: 1, maxY: 29.77 }
];
// Narrow landing bounds for the mansard dormer pediments (they reach 41.2 m).
for (let x = -66; x <= 66; x += 12) for (const z of [61.5, -61.5]) {
  palaisDeJustice.push({ name: 'mansard dormer pediment', x, z, hx: 1.2, hz: 0.9, maxY: 41.2 });
}
// Belvedere balustrade on the esplanade west/north edges (railing around the lift-shaft gap).
palaisDeJustice.push({ name: 'belvedere rail west north run', x: 88.5, z: 146, hx: 0.4, hz: 16, maxY: 1.7 });
palaisDeJustice.push({ name: 'belvedere rail west south run', x: 88.5, z: 110, hx: 0.4, hz: 4, maxY: 1.7 });
palaisDeJustice.push({ name: 'belvedere rail north run', x: 73.5, z: 161.8, hx: 15.5, hz: 0.4, maxY: 1.7 });
palaisDeJustice.push({ name: 'belvedere rail corner', x: 88.5, z: 161.8, hx: 0.5, hz: 0.5, maxY: 1.7 });

const montDesArts = [
  // Underground garage perimeter only; do not fill the garden deck with one solid collider.
  { name: 'garage west wall', x: -56.5, z: 0, hx: 0.75, hz: 66, maxY: 0.1 },
  { name: 'garage east wall', x: 56.5, z: 0, hx: 0.75, hz: 66, maxY: 0.1 },
  { name: 'garage upper wall', x: 0, z: 66.5, hx: 56, hz: 0.75, maxY: 0.1 },
  { name: 'garage lower wall', x: 0, z: -66.5, hx: 56, hz: 0.75, maxY: 0.1 },
  // Each terrace retaining wall and coping is represented by a matching wing pair,
  // leaving an 18 m central stair corridor. Bounds include the wider, taller coping.
  ...Array.from({ length: 8 }, (_, i) => {
    const width = 78 - Math.max(0, i - 5) * 2.5;
    const copingWidth = width + 2.5;
    const y = 1.1 + (7 - i) * 1.65;
    const z = 43 - i * 12.2 - 12.5 / 2;
    return splitMontDesArtsWall(copingWidth).map(({ x, halfWidth }, wing) => ({
      name: `terrace ${i + 1} retaining wall and coping ${wing === 0 ? 'west' : 'east'}`,
      x, z, hx: halfWidth, hz: 0.7, maxY: y + 0.48
    }));
  }).flat(),
  // Opaque cultural-building masses. The carillon passage itself stays open between its piers.
  { name: 'KBR Albertina', x: 66, z: 10, hx: 18, hz: 11.5, maxY: 26 },
  { name: 'BOZAR wing', x: -65, z: 8, hx: 15.5, hz: 11, maxY: 21 },
  { name: 'SQUARE congress volume', x: -70, z: -49, hx: 14.5, hz: 12.5, maxY: 16.5 },
  { name: 'carillon west pier', x: -17, z: -67, hx: 2, hz: 4, maxY: 13 },
  { name: 'carillon east pier', x: 17, z: -67, hx: 2, hz: 4, maxY: 13 }
];

// Palais de la Bourse (Beurspaleis), Greek-cross plan on a high blue-stone socle.
// Local +Z = main facade toward the Place de la Bourse (bearing ~306 deg); the monumental
// stair corridor stays open on the front edge (z = 41) for x in [-13, 13].
const bourse = [
  // High socle retaining edges; the front edge is split around the central stair.
  { name: 'west socle edge', x: -53, z: 0, hx: 0.9, hz: 41, maxY: 5 },
  { name: 'east socle edge', x: 53, z: 0, hx: 0.9, hz: 41, maxY: 5 },
  { name: 'rear socle edge', x: 0, z: -41, hx: 53, hz: 0.9, maxY: 5 },
  { name: 'front socle edge west wing', x: -33, z: 41, hx: 20, hz: 0.9, maxY: 5 },
  { name: 'front socle edge east wing', x: 33, z: 41, hx: 20, hz: 0.9, maxY: 5 },
  // Peristyle cella wall behind the eight Corinthian columns.
  { name: 'cella wall', x: 0, z: 28, hx: 50, hz: 2, maxY: 24 },
  // The eight peristyle columns.
  ...[-18, -12.86, -7.71, -2.57, 2.57, 7.71, 12.86, 18].map((x, i) => ({ name: 'peristyle column ' + (i + 1), x, z: 36, hx: 1.0, hz: 1.0, maxY: 21 })),
  // Greek-cross arms and the four corner pavilions (plan ~106 x 82 m).
  { name: 'front arm', x: 0, z: 31, hx: 17, hz: 10, maxY: 26 },
  { name: 'rear arm', x: 0, z: -31, hx: 17, hz: 10, maxY: 26 },
  { name: 'west arm', x: -42, z: 0, hx: 11, hz: 17, maxY: 26 },
  { name: 'east arm', x: 42, z: 0, hx: 11, hz: 17, maxY: 26 },
  { name: 'NW corner pavilion', x: -42, z: 31, hx: 11, hz: 10, maxY: 26 },
  { name: 'NE corner pavilion', x: 42, z: 31, hx: 11, hz: 10, maxY: 26 },
  { name: 'SW corner pavilion', x: -42, z: -31, hx: 11, hz: 10, maxY: 26 },
  { name: 'SE corner pavilion', x: 42, z: -31, hx: 11, hz: 10, maxY: 26 },
  // Dome drum and glazed cupola on the four piers.
  { name: 'dome drum', x: 0, z: 0, hx: 13, hz: 13, maxY: 57 },
  // The two stair-flanking lions on their pedestals on the square.
  { name: 'bull lion pedestal', x: -14, z: 44, hx: 1.8, hz: 1.8, maxY: 3.2 },
  { name: 'bear lion pedestal', x: 14, z: 44, hx: 1.8, hz: 1.8, maxY: 3.2 }
];

// Place de la Bourse surroundings: the 1949 corner tower (E. De Heu, replacing the Grands
// Magasins de la Bourse burned in 1948) and the two 1884-85 eclectic apartment blocks opposite
// the palace; the square and Boulevard Anspach stay open.
const bourseSurroundings = [
  { name: '1949 corner tower (rue Paul Devaux corner)', x: -62, z: 96, hx: 12, hz: 12, maxY: 42 },
  { name: '1884-85 apartment block west', x: -30, z: 108, hx: 26, hz: 9, maxY: 24 },
  { name: '1884-85 apartment block east', x: 30, z: 108, hx: 26, hz: 9, maxY: 24 },
  { name: 'Orts fountain', x: -52, z: 78, hx: 1.2, hz: 1.2, maxY: 2.4 },
  { name: 'Auguste Orts monument', x: -48, z: 72, hx: 1.5, hz: 1.5, maxY: 5 },
  // Round 220: the three Bourse/Beurs premetro surface accesses (6, 7, 8).
  { name: 'premetro access 7 kiosk', x: -52, z: 103, hx: 2.0, hz: 2.0, maxY: 3.2 },
  { name: 'premetro access 8 kiosk', x: -40, z: 103, hx: 2.0, hz: 2.0, maxY: 3.2 },
  { name: 'premetro access 6 kiosk', x: 18, z: 100, hx: 2.0, hz: 2.0, maxY: 3.2 },
  // Round 260: the Ancienne Belgique concert hall and the Cafe de la Bourse blocks.
  { name: 'Ancienne Belgique block', x: -34, z: 142, hx: 13, hz: 8, maxY: 27 },
  { name: 'Cafe de la Bourse no. 78', x: 34, z: 130, hx: 15, hz: 8, maxY: 25 }
];

// Gare du Nord (1938-1956, Saintenoy & Saintenoy / Hendrickx-Van den Bosch), Rue du Progres 80.
// Local frame: +Z = main west facade toward the forecourt / rue du Progres (bearing 270 deg);
// +X = south, where the 51 m clock tower stands. The passenger building is 210 m long (x) by
// 22 m deep (z), west of the twelve raised tracks; the track bed runs z in [-118, -24] and the
// three yellow-ceramic under-track corridors stay open at x in [-63, -57], [-3, 3], [57, 63].
const gareDuNord = [
  // Passenger hall, split around the 20 m-wide central entrance corridor from the forecourt.
  { name: 'station hall north range', x: -57.5, z: -11, hx: 47.5, hz: 11, maxY: 24 },
  { name: 'station hall south range', x: 57.5, z: -11, hx: 47.5, hz: 11, maxY: 24 },
  // Ten-storey clock tower at the south end (51 m, Train World).
  { name: 'clock tower', x: 98, z: -11, hx: 6.5, hz: 6.5, maxY: 51 },
  // Two-storey salon-royal pavilion at the north end (PSS BE-21015-75665).
  { name: 'salon royal pavilion north', x: -98, z: -8, hx: 7, hz: 8, maxY: 12 },
  // Raised track bed / embankment (12 tracks, 7 platforms of 305 m), split around the three
  // under-track corridors (central departures corridor at x=0, lateral arrivals at x=+-60).
  { name: 'track bed segment 1', x: -107.75, z: -71, hx: 44.75, hz: 47, maxY: 8 },
  { name: 'track bed segment 2', x: -30, z: -71, hx: 27, hz: 47, maxY: 8 },
  { name: 'track bed segment 3', x: 30, z: -71, hx: 27, hz: 47, maxY: 8 },
  { name: 'track bed segment 4', x: 107.75, z: -71, hx: 44.75, hz: 47, maxY: 8 }
];

// Gare du Nord surroundings: the retaining wall of the raised tracks along rue d'Aerschot
// (brick panels in chamfered blue-stone frames), the forecourt edge toward rue du Progres,
// and the Place du Nord 'Au Solstice' sculpture pedestal (Paul Jouret, 2001). The forecourt,
// tram stop and bus bays stay open.
const gareDuNordSurroundings = [
  { name: 'rue d\'Aerschot retaining wall', x: 0, z: -121, hx: 155, hz: 1.5, maxY: 8 },
  { name: 'rue du Progres retaining edge', x: 0, z: 34, hx: 120, hz: 1.2, maxY: 2 },
  { name: 'Au Solstice sculpture pedestal', x: 20, z: 44, hx: 1.6, hz: 1.6, maxY: 1.2 }
];

// Parc du Cinquantenaire arcade (Charles Girault, 1905). Local +X = north, local +Z = east:
// the triple arch spans north-south, and the avenue de Tervueren axis runs through the central
// bay, so the three arch openings (central bay x -6.6..6.6) must stay open.
const cinquantenaire = [
  // The four massive piers of the triple arch (60 m wide arcade, three equal 14.67 m bays;
  // piers at x = ±28 outer / ±9.333 inner). The central bay |x| < 7.333 stays open.
  { name: 'arcade north outer pier', x: -28, z: 0, hx: 2.5, hz: 4.5, maxY: 26 },
  { name: 'arcade north inner pier', x: -9.333, z: 0, hx: 2.0, hz: 4.5, maxY: 26 },
  { name: 'arcade south inner pier', x: 9.333, z: 0, hx: 2.0, hz: 4.5, maxY: 26 },
  { name: 'arcade south outer pier', x: 28, z: 0, hx: 2.5, hz: 4.5, maxY: 26 },
  // The U-shaped complex east of the arcade (Tervueren side): Bordiau pavilions at the
  // hemicycle ends and the great halls running east along the north/south of the park.
  { name: 'north Bordiau hall', x: 140, z: 196, hx: 34, hz: 95, maxY: 30 },
  { name: 'south museum pavilion', x: -140, z: 196, hx: 34, hz: 110, maxY: 34 },
  { name: 'north museum wing', x: 116, z: 51, hx: 30, hz: 30, maxY: 24 },
  { name: 'south museum wing', x: -116, z: 51, hx: 30, hz: 30, maxY: 24 },
  // Girault's 1908 portico in front of the north pavilion (cannons on its pedestals).
  { name: 'north pavilion portico (Girault 1908)', x: 82, z: 51, hx: 17, hz: 16, maxY: 26 },
  // The 1910 link buildings between halls and colonnade.
  { name: '1910 link building north', x: 118, z: 86, hx: 12, hz: 17, maxY: 14 },
  { name: '1910 link building south', x: -118, z: 86, hx: 12, hz: 17, maxY: 14 },
  // IRPA laboratories and library (1962) on the avenue de la Renaissance side.
  { name: 'IRPA building 1962', x: 380, z: -272, hx: 17, hz: 32, maxY: 28 }
];

// Esplanade, park grounds and north-west corner pavilions (Great Mosque, Horta pavilion,
// Pioneers in Congo monument) — added round by round.
const cinquantenaireSurroundings = [
  { name: 'Great Mosque (Oriental Pavilion 1897)', x: 272, z: -339, hx: 12, hz: 10, maxY: 20 },
  { name: 'Great Mosque minaret', x: 286, z: -351, hx: 2.6, hz: 2.6, maxY: 44 },
  { name: 'Horta Pavilion of Human Passions', x: 300, z: -300, hx: 9, hz: 7, maxY: 11 },
  { name: 'Congo monument curved wall', x: 315, z: -210, hx: 17, hz: 5, maxY: 11 },
  { name: 'Congo monument basin rim', x: 315, z: -210, hx: 16.5, hz: 16.5, maxY: 1.2 },
  { name: 'East great fountain basin rim', x: 49, z: 252, hx: 27, hz: 27, maxY: 1.2 },
  { name: 'Retired people pavilion 1950s', x: 270, z: 70, hx: 5, hz: 4, maxY: 5 },
  { name: 'Merode metro kiosk', x: -20, z: 316, hx: 5, hz: 5, maxY: 4 },
  // Park statuary pedestals.
  { name: 'Le Faucheur pedestal', x: -40, z: -180, hx: 1.4, hz: 1.4, maxY: 5 },
  { name: 'Les Bâtisseurs de villes pedestal', x: 40, z: -150, hx: 1.4, hz: 1.4, maxY: 5 },
  { name: 'Le dogue d Ulm pedestal', x: -60, z: 40, hx: 1.4, hz: 1.4, maxY: 5 },
  { name: 'Tour Beyaert pedestal', x: 180, z: -60, hx: 1.4, hz: 1.4, maxY: 5 },
  { name: 'Monument Albert Thys pedestal', x: 220, z: -100, hx: 1.4, hz: 1.4, maxY: 5 },
  // Rounds 105-112: western entrance pedestal row, Tour Beyaert tower, Congo monument estrade.
  { name: 'Western entrance pedestal row (Bordiau 1902, six bluestone pedestals)', x: 0, z: -276, hx: 27, hz: 2.5, maxY: 5 },
  { name: 'Tour Beyaert tower (Tour de Tournai, 1880)', x: -290, z: 170, hx: 4.5, hz: 4.5, maxY: 19 },
  { name: 'Congo monument estrade (three steps)', x: 315, z: -208, hx: 19, hz: 11, maxY: 1.2 },
  // Rounds 113-120: mosque rotunda drum + annexes, Horta pavilion enclosure.
  { name: 'Great Mosque rotunda drum (16 pans, 38 m)', x: 272, z: -339, hx: 20.5, hz: 20.5, maxY: 9 },
  { name: 'Mosque entrance pavilion + vestibule annexes', x: 251, z: -341, hx: 7, hz: 6, maxY: 7 },
  { name: 'Mosque Sobieski annex museum', x: 294, z: -331, hx: 5.5, hz: 4.5, maxY: 8 },
  { name: 'Horta pavilion enclosure wall', x: 300, z: -300, hx: 16, hz: 12.5, maxY: 3 },
  // Rounds 121-128: playground equipment, Merode metro accesses.
  { name: 'Children playground equipment (swing/slide/spring rider)', x: 250, z: 90, hx: 18, hz: 12, maxY: 4 },
  { name: 'Merode metro accesses 1+4 kiosks (west, facing Porte de Tervueren)', x: -7, z: 306, hx: 6, hz: 2.5, maxY: 3.5 },
  { name: 'Merode metro accesses 2+8 kiosks (north side, rue des Tongres)', x: 24, z: 316, hx: 7, hz: 2.5, maxY: 3.5 },
  { name: 'Merode metro access 3 kiosk (avenue des Celtes corner)', x: -30, z: 326, hx: 2.5, hz: 2.5, maxY: 3.5 },
  { name: 'Merode metro access 7 kiosk (square Princesse Jean de Merode)', x: -48, z: 332, hx: 2.5, hz: 2.5, maxY: 3.5 },
  // Rounds 161-168: aviation memorial, Thys monument, park pavilions.
  { name: 'Memorial de l Aviation militaire (Rahir 2000)', x: 90, z: 82, hx: 12, hz: 4, maxY: 5.5 },
  { name: 'Monument General Thys (1926)', x: 220, z: -100, hx: 2.5, hz: 2.5, maxY: 8 },
  { name: 'Pavillon africain', x: 260, z: -40, hx: 3.5, hz: 3.5, maxY: 8 },
  { name: 'Pavillon de gardien', x: 280, z: -20, hx: 3.5, hz: 3.5, maxY: 8 },
  // Rounds 209-216: outer western entrance pedestals flanking the rue de la Loi gate (the
  // central gate passage between them stays open).
  { name: 'Outer entrance pedestal west (rue de la Loi gate)', x: -32, z: -284, hx: 1.6, hz: 1.6, maxY: 5 },
  { name: 'Outer entrance pedestal east (rue de la Loi gate)', x: 32, z: -284, hx: 1.6, hz: 1.6, maxY: 5 },
  // Rounds 217-224: mosque plot perimeter wall (6 m gate kept open on the east run).
  { name: 'Mosque plot perimeter wall north', x: 272, z: -359.8, hx: 28.5, hz: 0.4, maxY: 1.2 },
  { name: 'Mosque plot perimeter wall south', x: 272, z: -318.2, hx: 28.5, hz: 0.4, maxY: 1.2 },
  { name: 'Mosque plot perimeter wall west', x: 243.5, z: -339, hx: 0.4, hz: 20.8, maxY: 1.2 },
  { name: 'Mosque plot perimeter wall east run north of gate', x: 300.5, z: -350.9, hx: 0.4, hz: 8.9, maxY: 1.2 },
  { name: 'Mosque plot perimeter wall east run south of gate', x: 300.5, z: -327.1, hx: 0.4, hz: 8.9, maxY: 1.2 }
];

// The Schuman roundabout and the EU buildings west of the park — its own landmark so its
// bounding-box exclusion zone stays over the roundabout block (Codex finding #4741529293).
// Local frame: anchored at the roundabout (50.8424, 4.3839), rotation.y = PI/2 (+X = north).
const schumanQuarter = [
  { name: 'Schuman roundabout central island + Schuman bust', x: 0, z: 0, hx: 14, hz: 14, maxY: 4 },
  { name: 'Schuman metro kiosk', x: 0, z: 14, hx: 4, hz: 4, maxY: 4 },
  { name: 'Berlaymont star building (EC HQ)', x: 228, z: 43, hx: 54, hz: 54, maxY: 106 },
  { name: 'Europa building (former Résidence Palace)', x: -142, z: 113, hx: 75, hz: 13, maxY: 36 },
  { name: 'Europa glass extension 2016', x: -142, z: 149, hx: 20, hz: 20, maxY: 42 },
  { name: 'Justus Lipsius building', x: -158, z: 92, hx: 65, hz: 11, maxY: 46 },
  { name: 'Lex building', x: -210, z: 134, hx: 30, hz: 10, maxY: 32 },
  { name: 'Charlemagne building (170 rue de la Loi)', x: 60, z: -96, hx: 45, hz: 12, maxY: 48 }
];

// Grand-Place: Town Hall (south), Broodhuis (north), and guild houses on all four sides.
// Local frame: origin at square centre, +X east, +Z south. Square is 110m (E-W) x 68m (N-S).
const grandPlace = [
  // Town Hall — south side, spans x=-24 to x=+20, depth ~14m, tower at x=-8.5
  { name: 'Town Hall east wing', x: 12, z: 36 - 7, hx: 7.5, hz: 7, maxY: 30 },
  { name: 'Town Hall west wing', x: -20, z: 36 - 7, hx: 16, hz: 7, maxY: 30 },
  { name: 'Town Hall tower', x: -8.5, z: 36 - 2.5, hx: 4.5, hz: 4.5, maxY: 96 },
  // Broodhuis — north side, 31m wide, 13m deep, tower 38.49m
  { name: 'Broodhuis main block', x: 0, z: -36 + 6.5, hx: 15.5, hz: 6.5, maxY: 24 },
  { name: 'Broodhuis tower', x: 0, z: -36 + 3, hx: 3, hz: 3, maxY: 46 },
  // South frontage guild houses (L'Étoile, Le Cygne)
  { name: 'Guild house L Étoile', x: -30, z: 36 - 5.5, hx: 6.5, hz: 5.5, maxY: 26 },
  { name: 'Guild house Le Cygne', x: -44, z: 36 - 5.5, hx: 6, hz: 5.5, maxY: 28 },
  // North frontage guild houses
  { name: 'Guild house Le Heaume', x: -27, z: -36 + 5.5, hx: 5.5, hz: 5.5, maxY: 25 },
  { name: 'Guild house Le Paon', x: -38, z: -36 + 5.5, hx: 6, hz: 5.5, maxY: 27 },
  { name: 'Guild house Sainte-Barbe', x: -48.5, z: -36 + 5.5, hx: 5, hz: 5.5, maxY: 24 },
  { name: 'Guild house Le Cerf', x: 23.5, z: -36 + 5.5, hx: 5.5, hz: 5.5, maxY: 26 },
  { name: 'Guild house L Ange', x: 34, z: -36 + 5.5, hx: 5.5, hz: 5.5, maxY: 28 },
  { name: 'Guild house La Chaloupe d Or', x: 46.5, z: -36 + 5.5, hx: 5.5, hz: 5.5, maxY: 29 },
  // West frontage guild houses (rotated 90°, so hx/hz are in world frame)
  { name: 'Guild house Le Roy d Espagne', x: -55 + 5.5, z: -23, hx: 5.5, hz: 4.25, maxY: 29 },
  { name: 'Guild house La Brouette', x: -55 + 5.5, z: -13.5, hx: 5.5, hz: 4.25, maxY: 25 },
  { name: 'Guild house Le Sac', x: -55 + 5.5, z: -4, hx: 5.5, hz: 4.25, maxY: 27 },
  { name: 'Guild house La Louve', x: -55 + 5.5, z: 5.5, hx: 5.5, hz: 4.25, maxY: 28 },
  { name: 'Guild house Le Cornet', x: -55 + 5.5, z: 15, hx: 5.5, hz: 4.25, maxY: 26 },
  { name: 'Guild house Le Renard', x: -55 + 5.5, z: 24.5, hx: 5.5, hz: 4.25, maxY: 25 },
  // East frontage guild houses (Maison des Ducs de Brabant)
  { name: 'Guild house L Arbre d Or', x: 55 - 5.5, z: 18, hx: 5.5, hz: 7.5, maxY: 27 },
  { name: 'Guild house La Rose', x: 55 - 5.5, z: -1, hx: 5.5, hz: 8, maxY: 29 },
  { name: 'Guild house Le Mont Thabor', x: 55 - 5.5, z: -20, hx: 5.5, hz: 7.5, maxY: 25 },
];

// Royal Palace: north facade ~160m wide, wings at ±44, pavilions at ±76, central corps with dome.
// Local frame: origin at palace centre, +X along facade, +Z toward Place des Palais (north).
// rotation.y = PI means local +Z maps to world -Z (facing the park).
const royalPalace = [
  // West wing (52m wide, 19m deep, 20.5m high + mansard)
  { name: 'Palace west wing', x: -44, z: -1.5, hx: 26, hz: 9.5, maxY: 25 },
  // East wing
  { name: 'Palace east wing', x: 44, z: -1.5, hx: 26, hz: 9.5, maxY: 25 },
  // West terminal pavilion
  { name: 'Palace west pavilion', x: -76, z: -1, hx: 4, hz: 10.5, maxY: 27 },
  // East terminal pavilion
  { name: 'Palace east pavilion', x: 76, z: -1, hx: 4, hz: 10.5, maxY: 27 },
  // Central corps de logis (34m wide, 22m deep, 24m high)
  { name: 'Palace central corps', x: 0, z: -1, hx: 17, hz: 11, maxY: 28 },
  // Dome drum
  { name: 'Palace dome', x: 0, z: -1, hx: 9, hz: 9, maxY: 46 },
  // Rear west wing (Cour d'honneur)
  { name: 'Palace rear west wing', x: -45, z: -33, hx: 6, hz: 21, maxY: 22 },
  // Rear east wing
  { name: 'Palace rear east wing', x: 45, z: -33, hx: 6, hz: 21, maxY: 22 },
  // Rear range closing the Cour d'honneur
  { name: 'Palace rear range', x: 0, z: -54, hx: 51, hz: 6, maxY: 22 },
  // South avant-corps (Throne Room)
  { name: 'Palace south avant-corps', x: 0, z: -60, hx: 13, hz: 3.5, maxY: 24 },
];

// Palace surroundings: Academy Palace (east), BELvue (west), Palace of the Nation (north across park).
const palaceSurroundings = [
  // Academy Palace — east end of Place des Palais
  { name: 'Academy Palace', x: -168, z: 36, hx: 32, hz: 15, maxY: 24 },
  // BELvue museum — west end
  { name: 'BELvue museum', x: 168, z: 36, hx: 18, hz: 14, maxY: 30 },
  // Palace of the Nation — across Brussels Park
  { name: 'Palace of Nation central', x: 0, z: 420, hx: 30, hz: 17, maxY: 28 },
  { name: 'Palace of Nation west wing', x: -70, z: 420, hx: 20, hz: 13, maxY: 20 },
  { name: 'Palace of Nation east wing', x: 70, z: 420, hx: 20, hz: 13, maxY: 20 },
  // Park bandstands
  { name: 'Park main bandstand', x: -46, z: 150, hx: 7, hz: 7, maxY: 8 },
  { name: 'Park Vauxhall bandstand', x: 46, z: 210, hx: 6, hz: 6, maxY: 8 },
  // Park pond rim
  { name: 'Park main pond', x: 0, z: 150, hx: 17, hz: 17, maxY: 1 },
  // Park octagonal basin
  { name: 'Park octagonal basin', x: 0, z: 262, hx: 14, hz: 14, maxY: 1 },
];

// Manneken Pis — small bronze statue in a blue-stone niche at Rue de l'Étuve / Rue du Chêne.
const mannekenPis = [
  { name: 'Manneken Pis niche', x: 0, z: -0.3, hx: 1.6, hz: 1.0, maxY: 5 },
  { name: 'Manneken Pis basin', x: 0, z: 0, hx: 1.3, hz: 1.3, maxY: 0.5 },
];

// Cathedral of St Michael and St Gudula — Gothic cathedral east of the Grand-Place.
const cathedral = [
  { name: 'Cathedral nave', x: 0, z: 0, hx: 35, hz: 15, maxY: 35 },
  { name: 'Cathedral north tower', x: -20, z: 20, hx: 8, hz: 8, maxY: 70 },
  { name: 'Cathedral south tower', x: 20, z: 20, hx: 8, hz: 8, maxY: 70 },
  { name: 'Cathedral choir', x: 0, z: -25, hx: 20, hz: 12, maxY: 30 },
];

// European Parliament — Espaces Léopold, east of the city centre.
const europeanParliament = [
  { name: 'European Parliament main building', x: 0, z: 0, hx: 60, hz: 40, maxY: 40 },
  { name: 'European Parliament tower', x: 0, z: 0, hx: 15, hz: 15, maxY: 80 },
];

// Koekelberg Basilica — National Basilica of the Sacred Heart, northwest of the centre.
const koekelbergBasilica = [
  { name: 'Koekelberg Basilica nave', x: 0, z: 0, hx: 45, hz: 25, maxY: 50 },
  { name: 'Koekelberg Basilica dome', x: 0, z: 0, hx: 20, hz: 20, maxY: 89 },
  { name: 'Koekelberg Basilica west tower', x: -35, z: 20, hx: 8, hz: 8, maxY: 65 },
  { name: 'Koekelberg Basilica east tower', x: 35, z: 20, hx: 8, hz: 8, maxY: 65 },
];

export const BRUSSELS_LANDMARK_COLLIDER_LAYOUT = Object.freeze({
  grandPlace: Object.freeze(grandPlace.map(Object.freeze)),
  royalPalace: Object.freeze(royalPalace.map(Object.freeze)),
  palaceSurroundings: Object.freeze(palaceSurroundings.map(Object.freeze)),
  mannekenPis: Object.freeze(mannekenPis.map(Object.freeze)),
  cathedral: Object.freeze(cathedral.map(Object.freeze)),
  europeanParliament: Object.freeze(europeanParliament.map(Object.freeze)),
  koekelbergBasilica: Object.freeze(koekelbergBasilica.map(Object.freeze)),
  palaisDeJustice: Object.freeze(palaisDeJustice.map(Object.freeze)),
  montDesArts: Object.freeze(montDesArts.map(Object.freeze)),
  bourse: Object.freeze(bourse.map(Object.freeze)),
  bourseSurroundings: Object.freeze(bourseSurroundings.map(Object.freeze)),
  gareDuNord: Object.freeze(gareDuNord.map(Object.freeze)),
  gareDuNordSurroundings: Object.freeze(gareDuNordSurroundings.map(Object.freeze)),
  cinquantenaire: Object.freeze(cinquantenaire.map(Object.freeze)),
  cinquantenaireSurroundings: Object.freeze(cinquantenaireSurroundings.map(Object.freeze)),
  schumanQuarter: Object.freeze(schumanQuarter.map(Object.freeze))
});

/** Convert local OBB descriptors into the shared world-space AABB + OBB collider format. */
export function createBrusselsLandmarkColliders(id, anchor, yaw = 0, baseY = 0) {
  const layout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT[id];
  if (!layout) return [];
  if (![anchor?.x, anchor?.z, yaw, baseY].every(Number.isFinite)) {
    throw new TypeError('Invalid Brussels landmark collider frame');
  }
  const cos = Math.cos(yaw), sin = Math.sin(yaw);
  return layout.map(({ x, z, hx, hz, maxY }) => {
    const cx = anchor.x + x * cos + z * sin;
    const cz = anchor.z - x * sin + z * cos;
    const ex = Math.abs(cos) * hx + Math.abs(sin) * hz;
    const ez = Math.abs(sin) * hx + Math.abs(cos) * hz;
    return {
      minX: cx - ex, maxX: cx + ex,
      minZ: cz - ez, maxZ: cz + ez,
      maxY: baseY + maxY,
      obb: { cx, cz, hx, hz, cs: cos, sn: sin }
    };
  });
}
