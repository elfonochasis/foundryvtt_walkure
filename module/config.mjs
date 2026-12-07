/**
 * Walküre — constantes de reglas (CdB Engine).
 * Las referencias de página corresponden al manual básico de Walküre.
 */
export const WALKURE = {};

WALKURE.id = "cdb-engine";

/* -------------------------------------------- */
/*  Niveles de poder (pág. 118-119)             */
/* -------------------------------------------- */
WALKURE.nivelesPoder = {
  mediocre:     { label: "Mediocre",     pd: 75,  talentos: 20,   dones: 15,   limitaciones: 3, habilidades: "Hasta 2 habilidades a +3" },
  normal:       { label: "Normal",       pd: 100, talentos: 25,   dones: 20,   limitaciones: 2, habilidades: "Hasta 3 habilidades a +3 y 1 a +4 (o 4 a +3)" },
  grande:       { label: "Grande",       pd: 150, talentos: 30,   dones: 25,   limitaciones: 1, habilidades: "Hasta 1 habilidad a +5" },
  legendario:   { label: "Legendario",   pd: 200, talentos: 50,   dones: 40,   limitaciones: 1, habilidades: "Hasta 2 habilidades a +5 y 1 a +6" },
  superheroico: { label: "Superheroico", pd: 300, talentos: null, dones: null, limitaciones: 0, habilidades: "Sin límite de nivel" }
};

/* -------------------------------------------- */
/*  Épocas de juego y habilidades entrenadas    */
/* -------------------------------------------- */
WALKURE.epocas = {
  "2gm": {
    label: "II Guerra Mundial (NT 6)",
    entrenadas: ["agilidad", "atencion", "escalar", "esquivar", "pelea", "vigor", "voluntad"],
    aElegir: 3,
    opciones: "Elige 3 entre: Arcos, Armas Arrojadizas, Armas Cuerpo a Cuerpo, Conducir (Ligeros), Etiqueta, Mecánica, Montar, Nadar, Supervivencia o un Conocimiento/Ciencia."
  },
  "guerraFria": {
    label: "Guerra Fría (NT 6-7)",
    entrenadas: ["agilidad", "atencion", "conducir:Ligeros", "escalar", "esquivar", "etiqueta", "pelea", "vigor", "voluntad"],
    aElegir: 1,
    opciones: "Elige como entrenado un Conocimiento o Ciencia que no proporcione tu plantilla."
  },
  "2075": {
    label: "Año 2075 (NT 7-8)",
    entrenadas: ["agilidad", "atencion", "computadora", "conducir:Ligeros", "esquivar", "etiqueta", "pelea", "vigor", "voluntad"],
    aElegir: 1,
    opciones: "Elige como entrenado un Conocimiento o Ciencia que no proporcione tu plantilla."
  }
};

