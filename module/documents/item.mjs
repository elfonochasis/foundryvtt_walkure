import { WALKURE } from "../config.mjs";
import { tiradaHabilidad, tiradaAtaque } from "../dice/rolls.mjs";
import { renderTpl } from "../helpers/utils.mjs";

export class WalkureItem extends Item {

  static DEFAULT_ICONS = {
    habilidad: "systems/walkure/assets/icons/habilidad.svg",
    talento: "systems/walkure/assets/icons/talento.svg",
    don: "systems/walkure/assets/icons/don.svg",
    limitacion: "systems/walkure/assets/icons/limitacion.svg",
    aspecto: "systems/walkure/assets/icons/aspecto.svg",
    plantilla: "systems/walkure/assets/icons/plantilla.svg",
    arma: "systems/walkure/assets/icons/arma.svg",
    armadura: "systems/walkure/assets/icons/armadura.svg",
    equipo: "systems/walkure/assets/icons/equipo.svg",
    implante: "systems/walkure/assets/icons/implante.svg",
    maniobra: "systems/walkure/assets/icons/maniobra.svg"
  };

  async _preCreate(data, options, user) {
    const allowed = await super._preCreate(data, options, user);
    if (allowed === false) return false;
    if (!data.img || data.img === "icons/svg/item-bag.svg") {
      this.updateSource({ img: WalkureItem.DEFAULT_ICONS[this.type] ?? "icons/svg/item-bag.svg" });
    }
    if (this.type === "habilidad" && !data.system?.clave) {
      // Deducir la clave a partir del nombre
      const base = (data.name ?? "").split("(")[0].trim().toLowerCase();
      const match = Object.entries(WALKURE.habilidades).find(([, d]) => d.label.toLowerCase() === base);
      if (match) this.updateSource({ "system.clave": match[0], "system.categoria": match[1].cat });
    }
  }

  /** Coste en AC del ataque estándar con este arma. */
  get costeAtaque() {
    if (this.type !== "arma") return 0;
    if (this.system.costeAC) return this.system.costeAC;
    return WALKURE.categoriasArma[this.system.categoria]?.ac ?? 3;
  }

  async roll(opts = {}) {
    const actor = this.actor;
    switch (this.type) {
      case "habilidad":
        if (!actor) return;
        return tiradaHabilidad(actor, this, opts);
      case "arma":
        if (!actor) return ui.notifications.warn(game.i18n.localize("WALKURE.AvisoArmaSinActor"));
        return tiradaAtaque(actor, this, opts);
      default:
        return this.mostrarEnChat();
    }
  }

  async mostrarEnChat() {
    const content = await renderTpl("systems/walkure/templates/chat/objeto.hbs", {
      item: this, system: this.system, config: WALKURE,
      descripcion: await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.system.descripcion ?? "", { relativeTo: this })
    });
    return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: this.actor }), content });
  }
}
