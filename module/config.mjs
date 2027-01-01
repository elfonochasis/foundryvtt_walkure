import { registraDatos, D } from "./i18n.mjs";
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
  mediocre:     { label: D("cdb-engine.Datos._.Mediocre", "Mediocre"),     pd: 75,  talentos: 20,   dones: 15,   limitaciones: 3, habilidades: D("cdb-engine.Datos._.Hasta2HabilidadesA3", "Hasta 2 habilidades a +3") },
  normal:       { label: D("cdb-engine.Datos._.Normal", "Normal"),       pd: 100, talentos: 25,   dones: 20,   limitaciones: 2, habilidades: D("cdb-engine.Datos._.Hasta3HabilidadesA3Y", "Hasta 3 habilidades a +3 y 1 a +4 (o 4 a +3)") },
  grande:       { label: D("cdb-engine.Datos._.Grande", "Grande"),       pd: 150, talentos: 30,   dones: 25,   limitaciones: 1, habilidades: D("cdb-engine.Datos._.Hasta1HabilidadA5", "Hasta 1 habilidad a +5") },
  legendario:   { label: D("cdb-engine.Datos._.Legendario", "Legendario"),   pd: 200, talentos: 50,   dones: 40,   limitaciones: 1, habilidades: D("cdb-engine.Datos._.Hasta2HabilidadesA5Y", "Hasta 2 habilidades a +5 y 1 a +6") },
  superheroico: { label: D("cdb-engine.Datos._.Superheroico", "Superheroico"), pd: 300, talentos: null, dones: null, limitaciones: 0, habilidades: D("cdb-engine.Datos._.SinLimiteDeNivel", "Sin límite de nivel") }
};

/* -------------------------------------------- */
/*  Épocas de juego y habilidades entrenadas    */
/* -------------------------------------------- */
WALKURE.epocas = {
  "2gm": {
    label: "II Guerra Mundial (NT 6)",
    entrenadas: ["agilidad", "atencion", "escalar", "esquivar", "pelea", "vigor", "voluntad"],
    aElegir: 3,
    opciones: D("cdb-engine.Datos._.Elige3EntreArcosArmasArrojadizas", "Elige 3 entre: Arcos, Armas Arrojadizas, Armas Cuerpo a Cuerpo, Conducir (Ligeros), Etiqueta, Mecánica, Montar, Nadar, Supervivencia o un Conocimiento/Ciencia.")
  },
  "guerraFria": {
    label: D("cdb-engine.Datos._.GuerraFriaNt67", "Guerra Fría (NT 6-7)"),
    entrenadas: ["agilidad", "atencion", "conducir:Ligeros", "escalar", "esquivar", "etiqueta", "pelea", "vigor", "voluntad"],
    aElegir: 1,
    opciones: D("cdb-engine.Datos._.EligeComoEntrenadoUnConocimientoO", "Elige como entrenado un Conocimiento o Ciencia que no proporcione tu plantilla.")
  },
  "2075": {
    label: D("cdb-engine.Datos._.Ano2075Nt78", "Año 2075 (NT 7-8)"),
    entrenadas: ["agilidad", "atencion", "computadora", "conducir:Ligeros", "esquivar", "etiqueta", "pelea", "vigor", "voluntad"],
    aElegir: 1,
    opciones: D("cdb-engine.Datos._.EligeComoEntrenadoUnConocimientoO", "Elige como entrenado un Conocimiento o Ciencia que no proporcione tu plantilla.")
  }
};

