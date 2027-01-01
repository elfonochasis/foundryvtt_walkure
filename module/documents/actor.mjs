import { WALKURE } from "../config.mjs";
import { tiradaHabilidad, tiradaEstres, tiradaCuracionNatural, tiradaLiderazgo, tiradaDon, recuperarMana } from "../dice/rolls.mjs";
import { t } from "../i18n.mjs";

export class WalkureActor extends Actor {

  /** Crea las habilidades base y ajusta el token al crear un personaje o PNJ. */
  async _preCreate(data, options, user) {
    const allowed = await super._preCreate(data, options, user);
    if (allowed === false) return false;
    const updates = {};
    if (["personaje", "pnj"].includes(this.type)) {
      const hasSkills = (data.items ?? []).some(i => i.type === "habilidad");
      const epoca = data.system?.epoca && WALKURE.epocas[data.system.epoca] ? data.system.epoca : WALKURE.epocaPorDefecto;
      if (!hasSkills && (!data.system?.epoca || !WALKURE.epocas[data.system.epoca])) updates["system.epoca"] = epoca;
      if (!hasSkills) updates.items = WalkureActor.habilidadesIniciales(epoca);
      updates["prototypeToken.actorLink"] = this.type === "personaje";
      updates["prototypeToken.disposition"] = this.type === "personaje" ? CONST.TOKEN_DISPOSITIONS.FRIENDLY : CONST.TOKEN_DISPOSITIONS.HOSTILE;
      updates["prototypeToken.bar1"] = { attribute: "pv" };
      updates["prototypeToken.bar2"] = { attribute: "pf" };
    } else if (this.type === "vehiculo") {
      updates["prototypeToken.bar1"] = { attribute: "pi" };
    }
    if (!data.img || data.img === CONST.DEFAULT_TOKEN || data.img === "icons/svg/mystery-man.svg") {
      const img = WalkureActor.RETRATOS[this.type];
      updates.img = img;
      const tex = data.prototypeToken?.texture?.src;
      if (!tex || tex === CONST.DEFAULT_TOKEN || tex === "icons/svg/mystery-man.svg") updates["prototypeToken.texture.src"] = img;
    }
    this.updateSource(updates);
  }

  /** Retratos por defecto (iconos de game-icons.net, CC BY 3.0). */
  static RETRATOS = {
    personaje: "systems/cdb-engine/assets/retratos/personaje.svg",
    pnj: "systems/cdb-engine/assets/retratos/pnj.svg",
    vehiculo: "systems/cdb-engine/assets/retratos/vehiculo.svg"
  };

  /** Genera los datos de las habilidades base para una época. */
  static habilidadesIniciales(epoca = WALKURE.epocaPorDefecto) {
    const ep = WALKURE.epocas[epoca];
    const libres = new Set(ep?.entrenadas ?? []);
    return (ep?.base ?? WALKURE.habilidadesBase).map(code => {
      const [clave, esp] = code.split(":");
      const def = WALKURE.habilidades[clave];
      const materna = clave === "lenguaje" && esp === "Materna";
      const free = libres.has(code) || libres.has(clave);
      return {
        name: esp ? `${def.label} (${esp === "Materna" ? "lengua materna" : esp})` : def.label,
        type: "habilidad",
        img: "systems/cdb-engine/assets/icons/habilidad.svg",
        system: {
          clave, especialidad: esp && !materna ? esp : (materna ? "Materna" : ""), categoria: def.cat,
          usaNT: !!def.nt, entrenada: free || materna, entrenadaGratis: free || materna,
          nivel: materna ? 2 : 0, nivelGratis: materna ? 2 : 0
        }
      };
    });
  }

  /* -------------------------------------------- */

  getRollData() {
    // Una copia: super.getRollData() es el propio system, y escribir en él deja los datos de las fórmulas dentro del actor.
    const data = { ...super.getRollData() };
    if (["personaje", "pnj"].includes(this.type)) {
      data.ini = this.system.ini;
      Object.assign(data, this.system.base ?? {});
      data.hab = this.system.hab;
    }
    return data;
  }

