// Retratos por defecto de actores compuestos con iconos de game-icons.net (CC BY 3.0).
// Cada entrada: [icono principal, insignia opcional]
export const GENERICOS = {
  personaje: ["brodie-helmet", "allied-star"],
  pnj: ["stahlhelm"],
  vehiculo: ["battle-tank"]
};

export const BESTIARIO = {
  "Soldado de la Heer": ["stahlhelm", "rifle"],
  "Granadero de las Waffen-SS": ["stahlhelm", "stick-grenade"],
  "Soldado del Ejército Rojo": ["ushanka", "hammer-sickle"],
  "Soldado estadounidense (GI)": ["brodie-helmet", "allied-star"],
  "Soldado del Ejército Imperial": ["samurai-helmet", "bayonet"],
  "Comando Brandenburger": ["stahlhelm", "trench-knife"],
  "Comando británico": ["brodie-helmet", "trench-knife"],
  "Paracaidista de la 101ª": ["parachute", "allied-star"],
  "Paracaidista Giretsu Kuteitai": ["parachute", "katana"],
  "Spetsnaz de posguerra": ["ushanka", "trench-knife"],
  "Piloto de caza": ["plane-pilot", "medal"],
  "Agente de la Gestapo": ["fedora", "handcuffs"],
  "Miembro de la Resistencia": ["pistol-gun", "flying-flag"],
  "Médico de campaña": ["doctor-face", "medical-pack"],
  "Agente de la KGB": ["spy", "hammer-sickle"],
  "Astronauta militar": ["astronaut-helmet", "allied-star"],
  "Soldado de la Wehrmacht (2075)": ["visored-helm", "rifle"],
  "Soldado de las Waffen-SS (2075)": ["visored-helm", "grenade"],
  "Soldado de la División de Guardias": ["visored-helm", "hammer-sickle"],
  "Soldado estadounidense (2075)": ["visored-helm", "allied-star"],
  "Soldado del Ejército Imperial (2075)": ["visored-helm", "katana"],
  "Soldado genérico (2075)": ["visored-helm"],
  "Brandenburger (2075)": ["gas-mask", "trench-knife"],
  "Operador del SAS": ["gas-mask", "bowie-knife"],
  "Operador Delta": ["gas-mask", "crosshair"],
  "Navy SEAL": ["diving-helmet", "bowie-knife"],
  "Marine espacial": ["space-suit", "allied-star"],
  "Spetsnaz (2075)": ["gas-mask", "hammer-sickle"],
  "Giretsu Kuteitai (2075)": ["ninja-mask", "katana"],
  "Agente secreto": ["spy", "pistol-gun"],
  "Policía de patrulla": ["police-officer-head", "police-badge"],
  "Guerrillero": ["balaclava", "rifle"],
  "Terrorista": ["balaclava", "bundle-grenade"],
  "Piloto de combate (2075)": ["plane-pilot", "jet-fighter"],
  "Contrabandista": ["cargo-crate", "money-stack"],
  "Delincuente común": ["robber", "butterfly-knife"],
  "Detective": ["fedora", "magnifying-glass"],
  "Científico de proyecto": ["mad-scientist", "test-tubes"],
  // Personajes relevantes
  "Anke Jegen": ["battle-mech", "wolf-head"],
  "Dina Savin": ["spy", "cyber-eye"],
  "Dr. Maximilian Schimana": ["plague-doctor-profile", "brain"],
  "Nigel Bold": ["cyborg-face", "fist"],
  "Sebestyén «Bela» Cstary": ["laptop", "lock-spy"],
  "Tung Kwo Dai «Fu-Manchú»": ["dna2", "dragon-head"],
  "Vivien «Viv» Pistone": ["scales", "pistol-gun"]
};