/* -------------------------------------------- */
/*  Habilidades (pág. 157-167)                  */
/* -------------------------------------------- */
// clave -> { label, cat, nt (si lleva /NT), esp (si requiere especialidad) }
WALKURE.habilidades = {
  poder:                { label: "Poder", cat: "poderes", esp: [] },
  agilidad:             { label: "Agilidad", cat: "fisica" },
  arcos:                { label: "Arcos", cat: "combate" },
  armasCortas:          { label: "Armas Cortas", cat: "combate", nt: true },
  armasLargas:          { label: "Armas Largas", cat: "combate", nt: true },
  armasArrojadizas:     { label: "Armas Arrojadizas", cat: "combate" },
  armasCaC:             { label: "Armas Cuerpo a Cuerpo", cat: "combate", nt: true },
  armasMontadas:        { label: "Armas Montadas", cat: "combate", nt: true },
  armasPesadas:         { label: "Armas Pesadas", cat: "combate", nt: true },
  atencion:             { label: "Atención", cat: "percepcion" },
  averiguarIntenciones: { label: "Averiguar Intenciones", cat: "social" },
  ciencia:              { label: "Ciencia", cat: "conocimiento", nt: true, esp: ["Biología", "Física", "Forense", "Genética", "Informática", "Ingeniería", "Medicina", "Química", "Robótica"] },
  computadora:          { label: "Computadora", cat: "tecnica", nt: true },
  comunicaciones:       { label: "Comunicaciones", cat: "tecnica", nt: true },
  conducir:             { label: "Conducir Vehículos", cat: "vehiculos", nt: true, esp: ["Ligeros", "Pesados", "Andadores"] },
  conocimiento:         { label: "Conocimiento", cat: "conocimiento", nt: true, esp: ["Antropología", "Arte", "Historia", "Leyes", "Lingüística", "Psicología", "Sociología", "Teología"] },
  delito:               { label: "Delito", cat: "social" },
  demoliciones:         { label: "Demoliciones", cat: "tecnica", nt: true },
  disfraz:              { label: "Disfraz", cat: "social" },
  electronica:          { label: "Electrónica", cat: "tecnica", nt: true },
  enganar:              { label: "Engañar", cat: "social" },
  escalar:              { label: "Escalar", cat: "fisica" },
  esquivar:             { label: "Esquivar", cat: "combate" },
  etiqueta:             { label: "Etiqueta", cat: "social" },
  instruccion:          { label: "Instrucción", cat: "social" },
  intimidar:            { label: "Intimidar", cat: "social" },
  lenguaje:             { label: "Lenguaje", cat: "conocimiento", esp: ["Alemán", "Inglés", "Ruso", "Chino", "Japonés", "Italiano", "Francés", "Español"] },
  liderazgo:            { label: "Liderazgo", cat: "social" },
  mecanica:             { label: "Mecánica", cat: "tecnica", nt: true },
  montar:               { label: "Montar", cat: "fisica", esp: ["Caballo"] },
  nadar:                { label: "Nadar", cat: "fisica" },
  navegacion:           { label: "Navegación", cat: "tecnica", nt: true },
  observador:           { label: "Observador", cat: "combate", nt: true },
  pelea:                { label: "Pelea", cat: "combate" },
  persuadir:            { label: "Persuadir", cat: "social" },
  pilotar:              { label: "Pilotar", cat: "vehiculos", nt: true, esp: ["Aeronave", "Astronave", "Barco", "Submarino"] },
  primerosAuxilios:     { label: "Primeros Auxilios", cat: "tecnica", nt: true },
  sensores:             { label: "Sensores", cat: "tecnica", nt: true },
  sigilo:               { label: "Sigilo", cat: "fisica" },
  supervivencia:        { label: "Supervivencia", cat: "fisica" },
  vigor:                { label: "Vigor", cat: "fisica" },
  voluntad:             { label: "Voluntad", cat: "mental" }
};

WALKURE.categoriasHabilidad = {
  fisica: "Físicas",
  percepcion: "Percepción",
  mental: "Mentales",
  combate: "Combate",
  social: "Sociales",
  tecnica: "Técnicas",
  vehiculos: "Vehículos",
  conocimiento: "Conocimientos",
  poderes: "Poderes"
};

/** Habilidades que se crean en toda ficha nueva (las de especialidad se añaden aparte). */
WALKURE.habilidadesBase = [
  "agilidad", "arcos", "armasCortas", "armasLargas", "armasArrojadizas", "armasCaC", "armasMontadas", "armasPesadas",
  "atencion", "averiguarIntenciones", "computadora", "comunicaciones", "delito", "demoliciones", "disfraz",
  "electronica", "enganar", "escalar", "esquivar", "etiqueta", "instruccion", "intimidar", "liderazgo", "mecanica",
  "nadar", "navegacion", "observador", "pelea", "persuadir", "primerosAuxilios", "sensores", "sigilo",
  "supervivencia", "vigor", "voluntad", "conducir:Ligeros", "lenguaje:Materna"
];

/* -------------------------------------------- */
/*  Dificultades (pág. 158)                     */
/* -------------------------------------------- */
WALKURE.dificultades = {
  5: "Fácil (5)",
  7: "Trivial (7)",
  9: "Media (9)",
  11: "Desafiante (11)",
  13: "Difícil (13)",
  15: "Muy Difícil (15)",
  17: "Asombrosa (17)",
  19: "Legendaria (19)",
  21: "Imposible (21)"
};

