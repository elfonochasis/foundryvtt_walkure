import { WALKURE } from "../config.mjs";
import { enrich, accesibilizar } from "../helpers/utils.mjs";
import { t } from "../i18n.mjs";

import { delFormulario, listaViva } from "../guardado.mjs";
const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

export class WalkureItemSheet extends HandlebarsApplicationMixin(ItemSheetV2) {

  static DEFAULT_OPTIONS = {
    classes: ["walkure", "sheet", "item"],
    position: { width: 600, height: 640 },
    window: { resizable: true },
    form: { submitOnChange: true, closeOnSubmit: false },
    actions: {
      tirar: WalkureItemSheet.#onTirar,
      addHab: WalkureItemSheet.#onAddHab,
      delHab: WalkureItemSheet.#onDelHab,
      chat: WalkureItemSheet.#onChat,
      editImage: WalkureItemSheet.#onEditImage
    }
  };

  static PARTS = {
    sheet: { template: "systems/cdb-engine/templates/item/item.hbs", scrollable: [".wk-item-body"] }
  };

  _onRender(context, options) {
    super._onRender?.(context, options);
    accesibilizar(this.element);
  }

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const item = this.document;
    ctx.item = item;
    ctx.system = item.system;
    ctx.fields = item.system.schema.fields;
    ctx.config = WALKURE;
    ctx.editable = this.isEditable;
    ctx.tipo = item.type;
    ctx.is = { [item.type]: true };
    ctx.tipoLabel = game.i18n.localize(`TYPES.Item.${item.type}`);
    ctx.descripcionHTML = await enrich(item.system.descripcion, { relativeTo: item, secrets: item.isOwner });
    ctx.categoriasArma = Object.fromEntries(Object.entries(WALKURE.categoriasArma).map(([k, v]) => [k, v.label]));
    ctx.categoriasHab = WALKURE.categoriasHabilidad;
    ctx.claves = Object.fromEntries([["", "—"], ...Object.entries(WALKURE.habilidades).map(([k, v]) => [k, v.label])]);
    ctx.origenes = WALKURE.origenesDon;
    ctx.epocas = Object.fromEntries(Object.entries(WALKURE.epocas).map(([k, v]) => [k, v.label]));
    ctx.tiposManiobra = WALKURE.tiposManiobra;
    ctx.clasesManiobra = { "": "—", ataque: "Ataque", defensa: "Defensa" };
    ctx.coberturas = { torso: t("cdb-engine.UI.Torso"), "torso-brazos": t("cdb-engine.UI.TorsoYBrazos"), "cuerpo": t("cdb-engine.UI.TodoElCuerpoSalvoCabeza"), "completo": t("cdb-engine.UI.TodoElCuerpo"), cabeza: t("cdb-engine.Datos._.Cabeza"), vehiculo: t("cdb-engine.UI.Vehiculo") };
    ctx.especiales = {
      "": "—", artistaMarcial: t("cdb-engine.Datos._.ArtistaMarcial"), gunKata: t("cdb-engine.Datos._.GunKata"), gunFu: t("cdb-engine.UI.GunFu"), maestroEsgrima: t("cdb-engine.Datos._.MaestroDeEsgrima"),
      ambidiestro: t("cdb-engine.UI.Ambidiestro"), toleranciaDolor: t("cdb-engine.UI.ToleranciaAlDolor"), infatigable: t("cdb-engine.UI.Infatigable"), veterano: t("cdb-engine.UI.Veterano"),
      intoleranciaDolor: t("cdb-engine.UI.IntoleranciaAlDolor"), punteriaZen: t("cdb-engine.UI.PunteriaZen"), sinMiedo: t("cdb-engine.UI.SinMiedo")
    };
    ctx.tieneMods = ["talento", "don", "limitacion", "armadura", "equipo", "arma"].includes(item.type);
    ctx.sello = { arma: "MATERIAL", armadura: "MATERIAL", equipo: "INTENDENCIA", habilidad: "INSTRUCCIÓN", talento: t("cdb-engine.UI.Merito"), don: "PROYECTO", limitacion: t("cdb-engine.UI.InformeMedico"), aspecto: t("cdb-engine.UI.PerfilPsicologico"), plantilla: "HOJA DE SERVICIO", implante: "LABORATORIO", maniobra: t("cdb-engine.UI.ManualDeCampana") }[item.type] ?? "DOCUMENTO";
    return ctx;
  }

  /** Convierte la lista de habilidades de la plantilla (objeto indexado) en array. */
  _processFormData(event, form, formData) {
    // Lo que el esquema rechazaría se ajusta o se queda como estaba: un solo valor malo no puede dejar la hoja sin guardar.
    const data = delFormulario(this, super._processFormData(event, form, formData));
    const h = data?.system?.habilidades;
    if (h && !Array.isArray(h)) {
      data.system.habilidades = Object.keys(h).sort((a, b) => Number(a) - Number(b)).map(k => ({
        nombre: h[k].nombre ?? "", clave: h[k].clave ?? "", especialidad: h[k].especialidad ?? "", nivel: Number(h[k].nivel) || 0
      }));
    }
    return data;
  }

  static #onTirar() { this.document.roll(); }

  static #onEditImage() {
    if (!this.isEditable) return;
    const FP = foundry.applications?.apps?.FilePicker?.implementation ?? globalThis.FilePicker;
    const fp = new FP({ type: "image", current: this.document.img, callback: path => this.document.update({ img: path }) });
    fp.browse?.() ?? fp.render?.(true);
  }
  static #onChat() { this.document.mostrarEnChat(); }

  static async #onAddHab() {
    const habs = listaViva(this, "system.habilidades");
    habs.push({ nombre: "", clave: "", especialidad: "", nivel: 0 });
    await this.document.update({ "system.habilidades": habs });
  }

  static async #onDelHab(event, target) {
    const idx = Number(target.dataset.idx);
    const habs = listaViva(this, "system.habilidades");
    habs.splice(idx, 1);
    await this.document.update({ "system.habilidades": habs });
  }
}