/* -------------------------------------------- */
/*  Habilidades (pág. 157-167)                  */
/* -------------------------------------------- */
// clave -> { label, cat, nt (si lleva /NT), esp (si requiere especialidad) }
WALKURE.habilidades = {
  poder:                { label: D("cdb-engine.Datos._.Poder", "Poder"), cat: "poderes", esp: [] },
  agilidad:             { label: D("cdb-engine.Datos._.Agilidad", "Agilidad"), cat: "fisica" },
  arcos:                { label: D("cdb-engine.Datos._.Arcos", "Arcos"), cat: "combate" },
  armasCortas:          { label: D("cdb-engine.Datos._.ArmasCortas", "Armas Cortas"), cat: "combate", nt: true },
  armasLargas:          { label: D("cdb-engine.Datos._.ArmasLargas", "Armas Largas"), cat: "combate", nt: true },
  armasArrojadizas:     { label: D("cdb-engine.Datos._.ArmasArrojadizas", "Armas Arrojadizas"), cat: "combate" },
  armasCaC:             { label: D("cdb-engine.Datos._.ArmasCuerpoACuerpo", "Armas Cuerpo a Cuerpo"), cat: "combate", nt: true },
  armasMontadas:        { label: D("cdb-engine.Datos._.ArmasMontadas", "Armas Montadas"), cat: "combate", nt: true },
  armasPesadas:         { label: D("cdb-engine.Datos._.ArmasPesadas", "Armas Pesadas"), cat: "combate", nt: true },
  atencion:             { label: D("cdb-engine.Datos._.Atencion", "Atención"), cat: "percepcion" },
  averiguarIntenciones: { label: D("cdb-engine.Datos._.AveriguarIntenciones", "Averiguar Intenciones"), cat: "social" },
  ciencia:              { label: D("cdb-engine.Datos._.Ciencia", "Ciencia"), cat: "conocimiento", nt: true, esp: [D("cdb-engine.Datos._.Biologia", "Biología"), D("cdb-engine.Datos._.Fisica", "Física"), D("cdb-engine.Datos._.Forense", "Forense"), D("cdb-engine.Datos._.Genetica", "Genética"), D("cdb-engine.Datos._.Informatica", "Informática"), D("cdb-engine.Datos._.Ingenieria", "Ingeniería"), D("cdb-engine.Datos._.Medicina", "Medicina"), D("cdb-engine.Datos._.Quimica", "Química"), D("cdb-engine.Datos._.Robotica", "Robótica")] },
  computadora:          { label: D("cdb-engine.Datos._.Computadora", "Computadora"), cat: "tecnica", nt: true },
  comunicaciones:       { label: D("cdb-engine.Datos._.Comunicaciones", "Comunicaciones"), cat: "tecnica", nt: true },
  conducir:             { label: D("cdb-engine.Datos._.ConducirVehiculos", "Conducir Vehículos"), cat: "vehiculos", nt: true, esp: [D("cdb-engine.Datos._.Ligeros", "Ligeros"), D("cdb-engine.Datos._.Pesados", "Pesados"), D("cdb-engine.Datos._.Andadores", "Andadores")] },
  conocimiento:         { label: D("cdb-engine.Datos._.Conocimiento", "Conocimiento"), cat: "conocimiento", nt: true, esp: [D("cdb-engine.Datos._.Antropologia", "Antropología"), D("cdb-engine.Datos._.Arte", "Arte"), D("cdb-engine.Datos._.Historia", "Historia"), D("cdb-engine.Datos._.Leyes", "Leyes"), D("cdb-engine.Datos._.Linguistica", "Lingüística"), D("cdb-engine.Datos._.Psicologia", "Psicología"), D("cdb-engine.Datos._.Sociologia", "Sociología"), D("cdb-engine.Datos._.Teologia", "Teología")] },
  delito:               { label: D("cdb-engine.Datos._.Delito", "Delito"), cat: "social" },
  demoliciones:         { label: D("cdb-engine.Datos._.Demoliciones", "Demoliciones"), cat: "tecnica", nt: true },
  disfraz:              { label: D("cdb-engine.Datos._.Disfraz", "Disfraz"), cat: "social" },
  electronica:          { label: D("cdb-engine.Datos._.Electronica", "Electrónica"), cat: "tecnica", nt: true },
  enganar:              { label: D("cdb-engine.Datos._.Enganar", "Engañar"), cat: "social" },
  escalar:              { label: D("cdb-engine.Datos._.Escalar", "Escalar"), cat: "fisica" },
  esquivar:             { label: D("cdb-engine.UI.Esquivar", "Esquivar"), cat: "combate" },
  etiqueta:             { label: D("cdb-engine.Datos._.Etiqueta", "Etiqueta"), cat: "social" },
  instruccion:          { label: D("cdb-engine.Datos._.Instruccion", "Instrucción"), cat: "social" },
  intimidar:            { label: D("cdb-engine.Datos._.Intimidar", "Intimidar"), cat: "social" },
  lenguaje:             { label: D("cdb-engine.Datos._.Lenguaje", "Lenguaje"), cat: "conocimiento", esp: [D("cdb-engine.Datos._.Aleman", "Alemán"), D("cdb-engine.Datos._.Ingles", "Inglés"), D("cdb-engine.Datos._.Ruso", "Ruso"), D("cdb-engine.Datos._.Chino", "Chino"), D("cdb-engine.Datos._.Japones", "Japonés"), D("cdb-engine.Datos._.Italiano", "Italiano"), D("cdb-engine.Datos._.Frances", "Francés"), D("cdb-engine.Datos._.Espanol", "Español")] },
  liderazgo:            { label: D("cdb-engine.UI.Liderazgo", "Liderazgo"), cat: "social" },
  mecanica:             { label: D("cdb-engine.Datos._.Mecanica", "Mecánica"), cat: "tecnica", nt: true },
  montar:               { label: D("cdb-engine.Datos._.Montar", "Montar"), cat: "fisica", esp: ["Caballo"] },
  nadar:                { label: D("cdb-engine.Datos._.Nadar", "Nadar"), cat: "fisica" },
  navegacion:           { label: D("cdb-engine.Datos._.Navegacion", "Navegación"), cat: "tecnica", nt: true },
  observador:           { label: D("cdb-engine.Datos._.Observador", "Observador"), cat: "combate", nt: true },
  pelea:                { label: D("cdb-engine.Datos._.Pelea", "Pelea"), cat: "combate" },
  persuadir:            { label: D("cdb-engine.Datos._.Persuadir", "Persuadir"), cat: "social" },
  pilotar:              { label: D("cdb-engine.Datos._.Pilotar", "Pilotar"), cat: "vehiculos", nt: true, esp: [D("cdb-engine.Datos._.Aeronave", "Aeronave"), D("cdb-engine.Datos._.Astronave", "Astronave"), D("cdb-engine.Datos._.Barco", "Barco"), D("cdb-engine.Datos._.Submarino", "Submarino")] },
  primerosAuxilios:     { label: D("cdb-engine.Datos._.PrimerosAuxilios", "Primeros Auxilios"), cat: "tecnica", nt: true },
  sensores:             { label: D("cdb-engine.UI.Sensores", "Sensores"), cat: "tecnica", nt: true },
  sigilo:               { label: D("cdb-engine.Datos._.Sigilo", "Sigilo"), cat: "fisica" },
  supervivencia:        { label: D("cdb-engine.Datos._.Supervivencia", "Supervivencia"), cat: "fisica" },
  vigor:                { label: D("cdb-engine.Datos._.Vigor", "Vigor"), cat: "fisica" },
  voluntad:             { label: D("cdb-engine.Datos._.Voluntad", "Voluntad"), cat: "mental" }
};

WALKURE.categoriasHabilidad = {
  fisica: D("cdb-engine.Datos._.Fisicas", "Físicas"),
  percepcion: D("cdb-engine.Datos._.Percepcion", "Percepción"),
  mental: D("cdb-engine.Datos._.Mentales", "Mentales"),
  combate: D("cdb-engine.Datos._.Combate", "Combate"),
  social: D("cdb-engine.Datos._.Sociales", "Sociales"),
  tecnica: D("cdb-engine.Datos._.Tecnicas", "Técnicas"),
  vehiculos: D("cdb-engine.Datos._.Vehiculos", "Vehículos"),
  conocimiento: D("cdb-engine.Datos._.Conocimientos", "Conocimientos"),
  poderes: D("cdb-engine.Datos._.Poderes", "Poderes")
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
  5: D("cdb-engine.Datos._.Facil5", "Fácil (5)"),
  7: D("cdb-engine.Datos._.Trivial7", "Trivial (7)"),
  9: D("cdb-engine.Datos._.Media9", "Media (9)"),
  11: D("cdb-engine.Datos._.Desafiante11", "Desafiante (11)"),
  13: D("cdb-engine.Datos._.Dificil13", "Difícil (13)"),
  15: D("cdb-engine.Datos._.MuyDificil15", "Muy Difícil (15)"),
  17: D("cdb-engine.Datos._.Asombrosa17", "Asombrosa (17)"),
  19: D("cdb-engine.Datos._.Legendaria19", "Legendaria (19)"),
  21: D("cdb-engine.Datos._.Imposible21", "Imposible (21)")
};