/* -------------------------------------------- */
/*  Categorías de heridas y fatiga (pág. 146)   */
/* -------------------------------------------- */
WALKURE.heridas = [
  { key: "rasguno",    label: "Rasguño",           pen: 0,  formula: (v) => v + 4 },
  { key: "herido",     label: "Herido",            pen: -1, formula: (v) => v + 1 },
  { key: "grave",      label: "Gravemente Herido", pen: -2, formula: (v) => roundHalfUp((v + 2) / 2) },
  { key: "incap",      label: "Incapacitado",      pen: -3, formula: (v) => roundHalfUp((v + 4) / 4) },
  { key: "moribundo",  label: "Moribundo",         pen: null, formula: (v) => roundHalfUp((v + 8) / 8) }
];
WALKURE.heridasSecundario = [
  { key: "rasguno", label: "Rasguño", pen: 0, formula: () => 6 },
  { key: "herido",  label: "Herido",  pen: -1, formula: () => 1 },
  { key: "fuera",   label: "Fuera de Combate", pen: null, formula: () => 1 }
];
WALKURE.fatiga = [
  { key: "fatigado",  label: "Fatigado",             pen: 0,  formula: (v) => v + 4 },
  { key: "aturdido",  label: "Aturdido",             pen: -1, formula: (v) => v + 1 },
  { key: "grave",     label: "Gravemente Aturdido",  pen: -2, formula: (v) => roundHalfUp((v + 2) / 2) },
  { key: "incap",     label: "Incapacitado",         pen: -3, formula: (v) => roundHalfUp((v + 4) / 4) },
  { key: "exhausto",  label: "Exhausto",             pen: null, formula: (v) => roundHalfUp((v + 8) / 8) }
];
WALKURE.averias = [
  { key: "abollado",     label: "Abollado",           pen: 0,  formula: (b) => b + 6 },
  { key: "danado",       label: "Dañado",             pen: -1, formula: (b) => b + 4 },
  { key: "grave",        label: "Gravemente Dañado",  pen: -2, formula: (b) => b + 2 },
  { key: "inmovilizado", label: "Inmovilizado",       pen: null, formula: (b) => b },
  { key: "destruido",    label: "Destruido",          pen: null, formula: (b) => roundHalfUp((b + 2) / 2) }
];

/* -------------------------------------------- */
/*  Armas                                       */
/* -------------------------------------------- */
WALKURE.categoriasArma = {
  cac:        { label: "Cuerpo a cuerpo",  habilidad: "armasCaC",         ac: 3, distancia: false },
  pelea:      { label: "Natural / Pelea",  habilidad: "pelea",            ac: 2, distancia: false },
  arrojadiza: { label: "Arrojadiza",       habilidad: "armasArrojadizas", ac: 2, distancia: true, cerca: 1 },
  arco:       { label: "Arco",             habilidad: "arcos",            ac: 3, distancia: true, cerca: 2 },
  corta:      { label: "Arma corta",       habilidad: "armasCortas",      ac: 3, distancia: true, cerca: -1 },
  larga:      { label: "Arma larga",       habilidad: "armasLargas",      ac: 3, distancia: true, cerca: 1 },
  pesada:     { label: "Arma pesada",      habilidad: "armasPesadas",     ac: 4, distancia: true, cerca: 2 },
  montada:    { label: "Arma montada",     habilidad: "armasMontadas",    ac: 3, distancia: true, cerca: 2 },
  explosivo:  { label: "Explosivo / mina", habilidad: "demoliciones",     ac: 3, distancia: false }
};

/** Modos de disparo (pág. 237-240). */
WALKURE.modosDisparo = {
  unico:     { label: "Disparo único",              ataque: 0,  dano: 0, ac: 0, requiere: null },
  dobleTap:  { label: "Doble tap (DT)",             ataque: -1, dano: 2, acFijo: 5, requiere: "DT" },
  corta:     { label: "Ráfaga corta (R2-R4)",       ataque: -1, dano: 2, ac: 0, requiere: "R" },
  media:     { label: "Ráfaga media (A6-A15)",      ataque: 0,  dano: 2, ac: 1, requiere: "A" },
  larga:     { label: "Ráfaga larga (A16-A20)",     ataque: 1,  dano: 3, ac: 2, requiere: "A16" },
  cobertura: { label: "Fuego de cobertura",         ataque: 0,  dano: 0, acFijo: 5, requiere: "A" }
};