  /** Busca la habilidad por clave (y especialidad opcional). */
  getHabilidad(clave, especialidad = null) {
    if (!clave) return null;
    if (clave.includes(":")) [clave, especialidad] = clave.split(":");
    const skills = this.items.filter(i => i.type === "habilidad" && i.system.clave === clave);
    if (!skills.length) return null;
    if (especialidad) {
      const n = especialidad.toLowerCase();
      const exact = skills.find(s => (s.system.especialidad || "").toLowerCase() === n || s.name.toLowerCase().includes(n));
      if (exact) return exact;
    }
    return skills.sort((a, b) => (b.system.entrenada - a.system.entrenada) || (b.system.nivel - a.system.nivel))[0];
  }

  nivelTirada(skill) {
    return this.system.nivelTirada?.(skill) ?? (skill?.system.entrenada ? skill.system.nivel : -4);
  }

  /** Penalizador general a las acciones (heridas + fatiga). */
  get penalizadorAcciones() {
    if (this.type === "vehiculo") return this.system.penAveria ?? 0;
    return (this.system.penHeridas ?? 0) + (this.system.penFatiga ?? 0);
  }

  /* -------------------------------------------- */
  /*  Tiradas                                     */
  /* -------------------------------------------- */

  async tirarHabilidad(clave, opts = {}) {
    const skill = typeof clave === "string" ? this.getHabilidad(clave) : clave;
    return tiradaHabilidad(this, skill, opts);
  }

  async tirarEstres(tipo = "estres") { return tiradaEstres(this, tipo); }
  async usarDon(don) { return tiradaDon(this, don); }
  async recuperarMana() { return recuperarMana(this); }
  async tirarCuracion() { return tiradaCuracionNatural(this); }
  async tirarLiderazgo() { return tiradaLiderazgo(this); }

  /* -------------------------------------------- */
  /*  Acciones de combate e iniciativa            */
  /* -------------------------------------------- */

  /** Combatiente del actor en el combate activo (si lo hay). */
  get combatiente() {
    const combat = game.combat;
    if (!combat) return null;
    return combat.combatants.find(c => c.actor?.uuid === this.uuid || (this.token && c.tokenId === this.token.id)) ?? null;
  }

  /**
   * Gasta AC: reduce las AC del turno y retrasa el momento de iniciativa (pág. 226).
   * @param {number} n
   * @param {object} opts  {clase: "ataque"|"defensa"|null, label}
   */
  async gastarAC(n, { clase = null, label = "" } = {}) {
    if (!["personaje", "pnj"].includes(this.type)) return;
    n = Math.max(0, Number(n) || 0);
    const sys = this.system;
    const upd = { "system.combate.acGastadas": sys.combate.acGastadas + n };
    if (clase === "ataque") upd["system.combate.ataques"] = sys.combate.ataques + 1;
    if (clase === "defensa") upd["system.combate.defensas"] = sys.combate.defensas + 1;
    if (label === "apuntar") upd["system.combate.apuntado"] = Math.min(3, sys.combate.apuntado + 1);
    else if (clase === "ataque") upd["system.combate.apuntado"] = 0;
    if (sys.ac.value - n < 0) ui.notifications.warn(game.i18n.format("WALKURE.AvisoSinAC", { nombre: this.name }));
    await this.update(upd);
    const c = this.combatiente;
    if (c && c.initiative !== null && n > 0) {
      try { await c.update({ initiative: c.initiative - n }); } catch (e) { console.warn("Walküre | No se pudo actualizar la iniciativa", e); }
    }
  }

  /** Penalizador acumulado por maniobras previas de ese tipo en el turno. */
  penalizadorManiobras(clase) {
    const c = this.system.combate ?? {};
    if (clase === "ataque") return -Math.max(0, c.ataques ?? 0);
    if (clase === "defensa") return -Math.max(0, c.defensas ?? 0);
    return 0;
  }

  async nuevoTurno() {
    if (!["personaje", "pnj"].includes(this.type)) return;
    await this.update({
      "system.combate.acGastadas": 0, "system.combate.ataques": 0, "system.combate.defensas": 0,
      "system.combate.ignorarHeridas": false, "system.combate.fatigaCaC": false,
      "system.combate.heridasInicio": this.system.heridas.marcadas
    });
    if (this.statuses?.has("sorprendido")) await this.toggleStatusEffect?.("sorprendido", { active: false });
  }