/* -------------------------------------------- */
/*  Categorías de heridas y fatiga (pág. 146)   */
/* -------------------------------------------- */
WALKURE.heridas = [
  { key: "rasguno",    label: D("cdb-engine.Datos._.Rasguno", "Rasguño"),           pen: 0,  formula: (v) => v + 4 },
  { key: "herido",     label: D("cdb-engine.Datos._.Herido", "Herido"),            pen: -1, formula: (v) => v + 1 },
  { key: "grave",      label: D("cdb-engine.Datos._.GravementeHerido", "Gravemente Herido"), pen: -2, formula: (v) => roundHalfUp((v + 2) / 2) },
  { key: "incap",      label: D("cdb-engine.Datos._.Incapacitado", "Incapacitado"),      pen: -3, formula: (v) => roundHalfUp((v + 4) / 4) },
  { key: "moribundo",  label: D("cdb-engine.Datos._.Moribundo", "Moribundo"),         pen: null, formula: (v) => roundHalfUp((v + 8) / 8) }
];
WALKURE.heridasSecundario = [
  { key: "rasguno", label: D("cdb-engine.Datos._.Rasguno", "Rasguño"), pen: 0, formula: () => 6 },
  { key: "herido",  label: D("cdb-engine.Datos._.Herido", "Herido"),  pen: -1, formula: () => 1 },
  { key: "fuera",   label: D("cdb-engine.Datos._.FueraDeCombate", "Fuera de Combate"), pen: null, formula: () => 1 }
];
WALKURE.fatiga = [
  { key: "fatigado",  label: D("cdb-engine.Datos._.Fatigado", "Fatigado"),             pen: 0,  formula: (v) => v + 4 },
  { key: "aturdido",  label: D("cdb-engine.Datos._.Aturdido", "Aturdido"),             pen: -1, formula: (v) => v + 1 },
  { key: "grave",     label: D("cdb-engine.Datos._.GravementeAturdido", "Gravemente Aturdido"),  pen: -2, formula: (v) => roundHalfUp((v + 2) / 2) },
  { key: "incap",     label: D("cdb-engine.Datos._.Incapacitado", "Incapacitado"),         pen: -3, formula: (v) => roundHalfUp((v + 4) / 4) },
  { key: "exhausto",  label: D("cdb-engine.Datos._.Exhausto", "Exhausto"),             pen: null, formula: (v) => roundHalfUp((v + 8) / 8) }
];
WALKURE.averias = [
  { key: "abollado",     label: D("cdb-engine.Datos._.Abollado", "Abollado"),           pen: 0,  formula: (b) => b + 6 },
  { key: "danado",       label: D("cdb-engine.Datos._.Danado", "Dañado"),             pen: -1, formula: (b) => b + 4 },
  { key: "grave",        label: D("cdb-engine.Datos._.GravementeDanado", "Gravemente Dañado"),  pen: -2, formula: (b) => b + 2 },
  { key: "inmovilizado", label: D("cdb-engine.Datos._.Inmovilizado", "Inmovilizado"),       pen: null, formula: (b) => b },
  { key: "destruido",    label: D("cdb-engine.Datos._.Destruido", "Destruido"),          pen: null, formula: (b) => roundHalfUp((b + 2) / 2) }
];

/* -------------------------------------------- */
/*  Armas                                       */
/* -------------------------------------------- */
WALKURE.categoriasArma = {
  cac:        { label: D("cdb-engine.Datos._.CuerpoACuerpo", "Cuerpo a cuerpo"),  habilidad: "armasCaC",         ac: 3, distancia: false },
  pelea:      { label: D("cdb-engine.Datos._.NaturalPelea", "Natural / Pelea"),  habilidad: "pelea",            ac: 2, distancia: false },
  arrojadiza: { label: D("cdb-engine.Datos._.Arrojadiza", "Arrojadiza"),       habilidad: "armasArrojadizas", ac: 2, distancia: true, cerca: 1 },
  arco:       { label: D("cdb-engine.Datos._.Arco", "Arco"),             habilidad: "arcos",            ac: 3, distancia: true, cerca: 2 },
  corta:      { label: D("cdb-engine.Datos._.ArmaCorta", "Arma corta"),       habilidad: "armasCortas",      ac: 3, distancia: true, cerca: -1 },
  larga:      { label: D("cdb-engine.Datos._.ArmaLarga", "Arma larga"),       habilidad: "armasLargas",      ac: 3, distancia: true, cerca: 1 },
  pesada:     { label: D("cdb-engine.Datos._.ArmaPesada", "Arma pesada"),      habilidad: "armasPesadas",     ac: 4, distancia: true, cerca: 2 },
  montada:    { label: D("cdb-engine.Datos._.ArmaMontada", "Arma montada"),     habilidad: "armasMontadas",    ac: 3, distancia: true, cerca: 2 },
  explosivo:  { label: D("cdb-engine.Datos._.ExplosivoMina", "Explosivo / mina"), habilidad: "demoliciones",     ac: 3, distancia: false }
};

/** Modos de disparo (pág. 237-240). */
WALKURE.modosDisparo = {
  unico:     { label: D("cdb-engine.Datos._.DisparoUnico", "Disparo único"),              ataque: 0,  dano: 0, ac: 0, requiere: null },
  dobleTap:  { label: D("cdb-engine.Datos._.DobleTapDt", "Doble tap (DT)"),             ataque: -1, dano: 2, acFijo: 5, requiere: "DT" },
  corta:     { label: D("cdb-engine.Datos._.RafagaCortaR2R4", "Ráfaga corta (R2-R4)"),       ataque: -1, dano: 2, ac: 0, requiere: "R" },
  media:     { label: D("cdb-engine.Datos._.RafagaMediaA6A15", "Ráfaga media (A6-A15)"),      ataque: 0,  dano: 2, ac: 1, requiere: "A" },
  larga:     { label: D("cdb-engine.Datos._.RafagaLargaA16A20", "Ráfaga larga (A16-A20)"),     ataque: 1,  dano: 3, ac: 2, requiere: "A16" },
  cobertura: { label: D("cdb-engine.Datos._.FuegoDeCobertura", "Fuego de cobertura"),         ataque: 0,  dano: 0, acFijo: 5, requiere: "A" }
};

