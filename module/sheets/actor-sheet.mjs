import { WALKURE, costeNiveles } from "../config.mjs";
import { accesibilizar, enrich, signed } from "../helpers/utils.mjs";
import { tiradaAtaqueVehiculo, tiradaHabilidad } from "../dice/rolls.mjs";
import { t as trI18n } from "../i18n.mjs";

import { delFormulario } from "../guardado.mjs";
const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

/* ============================================================ */
/*  Base común: edición en línea de objetos, acciones genéricas */
/* ============================================================ */

class WalkureBaseActorSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  /** Lo que el esquema rechazaría se ajusta o se queda como estaba: un solo valor malo no puede dejar la hoja sin guardar. */
  _processFormData(ev, form, fd) { return delFormulario(this, super._processFormData(ev, form, fd)); }

  static DEFAULT_OPTIONS = {
    classes: ["walkure", "sheet", "actor"],
    form: { submitOnChange: true, closeOnSubmit: false },
    window: { resizable: true },
    actions: {
      itemEdit: WalkureBaseActorSheet.#onItemEdit,
      itemDelete: WalkureBaseActorSheet.#onItemDelete,
      itemCreate: WalkureBaseActorSheet.#onItemCreate,
      itemChat: WalkureBaseActorSheet.#onItemChat,
      toggleEquip: WalkureBaseActorSheet.#onToggleEquip,
      marcar: WalkureBaseActorSheet.#onMarcar,
      wkTab: WalkureBaseActorSheet.#onTab,
      editImage: WalkureBaseActorSheet.#onEditImage
    }
  };

  /** Pestaña activa (gestión propia, compatible v13/v14). */
  _tabActiva = null;
  static TAB_INICIAL = "expediente";

  get tabActiva() { return this._tabActiva ?? this.constructor.TAB_INICIAL; }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = this.document;
    context.actor = actor;
    context.system = actor.system;
    context.source = actor.system._source ?? actor._source.system;
    context.fields = actor.system.schema.fields;
    context.config = WALKURE;
    context.textos = WALKURE.amb?.textos ?? {};
    context.editable = this.isEditable;
    context.owner = actor.isOwner;
    context.isGM = game.user.isGM;
    context.tab = this.tabActiva;
    return context;
  }

  _onRender(context, options) {
    super._onRender?.(context, options);
    const html = this.element;
    accesibilizar(html);
    // Edición en línea de campos de objetos incrustados
    html.querySelectorAll("[data-item-field]").forEach(el => {
      el.addEventListener("change", async ev => {
        ev.stopPropagation();
        const id = el.closest("[data-item-id]")?.dataset.itemId;
        const item = this.document.items.get(id);
        if (!item) return;
        let value = el.type === "checkbox" ? el.checked : el.value;
        if (el.dataset.dtype === "Number") value = Number(value) || 0;
        await item.update({ [el.dataset.itemField]: value });
      });
      el.addEventListener("click", ev => ev.stopPropagation());
    });
    // Pestañas
    this._mostrarTab(this.tabActiva);
  }

  _mostrarTab(tab) {
    const html = this.element;
    html.querySelectorAll(".wk-tabs [data-tab]").forEach(a => a.classList.toggle("active", a.dataset.tab === tab));
    html.querySelectorAll(".wk-tab[data-tab]").forEach(s => s.classList.toggle("active", s.dataset.tab === tab));
  }

  static #onTab(event, target) {
    this._tabActiva = target.dataset.tab;
    this._mostrarTab(this._tabActiva);
  }

  static #onItemEdit(event, target) {
    const id = target.closest("[data-item-id]")?.dataset.itemId;
    this.document.items.get(id)?.sheet.render({ force: true });
  }

  static #onEditImage() {
    if (!this.isEditable) return;
    const FP = foundry.applications?.apps?.FilePicker?.implementation ?? globalThis.FilePicker;
    const fp = new FP({ type: "image", current: this.document.img, callback: path => this.document.update({ img: path }) });
    fp.browse?.() ?? fp.render?.(true);
  }

  static async #onItemDelete(event, target) {
    const id = target.closest("[data-item-id]")?.dataset.itemId;
    const item = this.document.items.get(id);
    if (!item) return;
    const ok = await foundry.applications.api.DialogV2.confirm({
      window: { title: trI18n("cdb-engine.UI.Eliminar") },
      content: `<p>${trI18n("cdb-engine.UI.Eliminar2")} <strong>${foundry.utils.escapeHTML(item.name)}</strong> ${trI18n("cdb-engine.UI.DelExpediente")}</p>`,
      rejectClose: false
    });
    if (ok) await item.delete();
  }

  static async #onItemCreate(event, target) {
    const type = target.dataset.type;
    const extra = target.dataset.categoria ? { categoria: target.dataset.categoria } : {};
    const nombres = {
      talento: trI18n("cdb-engine.UI.NuevoTalento"), don: trI18n("cdb-engine.UI.NuevoDon"), limitacion: trI18n("cdb-engine.UI.NuevaLimitacion"), aspecto: trI18n("cdb-engine.UI.NuevoAspecto"),
      arma: trI18n("cdb-engine.UI.NuevaArma"), armadura: trI18n("cdb-engine.UI.NuevaProteccion"), equipo: trI18n("cdb-engine.UI.NuevoEquipo"), implante: trI18n("cdb-engine.UI.NuevoImplante"),
      habilidad: "Nueva habilidad", plantilla: trI18n("cdb-engine.UI.NuevaPlantilla"), maniobra: trI18n("cdb-engine.UI.NuevaManiobra")
    };
    const [item] = await this.document.createEmbeddedDocuments("Item", [{ name: nombres[type] ?? trI18n("cdb-engine.UI.Nuevo"), type, system: extra }]);
    item?.sheet.render({ force: true });
  }

  static #onItemChat(event, target) {
    const id = target.closest("[data-item-id]")?.dataset.itemId;
    this.document.items.get(id)?.mostrarEnChat();
  }

  static #onToggleEquip(event, target) {
    const id = target.closest("[data-item-id]")?.dataset.itemId;
    const item = this.document.items.get(id);
    if (item) item.update({ "system.equipada": !item.system.equipada });
  }

  static #onMarcar(event, target) {
    const track = target.dataset.track;
    const idx = Number(target.dataset.idx);
    const path = { heridas: "system.heridas.marcadas", fatiga: "system.fatiga.marcadas", integridad: "system.integridad.marcadas" }[track];
    const cur = foundry.utils.getProperty(this.document, path) ?? 0;
    const nuevo = idx === cur ? idx - 1 : idx;
    this.document.update({ [path]: Math.max(0, nuevo) });
  }

  /** Arrastrar objetos fuera de la hoja (a la barra de macros, otras hojas…). */
  _onDragStart(event) {
    const li = event.currentTarget.closest?.("[data-item-id]") ?? event.target.closest?.("[data-item-id]");
    if (li?.dataset.itemId) {
      const item = this.document.items.get(li.dataset.itemId);
      if (item) {
        event.dataTransfer.setData("text/plain", JSON.stringify(item.toDragData()));
        return;
      }
    }
    return super._onDragStart?.(event);
  }
}

