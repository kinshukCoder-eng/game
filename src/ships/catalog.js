const reference = (file) => `/references/${file}.png`;

// Descriptive names are used where a single supplied view does not establish a ship's identity.
export const REFERENCE_SHIPS = [
  { id: 'x-wing', name: 'X-wing', role: 'Rebel starfighter', family: 'Fighters', source: '14', reference: reference('14-x-wing'), accent: '#f29b83', description: 'Four open S-foils, wingtip lasers, paired engine nacelles and a weathered ivory hull.' },
  { id: 'milano', name: 'Milano', role: 'Blue & gold explorer', family: 'Fighters', source: '06', reference: reference('06-milano'), accent: '#efb34f', description: 'Layered swept wings, a long glass canopy and blue, silver and gold armor.' },
  { id: 'ravager', name: 'Ravager fighter', role: 'Hooked-bow fighter', family: 'Fighters', source: '02', reference: reference('02-ravager'), accent: '#66d4ed', description: 'A curved hooked bow, dark swept wings, cyan lift engines and orange exhausts.' },
  { id: 'quinjet', name: 'Quinjet', role: 'Tactical aircraft', family: 'Fighters', source: '04', reference: reference('04-quinjet'), accent: '#98adb8', description: 'A compact gunmetal fuselage, angular canopy and swept wings with ventral fins.' },
  { id: 'nova-starblaster', name: 'Nova starblaster', role: 'Radial interceptor', family: 'Fighters', source: '10', reference: reference('10-nova'), accent: '#f2c661', description: 'A gold armored cockpit surrounded by long, pointed teal star fins.' },
  { id: 'kree-shuttle', name: 'Kree shuttle', role: 'Armored shuttle', family: 'Fighters', source: '13', reference: reference('13-kree'), accent: '#61c1ce', description: 'A broad faceted black hull with cyan armor bands and an inset forward cockpit.' },
  { id: 'helicarrier', name: 'Helicarrier', role: 'Four-turbine carrier', family: 'Capital ships', source: '03 / 05', reference: reference('03-helicarrier'), extraReference: reference('05-carrier'), accent: '#b4c5c9', description: 'An asymmetric flight deck, runway markings, island bridge and four exposed lift turbines.' },
  { id: 'classic-helicarrier', name: 'Carrier 64', role: 'Green armored carrier', family: 'Capital ships', source: '01', reference: reference('01-fleet'), accent: '#91b48b', description: 'The green side-profile carrier in the collage, with a long flight deck and raised island.' },
  { id: 'star-destroyer', name: 'Star Destroyer', role: 'Imperial capital ship', family: 'Capital ships', source: '11', reference: reference('11-star-destroyer'), accent: '#bfccd6', description: 'A triangular layered hull, detailed surface trenches and a raised bridge with twin radar globes.' },
  { id: 'dark-aster', name: 'Dark Aster', role: 'Ribbed dreadnought', family: 'Capital ships', source: '01', reference: reference('01-fleet'), accent: '#ab98ac', description: 'A long horizontal ribbed hull with flared outer ends and a divided central spine.' },
  { id: 'sanctuary', name: 'Sanctuary', role: 'Gold manta capital ship', family: 'Capital ships', source: '01', reference: reference('01-fleet'), accent: '#c5a678', description: 'Sweeping bronze wings, a twin central body and clusters of brilliant blue drives.' },
  { id: 'asgardian-ark', name: 'Silver ark', role: 'Twin-keel wing ship', family: 'Capital ships', source: '01', reference: reference('01-fleet'), accent: '#b7d3e0', description: 'Broad shallow silver wings, angular armor and two projecting central keels.' },
  { id: 'q-ship', name: 'Q-ship', role: 'Vertical ring vessel', family: 'Exotic vessels', source: '01 / 07', reference: reference('07-q-ship'), accent: '#ef9b56', description: 'A thick segmented vertical ring, an open center and orange machinery along the inner rim.' },
  { id: 'statesman', name: 'Stacked-ring vessel', role: 'Tiered capital vessel', family: 'Exotic vessels', source: '01', reference: reference('01-fleet'), accent: '#b6cabd', description: 'Broad stacked circular decks above a long, narrow mechanical keel.' },
  { id: 'dark-elf-skiff', name: 'Dark needle', role: 'Forked-keel skiff', family: 'Exotic vessels', source: '01', reference: reference('01-fleet'), accent: '#ef6363', description: 'A thin horizontal head, red central light and a deep, sharply tapered split keel.' },
  { id: 'golden-ark', name: 'Golden ark', role: 'Heavy transport', family: 'Exotic vessels', source: '08', reference: reference('08-golden-ark'), accent: '#d7b86e', description: 'A rounded silver bow, sweeping gold bands and clustered engines beneath the trailing hull.' },
  { id: 'ring-cruiser', name: 'Ring cruiser', role: 'Comic starcraft', family: 'Exotic vessels', source: '09', reference: reference('09-ring-cruiser'), accent: '#dac56d', description: 'A pointed sage hull held within a gold hoop, flanked by cylindrical gold pods.' },
  { id: 'spire-vessel', name: 'Spire voyager', role: 'Deep-space explorer', family: 'Exotic vessels', source: '12', reference: reference('12-spire'), accent: '#c1a7f0', description: 'A violet saucer hull, slender rear boom, tall antennae and a long ventral spire.' },
];

export const LEGACY_SHIPS = [
  { id: 'stealth', name: 'Stealth', family: 'Original fleet', accent: '#57dce8', role: 'Needle-class interceptor', description: 'A faceted midnight hull, cranked delta wings, recessed cyan drives and a framed glass canopy.' },
  { id: 'starcruiser', name: 'Starcruiser', family: 'Original fleet', accent: '#85bfff', role: 'Command cruiser', description: 'A reinforced command spine, layered bridge, modular armor bays and a bank of heavy engines.' },
  { id: 'ufo', name: 'UFO', family: 'Original fleet', accent: '#68e8d9', role: 'Saucer craft', description: 'A domed saucer with concentric armor, cyan rim lights, radial machinery and a ventral reactor.' },
  { id: 'vanguard', name: 'Vanguard', family: 'Original fleet', accent: '#f16978', role: 'Frontline fighter', description: 'Red armored wings, exposed lift fans, paired engine nacelles and a sharply framed cockpit.' },
  { id: 'sentinel', name: 'Sentinel', family: 'Original fleet', accent: '#efbf6a', role: 'Heavy guardian', description: 'Broad silver armor, reinforced wing roots, amber trim and protected heavy drive housings.' },
  { id: 'phoenix', name: 'Phoenix', family: 'Original fleet', accent: '#f69d68', role: 'Renewed striker', description: 'Orange and silver feathered wings, a tapered fuselage and glowing rear drives.' },
  { id: 'galaxy', name: 'Galaxy', family: 'Original fleet', accent: '#80cbdc', role: 'Cosmic explorer', description: 'A blue and gold twin-boom explorer with a glass observation canopy, silver fins and clustered engines.' },
];
export const RACER_SHIPS = [
  { id: 'vector-racer', name: 'Vector Racer', family: 'Racers', accent: '#efb675', role: 'Twin-drive arcade racer', description: 'Copper armor, a low glass canopy and twin amber drives. Smooth continuous steering with automatic forward thrust and ring-powered boosts.', handling: 'Responsive steering · Smooth release · Ring boost' },
];
export const ALL_SHIPS = [...RACER_SHIPS, ...REFERENCE_SHIPS, ...LEGACY_SHIPS];
export const isReferenceShip = (id) => REFERENCE_SHIPS.some((ship) => ship.id === id);