/** Apuntar a partes del cuerpo (pág. 237). */
WALKURE.partesCuerpo = {
  torso:   { label: "Torso (normal)", dif: 0, efecto: "Daño normal." },
  brazo:   { label: "Brazo", dif: 2, efecto: "Con Herido o peor, el brazo queda inutilizado (limitación Sin un brazo hasta curarse)." },
  pierna:  { label: "Pierna", dif: 2, efecto: "Con Herido o peor, la pierna queda inutilizada (limitación Sin una pierna hasta curarse)." },
  cabeza:  { label: "Cabeza", dif: 2, efecto: "Si el daño total (tras RD) es 4 o más, +3 al daño." },
  corazon: { label: "Corazón", dif: 4, efecto: "Si el daño total (tras RD) es 4 o más, +3 al daño." },
  mano:    { label: "Mano", dif: 4, efecto: "Con Herido o peor, -1 adicional al usar esa mano; suelta lo que lleve." },
  ojo:     { label: "Ojo", dif: 4, efecto: "+2 al daño. Sentido deficiente (ceguera) hasta curarse." },
  pie:     { label: "Pie", dif: 4, efecto: "Con Herido o peor, el MOV se reduce a la mitad hasta curarse." },
  rodilla: { label: "Rodilla", dif: 4, efecto: "Con Herido o peor, -2 MOV 5 turnos y Sin una pierna hasta curarse." }
};

WALKURE.posturasObjetivo = {
  pie: { label: "De pie / normal", mod: 0 },
  arrodillado: { label: "Arrodillado (-1)", mod: -1 },
  suelo: { label: "Tirado en el suelo (-2)", mod: -2 },
  inmovil: { label: "Inmovilizado o inconsciente (+2)", mod: 2 }
};