/** Apuntar a partes del cuerpo (pág. 237). */
WALKURE.partesCuerpo = {
  torso:   { label: D("cdb-engine.Datos._.TorsoNormal", "Torso (normal)"), dif: 0, efecto: D("cdb-engine.Datos._.DanoNormal", "Daño normal.") },
  brazo:   { label: D("cdb-engine.Datos._.Brazo", "Brazo"), dif: 2, efecto: D("cdb-engine.Datos._.ConHeridoOPeorElBrazo", "Con Herido o peor, el brazo queda inutilizado (limitación Sin un brazo hasta curarse).") },
  pierna:  { label: D("cdb-engine.Datos._.Pierna", "Pierna"), dif: 2, efecto: D("cdb-engine.Datos._.ConHeridoOPeorLaPierna", "Con Herido o peor, la pierna queda inutilizada (limitación Sin una pierna hasta curarse).") },
  cabeza:  { label: D("cdb-engine.Datos._.Cabeza", "Cabeza"), dif: 2, efecto: D("cdb-engine.Datos._.SiElDanoTotalTrasRd", "Si el daño total (tras RD) es 4 o más, +3 al daño.") },
  corazon: { label: D("cdb-engine.Datos._.Corazon", "Corazón"), dif: 4, efecto: D("cdb-engine.Datos._.SiElDanoTotalTrasRd", "Si el daño total (tras RD) es 4 o más, +3 al daño.") },
  mano:    { label: D("cdb-engine.Datos._.Mano", "Mano"), dif: 4, efecto: D("cdb-engine.Datos._.ConHeridoOPeor1Adicional", "Con Herido o peor, -1 adicional al usar esa mano; suelta lo que lleve.") },
  ojo:     { label: D("cdb-engine.Datos._.Ojo", "Ojo"), dif: 4, efecto: D("cdb-engine.Datos._.N2AlDanoSentidoDeficienteCeguera", "+2 al daño. Sentido deficiente (ceguera) hasta curarse.") },
  pie:     { label: D("cdb-engine.Datos._.Pie", "Pie"), dif: 4, efecto: D("cdb-engine.Datos._.ConHeridoOPeorElMov", "Con Herido o peor, el MOV se reduce a la mitad hasta curarse.") },
  rodilla: { label: D("cdb-engine.Datos._.Rodilla", "Rodilla"), dif: 4, efecto: D("cdb-engine.Datos._.ConHeridoOPeor2Mov", "Con Herido o peor, -2 MOV 5 turnos y Sin una pierna hasta curarse.") }
};

WALKURE.posturasObjetivo = {
  pie: { label: D("cdb-engine.Datos._.DePieNormal", "De pie / normal"), mod: 0 },
  arrodillado: { label: D("cdb-engine.Datos._.Arrodillado1", "Arrodillado (-1)"), mod: -1 },
  suelo: { label: D("cdb-engine.Datos._.TiradoEnElSuelo2", "Tirado en el suelo (-2)"), mod: -2 },
  inmovil: { label: D("cdb-engine.Datos._.InmovilizadoOInconsciente2", "Inmovilizado o inconsciente (+2)"), mod: 2 }
};