// Tropas de Sturm und Drang
export const TROPAS_SUD = {
  "Commando británico": ["brodie-helmet", "trench-knife"],
  "Fallschirmjäger": ["parachute", "stahlhelm"],
  "Gebirgsjäger": ["mountain-climbing", "rifle"],
  "Infante de marina japonés": ["samurai-helmet", "anchor"],
  "Infantería alemana: soldado sin experiencia": ["stahlhelm", "rifle"],
  "Infantería alemana: soldado": ["stahlhelm", "stick-grenade"],
  "Infantería británica": ["brodie-helmet", "rifle"],
  "Infantería china": ["billed-cap", "rifle"],
  "Infantería estadounidense: soldado sin experiencia": ["brodie-helmet", "rifle"],
  "Infantería estadounidense: soldado": ["brodie-helmet", "allied-star"],
  "Infantería francesa": ["brodie-helmet", "flying-flag"],
  "Infantería italiana": ["billed-cap", "bayonet"],
  "Infantería japonesa": ["samurai-helmet", "rifle"],
  "Infantería Naval Soviética": ["ushanka", "anchor"],
  "Infantería soviética": ["ushanka", "rifle"],
  "Marine estadounidense": ["brodie-helmet", "anchor"],
  "Miembro de la Resistencia francesa": ["robber-mask", "molotov"],
  "Oficial nazi": ["captain-hat-profile", "pistol-gun"],
  "Paracaidista británico Red Devils": ["parachute", "brodie-helmet"],
  "Paracaidista estadounidense": ["parachute", "allied-star"],
  "Paracaidista italiano": ["parachute", "bayonet"],
  "Piloto de caza": ["plane-pilot", "medal"],
  "Resistencia polaca": ["molotov", "flying-flag"],
  "Soldado de la Legión Extranjera Francesa": ["billed-cap", "flying-flag"],
  "Soldado de las Waffen SS": ["stahlhelm", "crosshair"],
  "Tanquista división Panzer": ["battle-tank", "pistol-gun"]
};

/** Icono de un vehículo según su tipo, nivel tecnológico, nombre y datos. */
export function iconoVehiculo(tipo, nt, nombre, sys = {}) {
  const n = nombre.toLowerCase();
  const carga = Number(String(sys.carga ?? "").replace(/\./g, "").match(/\d+/)?.[0] ?? 0);
  if (tipo === "aeronave") {
    if (n.includes("helicóptero")) return "helicopter";
    if (nt <= 6 && (sys.escala ?? 0) >= 9 && carga >= 1000) return "bomber";
    if (n.includes("avenger") && nt >= 7) return "stealth-bomber";
    return nt <= 6 ? "airplane" : "jet-fighter";
  }
  if (tipo === "andador") {
    if (n.includes("aufklärung") || n.includes("schnell")) return "walking-scout";
    if (n.includes("robot")) return "robot-golem";
    if (n.includes("überwaffe")) return "walking-turret";
    return "battle-mech";
  }
  if (tipo === "astronave") {
    if (n.includes("lanzadera")) return "space-shuttle";
    if (n.includes("módulo")) return "apollo-capsule";
    if (n.includes("submarino")) return "submarine";
    if (n.includes("raumjäger") || n.includes("starfighter")) return "starfighter";
    return "spaceship";
  }
  if (tipo === "ligero") {
    if (/harley|bmw r75|zündapp|dnepr|ariel|pmz|kettenkrad/.test(n)) return "full-motorcycle-helmet";
    if (/camión|blitz|l3000|lancia|fiat 6|gaz-mm|borgward|isuzu|studebaker|bedford|zis|dodge|dukw|su-ki/.test(n)) return "truck";
    if (/sd\.? ?kfz|ba-\d|autoblind|daimler|humber|greyhound|staghound|panhard|guy |marmon|aec /.test(n)) return "apc";
    if (n.includes("jeep") || n.includes("kubelwagen") || n.includes("kübelwagen") || n.includes("schwimmwagen") || n.includes("gaz-6")) return "jeep";
    if (n.includes("furgoneta")) return "surfer-van";
    if (n.includes("deportivo") || n.includes("talon")) return "race-car";
    return "city-car";
  }
  if (n.includes("halftrack") || n.includes("transporte") || n.includes("semioruga") || /sdkfz\.? ?(2|6|7|8|9|10|11|25)\b|sd\.kfz\.11|carrier|lvt/.test(n) || sys.subtipo === "Semioruga") return "apc";
  return "battle-tank";
}

// Peacemaker: animales por nombre y personajes históricos por oficio
export const ANIMALES_PM = {
  "Araña": ["spider-face"], "Búfalo": ["bison"], "Burro": ["donkey"], "Caimán": ["croc-jaws"], "Cuervo": ["crow-dive"],
  "Escorpión": ["scorpion"], "Halcón": ["hawk-emblem"], "Jabalí": ["boar"], "Lobo": ["wolf-head"], "Oso negro": ["bear-head"],
  "Perro": ["sitting-dog"], "Serpiente de cascabel": ["rattlesnake"], "Víbora": ["snake"], "Águila": ["eagle-head"], "Poni": ["horse-head", "horseshoe"]
};
const NATIVOS_PM = ["Goyathlay", "Tasunka", "Sacagawea", "Nanyehi"];
const LEY_PM = ["Masterson", "Earp", "Stoudenmire", "Siringo", "Baca", "Rockwell", "Chávez y Chávez", "Hicko", "Horn"];
const MUJERES_PM = ["Abigail", "Alice", "Ellen", "Martha", "Mary Fields", "Myra", "Phoebe"];
export function retratoPM(nombre) {
  if (nombre.startsWith("Caballo")) return ["horse-head", "horseshoe"];
  if (ANIMALES_PM[nombre]) return ANIMALES_PM[nombre];
  if (NATIVOS_PM.some(n => nombre.includes(n))) return ["war-bonnet", "feather"];
  if (LEY_PM.some(n => nombre.includes(n))) return ["western-hat", "police-badge"];
  if (MUJERES_PM.some(n => nombre.includes(n))) return ["western-hat", "gun-rose"];
  return ["western-hat", "crossed-pistols"];
}