/* -------------------------------------------- */
/*  Maniobras y coste en AC (pág. 226)          */
/* -------------------------------------------- */
// tipo: mov | cac | dist | varias | marcial | gunkata | esgrima
// clase: ataque | defensa | null
WALKURE.maniobras = [
  { id: "ventana",        tipo: "mov", label: "Atravesar una ventana", ac: 5 },
  { id: "levantarse",     tipo: "mov", label: "Levantarse", ac: 2 },
  { id: "arrastrarse",    tipo: "mov", label: "Arrastrarse el MOV", ac: 3 },
  { id: "desplazarse",    tipo: "mov", label: "Desplazarse el MOV", ac: 1 },
  { id: "escalarMov",     tipo: "mov", label: "Escalar a tu MOV", ac: 3 },
  { id: "esquivar",       tipo: "mov", label: "Esquivar", ac: 1, clase: "defensa" },
  { id: "girar",          tipo: "mov", label: "Girar 180º", ac: 1 },
  { id: "cubierto",       tipo: "mov", label: "Ponerse a cubierto", ac: 1, clase: "defensa" },
  { id: "reconocimiento", tipo: "mov", label: "Reconocimiento del terreno", ac: 1 },
  { id: "retroceder",     tipo: "mov", label: "Retroceder el MOV", ac: 3 },
  { id: "salirCobertura", tipo: "mov", label: "Salir de cobertura", ac: 1 },
  { id: "saltar",         tipo: "mov", label: "Saltar", ac: 2 },
  { id: "tirarse",        tipo: "mov", label: "Tirarse al suelo o arrodillarse", ac: 1 },

  { id: "agarron",        tipo: "cac", label: "Agarrón", ac: 4, clase: "ataque", marcial: true },
  { id: "asfixiar",       tipo: "cac", label: "Asfixiar", ac: 4, clase: "ataque", marcial: true },
  { id: "cargar",         tipo: "cac", label: "Cargar (+2 daño)", ac: "Vr", clase: "ataque" },
  { id: "desarmar",       tipo: "cac", label: "Desarmar", ac: 3, clase: "ataque", marcial: true },
  { id: "escapar",        tipo: "cac", label: "Escapar", ac: 4, clase: "ataque", marcial: true },
  { id: "fintar",         tipo: "cac", label: "Fintar", ac: "+1", clase: "ataque" },
  { id: "parada",         tipo: "cac", label: "Parada con armas", ac: 2, clase: "defensa" },
  { id: "patada",         tipo: "cac", label: "Patada", ac: 3, clase: "ataque" },
  { id: "presa",          tipo: "cac", label: "Presa", ac: 4, clase: "ataque", marcial: true },
  { id: "punetazo",       tipo: "cac", label: "Puñetazo", ac: 2, clase: "ataque" },
  { id: "armaCaC",        tipo: "cac", label: "Usar arma cuerpo a cuerpo", ac: 3, clase: "ataque" },
  { id: "armaCaC2",       tipo: "cac", label: "Usar arma cuerpo a cuerpo a 2 manos", ac: 4, clase: "ataque" },

  { id: "apuntar",        tipo: "dist", label: "Apuntar (+1 al ataque)", ac: 2 },
  { id: "apuntarParte",   tipo: "dist", label: "Apuntar a una parte del cuerpo", ac: 2 },
  { id: "dispArco",       tipo: "dist", label: "Disparar arcos", ac: 3, clase: "ataque" },
  { id: "dispCorta",      tipo: "dist", label: "Disparar armas cortas", ac: 3, clase: "ataque" },
  { id: "dispLarga",      tipo: "dist", label: "Disparar armas largas", ac: 3, clase: "ataque" },
  { id: "dispPesada",     tipo: "dist", label: "Disparar armas pesadas", ac: 4, clase: "ataque" },
  { id: "dobleTap",       tipo: "dist", label: "Doble tap", ac: 5, clase: "ataque" },
  { id: "cobertura",      tipo: "dist", label: "Fuego de cobertura", ac: 5, clase: "ataque" },
  { id: "lanzar",         tipo: "dist", label: "Lanzar", ac: 2, clase: "ataque" },
  { id: "observador",     tipo: "dist", label: "Observador", ac: 4 },
  { id: "rafagaCorta",    tipo: "dist", label: "Ráfaga corta", ac: "AC", clase: "ataque" },
  { id: "rafagaMedia",    tipo: "dist", label: "Ráfaga media", ac: "AC+1", clase: "ataque" },
  { id: "rafagaLarga",    tipo: "dist", label: "Ráfaga larga", ac: "AC+2", clase: "ataque" },

  { id: "accionMental",   tipo: "varias", label: "Acción mental", ac: 3 },
  { id: "abrirPuerta",    tipo: "varias", label: "Abrir una puerta", ac: 2 },
  { id: "cogerObjeto",    tipo: "varias", label: "Coger un objeto del suelo", ac: 3 },
  { id: "desenfundar",    tipo: "varias", label: "Desenfundar un arma", ac: 2 },
  { id: "guardar",        tipo: "varias", label: "Guardar un objeto", ac: 3 },
  { id: "recargarArco",   tipo: "varias", label: "Recargar un arco", ac: 2 },
  { id: "recargar",       tipo: "varias", label: "Recargar un arma de fuego", ac: 5 },
  { id: "sacarMano",      tipo: "varias", label: "Sacar objeto a mano", ac: 2 },
  { id: "sacarGuardado",  tipo: "varias", label: "Sacar objeto guardado", ac: 3 },
  { id: "usoDon",         tipo: "varias", label: "Uso de Dones que requieran Habilidad", ac: 3 },
  { id: "espera",         tipo: "varias", label: "Quedarse a la espera (1 AC por momento)", ac: 1 },

  { id: "bloqueo",        tipo: "marcial", label: "Bloqueo", ac: 3, clase: "defensa" },
  { id: "golpeAire",      tipo: "marcial", label: "Golpe en el aire (3 + movimiento)", ac: "Vr", clase: "ataque" },
  { id: "proyectar",      tipo: "marcial", label: "Proyectar", ac: 4, clase: "ataque" },
  { id: "fuerzaOtro",     tipo: "marcial", label: "Usar la fuerza de otro", ac: 5, clase: "ataque" },

  { id: "moverDisparar",  tipo: "gunkata", label: "Mover y disparar", ac: "Vr", clase: "ataque" },
  { id: "esquivarDisp",   tipo: "gunkata", label: "Esquivar disparos", ac: 1, clase: "defensa" },
  { id: "disparoAire",    tipo: "gunkata", label: "Disparo en el aire (3 + movimiento)", ac: "Vr", clase: "ataque" },
  { id: "disparoSimult",  tipo: "gunkata", label: "Disparo simultáneo (4 con Gun Fu)", ac: 5, clase: "ataque" },
  { id: "sentidosGK",     tipo: "gunkata", label: "Sentidos de combate", ac: 1 },

  { id: "ataqueDoble",    tipo: "esgrima", label: "Ataque doble", ac: 5, clase: "ataque" },
  { id: "bloqueoEsg",     tipo: "esgrima", label: "Bloqueo (esgrima)", ac: 3, clase: "defensa" },
  { id: "golpeAireEsg",   tipo: "esgrima", label: "Golpe en el aire (3 + movimiento)", ac: "Vr", clase: "ataque" },
  { id: "sentidosEsg",    tipo: "esgrima", label: "Sentidos de combate", ac: 1 }
];

