import { WALKURE, roundHalfUp, costeNiveles } from "../config.mjs";

const F = foundry.data.fields;
const num = (initial = 0, opts = {}) => new F.NumberField({ required: true, nullable: false, integer: true, initial, ...opts });
const dec = (initial = 0, opts = {}) => new F.NumberField({ required: true, nullable: false, integer: false, initial, ...opts });
const str = (initial = "", opts = {}) => new F.StringField({ required: true, blank: true, initial, ...opts });
const bool = (initial = false) => new F.BooleanField({ initial });
const html = () => new F.HTMLField({ required: false, blank: true, initial: "" });

/** Modificadores numéricos que talentos, dones, limitaciones y equipo aplican a los atributos de combate. */
function modsField() {
  return new F.SchemaField({
    ac: num(0), ini: num(0), mov: num(0), rd: num(0), rdFatiga: num(0), dano: num(0), danoPelea: num(0), escala: num(0)
  });
}

/* ============================================ */
/*  ACTORES                                     */
/* ============================================ */

export class PersonajeData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      nivelPoder: str("normal"),
      epoca: str("2075"),
      nacionalidad: str(""),
      rango: str(""),
      ocupacion: str(""),
      edad: str(""),
      sexo: str(""),
      altura: str(""),
      peso: str(""),
      expediente: str(""),
      secundario: bool(false),
      pd: new F.SchemaField({
        recibidos: num(100),
        experiencia: num(0)
      }),
      destino: new F.SchemaField({ value: num(3, { min: 0 }) }),
      humanidad: new F.SchemaField({
        comprada: num(0, { min: 0 }),
        perdida: num(0)
      }),
      estres: num(0, { min: 0 }),
      locura: num(0, { min: 0 }),
      corrupcion: num(0, { min: 0 }),
      mana: new F.SchemaField({ pd: num(0, { min: 0 }), gastado: num(0, { min: 0 }) }),
      heridas: new F.SchemaField({ marcadas: num(0, { min: 0 }) }),
      fatiga: new F.SchemaField({ marcadas: num(0, { min: 0 }) }),
      combate: new F.SchemaField({
        acGastadas: num(0, { min: 0 }),
        ataques: num(0, { min: 0 }),
        defensas: num(0, { min: 0 }),
        apuntado: num(0, { min: 0, max: 3 }),
        ignorarHeridas: bool(false),
        heridasInicio: num(0, { min: 0 }),
        fatigaCaC: bool(false)
      }),
      horda: new F.SchemaField({
        activa: bool(false),
        miembros: num(20, { min: 0 }),
        umbral: num(1, { min: 1 })
      }),
      mods: modsField(),
      dinero: num(0),
      biografia: html(),
      notas: html()
    };
  }

  prepareDerivedData() {
    const actor = this.parent;
    const items = actor.items;
    const hab = {};
    const skills = items.filter(i => i.type === "habilidad");
    for (const s of skills) {
      const k = s.system.clave;
      if (!k) continue;
      const lvl = s.system.entrenada ? s.system.nivel : 0;
      if (hab[k] === undefined || lvl > hab[k]) hab[k] = lvl;
    }
    const get = k => Math.max(0, hab[k] ?? 0);
    this.hab = hab;
    const agi = get("agilidad"), ate = get("atencion"), vig = get("vigor"), vol = get("voluntad");
    this.base = { agilidad: agi, atencion: ate, vigor: vig, voluntad: vol };

    // Suma de modificadores de rasgos y equipo
    const m = { ac: 0, ini: 0, mov: 0, rd: 0, rdFatiga: 0, dano: 0, danoPelea: 0, escala: 0 };
    const especiales = {};
    for (const it of items) {
      const sys = it.system;
      if (!sys?.mods) continue;
      const activo = ["talento", "limitacion"].includes(it.type) ? true
        : it.type === "don" ? sys.activo !== false
        : ["armadura", "arma", "equipo"].includes(it.type) ? !!sys.equipada
        : true;
      if (!activo) continue;
      const mult = ["talento", "don", "limitacion"].includes(it.type) ? Math.max(1, sys.nivel ?? 1) : 1;
      for (const k of Object.keys(m)) m[k] += (sys.mods[k] ?? 0) * mult;
      if (sys.especial) especiales[sys.especial] = Math.max(especiales[sys.especial] ?? 0, sys.nivel ?? 1);
    }
    for (const k of Object.keys(m)) m[k] += this.mods[k] ?? 0;
    this.especiales = especiales;

    // Armaduras equipadas: la mejor que cubra el torso + penalizador de AC
    let rdArmadura = 0, rdLaser = 0, acArmadura = 0;
    for (const a of items.filter(i => i.type === "armadura" && i.system.equipada)) {
      if (a.system.cobertura !== "cabeza") {
        rdArmadura = Math.max(rdArmadura, a.system.rd);
        rdLaser = Math.max(rdLaser, a.system.rdLaser || a.system.rd);
      }
      acArmadura += a.system.ac;
    }
    let acArmas = 0;
    for (const w of items.filter(i => i.type === "arma" && i.system.equipada)) acArmas += Math.min(0, w.system.penalizadorAC ?? 0);

    const escala = m.escala;
    this.escala = escala;

    this.ac = { max: Math.max(1, agi + ate + 2 + m.ac + acArmadura + acArmas) };
    this.ac.value = Math.max(0, this.ac.max - this.combate.acGastadas);
    this.ini = ate + agi - 2 + m.ini;
    this.mov = Math.max(0, roundHalfUp((agi + vig + 3) / 3) + m.mov);
    this.movTurno = this.mov * this.ac.max;
    this.movMinuto = this.movTurno * 6;
    this.movHora = this.movMinuto * 60;
    this.dano = Math.floor(vig / 2) + m.dano + escala;
    this.danoPelea = this.dano + m.danoPelea;
    this.rd = rdArmadura + m.rd + escala;
    this.rdLaser = rdLaser + m.rd + escala;
    this.rdFatiga = Math.floor(vig / 2) + rdArmadura + m.rd + m.rdFatiga + escala;
    this.rdArmadura = rdArmadura;

    // Pistas de heridas y fatiga
    const tablaH = this.secundario ? WALKURE.heridasSecundario : WALKURE.heridas;
    this.pistaHeridas = buildTrack(tablaH, vig, this.heridas.marcadas);
    this.pistaFatiga = buildTrack(WALKURE.fatiga, vol, this.fatiga.marcadas);
    this.pv = { value: Math.max(0, this.pistaHeridas.total - this.heridas.marcadas), max: this.pistaHeridas.total };
    this.pf = { value: Math.max(0, this.pistaFatiga.total - this.fatiga.marcadas), max: this.pistaFatiga.total };

    // Penalizadores por heridas / fatiga / estorbo
    let penH = 0;
    const toler = especiales.toleranciaDolor ?? 0;
    const intoler = !!especiales.intoleranciaDolor;
    for (const c of this.pistaHeridas.cats) {
      if (!c.tocada || c.pen === null) continue;
      let p = c.pen;
      if (intoler) p = { rasguno: -1, herido: -2, grave: -3, incap: -3 }[c.key] ?? p;
      if (c.key === "herido" && toler >= 1) p = 0;
      if (c.key === "grave" && toler >= 2) p = 0;
      penH += p;
    }
    let penF = 0;
    const infat = especiales.infatigable ?? 0;
    for (const c of this.pistaFatiga.cats) {
      if (!c.tocada || c.pen === null) continue;
      let p = c.pen;
      if (c.key === "aturdido" && infat >= 1) p = 0;
      if (c.key === "grave" && infat >= 2) p = 0;
      penF += p;
    }
    this.penHeridasBase = penH;
    this.penHeridas = this.combate.ignorarHeridas ? 0 : penH;
    this.penFatiga = penF;
    penH = this.penHeridas;
    this.incapaz = this.pistaHeridas.cats.some(c => c.pen === null && c.tocada);
    this.inconsciente = this.pistaFatiga.cats.some(c => c.pen === null && c.tocada);

    // Estorbo (pág. 259)
    let estorbo = 0;
    for (const it of items) {
      const e = Number(it.system?.estorbo ?? 0) || 0;
      if (!e) continue;
      const q = Math.max(0, it.system.cantidad ?? 1);
      if (it.type === "armadura" || it.type === "arma") estorbo += it.system.equipada ? e / 2 : e;
      else if (it.type === "equipo") estorbo += e * q;
    }
    this.estorbo = Math.round(estorbo * 100) / 100;
    const vb = Math.max(1, vig);
    this.estorboLimite = vb * 2;
    this.penEstorbo = estorbo <= vb * 2 ? 0 : estorbo <= vb * 4 ? -1 : estorbo <= vb * 6 ? -2 : -3;
    this.penTotal = penH + penF;

    // Humanidad (pág. 218)
    let perdidaRasgos = 0;
    for (const it of items) {
      if (it.type === "don" && ["biomod", "implante"].includes(it.system.origen)) perdidaRasgos += it.system.humanidad ?? 0;
      if (it.type === "implante") perdidaRasgos += it.system.humanidad ?? 0;
    }
    const humBase = Math.min(99, 50 + vol * 10);
    this.humanidadBase = humBase;
    this.humanidadPerdidaRasgos = perdidaRasgos;
    this.humanidadValor = Math.max(0, Math.min(99, humBase + this.humanidad.comprada * 5 - perdidaRasgos - this.humanidad.perdida));
    this.estabilidad = this.humanidadValor - this.estres;
    this.estabilidadLocura = this.humanidadValor - (this.locura ?? 0);
    this.estabilidadCorrupcion = this.humanidadValor - (this.corrupcion ?? 0);
    // Maná propio (variante de Maná, CdB Engine pág. 147): 2 puntos por PD
    this.manaMax = (this.mana?.pd ?? 0) * 2;
    this.manaValor = Math.max(0, this.manaMax - (this.mana?.gastado ?? 0));
    // Magia vanciana (CdB Engine pág. 146): Puntos de Poder = Voluntad × 10; se reparten entre los hechizos preparados
    const poderes = (this.parent?.items ?? []).filter(i => i.type === "don" && WALKURE.origenesPoder.includes(i.system.origen));
    this.tienePoderes = poderes.length > 0 || (this.mana?.pd ?? 0) > 0;
    this.puntosPoder = { max: Math.max(0, (this.base?.voluntad ?? 0)) * 10, usados: poderes.filter(i => i.system.preparado).reduce((a, i) => a + (i.system.coste ?? 0) * (i.system.nivel ?? 1), 0) };

    // Contabilidad de Puntos de Desarrollo (creación y experiencia)
    const coste = { habilidades: 0, talentos: 0, dones: 0, limitaciones: 0, plantillas: 0, implantes: 0, humanidad: this.humanidad.comprada, mana: this.mana?.pd ?? 0 };
    let gratis = 0;
    for (const s of skills) {
      const sy = s.system;
      if (sy.entrenadaGratis && sy.entrenada) gratis++;
      if (!sy.entrenada) continue;
      coste.habilidades += (sy.entrenadaGratis ? 0 : 3) + Math.max(0, costeNiveles(sy.nivel) - costeNiveles(sy.nivelGratis));
    }
    for (const it of items) {
      const sy = it.system;
      if (it.type === "talento") coste.talentos += (sy.coste ?? 0) * Math.max(1, sy.nivel);
      if (it.type === "don" && it.system.origen !== "tecnologico") coste.dones += (sy.coste ?? 0) * Math.max(1, sy.nivel);
      if (it.type === "limitacion") coste.limitaciones += (sy.pd ?? 0) * Math.max(1, sy.nivel);
      if (it.type === "plantilla") coste.plantillas += sy.coste ?? 0;
      if (it.type === "implante") coste.implantes += sy.costePD ?? 0;
    }
    const gastados = coste.habilidades + coste.talentos + coste.dones + coste.plantillas + coste.implantes + coste.humanidad + coste.mana - coste.limitaciones;
    const disponibles = this.pd.recibidos + this.pd.experiencia;
    const np = WALKURE.nivelesPoder[this.nivelPoder] ?? WALKURE.nivelesPoder.normal;
    this.contabilidad = {
      ...coste, gastados, disponibles, restantes: disponibles - gastados, gratis,
      topeTalentos: np.talentos, topeDones: np.dones, topeLimitaciones: np.limitaciones,
      numLimitaciones: items.filter(i => i.type === "limitacion").length,
      avisoTalentos: np.talentos !== null && coste.talentos > np.talentos,
      avisoDones: np.dones !== null && coste.dones > np.dones
    };
  }

  /** Nivel efectivo para tirar con una habilidad (incluye -4 de no entrenada). */
  nivelTirada(skill) {
    if (!skill) return -4;
    const s = skill.system;
    if (s.entrenada) return s.nivel;
    if (this.especiales?.veterano) return 0;
    return -4;
  }
}