// CdB Engine: vehículos de NT 1 a 10 (barcos, carros, astronaves...)
export function iconoVehiculoCdB(tipo, nt, nombre, sys = {}) {
  const n = nombre.toLowerCase();
  if (tipo === "barco") {
    if (/balsa/.test(n)) return "raft";
    if (/canoa|kayak|sampán|faering/.test(n)) return "canoe";
    if (/trirreme|birreme|galera|bergantín|galeón|balandra|vela|carabela/.test(n)) return "shooner-sailboat";
    if (/pesca|bote/.test(n)) return "fishing-boat";
    if (/lancha|hidroala|patrullera|yate/.test(n)) return "speed-boat";
    if (/transatlántico|buque|vapor|carguero/.test(n)) return "cargo-ship";
    if (/barcaza/.test(n)) return "boat-horizon";
    return nt >= 6 ? "iron-hulled-warship" : "sailboat";
  }
  if (tipo === "submarino") return "submarine";
  if (tipo === "aeronave") {
    if (/globo/.test(n)) return "air-balloon";
    if (/dirigible/.test(n)) return "zeppelin";
    if (/biplano/.test(n)) return "biplane";
    if (/planeador|ultraligero|ala delta/.test(n)) return "hang-glider";
    if (/comercial|pasajeros/.test(n)) return "commercial-airplane";
    if (/dron/.test(n)) return "delivery-drone";
    if (/aerocoche|aeromoto/.test(n)) return "aero-bike";
  }
  if (tipo === "astronave") {
    if (/estación/.test(n)) return "space-needle";
    if (/cohete/.test(n)) return "rocket";
    if (/caza/.test(n)) return "interceptor-ship";
    if (/explorador|exploración/.test(n)) return "scout-ship";
  }
  if (tipo === "ligero" || tipo === "pesado") {
    if (/carreta|carromato|carro(?! de combate| a vela)|vagón|diligencia|carroza|carruaje|carro de guerra/.test(n)) return /carro de guerra|carruaje de guerra/.test(n) ? "cartwheel" : "old-wagon";
    if (/trineo/.test(n)) return "old-wagon";
    if (/carro a vela/.test(n)) return "sail";
    if (/bicicleta|velocípedo/.test(n)) return "dutch-bike";
    if (/moto|monociclo/.test(n)) return "full-motorcycle-helmet";
    if (/skate/.test(n)) return "skateboard";
    if (/autobús/.test(n)) return "bus";
    if (/policía/.test(n)) return "police-car";
    if (/carreras/.test(n)) return "f1-car";
    if (/tren|locomotora/.test(n)) return "steam-locomotive";
    if (/grav|hover|aerodeslizador/.test(n) && tipo === "ligero") return "aero-bike";
  }
  return iconoVehiculo(tipo, nt, nombre, sys);
}

