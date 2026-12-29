// Qué capturas hace tools/capturas/capturar.mjs para el README.
export default {
  carpeta: "docs/img",
  formato: "webp",
  ajustes: { ambientacion: "walkure" },
  async capturas({ crear, pintar, leerCarpeta }) {
    const buscar = (pack, nombre) => leerCarpeta(`src/packs/${pack}`).find(d => d.name === nombre) ?? (() => { throw new Error(`${pack}: no encuentro ${nombre}`); })();
    const nigel = await crear("Actor", buscar("wk-bestiario", "Nigel Bold"));
    const tab = async (nombre, pestana) => ({ nombre, html: await pintar(nigel, { preparar: h => { h._tabActiva = pestana; } }) });
    const vehiculo = await crear("Actor", buscar("wk-vehiculos", "M3A1 Halftrack"));
    const arma = await crear("Item", buscar("wk-armas", "TAR-31, 6mm CaseLess"));
    return [
      await tab("expediente", "expediente"), await tab("habilidades", "habilidades"), await tab("rasgos", "rasgos"),
      await tab("combate", "combate"), await tab("psique", "psique"),
      { nombre: "vehiculo", html: await pintar(vehiculo) },
      { nombre: "objeto", html: await pintar(arma) }
    ];
  }
};
