import { esGMPrincipal } from "../helpers/utils.mjs";

/**
 * Combate de Walküre: iniciativa 1d6 + INI. Cada AC gastada retrasa el momento de
 * iniciativa del personaje (pág. 226). Al empezar un turno nuevo los personajes
 * vuelven a su momento inicial y recuperan todas sus AC.
 */
export class WalkureCombat extends Combat {

  async rollInitiative(ids, options = {}) {
    const res = await super.rollInitiative(ids, options);
    ids = typeof ids === "string" ? [ids] : ids;
    const updates = [];
    for (const id of ids) {
      const c = this.combatants.get(id);
      if (c?.initiative !== null && c?.initiative !== undefined) updates.push({ _id: id, "flags.cdb-engine.iniBase": c.initiative });
    }
    if (updates.length) await this.updateEmbeddedDocuments("Combatant", updates);
    return res;
  }

  /** Desempate: mayor Agilidad, luego mayor Atención (pág. 225). */
  _sortCombatants(a, b) {
    const ia = Number.isNumeric(a.initiative) ? a.initiative : -Infinity;
    const ib = Number.isNumeric(b.initiative) ? b.initiative : -Infinity;
    if (ia !== ib) return ib - ia;
    const sa = a.actor?.system?.base ?? {}, sb = b.actor?.system?.base ?? {};
    if ((sb.agilidad ?? 0) !== (sa.agilidad ?? 0)) return (sb.agilidad ?? 0) - (sa.agilidad ?? 0);
    if ((sb.atencion ?? 0) !== (sa.atencion ?? 0)) return (sb.atencion ?? 0) - (sa.atencion ?? 0);
    return (a.name ?? "").localeCompare(b.name ?? "");
  }

  /** Restaura los momentos de iniciativa y las AC de todos los combatientes. */
  async reiniciarTurno() {
    const updates = [];
    for (const c of this.combatants) {
      const base = c.getFlag("cdb-engine", "iniBase");
      if (base !== undefined && base !== null) updates.push({ _id: c.id, initiative: base });
      if (c.actor) await c.actor.nuevoTurno?.();
    }
    if (updates.length) await this.updateEmbeddedDocuments("Combatant", updates);
    await this.update({ turn: 0 });
  }
}

export function registrarHooksCombate() {
  Hooks.on("updateCombat", async (combat, changes) => {
    if (!esGMPrincipal()) return;
    if (!("round" in changes) || changes.round < 2) return;
    if (game.settings.get("cdb-engine", "reiniciarTurno")) await combat.reiniciarTurno?.();
  });
  Hooks.on("combatStart", async combat => {
    if (!esGMPrincipal()) return;
    for (const c of combat.combatants) await c.actor?.nuevoTurno?.();
  });
  Hooks.on("deleteCombat", async combat => {
    if (!esGMPrincipal()) return;
    for (const c of combat.combatants) await c.actor?.nuevoTurno?.();
  });
}