function buildTrack(tabla, base, marcadas) {
  let start = 0;
  const cats = tabla.map(t => {
    const n = Math.max(t.key === "inmovilizado" ? 0 : 1, t.formula(base));
    const boxes = [];
    for (let i = 0; i < Math.min(200, n); i++) boxes.push({ idx: start + i + 1, marcada: start + i < marcadas });
    const c = { key: t.key, label: t.label, pen: t.pen, n, boxes, desde: start, tocada: marcadas > start };
    start += n;
    return c;
  });
  return { cats, total: start };
}

export class VehiculoData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      tipo: str("pesado"),
      subtipo: str(""),
      nt: num(6),
      nacionalidad: str(""),
      autonomia: str(""),
      carga: str(""),
      coste: str(""),
      blindaje: num(2),
      maniobrabilidad: num(2),
      sensores: num(0),
      tieneSensores: bool(false),
      vel: num(0),
      velMax: num(0),
      mov: num(0),
      tripulantes: str(""),
      pasajeros: str("0"),
      escala: num(6),
      modDano: num(0),
      rd: num(6),
      multAlcance: str("x1"),
      modDificultad: num(0),
      sistemas: str(""),
      integridad: new F.SchemaField({ marcadas: num(0, { min: 0 }) }),
      habilidadesPropias: str(""),
      notas: html(),
      descripcion: html()
    };
  }

  prepareDerivedData() {
    this.pistaIntegridad = buildTrack(WALKURE.averias, this.blindaje, this.integridad.marcadas);
    this.pi = { value: Math.max(0, this.pistaIntegridad.total - this.integridad.marcadas), max: this.pistaIntegridad.total };
    let pen = 0;
    for (const c of this.pistaIntegridad.cats) if (c.tocada && c.pen) pen += c.pen;
    this.penAveria = pen;
    this.inmovilizado = this.pistaIntegridad.cats.some(c => c.pen === null && c.tocada);
    this.velEfectiva = this.pistaIntegridad.cats.find(c => c.key === "grave")?.tocada ? Math.floor(this.velMax / 2) : this.velMax;
    // RD como personajes (para aplicar daño)
    this.rdFatiga = this.rd;
  }
}

