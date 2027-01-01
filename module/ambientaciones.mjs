/**
 * Ambientaciones del sistema: Walküre, CdB Engine genérico y Peacemaker.
 * Todas comparten el motor (CdB Engine); cambian las habilidades disponibles,
 * las épocas/procedencias de creación, el estilo visual y los compendios.
 */
import { WALKURE } from "./config.mjs";
import { D, registraDatos } from "./i18n.mjs";

/* Habilidades que no existen en Walküre (se añaden siempre para que los objetos de cualquier ambientación resuelvan su clave). */
const EXTRA_HABILIDADES = {
  armas1M:      { label: "Armas a 1 Mano", cat: "combate", nt: true },
  armas2M:      { label: "Armas a 2 Manos", cat: "combate", nt: true },
  armasPolvora: { label: "Armas de Pólvora", cat: "combate", nt: true },
  ballestas:    { label: "Ballestas", cat: "combate" },
  oficio:       { label: "Oficio", cat: "tecnica", nt: true, esp: ["Agricultor", "Alfarero", "Carpintero", "Cocinero", "Escribano", "Ganadero", "Herrero", "Joyero", "Minero", "Sastre", "Tahúr"] }
};

/* Habilidades con disponibilidad por NT en CdB Engine (Manual del Jugador, cap. 4). */
const DISPONIBLE = {
  armas1M: [1, 5], armas2M: [1, 5], armasPolvora: [1, 5], ballestas: [1, 5], montar: [1, 10], oficio: [1, 6],
  armasCortas: [6, 10], armasLargas: [6, 10], armasCaC: [6, 10], armasMontadas: [6, 10], armasPesadas: [6, 10],
  computadora: [6, 10], demoliciones: [6, 10], electronica: [6, 10], observador: [6, 10], sensores: [6, 10],
  comunicaciones: [5, 10], primerosAuxilios: [5, 10], navegacion: [1, 10]
};
const TODAS_CDB = ["agilidad", "arcos", "armasArrojadizas", "armas1M", "armas2M", "armasCortas", "armasCaC", "armasPolvora", "armasLargas",
  "armasMontadas", "armasPesadas", "atencion", "averiguarIntenciones", "ballestas", "computadora", "comunicaciones", "delito", "demoliciones",
  "disfraz", "electronica", "enganar", "escalar", "esquivar", "etiqueta", "instruccion", "intimidar", "liderazgo", "mecanica", "montar", "nadar",
  "navegacion", "observador", "pelea", "persuadir", "primerosAuxilios", "sensores", "sigilo", "supervivencia", "vigor", "voluntad"];
const baseCdB = (nt0, nt1) => [
  ...TODAS_CDB.filter(k => { const d = DISPONIBLE[k]; return !d || (d[0] <= nt1 && d[1] >= nt0); }),
  ...(nt1 >= 5 ? ["conducir:Ligeros"] : []), "lenguaje:Materna"
];

const PM_BASE = ["agilidad", "arcos", "armasArrojadizas", "armas1M", "armas2M", "armasCortas", "armasLargas", "armasPesadas", "atencion",
  "averiguarIntenciones", "comunicaciones", "delito", "demoliciones", "disfraz", "enganar", "escalar", "esquivar", "etiqueta", "instruccion",
  "intimidar", "liderazgo", "mecanica", "montar", "nadar", "navegacion", "pelea", "persuadir", "primerosAuxilios", "sigilo", "supervivencia",
  "vigor", "voluntad", "conducir:Carros", "lenguaje:Materna"];