/* -------------------------------------------- */
/*  Maniobras y coste en AC (pág. 226)          */
/* -------------------------------------------- */
// tipo: mov | cac | dist | varias | marcial | gunkata | esgrima
// clase: ataque | defensa | null
WALKURE.maniobras = [
  { id: "ventana",        tipo: "mov", label: D("cdb-engine.Datos._.AtravesarUnaVentana", "Atravesar una ventana"), ac: 5 },
  { id: "levantarse",     tipo: "mov", label: D("cdb-engine.Datos._.Levantarse", "Levantarse"), ac: 2 },
  { id: "arrastrarse",    tipo: "mov", label: D("cdb-engine.Datos._.ArrastrarseElMov", "Arrastrarse el MOV"), ac: 3 },
  { id: "desplazarse",    tipo: "mov", label: D("cdb-engine.Datos._.DesplazarseElMov", "Desplazarse el MOV"), ac: 1 },
  { id: "escalarMov",     tipo: "mov", label: D("cdb-engine.Datos._.EscalarATuMov", "Escalar a tu MOV"), ac: 3 },
  { id: "esquivar",       tipo: "mov", label: D("cdb-engine.UI.Esquivar", "Esquivar"), ac: 1, clase: "defensa" },
  { id: "girar",          tipo: "mov", label: D("cdb-engine.Datos._.Girar180", "Girar 180º"), ac: 1 },
  { id: "cubierto",       tipo: "mov", label: D("cdb-engine.Datos._.PonerseACubierto", "Ponerse a cubierto"), ac: 1, clase: "defensa" },
  { id: "reconocimiento", tipo: "mov", label: D("cdb-engine.Datos._.ReconocimientoDelTerreno", "Reconocimiento del terreno"), ac: 1 },
  { id: "retroceder",     tipo: "mov", label: D("cdb-engine.Datos._.RetrocederElMov", "Retroceder el MOV"), ac: 3 },
  { id: "salirCobertura", tipo: "mov", label: D("cdb-engine.Datos._.SalirDeCobertura", "Salir de cobertura"), ac: 1 },
  { id: "saltar",         tipo: "mov", label: D("cdb-engine.Datos._.Saltar", "Saltar"), ac: 2 },
  { id: "tirarse",        tipo: "mov", label: D("cdb-engine.Datos._.TirarseAlSueloOArrodillarse", "Tirarse al suelo o arrodillarse"), ac: 1 },

  { id: "agarron",        tipo: "cac", label: D("cdb-engine.Datos._.Agarron", "Agarrón"), ac: 4, clase: "ataque", marcial: true },
  { id: "asfixiar",       tipo: "cac", label: D("cdb-engine.Datos._.Asfixiar", "Asfixiar"), ac: 4, clase: "ataque", marcial: true },
  { id: "cargar",         tipo: "cac", label: D("cdb-engine.Datos._.Cargar2Dano", "Cargar (+2 daño)"), ac: D("cdb-engine.Datos._.Vr", "Vr"), clase: "ataque" },
  { id: "desarmar",       tipo: "cac", label: D("cdb-engine.Datos._.Desarmar", "Desarmar"), ac: 3, clase: "ataque", marcial: true },
  { id: "escapar",        tipo: "cac", label: D("cdb-engine.Datos._.Escapar", "Escapar"), ac: 4, clase: "ataque", marcial: true },
  { id: "fintar",         tipo: "cac", label: D("cdb-engine.Datos._.Fintar", "Fintar"), ac: "+1", clase: "ataque" },
  { id: "parada",         tipo: "cac", label: D("cdb-engine.Datos._.ParadaConArmas", "Parada con armas"), ac: 2, clase: "defensa" },
  { id: "patada",         tipo: "cac", label: D("cdb-engine.Datos._.Patada", "Patada"), ac: 3, clase: "ataque" },
  { id: "presa",          tipo: "cac", label: D("cdb-engine.Datos._.Presa", "Presa"), ac: 4, clase: "ataque", marcial: true },
  { id: "punetazo",       tipo: "cac", label: D("cdb-engine.Datos._.Punetazo", "Puñetazo"), ac: 2, clase: "ataque" },
  { id: "armaCaC",        tipo: "cac", label: D("cdb-engine.Datos._.UsarArmaCuerpoACuerpo", "Usar arma cuerpo a cuerpo"), ac: 3, clase: "ataque" },
  { id: "armaCaC2",       tipo: "cac", label: D("cdb-engine.Datos._.UsarArmaCuerpoACuerpoA", "Usar arma cuerpo a cuerpo a 2 manos"), ac: 4, clase: "ataque" },

  { id: "apuntar",        tipo: "dist", label: D("cdb-engine.Datos._.Apuntar1AlAtaque", "Apuntar (+1 al ataque)"), ac: 2 },
  { id: "apuntarParte",   tipo: "dist", label: D("cdb-engine.Datos._.ApuntarAUnaParteDelCuerpo", "Apuntar a una parte del cuerpo"), ac: 2 },
  { id: "dispArco",       tipo: "dist", label: D("cdb-engine.Datos._.DispararArcos", "Disparar arcos"), ac: 3, clase: "ataque" },
  { id: "dispCorta",      tipo: "dist", label: D("cdb-engine.Datos._.DispararArmasCortas", "Disparar armas cortas"), ac: 3, clase: "ataque" },
  { id: "dispLarga",      tipo: "dist", label: D("cdb-engine.Datos._.DispararArmasLargas", "Disparar armas largas"), ac: 3, clase: "ataque" },
  { id: "dispPesada",     tipo: "dist", label: D("cdb-engine.Datos._.DispararArmasPesadas", "Disparar armas pesadas"), ac: 4, clase: "ataque" },
  { id: "dobleTap",       tipo: "dist", label: D("cdb-engine.Datos._.DobleTap", "Doble tap"), ac: 5, clase: "ataque" },
  { id: "cobertura",      tipo: "dist", label: D("cdb-engine.Datos._.FuegoDeCobertura", "Fuego de cobertura"), ac: 5, clase: "ataque" },
  { id: "lanzar",         tipo: "dist", label: D("cdb-engine.Datos._.Lanzar", "Lanzar"), ac: 2, clase: "ataque" },
  { id: "observador",     tipo: "dist", label: D("cdb-engine.Datos._.Observador", "Observador"), ac: 4 },
  { id: "rafagaCorta",    tipo: "dist", label: D("cdb-engine.Datos._.RafagaCorta", "Ráfaga corta"), ac: "AC", clase: "ataque" },
  { id: "rafagaMedia",    tipo: "dist", label: D("cdb-engine.Datos._.RafagaMedia", "Ráfaga media"), ac: "AC+1", clase: "ataque" },
  { id: "rafagaLarga",    tipo: "dist", label: D("cdb-engine.Datos._.RafagaLarga", "Ráfaga larga"), ac: "AC+2", clase: "ataque" },

  { id: "accionMental",   tipo: "varias", label: D("cdb-engine.Datos._.AccionMental", "Acción mental"), ac: 3 },
  { id: "abrirPuerta",    tipo: "varias", label: D("cdb-engine.Datos._.AbrirUnaPuerta", "Abrir una puerta"), ac: 2 },
  { id: "cogerObjeto",    tipo: "varias", label: D("cdb-engine.Datos._.CogerUnObjetoDelSuelo", "Coger un objeto del suelo"), ac: 3 },
  { id: "desenfundar",    tipo: "varias", label: D("cdb-engine.Datos._.DesenfundarUnArma", "Desenfundar un arma"), ac: 2 },
  { id: "guardar",        tipo: "varias", label: D("cdb-engine.Datos._.GuardarUnObjeto", "Guardar un objeto"), ac: 3 },
  { id: "recargarArco",   tipo: "varias", label: D("cdb-engine.Datos._.RecargarUnArco", "Recargar un arco"), ac: 2 },
  { id: "recargar",       tipo: "varias", label: D("cdb-engine.Datos._.RecargarUnArmaDeFuego", "Recargar un arma de fuego"), ac: 5 },
  { id: "sacarMano",      tipo: "varias", label: D("cdb-engine.Datos._.SacarObjetoAMano", "Sacar objeto a mano"), ac: 2 },
  { id: "sacarGuardado",  tipo: "varias", label: D("cdb-engine.Datos._.SacarObjetoGuardado", "Sacar objeto guardado"), ac: 3 },
  { id: "usoDon",         tipo: "varias", label: D("cdb-engine.Datos._.UsoDeDonesQueRequieranHabilidad", "Uso de Dones que requieran Habilidad"), ac: 3 },
  { id: "espera",         tipo: "varias", label: D("cdb-engine.Datos._.QuedarseALaEspera1Ac", "Quedarse a la espera (1 AC por momento)"), ac: 1 },

  { id: "bloqueo",        tipo: "marcial", label: D("cdb-engine.UI.Bloqueo", "Bloqueo"), ac: 3, clase: "defensa" },
  { id: "golpeAire",      tipo: "marcial", label: D("cdb-engine.Datos._.GolpeEnElAire3Movimiento", "Golpe en el aire (3 + movimiento)"), ac: D("cdb-engine.Datos._.Vr", "Vr"), clase: "ataque" },
  { id: "proyectar",      tipo: "marcial", label: D("cdb-engine.Datos._.Proyectar", "Proyectar"), ac: 4, clase: "ataque" },
  { id: "fuerzaOtro",     tipo: "marcial", label: D("cdb-engine.Datos._.UsarLaFuerzaDeOtro", "Usar la fuerza de otro"), ac: 5, clase: "ataque" },

  { id: "moverDisparar",  tipo: "gunkata", label: D("cdb-engine.Datos._.MoverYDisparar", "Mover y disparar"), ac: D("cdb-engine.Datos._.Vr", "Vr"), clase: "ataque" },
  { id: "esquivarDisp",   tipo: "gunkata", label: D("cdb-engine.Datos._.EsquivarDisparos", "Esquivar disparos"), ac: 1, clase: "defensa" },
  { id: "disparoAire",    tipo: "gunkata", label: D("cdb-engine.Datos._.DisparoEnElAire3Movimiento", "Disparo en el aire (3 + movimiento)"), ac: D("cdb-engine.Datos._.Vr", "Vr"), clase: "ataque" },
  { id: "disparoSimult",  tipo: "gunkata", label: D("cdb-engine.Datos._.DisparoSimultaneo4ConGunFu", "Disparo simultáneo (4 con Gun Fu)"), ac: 5, clase: "ataque" },
  { id: "sentidosGK",     tipo: "gunkata", label: D("cdb-engine.Datos._.SentidosDeCombate", "Sentidos de combate"), ac: 1 },

  { id: "ataqueDoble",    tipo: "esgrima", label: D("cdb-engine.Datos._.AtaqueDoble", "Ataque doble"), ac: 5, clase: "ataque" },
  { id: "bloqueoEsg",     tipo: "esgrima", label: D("cdb-engine.Datos._.BloqueoEsgrima", "Bloqueo (esgrima)"), ac: 3, clase: "defensa" },
  { id: "golpeAireEsg",   tipo: "esgrima", label: D("cdb-engine.Datos._.GolpeEnElAire3Movimiento", "Golpe en el aire (3 + movimiento)"), ac: D("cdb-engine.Datos._.Vr", "Vr"), clase: "ataque" },
  { id: "sentidosEsg",    tipo: "esgrima", label: D("cdb-engine.Datos._.SentidosDeCombate", "Sentidos de combate"), ac: 1 }
];