  /** Sorpresa: solo dispone de la mitad de sus AC (redondeando hacia arriba) este turno (pág. 225). */
  async sorprendido() {
    const max = this.system.ac.max;
    await this.update({ "system.combate.acGastadas": Math.floor(max / 2) });
    await this.toggleStatusEffect?.("sorprendido", { active: true });
    ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: this }), content: `<div class="walkure-card nota"><header class="wk-card-head"><span class="wk-sello">SORPRESA</span></header><p>${t("cdb-engine.UI.NameEsSorprendidoDisponeDeP", { name: foundry.utils.escapeHTML(this.name), p: Math.ceil(max / 2) })}</p></div>` });
  }

  /** 1 Destino: ignora los negativos por heridas durante este turno. */
  async ignorarHeridasTurno() {
    if (this.system.combate.ignorarHeridas) return;
    if (await this.gastarDestino(1, t("cdb-engine.UI.IgnoraLosNegativosPorHeridasEste"))) await this.update({ "system.combate.ignorarHeridas": true });
  }

  /** 3 Destino: ignora todo el daño recibido en el turno en curso. */
  async ignorarDanoTurno() {
    if (!this.combatiente) return ui.notifications.warn(t("cdb-engine.UI.SoloPuedeUsarseDuranteUnCombate"));
    const ini = this.system.combate.heridasInicio ?? 0;
    if (this.system.heridas.marcadas <= ini) return ui.notifications.info(t("cdb-engine.UI.NoHaRecibidoDanoEsteTurno"));
    if (await this.gastarDestino(3, t("cdb-engine.UI.IgnoraTodoElDanoRecibidoEste"))) await this.update({ "system.heridas.marcadas": ini });
  }

  /** Atacar cuerpo a cuerpo produce 1 punto de fatiga por turno (pág. 247). */
  async fatigaPorCuerpoACuerpo() {
    if (!["personaje", "pnj"].includes(this.type) || this.system.combate.fatigaCaC) return;
    await this.update({ "system.fatiga.marcadas": this.system.fatiga.marcadas + 1, "system.combate.fatigaCaC": true });
  }

  /** Estados de token que reflejan la gravedad de heridas y fatiga. */
  estadosDeseados() {
    const s = this.system;
    const out = new Set();
    if (this.type === "vehiculo") {
      if (s.inmovilizado) out.add("inmovilizado");
      if (s.pistaIntegridad?.cats.find(c => c.key === "destruido")?.tocada) out.add("dead");
      return out;
    }
    const toc = k => s.pistaHeridas?.cats.find(c => c.key === k)?.tocada;
    if (s.secundario) {
      if (toc("herido")) out.add("herido");
      if (toc("fuera")) out.add("dead");
    } else if (toc("moribundo")) out.add("moribundo");
    else if (toc("incap")) out.add("incapacitado");
    else if (toc("grave")) out.add("grave");
    else if (toc("herido")) out.add("herido");
    if (s.inconsciente) out.add("inconsciente");
    else if (s.pistaFatiga?.cats.some(c => c.tocada && c.pen && c.pen < 0)) out.add("aturdido");
    if (s.horda?.activa && s.horda.miembros <= 0) out.add("dead");
    return out;
  }

  async sincronizarEstados() {
    if (typeof this.toggleStatusEffect !== "function") return;
    const gestionados = ["herido", "grave", "incapacitado", "moribundo", "aturdido", "inconsciente", "dead"];
    const deseados = this.estadosDeseados();
    for (const id of gestionados) {
      if (id === "dead" && this.type !== "vehiculo" && !this.system.secundario && !this.system.horda?.activa) continue;
      const tiene = this.statuses?.has(id) ?? false;
      const quiere = deseados.has(id);
      if (tiene !== quiere) await this.toggleStatusEffect(id, { active: quiere, overlay: id === "dead" });
    }
  }

  /* -------------------------------------------- */
  /*  Daño                                        */
  /* -------------------------------------------- */

  /**
   * Aplica daño restando la RD (pág. 245).
   * @param {number} dano          Daño bruto (grado de éxito + arma + bonos)
   * @param {object} opts
   * @param {boolean} opts.fatiga  Daño de fatiga
   * @param {boolean} opts.ignorarRD
   * @param {boolean} opts.laser   Usa RD contra láser
   * @param {number}  opts.rdCobertura  RD del material de cobertura
   */
  async aplicarDano(dano, { fatiga = false, ignorarRD = false, laser = false, rdCobertura = 0, rdExtra = 0, parte = null } = {}) {
    const s = this.system;
    // Hordas: cada múltiplo del umbral de daño neutraliza a un miembro (pág. 247)
    if (s.horda?.activa) {
      const caidos = Math.max(0, Math.floor(dano / Math.max(1, s.horda.umbral)));
      const quedan = Math.max(0, s.horda.miembros - caidos);
      await this.update({ "system.horda.miembros": quedan });
      return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: this }), content: `<div class="walkure-card dano"><header class="wk-card-head"><span class="wk-sello">HORDA</span></header><p>${t("cdb-engine.UI.DanoDano", { dano })} <b>${caidos}</b> ${t("cdb-engine.UI.MiembrosNeutralizadosQuedan")} <b>${quedan}</b>.</p></div>` });
    }
    if (this.type === "vehiculo") {
      const rd = ignorarRD ? 0 : (s.rd ?? 0);
      let total = dano - rd;
      if (total < 0) return this._msgDano(dano, rd, 0, t("cdb-engine.UI.SinDano"));
      if (total === 0) total = 1;
      await this.update({ "system.integridad.marcadas": s.integridad.marcadas + total });
      return this._msgDano(dano, rd, total, t("cdb-engine.UI.PuntosDeIntegridad"));
    }
    let rd = ignorarRD ? 0 : (fatiga ? s.rdFatiga : (laser ? s.rdLaser : s.rd));
    rd += rdExtra;
    let bruto = dano - (rdCobertura || 0);
    if (rdCobertura && bruto < 0) return this._msgDano(dano, rdCobertura, 0, t("cdb-engine.UI.DetenidoPorLaCobertura"));
    let total = bruto - rd;
    if (total < 0) return this._msgDano(dano, rd, 0, t("cdb-engine.UI.SinDano"));
    if (total === 0) total = 1; // se apunta un rasguño
    if (parte && ["cabeza", "corazon"].includes(parte) && total >= 4) total += 3;
    if (parte === "ojo") total += 2;
    if (fatiga) {
      const capF = s.pistaFatiga.total;
      const nueva = s.fatiga.marcadas + total;
      const upd = { "system.fatiga.marcadas": Math.min(capF, nueva) };
      if (nueva > capF) upd["system.heridas.marcadas"] = s.heridas.marcadas + (nueva - capF);
      await this.update(upd);
      return this._msgDano(dano, rd, total, "Fatiga");
    }
    const antes = s.heridas.marcadas;
    await this.update({ "system.heridas.marcadas": antes + total });
    let nota = "";
    const umbralHerido = this.system.pistaHeridas.cats.find(c => c.key === "herido")?.desde ?? 0;
    if (parte && WALKURE.efectosParte[parte] && antes + total > umbralHerido) nota = WALKURE.efectosParte[parte];
    return this._msgDano(dano, rd, total, "Heridas", nota);
  }

  async _msgDano(dano, rd, total, tipo, nota = "") {
    const estado = this.type === "vehiculo"
      ? (this.system.pistaIntegridad.cats.filter(c => c.tocada).at(-1)?.label ?? "Intacto")
      : (this.system.pistaHeridas.cats.filter(c => c.tocada).at(-1)?.label ?? t("cdb-engine.UI.SinDano"));
    const content = await foundry.applications.handlebars.renderTemplate("systems/cdb-engine/templates/chat/dano.hbs", {
      actor: this, dano, rd, total, tipo, estado, nota,
      pen: this.penalizadorAcciones, fatigaTxt: this.type !== "vehiculo" ? (this.system.pistaFatiga.cats.filter(c => c.tocada).at(-1)?.label ?? "") : ""
    });
    return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: this }), content });
  }

  async curar(pv = 1, { fatiga = false } = {}) {
    const path = fatiga ? "system.fatiga.marcadas" : (this.type === "vehiculo" ? "system.integridad.marcadas" : "system.heridas.marcadas");
    const cur = foundry.utils.getProperty(this, path) ?? 0;
    return this.update({ [path]: Math.max(0, cur - pv) });
  }

  /* -------------------------------------------- */
  /*  Destino                                     */
  /* -------------------------------------------- */

  async gastarDestino(n = 1, motivo = "") {
    const cur = this.system.destino?.value ?? 0;
    if (cur < n) {
      ui.notifications.warn(game.i18n.format("WALKURE.AvisoSinDestino", { nombre: this.name, n }));
      return false;
    }
    await this.update({ "system.destino.value": cur - n });
    if (motivo) ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      content: `<div class="walkure-card nota"><header class="wk-card-head"><span class="wk-sello">DESTINO</span></header><p>${foundry.utils.escapeHTML(this.name)} gasta <strong>${n}</strong> ${t("cdb-engine.UI.PuntoSDeDestinoP", { p: foundry.utils.escapeHTML(String(motivo ?? "")) })}</p></div>`
    });
    return true;
  }

  async ganarDestino(n = 1, motivo = "") {
    await this.update({ "system.destino.value": (this.system.destino?.value ?? 0) + n });
    if (motivo) ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      content: `<div class="walkure-card nota"><header class="wk-card-head"><span class="wk-sello">DESTINO</span></header><p>${foundry.utils.escapeHTML(this.name)} obtiene <strong>${n}</strong> ${t("cdb-engine.UI.PuntoSDeDestinoP", { p: foundry.utils.escapeHTML(String(motivo ?? "")) })}</p></div>`
    });
  }

  /* -------------------------------------------- */
  /*  Plantillas                                  */
  /* -------------------------------------------- */

  /**
   * Aplica una plantilla: entrena y eleva habilidades al nivel indicado sin coste adicional
   * (el coste en PD de la plantilla ya lo incluye, pág. 120).
   */
  async aplicarPlantilla(plantilla) {
    const lista = plantilla.system.habilidades ?? [];
    const updates = [];
    const creates = [];
    for (const h of lista) {
      if (!h.clave) continue;
      let skill = this.getHabilidad(h.clave, h.especialidad || null);
      if (skill && h.especialidad && WALKURE.habilidades[h.clave]?.esp && (skill.system.especialidad || "").toLowerCase() !== h.especialidad.toLowerCase()) skill = null;
      if (skill) {
        const s = skill.system;
        const lvl = Math.max(s.entrenada ? s.nivel : 0, h.nivel);
        updates.push({
          _id: skill.id, "system.entrenada": true, "system.nivel": lvl,
          "system.entrenadaGratis": true,
          "system.nivelGratis": Math.max(s.nivelGratis ?? 0, h.nivel)
        });
      } else {
        const def = WALKURE.habilidades[h.clave] ?? { label: h.nombre, cat: "fisica" };
        creates.push({
          name: h.especialidad ? `${def.label} (${h.especialidad})` : def.label,
          type: "habilidad", img: "systems/cdb-engine/assets/icons/habilidad.svg",
          system: { clave: h.clave, especialidad: h.especialidad, categoria: def.cat, usaNT: !!def.nt, entrenada: true, entrenadaGratis: true, nivel: h.nivel, nivelGratis: h.nivel }
        });
      }
    }
    if (updates.length) await this.updateEmbeddedDocuments("Item", updates);
    if (creates.length) await this.createEmbeddedDocuments("Item", creates);
    ui.notifications.info(game.i18n.format("WALKURE.PlantillaAplicada", { plantilla: plantilla.name, nombre: this.name }));
  }

  /** Marca como entrenadas gratuitas las habilidades de la época. */
  async aplicarEpoca(epoca) {
    const ep = WALKURE.epocas[epoca];
    if (!ep) return;
    const updates = [];
    for (const code of ep.entrenadas) {
      const sk = this.getHabilidad(code);
      if (sk) updates.push({ _id: sk.id, "system.entrenada": true, "system.entrenadaGratis": true });
    }
    await this.update({ "system.epoca": epoca });
    if (updates.length) await this.updateEmbeddedDocuments("Item", updates);
  }
}