/* ============================================================ */
/*  Personaje / PNJ                                             */
/* ============================================================ */

export class PersonajeSheet extends WalkureBaseActorSheet {

  static DEFAULT_OPTIONS = {
    classes: ["personaje"],
    position: { width: 900, height: 900 },
    actions: {
      tirarHab: PersonajeSheet.#onTirarHab,
      atacar: PersonajeSheet.#onAtacar,
      maniobra: PersonajeSheet.#onManiobra,
      nuevoTurno: PersonajeSheet.#onNuevoTurno,
      iniciativa: PersonajeSheet.#onIniciativa,
      destino: PersonajeSheet.#onDestino,
      estres: PersonajeSheet.#onEstres,
      curacion: PersonajeSheet.#onCuracion,
      liderazgo: PersonajeSheet.#onLiderazgo,
      epoca: PersonajeSheet.#onEpoca,
      plantilla: PersonajeSheet.#onPlantilla,
      recargar: PersonajeSheet.#onRecargar,
      aspecto: PersonajeSheet.#onAspecto,
      nuevaHabilidad: PersonajeSheet.#onNuevaHabilidad,
      verHabilidades: PersonajeSheet.#onVerHabilidades,
      asistente: PersonajeSheet.#onAsistente,
      dineroInicial: PersonajeSheet.#onDineroInicial,
      sorprendido: PersonajeSheet.#onSorprendido,
      ignorarHeridas: PersonajeSheet.#onIgnorarHeridas,
      ignorarDano: PersonajeSheet.#onIgnorarDano,
      pd: PersonajeSheet.#onPD,
      toggleDesc: PersonajeSheet.#onToggleDesc,
      estado: PersonajeSheet.#onEstado,
      usarDon: PersonajeSheet.#onUsarDon,
      recuperarMana: PersonajeSheet.#onRecuperarMana,
      descansoVanciano: PersonajeSheet.#onDescansoVanciano
    }
  };