WALKURE.tiposManiobra = {
  mov: "Movimiento",
  cac: "Cuerpo a cuerpo",
  dist: "A distancia",
  varias: "Varias",
  marcial: "Artista marcial",
  gunkata: "Gun kata",
  esgrima: "Maestro de esgrima"
};

/* -------------------------------------------- */
/*  Dones                                       */
/* -------------------------------------------- */
WALKURE.origenesDon = {
  biomod: "Biomod",
  implante: "Implante",
  tecnologico: "Tecnológico",
  superheroico: "Superheroico",
  magico: "Mágico",
  psionico: "Psiónico",
  religioso: "Religioso",
  racial: "Racial"
};

/** Orígenes cuyos dones son «poderes» (magia, fe, psiónica, superpoderes). */
WALKURE.origenesPoder = ["magico", "psionico", "religioso", "superheroico"];

/** Consumo al usar un don (Causa Fatiga / Gasta Maná, CdB Engine pág. 146-147). */
WALKURE.consumosDon = { ninguno: "Sin coste", fatiga: "Causa fatiga", mana: "Gasta maná" };

/** Zonas de maná: horas por punto recuperado (lanzador / contenedores), CdB Engine tabla 6.9. */
WALKURE.zonasMana = {
  muyBajo: { label: "Maná muy bajo", lanzador: 16, contenedor: 8 },
  bajo: { label: "Maná bajo", lanzador: 8, contenedor: 4 },
  normal: { label: "Maná normal", lanzador: 4, contenedor: 2 },
  alto: { label: "Maná alto", lanzador: 2, contenedor: 1 },
  muyAlto: { label: "Maná muy alto", lanzador: 1, contenedor: 0.5 }
};

/* -------------------------------------------- */
/*  Estrés (pág. 218-221)                       */
/* -------------------------------------------- */
WALKURE.estresEjemplos = [
  { pts: 2, label: "Ver un cadáver reciente o un asesinato" },
  { pts: 2, label: "Ver o participar en un accidente grave de vehículo" },
  { pts: 3, label: "Ver cómo torturan a alguien y no intentar impedirlo" },
  { pts: 4, label: "Ver un cadáver torturado, descuartizado o similar" },
  { pts: 4, label: "Descubrir el cadáver de un ser querido" },
  { pts: 4, label: "Ver muchos cadáveres, un campo de batalla o un atentado" },
  { pts: 5, label: "Descubrir el cadáver de un ser querido brutalmente asesinado" },
  { pts: 5, label: "Ver asesinar o torturar a un ser querido" },
  { pts: 5, label: "Ser controlado tecnológicamente, sufrir una violación" },
  { pts: 6, label: "Torturar a alguien, matar a un ser querido" },
  { pts: 6, label: "Ser controlado y forzado a actuar contra tus creencias" },
  { pts: 7, label: "Asesinar a sangre fría a un ser querido o amigo" },
  { pts: 7, label: "Poder salvar a cientos o miles y no hacerlo" },
  { pts: 8, label: "Ser responsable de la muerte de cientos de personas" },
  { pts: 8, label: "Practicar el canibalismo" },
  { pts: 9, label: "Ser responsable de la muerte de miles o millones" }
];

