/** Utilidades compatibles con Foundry VTT v13/v14. */

export function renderTpl(path, data) {
  const fn = foundry.applications?.handlebars?.renderTemplate ?? globalThis.renderTemplate;
  return fn(path, data);
}

export function loadTpls(paths) {
  const fn = foundry.applications?.handlebars?.loadTemplates ?? globalThis.loadTemplates;
  return fn(paths);
}

export function enrich(html, opts = {}) {
  const TE = foundry.applications?.ux?.TextEditor?.implementation ?? globalThis.TextEditor;
  return TE.enrichHTML(html ?? "", opts);
}

export function getDragData(event) {
  const TE = foundry.applications?.ux?.TextEditor?.implementation ?? globalThis.TextEditor;
  return TE.getDragEventData(event);
}

/** Signo explícito: +2 / -1 / 0 */
export function signed(n) {
  n = Number(n) || 0;
  return n > 0 ? `+${n}` : `${n}`;
}

/** Usuarios propietarios activos de un actor (no GM). */
export function propietarios(actor) {
  return game.users.filter(u => !u.isGM && actor.testUserPermission(u, "OWNER"));
}

/** Distancia en metros entre dos tokens del lienzo (o null). */
export function distanciaTokens(a, b) {
  try {
    if (!a || !b || !canvas?.ready) return null;
    const ta = a.object ?? a, tb = b.object ?? b;
    if (!ta?.center || !tb?.center) return null;
    const res = canvas.grid.measurePath([ta.center, tb.center]);
    return Math.round((res?.distance ?? 0) * 10) / 10;
  } catch (e) {
    return null;
  }
}

/** Ejecuta una función sólo en el GM activo principal. */
export function esGMPrincipal() {
  return game.user.isGM && (game.users.activeGM?.id ?? game.user.id) === game.user.id;
}

/** Los <a data-action> sin href no reciben foco: se les da rol de botón y se activan con Intro o Espacio. */
export function accesibilizar(root) {
  for (const el of root.querySelectorAll("a[data-action]:not([href]), span[data-action], .wk-box[data-action]")) {
    if (el.hasAttribute("tabindex")) continue;
    el.setAttribute("role", "button");
    el.tabIndex = 0;
    if (!el.getAttribute("aria-label") && el.dataset.tooltip && !el.textContent.trim()) el.setAttribute("aria-label", el.dataset.tooltip);
    el.addEventListener("keydown", ev => {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      ev.preventDefault();
      el.click();
    });
  }
}