WALKURE.tiposManiobra = {
  mov: D("cdb-engine.Datos._.Movimiento", "Movimiento"),
  cac: D("cdb-engine.Datos._.CuerpoACuerpo", "Cuerpo a cuerpo"),
  dist: "A distancia",
  varias: D("cdb-engine.Datos._.Varias", "Varias"),
  marcial: D("cdb-engine.Datos._.ArtistaMarcial", "Artista marcial"),
  gunkata: D("cdb-engine.Datos._.GunKata", "Gun kata"),
  esgrima: D("cdb-engine.Datos._.MaestroDeEsgrima", "Maestro de esgrima")
};

/* -------------------------------------------- */
/*  Dones                                       */
/* -------------------------------------------- */
WALKURE.origenesDon = {
  biomod: D("cdb-engine.Datos._.Biomod", "Biomod"),
  implante: D("cdb-engine.Datos._.Implante", "Implante"),
  tecnologico: D("cdb-engine.Datos._.Tecnologico", "Tecnológico"),
  superheroico: D("cdb-engine.Datos._.Superheroico", "Superheroico"),
  magico: D("cdb-engine.Datos._.Magico", "Mágico"),
  psionico: D("cdb-engine.Datos._.Psionico", "Psiónico"),
  religioso: D("cdb-engine.Datos._.Religioso", "Religioso"),
  racial: D("cdb-engine.Datos._.Racial", "Racial")
};

/** Orígenes cuyos dones son «poderes» (magia, fe, psiónica, superpoderes). */
WALKURE.origenesPoder = ["magico", "psionico", "religioso", "superheroico"];

/** Consumo al usar un don (Causa Fatiga / Gasta Maná, CdB Engine pág. 146-147). */
WALKURE.consumosDon = { ninguno: D("cdb-engine.Datos._.SinCoste", "Sin coste"), fatiga: D("cdb-engine.Datos._.CausaFatiga", "Causa fatiga"), mana: D("cdb-engine.Datos._.GastaMana", "Gasta maná") };

/** Zonas de maná: horas por punto recuperado (lanzador / contenedores), CdB Engine tabla 6.9. */
WALKURE.zonasMana = {
  muyBajo: { label: D("cdb-engine.Datos._.ManaMuyBajo", "Maná muy bajo"), lanzador: 16, contenedor: 8 },
  bajo: { label: D("cdb-engine.Datos._.ManaBajo", "Maná bajo"), lanzador: 8, contenedor: 4 },
  normal: { label: D("cdb-engine.Datos._.ManaNormal", "Maná normal"), lanzador: 4, contenedor: 2 },
  alto: { label: D("cdb-engine.Datos._.ManaAlto", "Maná alto"), lanzador: 2, contenedor: 1 },
  muyAlto: { label: D("cdb-engine.Datos._.ManaMuyAlto", "Maná muy alto"), lanzador: 1, contenedor: 0.5 }
};

/* -------------------------------------------- */
/*  Estrés (pág. 218-221)                       */
/* -------------------------------------------- */
WALKURE.estresEjemplos = [
  { pts: 2, label: D("cdb-engine.Datos._.VerUnCadaverRecienteOUn", "Ver un cadáver reciente o un asesinato") },
  { pts: 2, label: D("cdb-engine.Datos._.VerOParticiparEnUnAccidente", "Ver o participar en un accidente grave de vehículo") },
  { pts: 3, label: D("cdb-engine.Datos._.VerComoTorturanAAlguienY", "Ver cómo torturan a alguien y no intentar impedirlo") },
  { pts: 4, label: D("cdb-engine.Datos._.VerUnCadaverTorturadoDescuartizadoO", "Ver un cadáver torturado, descuartizado o similar") },
  { pts: 4, label: D("cdb-engine.Datos._.DescubrirElCadaverDeUnSer", "Descubrir el cadáver de un ser querido") },
  { pts: 4, label: D("cdb-engine.Datos._.VerMuchosCadaveresUnCampoDe", "Ver muchos cadáveres, un campo de batalla o un atentado") },
  { pts: 5, label: D("cdb-engine.Datos._.DescubrirElCadaverDeUnSer2", "Descubrir el cadáver de un ser querido brutalmente asesinado") },
  { pts: 5, label: D("cdb-engine.Datos._.VerAsesinarOTorturarAUn", "Ver asesinar o torturar a un ser querido") },
  { pts: 5, label: D("cdb-engine.Datos._.SerControladoTecnologicamenteSufrirUnaVi", "Ser controlado tecnológicamente, sufrir una violación") },
  { pts: 6, label: D("cdb-engine.Datos._.TorturarAAlguienMatarAUn", "Torturar a alguien, matar a un ser querido") },
  { pts: 6, label: D("cdb-engine.Datos._.SerControladoYForzadoAActuar", "Ser controlado y forzado a actuar contra tus creencias") },
  { pts: 7, label: D("cdb-engine.Datos._.AsesinarASangreFriaAUn", "Asesinar a sangre fría a un ser querido o amigo") },
  { pts: 7, label: D("cdb-engine.Datos._.PoderSalvarACientosOMiles", "Poder salvar a cientos o miles y no hacerlo") },
  { pts: 8, label: D("cdb-engine.Datos._.SerResponsableDeLaMuerteDe", "Ser responsable de la muerte de cientos de personas") },
  { pts: 8, label: D("cdb-engine.Datos._.PracticarElCanibalismo", "Practicar el canibalismo") },
  { pts: 9, label: D("cdb-engine.Datos._.SerResponsableDeLaMuerteDe2", "Ser responsable de la muerte de miles o millones") }
];