/** Tabla de efectos del estrés según Humanidad − Estrés (pág. 220). */
WALKURE.efectosEstres = [
  { min: 90, shock: "Aturdido 1 turno.", psico: "Aturdido 3 turnos y +3 puntos de fatiga." },
  { min: 80, shock: "Aturdido 1 turno y +1 punto de fatiga.", psico: "Aturdido 6 turnos y +6 puntos de fatiga." },
  { min: 70, shock: "Aturdido 3 turnos y +1 punto de fatiga.", psico: "Totalmente desorientado: Gravemente Aturdido tantos turnos como estrés ganado + grado de fracaso." },
  { min: 60, shock: "Aturdido 3 turnos y +3 puntos de fatiga.", psico: "Aturdido 2 minutos y +9 puntos de fatiga. Vomita." },
  { min: 50, shock: "Aturdido 6 turnos y +3 puntos de fatiga.", psico: "El terror le paraliza: Gravemente Aturdido tantos minutos como estrés ganado + grado de fracaso." },
  { min: 40, shock: "Aturdido 6 turnos y +6 puntos de fatiga.", psico: "Adquiere un Aspecto negativo de Fobia (si ya tiene 3, cambia uno)." },
  { min: 35, shock: "Aturdido 9 turnos y +6 puntos de fatiga.", psico: "Queda mudo tantas horas como estrés ganado + grado de fracaso." },
  { min: 30, shock: "Aturdido 2 minutos y +6 puntos de fatiga. Vomita.", psico: "Adquiere un Aspecto de Fobia y otro de Delusión (si ya tiene 3, cambia)." },
  { min: 25, shock: "Gravemente Aturdido 3 minutos y +6 de fatiga. Vomita y ve borroso 1 minuto.", psico: "Queda mudo tantos días como estrés ganado + grado de fracaso." },
  { min: 20, shock: "La locura le deja Gravemente Aturdido tantos minutos como estrés ganado + grado de fracaso.", psico: "Adquiere una Fobia, una Delusión y un Hábito personal odioso; solo tendrá Aspectos negativos." },
  { min: 15, shock: "Incapacitado tantos minutos como estrés ganado + grado de fracaso; grita, llora y corre sin control.", psico: "Catatonia: tantos días como estrés ganado + grado de fracaso." },
  { min: 10, shock: "Se queda sin respiración 6 turnos: daño 2 + estrés ganado + grado de fracaso (ignora RD).", psico: "Elige 3 entre Fobia, Delusión, Hábito personal odioso u Obsesión." },
  { min: 5, shock: "Catatonia: días igual a estrés ganado + grado de fracaso.", psico: "Catatonia: semanas igual a estrés ganado + grado de fracaso." },
  { min: -999, shock: "Coma: días igual a estrés ganado + grado de fracaso.", psico: "Amnesia total: el DJ retira la hoja y se rellena de nuevo según se usen los rasgos." }
];

/* -------------------------------------------- */
/*  Curación natural (pág. 249)                 */
/* -------------------------------------------- */
WALKURE.curacionNatural = {
  rasguno: { label: "Rasguños", plazo: "15 minutos", peor: 5, mejor: 9, texto: ["La herida empeora un nivel.", "La gravedad no varía.", "La herida se cura."] },
  herido:  { label: "Herido", plazo: "24 horas", peor: 5, mejor: 9, texto: ["La herida empeora 1 PV.", "La gravedad no varía.", "Se cura 1 PV."] },
  grave:   { label: "Herida grave", plazo: "72 horas", peor: 5, mejor: 9, texto: ["La herida empeora 1 PV.", "La gravedad no varía.", "Se cura 1 PV."] },
  incap:   { label: "Incapacitado", plazo: "2 semanas", peor: 7, mejor: 11, texto: ["La herida empeora 1 PV.", "La gravedad no varía.", "Se cura 1 PV."] },
  moribundo: { label: "Moribundo", plazo: "—", peor: 99, mejor: 99, texto: ["Sin tratamiento médico, el personaje muere.", "", ""] }
};