export const AMBIENTACIONES = {
  walkure: {
    label: "Walküre",
    tema: "walkure",
    etiquetaEpoca: "Época",
    nivelMax: 12,
    packs: ["wk-", "sud-"],
    carpeta: ["Walküre", "Sturm und Drang"],
    textos: { titulo: "WALKÜRE", archivo: "Archivo central · Sección de personal", numero: "Expediente Nº", placeholder: "W-0000",
      subPJ: "Hoja de servicio y expediente personal", subPNJ: "Ficha de personal no jugador", foto: "Fotografía", origen: "Nacionalidad",
      cargo: "Rango / cargo", selloPJ: "CLASIFICADO", archivoVeh: "Parque móvil · Ficha técnica" }
    // épocas y habilidades: las de config.mjs
  },
  cdb: {
    label: "CdB Engine (genérico)",
    tema: "cdb",
    etiquetaEpoca: "NT",
    nivelMax: 12,
    packs: ["cdb-"],
    carpeta: ["CdB Engine"],
    textos: { titulo: "CdB ENGINE", archivo: "Crónica de aventuras", numero: "Registro", placeholder: "—",
      subPJ: "Hoja de personaje", subPNJ: "Personaje no jugador", foto: "Retrato", origen: "Raza / pueblo",
      cargo: "Título / cargo", selloPJ: "HÉROE", archivoVeh: "Vehículo · Ficha técnica" },
    epocas: {
      nt1_4: { label: "NT 1-4 (Antigüedad a Renacimiento)", corta: "NT 1-4", nt: 3, base: baseCdB(1, 4),
        entrenadas: ["agilidad", "atencion", "escalar", "esquivar", "pelea", "supervivencia", "vigor", "voluntad"], aElegir: 2,
        opciones: "Elige una entre Arcos, Armas Arrojadizas, Armas a 1 Mano, Armas a 2 Manos o Ballestas, y otra entre Etiqueta, Montar o Nadar." },
      nt5: { label: "NT 5 (Revolución industrial)", corta: "NT 5", nt: 5, base: baseCdB(5, 5),
        entrenadas: ["agilidad", "atencion", "escalar", "esquivar", "pelea", "supervivencia", "vigor", "voluntad"], aElegir: 2,
        opciones: "Elige una entre Arcos, Armas Arrojadizas, Armas a 1 Mano, Armas de Pólvora o Ballestas, y otra entre Etiqueta, Montar o Nadar." },
      nt6: { label: "NT 6 (Siglo XX)", corta: "NT 6", nt: 6, base: baseCdB(6, 6),
        entrenadas: ["agilidad", "atencion", "conducir:Ligeros", "escalar", "esquivar", "pelea", "vigor", "voluntad"], aElegir: 2,
        opciones: "Elige una entre Armas Arrojadizas, Armas Cortas, Armas Largas o Etiqueta, y otra entre Conocimiento (Arte o Historia), Ciencia (Biología, Física, Matemáticas o Química) o Computadora." },
      nt7_10: { label: "NT 7-10 (Futuro)", corta: "NT 7-10", nt: 8, base: baseCdB(7, 10),
        entrenadas: ["agilidad", "atencion", "escalar", "esquivar", "pelea", "vigor", "voluntad"], aElegir: 3,
        opciones: "Elige una entre Armas Cortas, Armas Largas, Computadora, Comunicaciones, Etiqueta o Sensores; un Conocimiento o Ciencia cualquiera; y Conducir Vehículo (Ligeros) o Pilotar (Aeronave o Astronave)." }
    },
    especialidades: {
      lenguaje: ["Común", "Élfico", "Enano", "Orco", "Dracónico", "Galáctico"],
      conducir: ["Ligeros", "Pesados", "Andadores", "Carros"],
      pilotar: ["Aeronave", "Astronave", "Barco", "Submarino"],
      montar: ["Caballo", "Camello", "Grifo", "Dragón"],
      ciencia: ["Biología", "Física", "Genética", "Geología", "Informática", "Ingeniería", "Matemáticas", "Medicina", "Química", "Robótica", "Xenología"],
      conocimiento: ["Antropología", "Arte", "Arcano", "Geografía", "Historia", "Leyes", "Lingüística", "Psicología", "Sociología", "Teología"]
    }
  },
  peacemaker: {
    label: "Peacemaker",
    tema: "peacemaker",
    etiquetaEpoca: "Procedencia",
    nivelMax: 6,
    packs: ["pm-"],
    carpeta: ["Peacemaker"],
    textos: { titulo: "PEACEMAKER", archivo: "Oficina del sheriff · Registro del condado", numero: "Recompensa $", placeholder: "500",
      subPJ: "Se busca · Vivo o muerto", subPNJ: "Personaje del condado", foto: "Daguerrotipo", origen: "Origen",
      cargo: "Oficio / cargo", selloPJ: "SE BUSCA", archivoVeh: "Caballeriza y transporte" },
    epocas: {
      africanos: { label: "Africanos y afroamericanos", corta: "Afroam.", nt: 5, base: PM_BASE,
        entrenadas: ["agilidad", "atencion", "esquivar", "etiqueta", "pelea", "supervivencia", "vigor", "voluntad"], aElegir: 2,
        opciones: "Elige una entre Escalar, Montar o Nadar, y otra entre Engañar, Oficio (Agricultor) u Oficio (Ganadero)." },
      europeos: { label: "Europeos y latinoamericanos", corta: "Europeo", nt: 5, base: PM_BASE,
        entrenadas: ["agilidad", "atencion", "escalar", "esquivar", "pelea", "vigor", "voluntad"], aElegir: 3,
        opciones: "Elige una entre Armas Arrojadizas, Armas a Una Mano, Armas Cortas o Armas Largas, y dos entre Conducir Vehículos (Ligeros), Etiqueta, Montar, Nadar, Oficio (Agricultor), Oficio (Ganadero) o Supervivencia." },
      nativos: { label: "Nativos americanos", corta: "Nativo", nt: 4, base: PM_BASE,
        entrenadas: ["agilidad", "atencion", "esquivar", "pelea", "supervivencia", "vigor", "voluntad"], aElegir: 3,
        opciones: "Elige una entre Arcos, Armas Arrojadizas, Armas a Una Mano o Etiqueta, y dos entre Escalar, Montar o Nadar." },
      orientales: { label: "Orientales", corta: "Oriental", nt: 5, base: PM_BASE,
        entrenadas: ["agilidad", "atencion", "esquivar", "etiqueta", "pelea", "supervivencia", "vigor", "voluntad"], aElegir: 2,
        opciones: "Elige dos entre Arcos, Armas Arrojadizas, Armas a Una Mano, Armas a Dos Manos, Escalar, Montar, Nadar o un Oficio." }
    },
    etiquetas: { armas1M: "Armas a Una Mano", armas2M: "Armas a Dos Manos" },
    especialidades: {
      lenguaje: ["Inglés", "Español", "Francés", "Alemán", "Chino", "Lakota", "Apache", "Cheyenne", "Comanche", "Navajo"],
      conducir: ["Carros", "Diligencias", "Ligeros"],
      pilotar: ["Barcos", "Aéreos"],
      montar: ["Caballo", "Mula", "Camello"],
      ciencia: ["Biología", "Física", "Geología", "Ingeniería", "Matemáticas", "Medicina", "Química"],
      conocimiento: ["Arte", "Geografía", "Historia", "Leyes", "Teología"],
      oficio: ["Agricultor", "Ganadero", "Herrero", "Minero", "Tahúr", "Cocinero", "Carpintero", "Barbero"]
    }
  }
};