/* ============================================ */
/*  OBJETOS                                     */
/* ============================================ */

class BaseItemData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      descripcion: html(),
      referencia: str("")
    };
  }
}

export class HabilidadData extends BaseItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      clave: str(""),
      especialidad: str(""),
      categoria: str("fisica"),
      entrenada: bool(false),
      nivel: num(0, { min: 0, max: 12 }),
      entrenadaGratis: bool(false),
      nivelGratis: num(0, { min: 0 }),
      usaNT: bool(false),
      nt: num(0)
    };
  }
}

export class TalentoData extends BaseItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      coste: num(0),
      nivel: num(1, { min: 1 }),
      nivelMax: num(1, { min: 1 }),
      efecto: str(""),
      especial: str(""),
      mods: modsField()
    };
  }
}

export class DonData extends BaseItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      origen: str("implante"),
      origenes: str(""),
      coste: num(0),
      nivel: num(1, { min: 1 }),
      nivelMax: num(1, { min: 1 }),
      humanidad: num(0),
      requiereHabilidad: str(""),
      modificaciones: str(""),
      efecto: str(""),
      activo: bool(true),
      consumo: new F.SchemaField({ tipo: str("ninguno"), cantidad: num(1, { min: 0 }) }),
      inestable: bool(false),
      preparado: bool(false),
      dificultad: num(0, { min: 0 }),
      especial: str(""),
      mods: modsField()
    };
  }
}