  static PARTS = {
    sheet: { template: "systems/cdb-engine/templates/actor/personaje.hbs", scrollable: [".wk-tab.active"] }
  };

  _verNoEntrenadas = true;

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const actor = this.document;
    const sys = actor.system;
    const items = actor.items.contents.sort((a, b) => (a.sort - b.sort) || a.name.localeCompare(b.name, "es"));

    // Habilidades agrupadas por categoría
    const skills = items.filter(i => i.type === "habilidad").map(s => {
      const sy = s.system;
      const nivel = actor.nivelTirada(s);
      const coste = !sy.entrenada ? 0 : (sy.entrenadaGratis ? 0 : 3) + Math.max(0, costeNiveles(sy.nivel) - costeNiveles(sy.nivelGratis));
      return { id: s.id, name: s.name, sys: sy, nivel, tirada: signed(nivel), coste, ntTxt: sy.usaNT ? "/NT" : "" };
    }).sort((a, b) => a.name.localeCompare(b.name, "es"));
    ctx.verNoEntrenadas = this._verNoEntrenadas;
    ctx.habilidades = Object.entries(WALKURE.categoriasHabilidad).map(([k, label]) => ({
      key: k, label, skills: skills.filter(s => (s.sys.categoria || "fisica") === k && (this._verNoEntrenadas || s.sys.entrenada))
    })).filter(g => g.skills.length);
    ctx.numEntrenadas = skills.filter(s => s.sys.entrenada).length;

    const by = t => items.filter(i => i.type === t);
    ctx.talentos = by("talento");
    ctx.dones = by("don");
    ctx.limitaciones = by("limitacion");
    ctx.aspectos = by("aspecto");
    ctx.plantillas = by("plantilla");
    ctx.implantes = by("implante");
    ctx.armas = by("arma").map(w => ({
      item: w, id: w.id, name: w.name, img: w.img, sys: w.system,
      cat: WALKURE.categoriasArma[w.system.categoria]?.label ?? "",
      ac: w.costeAtaque, municion: w.system.municion?.max > 0
    }));
    ctx.armaduras = by("armadura");
    ctx.equipo = by("equipo");
    ctx.maniobrasPropias = by("maniobra");

    // Maniobras disponibles
    const esp = sys.especiales ?? {};
    const req = { marcial: esp.artistaMarcial, gunkata: esp.gunKata, esgrima: esp.maestroEsgrima };
    ctx.maniobras = Object.entries(WALKURE.tiposManiobra).map(([k, label]) => ({
      key: k, label, disponible: !(k in req) || !!req[k],
      lista: WALKURE.maniobras.filter(m => m.tipo === k).map(m => ({
        ...m, acTxt: m.marcial && esp.artistaMarcial && Number.isInteger(m.ac) ? `${m.ac - 1}` : String(m.ac)
      }))
    })).filter(g => g.disponible);