/** Para qué ambientación es un compendio (por su nombre). */
export function ambientacionDePack(nombre) {
  if (nombre.startsWith("cdb-")) return "cdb";
  if (nombre.startsWith("pm-")) return "peacemaker";
  if (nombre.startsWith("wk-") || nombre.startsWith("sud-")) return "walkure";
  return null; // comunes: maniobras, tablas, macros
}

/** Ajusta WALKURE a la ambientación activa (se llama en init, antes de registrar fichas). */
export function aplicarAmbientacion(id) {
  const amb = AMBIENTACIONES[id] ?? AMBIENTACIONES.walkure;
  for (const [k, v] of Object.entries(EXTRA_HABILIDADES)) WALKURE.habilidades[k] ??= foundry.utils.deepClone(v);
  WALKURE.categoriasArma.unaMano ??= { label: D("cdb-engine.UI.ArmaA1Mano", "Arma a 1 mano"), habilidad: "armas1M", ac: 3, distancia: false };
  WALKURE.categoriasArma.dosManos ??= { label: D("cdb-engine.UI.ArmaA2Manos", "Arma a 2 manos"), habilidad: "armas2M", ac: 3, distancia: false };
  WALKURE.categoriasArma.polvora ??= { label: D("cdb-engine.UI.ArmaDePolvora", "Arma de pólvora"), habilidad: "armasPolvora", ac: 3, distancia: true, cerca: 1 };
  WALKURE.categoriasArma.ballesta ??= { label: D("cdb-engine.UI.Ballesta", "Ballesta"), habilidad: "ballestas", ac: 3, distancia: true, cerca: 2 };
  WALKURE.ambientacion = id in AMBIENTACIONES ? id : "walkure";
  WALKURE.amb = amb;
  if (amb.epocas) {
    for (const k of Object.keys(WALKURE.epocas)) delete WALKURE.epocas[k];
    Object.assign(WALKURE.epocas, amb.epocas);
  }
  for (const [k, lista] of Object.entries(amb.especialidades ?? {})) if (WALKURE.habilidades[k]) WALKURE.habilidades[k].esp = lista;
  for (const [k, label] of Object.entries(amb.etiquetas ?? {})) if (WALKURE.habilidades[k]) WALKURE.habilidades[k].label = label;
  if (id === "peacemaker") {
    WALKURE.categoriasArma.unaMano.label = D("cdb-engine.UI.ArmaAUnaMano", "Arma a una mano");
    WALKURE.categoriasArma.dosManos.label = D("cdb-engine.UI.ArmaADosManos", "Arma a dos manos");
    WALKURE.categoriasArma.cac.habilidad = "armas1M";
  }
  if (id === "cdb") WALKURE.epocaPorDefecto = "nt6";
  else WALKURE.epocaPorDefecto = Object.keys(WALKURE.epocas).includes("2075") ? "2075" : Object.keys(WALKURE.epocas)[0];
}

registraDatos({ EXTRA_HABILIDADES, AMBIENTACIONES });
