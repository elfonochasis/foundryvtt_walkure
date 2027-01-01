# Importar personajes en JSON

En la pestaña **Actores** hay un botón **Importar JSON** (para quien pueda crear actores). Admite los ficheros de los generadores de personajes de CdB Engine, Walküre y Peacemaker (`formatoVersion` 3), uno o varios a la vez, con un personaje o una lista de personajes por fichero.

- El campo `juego` (`cdb`, `walkure` o `peacemaker`) decide en qué compendios se buscan los talentos, dones, limitaciones, aspectos y el equipo. Si algo no está en los compendios, se crea con los datos del propio JSON: daño, alcance, CdF, RD, coste, estorbo…
- Las habilidades («Conducir vehículo (ligero)», «Conocimiento (saber arcano)»…) se convierten a las del sistema con su especialidad. Se parte de las habilidades base de la época que corresponde en la ambientación activa: el NT en CdB y Walküre, y la procedencia en Peacemaker.
- El nivel de poder, los PD, los datos personales, la descripción, la historia y las plantillas pasan a la ficha. Los talentos repetidos cuentan como niveles.
- Al terminar llega un mensaje privado con lo que no se ha encontrado en los compendios, para revisarlo.
- Desde una macro: `game.cdb.importarPersonaje(json, { tipo: "pnj" })` acepta un objeto, una lista o el texto JSON. `game.cdb.dialogoImportar()` abre el mismo diálogo que el botón.