/** Tabla de efectos del estrés según Humanidad − Estrés (pág. 220). */
WALKURE.efectosEstres = [
  { min: 90, shock: D("cdb-engine.Datos._.Aturdido1Turno", "Aturdido 1 turno."), psico: D("cdb-engine.Datos._.Aturdido3TurnosY3Puntos", "Aturdido 3 turnos y +3 puntos de fatiga.") },
  { min: 80, shock: D("cdb-engine.Datos._.Aturdido1TurnoY1Punto", "Aturdido 1 turno y +1 punto de fatiga."), psico: D("cdb-engine.Datos._.Aturdido6TurnosY6Puntos", "Aturdido 6 turnos y +6 puntos de fatiga.") },
  { min: 70, shock: D("cdb-engine.Datos._.Aturdido3TurnosY1Punto", "Aturdido 3 turnos y +1 punto de fatiga."), psico: D("cdb-engine.Datos._.TotalmenteDesorientadoGravementeAturdido", "Totalmente desorientado: Gravemente Aturdido tantos turnos como estrés ganado + grado de fracaso.") },
  { min: 60, shock: D("cdb-engine.Datos._.Aturdido3TurnosY3Puntos", "Aturdido 3 turnos y +3 puntos de fatiga."), psico: D("cdb-engine.Datos._.Aturdido2MinutosY9Puntos", "Aturdido 2 minutos y +9 puntos de fatiga. Vomita.") },
  { min: 50, shock: D("cdb-engine.Datos._.Aturdido6TurnosY3Puntos", "Aturdido 6 turnos y +3 puntos de fatiga."), psico: D("cdb-engine.Datos._.ElTerrorLeParalizaGravementeAturdido", "El terror le paraliza: Gravemente Aturdido tantos minutos como estrés ganado + grado de fracaso.") },
  { min: 40, shock: D("cdb-engine.Datos._.Aturdido6TurnosY6Puntos", "Aturdido 6 turnos y +6 puntos de fatiga."), psico: D("cdb-engine.Datos._.AdquiereUnAspectoNegativoDeFobia", "Adquiere un Aspecto negativo de Fobia (si ya tiene 3, cambia uno).") },
  { min: 35, shock: D("cdb-engine.Datos._.Aturdido9TurnosY6Puntos", "Aturdido 9 turnos y +6 puntos de fatiga."), psico: D("cdb-engine.Datos._.QuedaMudoTantasHorasComoEstres", "Queda mudo tantas horas como estrés ganado + grado de fracaso.") },
  { min: 30, shock: D("cdb-engine.Datos._.Aturdido2MinutosY6Puntos", "Aturdido 2 minutos y +6 puntos de fatiga. Vomita."), psico: D("cdb-engine.Datos._.AdquiereUnAspectoDeFobiaY", "Adquiere un Aspecto de Fobia y otro de Delusión (si ya tiene 3, cambia).") },
  { min: 25, shock: D("cdb-engine.Datos._.GravementeAturdido3MinutosY6", "Gravemente Aturdido 3 minutos y +6 de fatiga. Vomita y ve borroso 1 minuto."), psico: D("cdb-engine.Datos._.QuedaMudoTantosDiasComoEstres", "Queda mudo tantos días como estrés ganado + grado de fracaso.") },
  { min: 20, shock: D("cdb-engine.Datos._.LaLocuraLeDejaGravementeAturdido", "La locura le deja Gravemente Aturdido tantos minutos como estrés ganado + grado de fracaso."), psico: D("cdb-engine.Datos._.AdquiereUnaFobiaUnaDelusionY", "Adquiere una Fobia, una Delusión y un Hábito personal odioso; solo tendrá Aspectos negativos.") },
  { min: 15, shock: D("cdb-engine.Datos._.IncapacitadoTantosMinutosComoEstresGanad", "Incapacitado tantos minutos como estrés ganado + grado de fracaso; grita, llora y corre sin control."), psico: D("cdb-engine.Datos._.CatatoniaTantosDiasComoEstresGanado", "Catatonia: tantos días como estrés ganado + grado de fracaso.") },
  { min: 10, shock: D("cdb-engine.Datos._.SeQuedaSinRespiracion6Turnos", "Se queda sin respiración 6 turnos: daño 2 + estrés ganado + grado de fracaso (ignora RD)."), psico: D("cdb-engine.Datos._.Elige3EntreFobiaDelusionHabito", "Elige 3 entre Fobia, Delusión, Hábito personal odioso u Obsesión.") },
  { min: 5, shock: D("cdb-engine.Datos._.CatatoniaDiasIgualAEstresGanado", "Catatonia: días igual a estrés ganado + grado de fracaso."), psico: D("cdb-engine.Datos._.CatatoniaSemanasIgualAEstresGanado", "Catatonia: semanas igual a estrés ganado + grado de fracaso.") },
  { min: -999, shock: D("cdb-engine.Datos._.ComaDiasIgualAEstresGanado", "Coma: días igual a estrés ganado + grado de fracaso."), psico: D("cdb-engine.Datos._.AmnesiaTotalElDjRetiraLa", "Amnesia total: el DJ retira la hoja y se rellena de nuevo según se usen los rasgos.") }
];