    ctx.nivelesPoder = Object.fromEntries(Object.entries(WALKURE.nivelesPoder).map(([k, v]) => [k, v.label]));
    ctx.epocas = Object.fromEntries(Object.entries(WALKURE.epocas).map(([k, v]) => [k, v.label]));
    ctx.np = WALKURE.nivelesPoder[sys.nivelPoder] ?? WALKURE.nivelesPoder.normal;
    ctx.epocaInfo = WALKURE.epocas[sys.epoca];
    ctx.epocasCortas = { "2gm": "II GM", guerraFria: trI18n("cdb-engine.UI.GFria"), "2075": "2075", nt1_4: "NT 1-4", nt5: "NT 5", nt6: "NT 6", nt7_10: "NT 7-10",
      africanos: "Afroam.", europeos: "Europeo", nativos: "Nativo", orientales: "Oriental",
      ...Object.fromEntries(Object.entries(WALKURE.epocas).map(([k, v]) => [k, v.corta ?? v.label])) };
    ctx.cont = sys.contabilidad;
    ctx.enCombate = !!actor.combatiente;
    ctx.combatiente = actor.combatiente;
    ctx.acCasillas = Array.from({ length: Math.min(200, sys.ac.max) }, (_, i) => ({ gastada: i < sys.combate.acGastadas }));
    ctx.estadoHeridas = sys.pistaHeridas.cats.filter(c => c.tocada).at(-1)?.label ?? trI18n("cdb-engine.UI.SinHeridas");
    ctx.estadoFatiga = sys.pistaFatiga.cats.filter(c => c.tocada).at(-1)?.label ?? "Descansado";
    ctx.biografiaHTML = await enrich(sys.biografia, { relativeTo: actor, secrets: actor.isOwner });
    ctx.notasHTML = await enrich(sys.notas, { relativeTo: actor, secrets: actor.isOwner });
    ctx.estadosPostura = ["arrodillado", "tumbado", "acubierto", "inmovilizado", "agarrado", "apuntando", "cegado", "ardiendo"].map(id => {
      const e = WALKURE.estados.find(x => x.id === id);
      return { id, name: e.name, img: e.img, activo: actor.statuses?.has(id) ?? false };
    });
    ctx.puedeIgnorarDano = !!actor.combatiente && sys.heridas.marcadas > (sys.combate.heridasInicio ?? 0);
    ctx.sello = sys.secundario ? "SECUNDARIO" : (actor.type === "pnj" ? "PNJ" : (WALKURE.amb?.textos?.selloPJ ?? "CLASIFICADO"));
    ctx.tabs = [
      { id: "expediente", label: trI18n("cdb-engine.UI.Expediente") },
      { id: "habilidades", label: trI18n("cdb-engine.UI.Habilidades") },
      { id: "rasgos", label: trI18n("cdb-engine.UI.Rasgos") },
      { id: "combate", label: trI18n("cdb-engine.Datos._.Combate") },
      { id: "equipo", label: trI18n("cdb-engine.UI.Equipo") },
      { id: "psique", label: trI18n("cdb-engine.UI.Psique") },
      { id: "notas", label: trI18n("cdb-engine.UI.Biografia") }
    ];
    // Poderes: magia, fe, psiónica y superpoderes (CdB Engine, cap. 6)
    const vanciana = game.settings.get("cdb-engine", "magiaVanciana");
    ctx.vanciana = vanciana;
    ctx.poderes = ctx.dones.filter(d => WALKURE.origenesPoder.includes(d.system.origen)).map(d => ({
      it: d, id: d.id, name: d.name, img: d.img, sys: d.system,
      origen: WALKURE.origenesDon[d.system.origen] ?? "",
      consumo: d.system.consumo?.tipo === "ninguno" ? "—" : `${d.system.consumo?.cantidad ?? 1} ${d.system.consumo?.tipo === "mana" ? trI18n("cdb-engine.UI.Mana3") : "fatiga"}`,
      habilidad: d.system.requiereHabilidad ? (items.find(i => i.type === "habilidad" && i.system.clave === "poder" && i.system.especialidad.toLowerCase().startsWith(d.name.toLowerCase())) ?? null) : null
    })).map(p => ({ ...p, tirada: p.habilidad ? signed(actor.nivelTirada(p.habilidad)) : (p.sys.requiereHabilidad ? "−4" : "") }));
    ctx.mostrarPoderes = WALKURE.ambientacion === "cdb" || sys.tienePoderes;
    if (ctx.mostrarPoderes) ctx.tabs.splice(5, 0, { id: "poderes", label: trI18n("cdb-engine.Datos._.Poderes") });
    ctx.limiteDonesPoder = (sys.base?.voluntad ?? 0) * 2;
    return ctx;
  }

  _filtro = "";

  _onRender(context, options) {
    super._onRender(context, options);
    const html = this.element;
    // Buscador de habilidades
    const input = html.querySelector(".wk-filtro");
    if (input) {
      const aplicar = () => {
        const q = this._filtro.trim().toLowerCase();
        html.querySelectorAll(".wk-hab tbody tr").forEach(tr => {
          const nm = tr.querySelector(".wk-c-nombre")?.textContent.toLowerCase() ?? "";
          tr.style.display = !q || nm.includes(q) ? "" : "none";
        });
        html.querySelectorAll(".wk-grupo-hab").forEach(g => {
          const vis = [...g.querySelectorAll("tbody tr")].some(tr => tr.style.display !== "none");
          g.style.display = vis ? "" : "none";
        });
      };
      input.value = this._filtro;
      input.addEventListener("input", () => { this._filtro = input.value; aplicar(); });
      aplicar();
    }
  }

  /* ---------------- Acciones ---------------- */

  static async #onAsistente() {
    const a = this.document;
    const np = Object.entries(WALKURE.nivelesPoder).map(([k, v]) => `<option value="${k}" ${k === a.system.nivelPoder ? "selected" : ""}>${trI18n("cdb-engine.UI.LabelPdPd", { label: v.label, pd: v.pd })}</option>`).join("");
    const ep = Object.entries(WALKURE.epocas).map(([k, v]) => `<option value="${k}" ${k === a.system.epoca ? "selected" : ""}>${v.label}</option>`).join("");
    const r = await foundry.applications.api.DialogV2.prompt({
      window: { title: trI18n("cdb-engine.UI.AsistenteDeCreacion") },
      classes: ["walkure", "walkure-dialog"],
      content: `<div class="wk-dialog">
        <div class="wk-row"><label>${trI18n("cdb-engine.UI.NivelDePoder")}</label><select name="np">${np}</select></div>
        <div class="wk-row"><label>${trI18n("cdb-engine.UI.Epoca")}</label><select name="ep">${ep}</select></div>
        <div class="wk-row"><label>${trI18n("cdb-engine.UI.DestinoInicial3")}</label><input type="checkbox" name="destino" checked></div>
        <div class="wk-row"><label>${trI18n("cdb-engine.UI.TirarDineroInicial24002d6100")}</label><input type="checkbox" name="dinero" checked></div>
        <p class="wk-hint">${trI18n("cdb-engine.UI.FijaLosPdDelNivelDe")}</p></div>`,
      ok: { label: trI18n("cdb-engine.UI.PrepararExpediente"), callback: (ev, b) => { const e = b.form.elements; return { np: e.np.value, ep: e.ep.value, destino: e.destino.checked, dinero: e.dinero.checked }; } },
      rejectClose: false
    });
    if (!r) return;
    const upd = { "system.nivelPoder": r.np, "system.pd.recibidos": WALKURE.nivelesPoder[r.np].pd };
    if (r.destino) upd["system.destino.value"] = 3;
    await a.update(upd);
    await a.aplicarEpoca(r.ep);
    if (r.dinero) await PersonajeSheet.#tirarDinero(a);
  }

  static async #tirarDinero(actor) {
    const roll = await new Roll("2400 + 2d6 * 100").evaluate();
    await actor.update({ "system.dinero": roll.total });
    await roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor }), flavor: trI18n("cdb-engine.UI.DineroInicialCreditos") });
  }

  static #onDineroInicial() { return PersonajeSheet.#tirarDinero(this.document); }
  static #onSorprendido() { return this.document.sorprendido(); }
  static #onIgnorarHeridas() { return this.document.ignorarHeridasTurno(); }
  static #onIgnorarDano() { return this.document.ignorarDanoTurno(); }

  static #onPD(event, target) {
    const d = Number(target.dataset.delta) || 0;
    return this.document.update({ "system.pd.experiencia": Math.max(0, this.document.system.pd.experiencia + d) });
  }

  static #onToggleDesc(event, target) {
    const row = target.closest("tr, li");
    const next = row?.nextElementSibling;
    if (next?.classList.contains("wk-desc-fila")) next.classList.toggle("abierta");
  }

  static async #onEstado(event, target) {
    const id = target.dataset.estado;
    if (typeof this.document.toggleStatusEffect === "function") await this.document.toggleStatusEffect(id);
  }

  static #onTirarHab(event, target) {
    const id = target.closest("[data-item-id]")?.dataset.itemId;
    const item = this.document.items.get(id);
    if (!item) return;
    item.roll(event.shiftKey ? { rapida: true, dificultad: 9 } : {});
  }

  static #onAtacar(event, target) {
    const id = target.closest("[data-item-id]")?.dataset.itemId;
    this.document.items.get(id)?.roll();
  }

  static async #onManiobra(event, target) {
    const m = WALKURE.maniobras.find(x => x.id === target.dataset.id);
    if (!m) return;
    let coste = Number.isInteger(m.ac) ? m.ac : null;
    if (coste !== null && m.marcial && this.document.system.especiales?.artistaMarcial) coste -= 1;
    if (coste === null) {
      const r = await foundry.applications.api.DialogV2.prompt({
        window: { title: m.label },
        content: `<div class="wk-dialog"><div class="wk-row"><label>${trI18n("cdb-engine.UI.AcAGastar")}</label><input type="number" name="ac" value="3" min="0"></div></div>`,
        ok: { label: trI18n("cdb-engine.UI.Gastar"), callback: (ev, button) => Number(button.form.elements.ac.value) || 0 },
        rejectClose: false
      });
      if (r === null || r === undefined) return;
      coste = r;
    }
    await this.document.gastarAC(coste, { clase: m.clase ?? null, label: m.id });
    // Estados de postura asociados a la maniobra
    const efectos = { apuntar: ["apuntando", true], apuntarParte: ["apuntando", true], cubierto: ["acubierto", true], salirCobertura: ["acubierto", false], tirarse: ["tumbado", true], levantarse: ["tumbado", false] };
    const ef = efectos[m.id];
    if (ef && typeof this.document.toggleStatusEffect === "function") {
      await this.document.toggleStatusEffect(ef[0], { active: ef[1] });
      if (m.id === "levantarse") await this.document.toggleStatusEffect("arrodillado", { active: false });
    }
    ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this.document }),
      content: `<div class="walkure-card nota"><header class="wk-card-head"><span class="wk-sello">MANIOBRA</span></header><p><strong>${m.label}</strong> ${trI18n("cdb-engine.UI.CosteAcQuedanValueAc", { coste, value: this.document.system.ac.value })}</p></div>`
    });
  }

  static #onNuevoTurno() { this.document.nuevoTurno(); }

  static async #onIniciativa() {
    await this.document.rollInitiative({ createCombatants: true });
  }

  static #onDestino(event, target) {
    const d = Number(target.dataset.delta) || 0;
    const v = Math.max(0, (this.document.system.destino.value ?? 0) + d);
    this.document.update({ "system.destino.value": v });
  }

  static #onUsarDon(event, target) {
    const id = target.closest("[data-item-id]")?.dataset.itemId;
    const don = this.document.items.get(id);
    if (don) this.document.usarDon(don);
  }
  static #onRecuperarMana() { this.document.recuperarMana(); }
  static async #onDescansoVanciano() {
    // Nuevo día: se olvidan los hechizos preparados para elegirlos de nuevo
    const ids = this.document.items.filter(i => i.type === "don" && i.system.preparado).map(i => ({ _id: i.id, "system.preparado": false }));
    if (ids.length) await this.document.updateEmbeddedDocuments("Item", ids);
    ui.notifications.info(trI18n("cdb-engine.UI.HechizosOlvidadosPreparaLosDeHoy"));
  }

  static #onEstres(event, target) { this.document.tirarEstres(target?.dataset?.tipo ?? "estres"); }
  static #onCuracion() { this.document.tirarCuracion(); }
  static #onLiderazgo() { this.document.tirarLiderazgo(); }

  static async #onEpoca() {
    const opts = Object.entries(WALKURE.epocas).map(([k, v]) => `<option value="${k}" ${k === this.document.system.epoca ? "selected" : ""}>${v.label}</option>`).join("");
    const r = await foundry.applications.api.DialogV2.prompt({
      window: { title: trI18n("cdb-engine.UI.EpocaDeJuego") },
      content: `<div class="wk-dialog"><div class="wk-row"><label>${trI18n("cdb-engine.UI.Epoca")}</label><select name="epoca">${opts}</select></div>
        <p class="wk-hint">${trI18n("cdb-engine.UI.MarcaComoEntrenadasSinCosteLas")}</p></div>`,
      ok: { label: trI18n("cdb-engine.UI.Aplicar"), callback: (ev, button) => button.form.elements.epoca.value },
      rejectClose: false
    });
    if (r) await this.document.aplicarEpoca(r);
  }

  static async #onPlantilla(event, target) {
    const id = target.closest("[data-item-id]")?.dataset.itemId;
    const p = this.document.items.get(id);
    if (p) await this.document.aplicarPlantilla(p);
  }

  static async #onRecargar(event, target) {
    const id = target.closest("[data-item-id]")?.dataset.itemId;
    const w = this.document.items.get(id);
    if (!w) return;
    await w.update({ "system.municion.value": w.system.municion.max });
    if (this.document.combatiente) await this.document.gastarAC(w.system.categoria === "arco" ? 2 : 5, { label: "recargar" });
  }

  static async #onAspecto(event, target) {
    const id = target.closest("[data-item-id]")?.dataset.itemId;
    const asp = this.document.items.get(id);
    if (!asp) return;
    if (target.dataset.modo === "invocar") await this.document.ganarDestino(1, trI18n("cdb-engine.UI.InvocaElAspectoName", { name: asp.name }));
    else await this.document.gastarDestino(1, trI18n("cdb-engine.UI.AplicaElAspectoName3", { name: asp.name }));
  }

  static #onVerHabilidades() {
    this._verNoEntrenadas = !this._verNoEntrenadas;
    this.render();
  }

  static async #onNuevaHabilidad() {
    const conEsp = Object.entries(WALKURE.habilidades).filter(([, d]) => d.esp);
    const opts = conEsp.map(([k, d]) => `<option value="${k}">${d.label}</option>`).join("");
    const r = await foundry.applications.api.DialogV2.prompt({
      window: { title: trI18n("cdb-engine.UI.NuevaHabilidadConEspecialidad") },
      content: `<div class="wk-dialog">
        <div class="wk-row"><label>${trI18n("cdb-engine.UI.Habilidad")}</label><select name="clave">${opts}</select></div>
        <div class="wk-row"><label>${trI18n("cdb-engine.UI.Especialidad")}</label><input type="text" name="esp" placeholder="${trI18n("cdb-engine.UI.MedicinaLeyesAeronaveIngles")}"></div>
        <p class="wk-hint">${trI18n("cdb-engine.UI.CienciaP", { p: WALKURE.habilidades.ciencia.esp.join(", ") })}<br>${trI18n("cdb-engine.UI.ConocimientoP", { p: WALKURE.habilidades.conocimiento.esp.join(", ") })}<br>${trI18n("cdb-engine.UI.PilotarPConducirP2", { p: WALKURE.habilidades.pilotar.esp.join(", "), p2: WALKURE.habilidades.conducir.esp.join(", ") })}</p></div>`,
      ok: { label: trI18n("cdb-engine.UI.Anadir"), callback: (ev, button) => ({ clave: button.form.elements.clave.value, esp: button.form.elements.esp.value.trim() }) },
      rejectClose: false
    });
    if (!r?.clave) return;
    const d = WALKURE.habilidades[r.clave];
    await this.document.createEmbeddedDocuments("Item", [{
      name: r.esp ? `${d.label} (${r.esp})` : d.label, type: "habilidad",
      system: { clave: r.clave, especialidad: r.esp, categoria: d.cat, usaNT: !!d.nt }
    }]);
  }

  /* ---------------- Soltar objetos ---------------- */

  async _onDropItem(event, item) {
    if (!this.document.isOwner) return false;
    const doc = item instanceof Item ? item : await Item.implementation.fromDropData(item);
    if (!doc) return false;
    if (doc.parent === this.document) return super._onDropItem?.(event, item);
    if (doc.type === "plantilla") {
      const [creado] = await this.document.createEmbeddedDocuments("Item", [doc.toObject()]);
      const ok = await foundry.applications.api.DialogV2.confirm({
        window: { title: trI18n("cdb-engine.UI.AplicarPlantilla") },
        content: `<p>${trI18n("cdb-engine.UI.AplicarAhoraLasHabilidadesDe")} <strong>${doc.name}</strong> ${trI18n("cdb-engine.UI.CostePd2", { coste: doc.system.coste })}</p><p class="wk-hint">${trI18n("cdb-engine.UI.LosTalentosAElegirSeIndican")}</p>`,
        rejectClose: false
      });
      if (ok && creado) await this.document.aplicarPlantilla(creado);
      return creado;
    }
    // Dones con varios orígenes posibles: se elige el origen al adquirirlo (CdB Engine, cap. 6)
    if (doc.type === "don") {
      const norm = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
      const porNombre = Object.fromEntries(Object.entries(WALKURE.origenesDon).map(([k, v]) => [norm(v), k]));
      const posibles = [...new Set((doc.system.origenes || "").split(/,|;|\sy\s/).map(t => porNombre[norm(t)]).filter(Boolean))];
      if (posibles.length > 1) {
        const opts = posibles.map(k => `<option value="${k}" ${k === doc.system.origen ? "selected" : ""}>${WALKURE.origenesDon[k]}</option>`).join("");
        const r = await foundry.applications.api.DialogV2.prompt({
          window: { title: trI18n("cdb-engine.UI.OrigenDeName", { name: doc.name }) }, classes: ["walkure", "walkure-dialog"],
          content: `<div class="wk-dialog"><div class="wk-row"><label>${trI18n("cdb-engine.UI.Origen")}</label><select name="origen">${opts}</select></div><p class="wk-hint">${trI18n("cdb-engine.UI.ElOrigenDeterminaComoFuncionaEl")}</p></div>`,
          ok: { label: trI18n("cdb-engine.UI.Anadir"), callback: (ev, b) => b.form.elements.origen.value }, rejectClose: false
        });
        if (!r) return false;
        const data = doc.toObject();
        data.system.origen = r;
        if (["magico", "biomod"].includes(r) && (data.system.consumo?.tipo ?? "ninguno") === "ninguno") data.system.consumo = { tipo: "fatiga", cantidad: 1 };
        return this.document.createEmbeddedDocuments("Item", [data]);
      }
    }
    return super._onDropItem?.(event, item);
  }
}

