// Qué capturas hace tools/capturas/capturar.mjs para el README.
export default {
  carpeta: "docs/img",
  formato: "webp",
  ajustes: { ambientacion: "walkure" },
  async capturas({ prefijo, crear, pintar, leerCarpeta, pintarChat, capturas, limpiar, fijarDados, apuntar, responder }) {
    const buscar = (pack, nombre) => leerCarpeta(`src/packs/${pack}`).find(d => d.name === nombre) ?? (() => { throw new Error(`${pack}: no encuentro ${nombre}`); })();
    const nigel = await crear("Actor", buscar("wk-bestiario", "Nigel Bold"));
    const tab = async (nombre, pestana) => ({ nombre, html: await pintar(nigel, { preparar: h => { h._tabActiva = pestana; } }) });
    const vehiculo = await crear("Actor", buscar("wk-vehiculos", "M3A1 Halftrack"));
    const arma = await crear("Item", buscar("wk-armas", "TAR-31, 6mm CaseLess"));
    // Tarjeta de ataque: ráfaga corta a la cabeza de un granadero.
    const { tiradaAtaque } = await import(new URL("../../module/dice/rolls.mjs", import.meta.url));
    const [carabina] = await nigel.createEmbeddedDocuments("Item", [buscar("wk-armas", "M1 Carbine, 7,92 x 33 mm")]);
    const granadero = await crear("Actor", buscar("wk-bestiario", "Granadero de las Waffen-SS"));
    limpiar(); apuntar(granadero);
    responder(d => { const f = d.element; const elegir = (n, v) => { const s = f.querySelector(`select[name=${n}]`); if (s && [...s.options].some(o => o.value === v)) s.value = v; }; elegir("modo", "corta"); elegir("parte", "cabeza"); });
    fijarDados(5, 6);
    await tiradaAtaque(nigel, carabina);
    responder(null); apuntar();
    const chat = { nombre: "chat", html: await pintarChat(capturas.mensajes, { ancho: 360 }) };
    // Muestra de retratos de cada ambientación, sacada de assets/retratos.
    const fs = await import("node:fs");
    const svgs = fs.readdirSync(new URL("../../assets/retratos", import.meta.url)).filter(f => f.endsWith(".svg")).sort();
    const de = (p, n) => svgs.filter(f => f.startsWith(`${p}-`)).filter((_, i, l) => i % Math.max(1, Math.floor(l.length / n)) === 0).slice(0, n);
    const muestra = [...de("pnj", 18), ...de("cdb", 18), ...de("pm", 12), ...de("sud", 12), ...de("vehiculo", 12)];
    const retratos = { nombre: "retratos", css: ".retratos { display: grid; grid-template-columns: repeat(12, 96px); gap: 8px; } .retratos img { width: 96px; height: 96px; display: block; border-radius: 3px; }",
      html: `<div class="retratos">${muestra.map(f => `<img src="/${prefijo}assets/retratos/${f}" alt="">`).join("")}</div>` };
    return [
      chat, retratos,
      await tab("expediente", "expediente"), await tab("habilidades", "habilidades"), await tab("rasgos", "rasgos"),
      await tab("combate", "combate"), await tab("psique", "psique"),
      { nombre: "vehiculo", html: await pintar(vehiculo) },
      { nombre: "objeto", html: await pintar(arma) }
    ];
  }
};
