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

/** Icono de un vehículo según su tipo, época y nombre. */
export function iconoVehiculo(tipo, nt, nombre) {
  const n = nombre.toLowerCase();
  if (tipo === "aeronave") {
    if (n.includes("helicóptero")) return "helicopter";
    if (n.includes("avenger")) return "stealth-bomber";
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
    if (n.includes("jeep") || n.includes("kubelwagen")) return "jeep";
    if (n.includes("furgoneta")) return "surfer-van";
    if (n.includes("deportivo") || n.includes("talon")) return "race-car";
    return "city-car";
  }
  if (n.includes("halftrack") || n.includes("transporte")) return "apc";
  return "battle-tank";
}