// CdB Engine: criaturas del Manual del DJ y de los suplementos de Criaturas (palabra clave -> [icono, insignia])
const CRIATURAS_CDB = [
  [/^insectoide: arácnidos/i, ["insect-jaws"]], [/^insectoide: cerebros/i, ["brain-tentacle"]], [/^insectoide: mantis/i, ["praying-mantis"]],
  [/^insectoide: voladores/i, ["flying-beetle"]], [/^insectoide: pulgas/i, ["scarab-beetle"]], [/^insectoide: reinas/i, ["alien-egg"]],
  [/^insectoide: lanza(llamas|plasmas)/i, ["alien-fire"]], [/^insectoide/i, ["alien-bug"]],
  [/abeja/i, ["bee"]], [/avispa/i, ["wasp-sting"]], [/araña|alarña/i, ["spider-face"]], [/escorpi/i, ["scorpion"]], [/ciempiés/i, ["centipede"]],
  [/cocodrilo/i, ["croc-jaws"]], [/serpiente elemental/i, ["sea-dragon"]], [/hombre-serpiente/i, ["snake-tongue", "cultist"]], [/serpiente|sierpe/i, ["snake"]],
  [/^oso$/i, ["bear-head"]], [/lobo|perro salvaje/i, ["wolf-head"]], [/perro/i, ["sitting-dog"]], [/^león$/i, ["lion"]],
  [/guepardo|jaguar|leopardo/i, ["saber-toothed-cat-head"]], [/^gato$/i, ["cat"]], [/hombre-gato/i, ["cat", "bow-arrow"]], [/gorila|yeti/i, ["gorilla"]],
  [/elefante/i, ["elephant-head"]], [/rinoceronte/i, ["rhinoceros-horn"]], [/jabalí/i, ["boar"]], [/camello/i, ["camel-head"]], [/burro/i, ["donkey"]],
  [/caballo|poni|equigarto/i, ["horse-head"]], [/rata/i, ["rat"]], [/cuervo|hraefn/i, ["crow-dive"]], [/halcón|aviano/i, ["hawk-emblem"]], [/águila/i, ["eagle-head"]],
  [/tiranosaurio|aliarto/i, ["dinosaur-rex"]], [/triceratops|catoblepas/i, ["triceratops-head"]], [/estegosaurio/i, ["stegosaurus-scales"]],
  [/velociraptor|guelagardo|halarnni|protolagartos/i, ["velociraptor"]], [/pterodáctilo/i, ["pterodactylus"]],
  [/hidra/i, ["hydra"]], [/dragón oriental/i, ["sea-dragon"]], [/dragón|hombre-dragón|thalatth/i, ["dragon-head"]], [/basilisco|cocatriz/i, ["spiked-dragon-head"]],
  [/medusa/i, ["medusa-head"]], [/quimera/i, ["double-dragon"]], [/minotauro/i, ["minotaur"]], [/ogro/i, ["ogre"]], [/troll/i, ["troll"]],
  [/gigante de frío/i, ["ice-golem"]], [/gigante/i, ["giant"]], [/goblin|hobgoblin/i, ["goblin-head"]], [/orco|semi-orco/i, ["orc-head"]],
  [/elfo/i, ["woman-elf-face"]], [/gnoll|kobold/i, ["goblin"]], [/hombre-lagarto|kuzaar|ssilaar/i, ["lizardman"]],
  [/esqueleto|gaikotsu/i, ["skeleton"]], [/zombi/i, ["shambling-zombie"]], [/gólem de hierro/i, ["metal-golem-head"]], [/gólem de piedra|elemental de tierra/i, ["rock-golem"]],
  [/gólem de hueso/i, ["raise-skeleton"]], [/gólem|constructo|armadura animada/i, ["golem-head"]], [/hombre-árbol/i, ["tree-face"]], [/gárgola/i, ["gargoyle"]],
  [/elemental de fuego/i, ["celebration-fire"]], [/elemental de aire/i, ["floating-ghost"]], [/kthulu|profundo/i, ["tentacles-skull"]],
  [/cubo gelatinoso/i, ["transparent-slime"]], [/oscuridad|sombra|reflejo/i, ["shadow-follower"]], [/grimmer/i, ["evil-tree"]],
  [/avatar|demonio|diablas|sabueso infernal|shar'|ereos|ph'an/i, ["daemon-skull"]], [/cultista|hechicero solitario/i, ["cultist"]],
  [/kybermen|zybermen|rbtum|amen kadmon/i, ["robot-helmet"]], [/clérigo|misionero|sacerdote/i, ["sun-priest"]], [/mago|psiónico|chaman/i, ["wizard-face"]],
  [/monje/i, ["monk-face"]], [/asesino|espía|agente secreto/i, ["ninja-head"]], [/ladrón|criminal|forajido/i, ["bandit"]], [/pirata|marinero/i, ["pirate-captain"]],
  [/vaquero/i, ["western-hat", "cowboy-holster"]], [/policía|guarda|agente de la ley/i, ["police-officer-head"]], [/astronauta/i, ["astronaut-helmet"]],
  [/piloto/i, ["plane-pilot"]], [/científico/i, ["mad-scientist"]], [/médico/i, ["plague-doctor-profile"]], [/mecánico/i, ["monkey-wrench"]],
  [/espartano|filípides|soldado del futuro|fuerzas especiales del futuro/i, ["samus-helmet"]], [/soldado antiguo/i, ["centurion-helmet"]],
  [/soldado|fuerzas especiales|fusilero|guardián/i, ["brodie-helmet"]], [/guerrero|explorador/i, ["visored-helm"]], [/campesino/i, ["wooden-helmet"]],
  [/pulga|alien|otoku|iatei|saurran|sorud|hinno|argos|rauri|shullu|vaethurog/i, ["alien-stare"]]
];
export function retratoCdB(nombre) {
  for (const [re, def] of CRIATURAS_CDB) if (re.test(nombre)) return def;
  return ["evil-eyes"];
}