/* -------------------------------------------- */
/*  Curación natural (pág. 249)                 */
/* -------------------------------------------- */
WALKURE.curacionNatural = {
  rasguno: { label: D("cdb-engine.Datos._.Rasgunos", "Rasguños"), plazo: "15 minutos", peor: 5, mejor: 9, texto: [D("cdb-engine.Datos._.LaHeridaEmpeoraUnNivel", "La herida empeora un nivel."), D("cdb-engine.Datos._.LaGravedadNoVaria", "La gravedad no varía."), D("cdb-engine.Datos._.LaHeridaSeCura", "La herida se cura.")] },
  herido:  { label: D("cdb-engine.Datos._.Herido", "Herido"), plazo: "24 horas", peor: 5, mejor: 9, texto: [D("cdb-engine.Datos._.LaHeridaEmpeora1Pv", "La herida empeora 1 PV."), D("cdb-engine.Datos._.LaGravedadNoVaria", "La gravedad no varía."), D("cdb-engine.Datos._.SeCura1Pv", "Se cura 1 PV.")] },
  grave:   { label: D("cdb-engine.Datos._.HeridaGrave", "Herida grave"), plazo: "72 horas", peor: 5, mejor: 9, texto: [D("cdb-engine.Datos._.LaHeridaEmpeora1Pv", "La herida empeora 1 PV."), D("cdb-engine.Datos._.LaGravedadNoVaria", "La gravedad no varía."), D("cdb-engine.Datos._.SeCura1Pv", "Se cura 1 PV.")] },
  incap:   { label: D("cdb-engine.Datos._.Incapacitado", "Incapacitado"), plazo: "2 semanas", peor: 7, mejor: 11, texto: [D("cdb-engine.Datos._.LaHeridaEmpeora1Pv", "La herida empeora 1 PV."), D("cdb-engine.Datos._.LaGravedadNoVaria", "La gravedad no varía."), D("cdb-engine.Datos._.SeCura1Pv", "Se cura 1 PV.")] },
  moribundo: { label: D("cdb-engine.Datos._.Moribundo", "Moribundo"), plazo: "—", peor: 99, mejor: 99, texto: [D("cdb-engine.Datos._.SinTratamientoMedicoElPersonajeMuere", "Sin tratamiento médico, el personaje muere."), "", ""] }
};

/* -------------------------------------------- */
/*  Vehículos                                   */
/* -------------------------------------------- */
WALKURE.tiposVehiculo = {
  aeronave: { label: D("cdb-engine.Datos._.Aeronave", "Aeronave"), habilidad: "pilotar:Aeronave" },
  andador: { label: D("cdb-engine.Datos._.AndadorMech", "Andador (mech)"), habilidad: "conducir:Andadores" },
  astronave: { label: D("cdb-engine.Datos._.Astronave", "Astronave"), habilidad: "pilotar:Astronave" },
  barco: { label: D("cdb-engine.Datos._.Barco", "Barco"), habilidad: "pilotar:Barco" },
  ligero: { label: D("cdb-engine.Datos._.TerrestreLigero", "Terrestre ligero"), habilidad: "conducir:Ligeros" },
  pesado: { label: D("cdb-engine.Datos._.TerrestrePesado", "Terrestre pesado"), habilidad: "conducir:Pesados" },
  submarino: { label: D("cdb-engine.Datos._.Submarino", "Submarino"), habilidad: "pilotar:Submarino" }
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
  { id: "herido",       name: D("cdb-engine.Datos._.Herido1", "Herido (−1)"),                 img: "icons/svg/blood.svg" },
  { id: "grave",        name: D("cdb-engine.Datos._.GravementeHerido3", "Gravemente herido (−3)"),      img: "icons/svg/degen.svg" },
  { id: "incapacitado", name: D("cdb-engine.Datos._.Incapacitado6", "Incapacitado (−6)"),           img: "icons/svg/falling.svg" },
  { id: "moribundo",    name: D("cdb-engine.Datos._.Moribundo", "Moribundo"),                   img: "icons/svg/skull.svg" },
  { id: "aturdido",     name: D("cdb-engine.Datos._.Aturdido", "Aturdido"),                    img: "icons/svg/daze.svg" },
  { id: "inconsciente", name: D("cdb-engine.Datos._.InconscienteExhausto", "Inconsciente (exhausto)"),     img: "icons/svg/unconscious.svg" },
  { id: "dead",         name: D("cdb-engine.Datos._.MuertoFueraDeCombate", "Muerto / fuera de combate"),   img: "icons/svg/skull.svg" },
  { id: "arrodillado",  name: D("cdb-engine.Datos._.Arrodillado1ADispararle", "Arrodillado (−1 a dispararle)"), img: "icons/svg/downgrade.svg" },
  { id: "tumbado",      name: D("cdb-engine.Datos._.Tumbado2ADispararle", "Tumbado (−2 a dispararle)"),   img: "icons/svg/falling.svg" },
  { id: "acubierto",    name: "A cubierto",                  img: "icons/svg/shield.svg" },
  { id: "inmovilizado", name: D("cdb-engine.Datos._.Inmovilizado2ADispararle", "Inmovilizado (+2 a dispararle)"), img: "icons/svg/net.svg" },
  { id: "agarrado",     name: D("cdb-engine.Datos._.AgarradoAc", "Agarrado (½ AC)"),             img: "icons/svg/paralysis.svg" },
  { id: "sorprendido",  name: D("cdb-engine.Datos._.SorprendidoAc", "Sorprendido (½ AC)"),          img: "icons/svg/hazard.svg" },
  { id: "apuntando",    name: D("cdb-engine.Datos._.Apuntando", "Apuntando"),                   img: "icons/svg/target.svg" },
  { id: "cegado",       name: D("cdb-engine.Datos._.Cegado", "Cegado"),                      img: "icons/svg/blind.svg" },
  { id: "ardiendo",     name: D("cdb-engine.Datos._.Ardiendo", "Ardiendo"),                    img: "icons/svg/fire.svg" }
];

/** Efecto de cada parte del cuerpo cuando el impacto llega a Herido o peor. */
WALKURE.efectosParte = {
  brazo: D("cdb-engine.Datos._.BrazoInutilizadoLimitacionSinUnBrazo", "Brazo inutilizado: limitación «Sin un brazo» hasta que se cure (sin PD)."),
  pierna: D("cdb-engine.Datos._.PiernaInutilizadaLimitacionSinUnaPierna", "Pierna inutilizada: limitación «Sin una pierna» hasta que se cure (sin PD)."),
  mano: D("cdb-engine.Datos._.ManoHerida1AdicionalAlManipular", "Mano herida: −1 adicional al manipular con ella; suelta lo que llevara."),
  ojo: D("cdb-engine.Datos._.OjoDanadoLimitacionSentidoDeficienteCegu", "Ojo dañado: limitación «Sentido deficiente (ceguera)» hasta que se cure."),
  pie: D("cdb-engine.Datos._.PieInutilizadoMovALaMitad", "Pie inutilizado: MOV a la mitad hasta que se cure."),
  rodilla: D("cdb-engine.Datos._.RodillaInutilizada2MovDurante5", "Rodilla inutilizada: −2 MOV durante 5 turnos y «Sin una pierna» hasta que se cure.")
};

registraDatos({ WALKURE });