/* -------------------------------------------- */
/*  Vehículos                                   */
/* -------------------------------------------- */
WALKURE.tiposVehiculo = {
  aeronave: { label: "Aeronave", habilidad: "pilotar:Aeronave" },
  andador: { label: "Andador (mech)", habilidad: "conducir:Andadores" },
  astronave: { label: "Astronave", habilidad: "pilotar:Astronave" },
  barco: { label: "Barco", habilidad: "pilotar:Barco" },
  ligero: { label: "Terrestre ligero", habilidad: "conducir:Ligeros" },
  pesado: { label: "Terrestre pesado", habilidad: "conducir:Pesados" },
  submarino: { label: "Submarino", habilidad: "pilotar:Submarino" }
};

/* -------------------------------------------- */
/*  Utilidades                                  */
/* -------------------------------------------- */
/** Redondeo del manual: .5 o más hacia arriba (pág. 148). */
export function roundHalfUp(x) {
  return Math.floor(x + 0.5);
}

/** Coste en PD acumulado de tener una habilidad a nivel n desde nivel 0 (pág. 157). */
export function costeNiveles(n) {
  n = Math.max(0, Math.floor(n ?? 0));
  return n * (n + 1);
}

/** Estado del humano según la tabla de efectos del estrés. */
export function efectoEstres(humanidadMenosEstres) {
  return WALKURE.efectosEstres.find(e => humanidadMenosEstres >= e.min) ?? WALKURE.efectosEstres.at(-1);
}

/* -------------------------------------------- */
/*  Estados de token                            */
/* -------------------------------------------- */
WALKURE.estados = [
  { id: "herido",       name: "Herido (−1)",                 img: "icons/svg/blood.svg" },
  { id: "grave",        name: "Gravemente herido (−3)",      img: "icons/svg/degen.svg" },
  { id: "incapacitado", name: "Incapacitado (−6)",           img: "icons/svg/falling.svg" },
  { id: "moribundo",    name: "Moribundo",                   img: "icons/svg/skull.svg" },
  { id: "aturdido",     name: "Aturdido",                    img: "icons/svg/daze.svg" },
  { id: "inconsciente", name: "Inconsciente (exhausto)",     img: "icons/svg/unconscious.svg" },
  { id: "dead",         name: "Muerto / fuera de combate",   img: "icons/svg/skull.svg" },
  { id: "arrodillado",  name: "Arrodillado (−1 a dispararle)", img: "icons/svg/downgrade.svg" },
  { id: "tumbado",      name: "Tumbado (−2 a dispararle)",   img: "icons/svg/falling.svg" },
  { id: "acubierto",    name: "A cubierto",                  img: "icons/svg/shield.svg" },
  { id: "inmovilizado", name: "Inmovilizado (+2 a dispararle)", img: "icons/svg/net.svg" },
  { id: "agarrado",     name: "Agarrado (½ AC)",             img: "icons/svg/paralysis.svg" },
  { id: "sorprendido",  name: "Sorprendido (½ AC)",          img: "icons/svg/hazard.svg" },
  { id: "apuntando",    name: "Apuntando",                   img: "icons/svg/target.svg" },
  { id: "cegado",       name: "Cegado",                      img: "icons/svg/blind.svg" },
  { id: "ardiendo",     name: "Ardiendo",                    img: "icons/svg/fire.svg" }
];

/** Efecto de cada parte del cuerpo cuando el impacto llega a Herido o peor. */
WALKURE.efectosParte = {
  brazo: "Brazo inutilizado: limitación «Sin un brazo» hasta que se cure (sin PD).",
  pierna: "Pierna inutilizada: limitación «Sin una pierna» hasta que se cure (sin PD).",
  mano: "Mano herida: −1 adicional al manipular con ella; suelta lo que llevara.",
  ojo: "Ojo dañado: limitación «Sentido deficiente (ceguera)» hasta que se cure.",
  pie: "Pie inutilizado: MOV a la mitad hasta que se cure.",
  rodilla: "Rodilla inutilizada: −2 MOV durante 5 turnos y «Sin una pierna» hasta que se cure."
};