export class LimitacionData extends BaseItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      pd: num(0),
      nivel: num(1, { min: 1 }),
      nivelMax: num(1, { min: 1 }),
      efecto: str(""),
      especial: str(""),
      mods: modsField()
    };
  }
}

export class AspectoData extends BaseItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      aplicacion: str(""),
      invocacion: str("")
    };
  }
}

export class PlantillaData extends BaseItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      epoca: str("2075"),
      coste: num(0),
      habilidades: new F.ArrayField(new F.SchemaField({
        nombre: str(""), clave: str(""), especialidad: str(""), nivel: num(0)
      })),
      talentos: str(""),
      aspectos: str(""),
      requisitos: str("")
    };
  }
}

export class ArmaData extends BaseItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      categoria: str("corta"),
      habilidad: str(""),
      dano: str("0"),
      alcance: str(""),
      cdf: str("1"),
      cargador: str(""),
      fiabilidad: num(0, { min: 0 }),
      acRecarga: str(""),
      municion: new F.SchemaField({ value: num(0, { min: 0 }), max: num(0, { min: 0 }) }),
      energia: str(""),
      area: num(0),
      vigorMin: num(0),
      penalizadorAC: num(0),
      costeAC: num(0),
      estorbo: dec(0),
      nacionalidad: str(""),
      nt: str(""),
      coste: str(""),
      notas: str(""),
      danoFatiga: bool(false),
      dosManos: bool(false),
      montada: bool(false),
      equipada: bool(false),
      mods: modsField()
    };
  }

  get danoNum() {
    const m = String(this.dano).match(/-?\d+/);
    return m ? Number(m[0]) : 0;
  }

  get esDistancia() {
    return !!WALKURE.categoriasArma[this.categoria]?.distancia;
  }

  /** Devuelve {min, efectivo, maximo} en metros. Las arrojadizas multiplican por Vigor (x2 = 2×Vigor). */
  alcanceMetros(vigor = 0) {
    const raw = String(this.alcance || "").replace(/\s/g, "");
    if (!raw) return null;
    const parts = raw.split("/");
    if (parts.length < 3) return null;
    const parse = p => {
      if (/^x\d/i.test(p)) return Number(p.slice(1).replace(",", ".")) * Math.max(1, vigor);
      const km = /km$/i.test(p);
      const n = Number(p.replace(/km$/i, "").replace(/\./g, "").replace(",", "."));
      return km ? n * 1000 : n;
    };
    return { min: parse(parts[0]), efectivo: parse(parts[1]), maximo: parse(parts[2]) };
  }
}

export class ArmaduraData extends BaseItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      rd: num(0),
      rdLaser: num(0),
      ac: num(0),
      estorbo: dec(0),
      autonomia: str(""),
      cobertura: str("torso"),
      nt: str(""),
      coste: str(""),
      notas: str(""),
      equipada: bool(false),
      mods: modsField()
    };
  }
}

export class EquipoData extends BaseItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      categoria: str("general"),
      cantidad: num(1, { min: 0 }),
      estorbo: dec(0),
      nt: str(""),
      coste: str(""),
      equipada: bool(false),
      mods: modsField()
    };
  }
}

export class ImplanteData extends BaseItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      origen: str("implante"),
      costePD: num(0),
      humanidad: num(0),
      costeCr: str(""),
      dones: str(""),
      nt: str("7")
    };
  }
}

export class ManiobraData extends BaseItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      tipo: str("mov"),
      ac: str("1"),
      clase: str(""),
      requisito: str(""),
      efecto: str("")
    };
  }
}