/* ============================================================ */
/*  Vehículo                                                    */
/* ============================================================ */

export class VehiculoSheet extends WalkureBaseActorSheet {
  static DEFAULT_OPTIONS = {
    classes: ["vehiculo"],
    position: { width: 820, height: 820 },
    actions: {
      disparar: VehiculoSheet.#onDisparar,
      pilotar: VehiculoSheet.#onPilotar
    }
  };
  static TAB_INICIAL = "ficha";
  static PARTS = {
    sheet: { template: "systems/cdb-engine/templates/actor/vehiculo.hbs", scrollable: [".wk-tab.active"] }
  };

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const actor = this.document;
    ctx.tipos = Object.fromEntries(Object.entries(WALKURE.tiposVehiculo).map(([k, v]) => [k, v.label]));
    ctx.armas = actor.items.filter(i => i.type === "arma");
    ctx.otros = actor.items.filter(i => i.type !== "arma");
    ctx.notasHTML = await enrich(actor.system.notas, { relativeTo: actor });
    ctx.descripcionHTML = await enrich(actor.system.descripcion, { relativeTo: actor });
    ctx.estado = actor.system.pistaIntegridad.cats.filter(c => c.tocada).at(-1)?.label ?? "Operativo";
    ctx.esAndador = actor.system.tipo === "andador";
    ctx.tabs = [{ id: "ficha", label: trI18n("cdb-engine.UI.FichaTecnica") }, { id: "notas", label: trI18n("cdb-engine.UI.Notas") }];
    return ctx;
  }

  static #onDisparar(event, target) {
    const id = target.closest("[data-item-id]")?.dataset.itemId;
    const arma = this.document.items.get(id);
    if (arma) tiradaAtaqueVehiculo(this.document, arma);
  }

  static async #onPilotar() {
    const v = this.document;
    const tipo = WALKURE.tiposVehiculo[v.system.tipo] ?? WALKURE.tiposVehiculo.ligero;
    const piloto = canvas.tokens?.controlled?.map(t => t.actor).find(a => a && a.type !== "vehiculo") ?? game.user.character;
    if (!piloto) return ui.notifications.warn(trI18n("cdb-engine.UI.SeleccionaElTokenDelPilotoO"));
    const skill = piloto.getHabilidad(tipo.habilidad);
    if (!skill) return ui.notifications.warn(trI18n("cdb-engine.UI.NameNoTieneLaHabilidadHabilidad", { name: piloto.name, habilidad: tipo.habilidad }));
    const nivel = Math.min(piloto.nivelTirada(skill), v.system.maniobrabilidad);
    return tiradaHabilidad(piloto, skill, {
      nivel, penExtra: v.system.penAveria ?? 0, label: `${skill.name} (${v.name})`,
      nota: trI18n("cdb-engine.UI.LaHabilidadNoPuedeSuperarLa", { maniobrabilidad: v.system.maniobrabilidad, penAveria: signed(v.system.penAveria) })
    });
  }

  async _onDropItem(event, item) {
    const doc = item instanceof Item ? item : await Item.implementation.fromDropData(item);
    if (doc && !["arma", "equipo", "don", "limitacion"].includes(doc.type)) {
      ui.notifications.warn(trI18n("cdb-engine.UI.UnVehiculoSoloAdmiteArmasEquipo"));
      return false;
    }
    return super._onDropItem?.(event, item);
  }
}
