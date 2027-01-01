[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/B0B83H7BQ)

# CdB Engine para Foundry VTT · Walküre · Peacemaker

> **Sistema oficial**, publicado con la autorización expresa de la editorial. *CdB Engine, Walküre y Peacemaker* y sus textos pertenecen a sus autores y editoriales; para jugar necesitas los manuales originales. El sistema lo recuerda al iniciar un mundo.

[![Última versión](https://img.shields.io/github/v/release/elfonochasis/foundryvtt_walkure?label=versi%C3%B3n)](https://github.com/elfonochasis/foundryvtt_walkure/releases/latest)
![Foundry v13–v14](https://img.shields.io/badge/Foundry-v13%20%E2%80%93%20v14-orange)
[![Descargas](https://img.shields.io/github/downloads/elfonochasis/foundryvtt_walkure/total?label=descargas)](https://github.com/elfonochasis/foundryvtt_walkure/releases)

Sistema **oficial** para jugar con el **CdB Engine** en Foundry Virtual Tabletop v13 y v14. Cada mundo elige su **ambientación** en los ajustes del sistema:

| Ambientación | Qué cambia |
|---|---|
| **CdB Engine (genérico)** | Fantasía, ciencia ficción o cualquier época de NT 1 a 10: habilidades por NT, razas, magia, psiónica y fe con maná y magia vanciana opcional, y hoja de estilo neutro. |
| **Walküre** | La ucronía de la II Guerra Mundial y 2075, con el suplemento *Sturm und Drang*. Hoja con estética de expediente militar. |
| **Peacemaker** | El Salvaje Oeste (1800-1899): procedencias, habilidades de época, fiabilidad de las armas y hoja de cartel de «Se busca». |

La ambientación ajusta las habilidades disponibles, las épocas o procedencias de creación, el aspecto de las hojas y los compendios visibles (se pueden mostrar todos con un ajuste).

Los textos de **CdB Engine** y **Peacemaker** se publican bajo licencia [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) y sus compendios incluyen el texto de las reglas. Los de *Walküre* son resúmenes propios con la página de referencia: necesitas el manual.

<p align="center"><img src="docs/img/expediente.webp" alt="Hoja de personaje: expediente" width="720"></p>

## Instalación

En Foundry: *Configuración → Sistemas de juego → Instalar sistema* y pega esta URL de manifiesto:

```
https://github.com/elfonochasis/foundryvtt_walkure/releases/latest/download/system.json
```

Instalación manual:

1. Descarga `cdb-engine.zip` de la [última release](https://github.com/elfonochasis/foundryvtt_walkure/releases/latest) y descomprímelo dentro de `Data/systems/cdb-engine/`.
2. Reinicia Foundry, crea un mundo con el sistema **CdB Engine** y elige la ambientación en *Configurar ajustes → Ajustes del sistema*.

### Pasar un mundo del antiguo sistema «Walküre»

Hasta la versión 1.3 el sistema se llamaba `walkure`. Para seguir usando un mundo creado con él:

1. Instala este sistema (CdB Engine) por manifiesto.
2. Con Foundry cerrado, edita `Data/worlds/<tu-mundo>/world.json` y cambia `"system": "walkure"` por `"system": "cdb-engine"`.
3. Abre el mundo como DJ: el sistema convierte automáticamente rutas de imágenes y datos, fija la ambientación Walküre y recarga. Si hiciera falta repetirlo, ejecuta `game.cdb.migrarDesdeWalkure()` en la consola.

Haz una copia de seguridad del mundo antes. Los ajustes del mundo antiguo (no los datos) vuelven a sus valores por defecto.

La [wiki](https://github.com/elfonochasis/foundryvtt_walkure/wiki) explica cómo se usa el sistema en Foundry: la hoja, las tiradas, las herramientas del director y los ajustes.

## Capturas

### Hoja de personaje

Diseñada como un expediente militar de la Segunda Guerra Mundial: papel envejecido, máquina de escribir, sellos y fichas grapadas.

| Expediente | Habilidades |
|:---:|:---:|
| <img src="docs/img/expediente.webp" alt="Pestaña Expediente" width="420"> | <img src="docs/img/habilidades.webp" alt="Pestaña Habilidades" width="420"> |
| Atributos de combate derivados, pistas de heridas y fatiga clicables, puntos de destino y contabilidad automática de PD. | Habilidades por categoría con buscador, nivel, NT y tirada; clic en el nombre para tirar 2D6 + habilidad. |
| **Rasgos** | **Combate** |
| <img src="docs/img/rasgos.webp" alt="Pestaña Rasgos" width="420"> | <img src="docs/img/combate.webp" alt="Pestaña Combate" width="420"> |
| Talentos, dones, limitaciones, aspectos e implantes con descripciones desplegables. | Acciones de combate (AC) del turno, estados de postura, armamento con munición y maniobras que gastan AC. |
| **Psique** | |
| <img src="docs/img/psique.webp" alt="Pestaña Psique" width="420"> | |
| Humanidad, estabilidad y tirada de estrés con sus efectos. | |

### Vehículos, objetos y chat

| Vehículo | Objeto | Tarjeta de ataque |
|:---:|:---:|:---:|
| <img src="docs/img/vehiculo.webp" alt="Hoja de vehículo" width="300"> | <img src="docs/img/objeto.webp" alt="Hoja de objeto" width="240"> | <img src="docs/img/chat.webp" alt="Tarjeta de ataque en el chat" width="200"> |
| Ficha técnica con integridad, escala y armamento montado. | Armas, protecciones, equipo y rasgos con sus propios datos y botón de tirada. | Resultado, grado de éxito, daño y botones de defensa, destino y aspectos. |

### Retratos de actores

Todos los PNJ del bestiario y de las tropas de *Sturm und Drang*, los personajes relevantes y los vehículos tienen un retrato propio con estilo de foto de expediente, compuesto con iconos de [game-icons.net](https://game-icons.net): el icono principal en tinta y una insignia en sello rojo que indica bando, especialidad o arma. Los actores nuevos reciben el retrato genérico de su tipo (personaje, PNJ o vehículo) y también se usa como imagen del token.

<p align="center"><img src="docs/img/retratos.webp" alt="Retratos de actores" width="840"></p>

## Qué incluye

**Tipos de actor:** Personaje, PNJ (con opción de *secundario*: pista de heridas reducida y sin destino) y Vehículo.

**Tipos de objeto:** Habilidad, Talento, Don, Limitación, Aspecto, Plantilla, Arma, Protección, Equipo, Implante/biomod y Maniobra.

**Hoja de personaje** con estética de expediente militar: membrete, fotografía con clip, sellos de tinta, carpetas de manila y pistas de heridas, fatiga e integridad que se marcan con un clic.

### Automatización de reglas

- Tiradas 2D6 + habilidad, −4 sin entrenar, tope de +3 a los modificadores de acción, grados de éxito, doble 1 con pifia narrada (+1 destino).
- Destino tras la tirada: +1, aspecto +3, repetir con aspecto (2) o repetir (3), con el límite de 3 puntos por uso.
- Atributos de combate calculados: AC, INI, MOV (turno/minuto/hora), bonificación al daño, RD, RD de fatiga, escala, estorbo y sus penalizadores.
- Heridas y fatiga por Vigor y Voluntad con sus penalizadores; Tolerancia al dolor, Infatigable, Intolerancia al dolor y Veterano se aplican solos.
- Humanidad (base, comprada, perdida por implantes y biomods) y estrés con la tabla de efectos.
- Contabilidad de PD de creación y experiencia con avisos de los topes del nivel de poder.
- Plantillas: al soltarlas en la ficha entrenan y suben las habilidades sin coste adicional.
- **Combate por momentos de iniciativa:** iniciativa 1D6 + INI con desempate por Agilidad y Atención; cada AC gastada retrasa al combatiente en el gestor de combate; al cambiar de turno todos vuelven a su momento inicial y recuperan las AC.
- Penalizador acumulativo por ataques y defensas sucesivos en el mismo turno.
- Ataques con distancia y alcance automáticos, modos de disparo según la cadencia de fuego (DT, R, A), apuntar, partes del cuerpo, postura, cobertura, escala, munición y Vigor mínimo.
- Defensa desde el chat (esquivar, ponerse a cubierto, parar, bloquear) y aplicación de daño con RD, armas láser, daño de fatiga y armas de área.
- Curación natural, primeros auxilios y medicina, liderazgo en combate y reacción de PNJ.
- Vehículos: integridad por blindaje, averías, conducción limitada por la maniobrabilidad, armas montadas con daño y alcance de la escala de vehículo.

### Compendios de Walküre

| Compendio | Contenido |
|---|---|
| Reglamento de referencia | Resumen de reglas en 7 páginas |
| Habilidades | Básicas y todas las especialidades |
| Talentos, Dones, Limitaciones | Con coste, niveles y modificadores automáticos |
| Aspectos de ejemplo | 29 aspectos con uso positivo y negativo |
| Plantillas profesionales | 60 plantillas de las tres épocas |
| Armamento | Más de 300 armas: cuerpo a cuerpo, arrojadizas, arcos, cortas, largas, pesadas, minas |
| Protecciones | Armaduras, cascos, trajes y exoesqueletos por NT |
| Equipo y municiones | Calibres, proyectiles especiales, explosivos y equipo general |
| Implantes y biomods | 15 implantes con sus dones de acceso |
| Maniobras de combate | Las 62 maniobras con su coste en AC |
| Bestiario | 38 tropas y PNJ de la II GM, la Guerra Fría y 2075, construidos con las plantillas |
| Vehículos | 87 aviones, tanques, coches, drones, mechs, robots y naves |
| Tablas del DJ | Reacción de PNJ, dinero inicial y localización de impacto (opcional) |
| Macros | Reacción, estrés, curación, nuevo turno, iniciativa, atención en grupo, tirada enfrentada, conceder PD y sincronizar estados |
| Personajes relevantes | Los siete personajes del anexo (Anke Jegen, Dina Savin, Dr. Schimana, Nigel Bold, Bela Cstary, «Fu-Manchú», Viv Pistone) con estadísticas propuestas |

### Compendios de CdB Engine

Con el texto del *Manual del Jugador*, el *Manual del Director de Juego* y el *Manual de Equipo y Vehículos* (CC BY-SA 4.0):

| Compendio | Contenido |
|---|---|
| Habilidades | Las 46 habilidades, con su disponibilidad por NT |
| Talentos | 79 talentos con coste y requisitos |
| Dones | Los 101 dones con sus orígenes posibles; al arrastrarlos se elige el origen |
| Limitaciones | 41 limitaciones, incluidas Causa Fatiga, Gasta Maná y Poder Inestable |
| Aspectos | 29 aspectos de ejemplo |
| Plantillas | Plantillas raciales de fantasía y ciencia ficción y plantillas profesionales de NT 1 a 10 |
| Bestiario | 212 fichas con retrato: los 161 animales, criaturas y PNJ del Manual del DJ y 51 criaturas de los suplementos *Criaturas* vol. 1-3 (animales del planeta reptil, señores del Apocalipsis, criaturas de fantasía y de ciencia ficción) |
| Armamento | 321 armas de NT 1 a 10 por familias (arcos, arrojadizas, armas a 1 y 2 manos, cortas, cuerpo a cuerpo, pólvora, largas, pesadas, ballestas, minas y armas montadas) |
| Protecciones | 87 armaduras, cascos, escudos, trajes ambientales y exoesqueletos |
| Equipo | 692 objetos: munición, explosivos, comunicaciones, cámaras, ordenadores y programas, sensores, equipo médico, drogas y venenos, seguridad, viaje y supervivencia |
| Implantes y biomods | 21 implantes y biomods con su coste en PD, créditos y Humanidad y los dones a los que dan acceso |
| Hechizos | Los 94 hechizos de *Magia Vanciana* como dones mágicos con su coste en Puntos de Poder, dificultad y modificaciones |
| Objetos mágicos | 47 objetos de *Objetos Mágicos* (armas legendarias, armaduras, bastones, varitas y objetos genéricos) y 24 pociones |
| Combate avanzado | 58 talentos de artes marciales y combate, y 87 maniobras de movimiento, cuerpo a cuerpo y a distancia |
| Reglas de los suplementos | Diario con las reglas de magia vanciana, creación y generación de objetos mágicos y combate avanzado |
| Vehículos | 131 vehículos de ejemplo de NT 1 a 10 (carros, barcos, aviones, mechs, astronaves…) con escala, blindaje y retrato |

### Compendios de Peacemaker

Con el texto de *Peacemaker* (CC BY-SA 4.0). Se muestran al elegir la ambientación **Peacemaker** (o con «Mostrar todos los compendios»):

| Compendio | Contenido |
|---|---|
| Reglas y guía | Introducción, cronología del Oeste, creación de personajes, resolución de acciones, combate, experiencia, PNJ, consejos para dirigir y la aventura *Duelo en O. K. Corral* |
| Habilidades | Las 38 habilidades de la época |
| Talentos | 57 talentos, incluidos Pistolero, Duelista, Amartillado Rápido y Rango (con las escalas del ejército, los marshals y los sheriffs) |
| Limitaciones | 28 limitaciones |
| Plantillas | 36 plantillas de africanos y afroamericanos, europeos y latinoamericanos, nativos americanos y orientales |
| Armamento | Arcos, arrojadizas, armas blancas, revólveres, rifles, escopetas y armas pesadas con su Fiabilidad, más la munición |
| Otro equipo | Bienes comunes, comunicaciones, herramientas, medicina, ropa, seguridad y viaje |
| Personajes históricos y animales | 37 figuras del Oeste (Wild Bill Hickok, Doc Holliday, Calamity Jane, Gerónimo…) con aspectos, talentos y equipo, y 24 animales (caballos de nueve razas, búfalo, oso, serpientes…) |

## Suplemento *Sturm und Drang*

El sistema incluye los datos de juego del suplemento dedicado a la Segunda Guerra Mundial de la ucronía (1933-1944), en la carpeta de compendios **Sturm und Drang**:

| Compendio | Contenido |
|---|---|
| Guía y cronología | Cómo usar el suplemento, la ucronía en diez claves, cronología resumida año a año, notas de reglas del armamento, recuadros de ambientación y fuerzas navales |
| Plantillas | 26 plantillas de la IIGM (de 75 a 100 PD) con sus tres habilidades gratuitas indicadas |
| Armamento | 253 armas (arrojadizas, cortas, largas, pesadas, montadas por calibre y minas) y la munición de armas montadas |
| Tropas | 26 PNJ, uno por plantilla, con el armamento típico de su nación |
| Vehículos | 283 vehículos terrestres y aeronaves de siete naciones, con su armamento montado |

Los buques de guerra solo se describen como trasfondo en el libro y no tienen ficha. En cuatro aeronaves (Helldiver, DC-3, Me 163 y Vampire) la pista de integridad de la tabla del libro no cuadra con su Blindaje; el sistema la calcula a partir del Blindaje y la ficha recoge el valor de la tabla.

## Novedades de la versión 1.1

- **Estados de token propios**: herido, grave, incapacitado, moribundo, aturdido, inconsciente (automáticos) y arrodillado, tumbado, a cubierto, inmovilizado, agarrado, sorprendido, apuntando, cegado y ardiendo. Las maniobras de apuntar, ponerse a cubierto, tirarse y levantarse los activan solas, y la postura del objetivo se propone al atacar.
- **Ráfagas contra varios objetivos**: con varios tokens marcados, el ataque registra todos los objetivos y el botón *Repartir daño* divide el daño de la ráfaga entre ellos.
- **Hordas**: los PNJ pueden actuar como horda (miembros y umbral); el daño tumba a tantos miembros como umbrales supere.
- **Partes del cuerpo**: al herir una parte apuntada, la tarjeta de daño recuerda su efecto (brazo, mano, pierna, pie, rodilla, ojo).
- **Destino defensivo**: ignorar el penalizador de heridas del turno (1 punto) y anular el daño recibido en el turno (3 puntos).
- **Combate**: botón *Sorprendido*, fatiga automática por cuerpo a cuerpo y dificultad 7 contra secundarios (ambos opcionales).
- **Tirada enfrentada** entre dos tokens; el empate favorece al que se defiende.
- **Hoja**: asistente de creación (nivel de poder, época, destino y dinero inicial), buscador de habilidades, botones ± de PD y descripciones desplegables en rasgos y aspectos.

## Poderes (CdB Engine)

La pestaña **Poderes** aparece en la ambientación genérica o cuando un personaje tiene dones de origen mágico, psiónico, religioso o superheroico:

- **Usar** un don tira su propia habilidad («Don (Origen)», que se crea sin entrenar al añadir el don), aplica su coste de fatiga (Causa Fatiga) o de maná (Gasta Maná) y avisa de los fenómenos de los poderes inestables (un 8 en los dados).
- **Maná** propio (2 puntos por PD) con recuperación según la zona de maná.
- **Magia vanciana** (ajuste opcional): Puntos de Poder = Voluntad × 10 para preparar hechizos cada día; solo se usan los preparados.
- Límite de dones de poder: el doble de la Voluntad.

## Importar personajes en JSON

En la pestaña **Actores** hay un botón **Importar JSON** (para quien pueda crear actores). Admite los ficheros de los generadores de personajes de CdB Engine, Walküre y Peacemaker (`formatoVersion` 3), uno o varios a la vez, con un personaje o una lista de personajes por fichero.

- El campo `juego` (`cdb`, `walkure` o `peacemaker`) decide en qué compendios se buscan los talentos, dones, limitaciones, aspectos y el equipo. Si algo no está en los compendios, se crea con los datos del propio JSON: daño, alcance, CdF, RD, coste, estorbo…
- Las habilidades («Conducir vehículo (ligero)», «Conocimiento (saber arcano)»…) se convierten a las del sistema con su especialidad. Se parte de las habilidades base de la época que corresponde en la ambientación activa: el NT en CdB y Walküre, y la procedencia en Peacemaker.
- El nivel de poder, los PD, los datos personales, la descripción, la historia y las plantillas pasan a la ficha. Los talentos repetidos cuentan como niveles.
- Al terminar llega un mensaje privado con lo que no se ha encontrado en los compendios, para revisarlo.
- Desde una macro: `game.cdb.importarPersonaje(json, { tipo: "pnj" })` acepta un objeto, una lista o el texto JSON. `game.cdb.dialogoImportar()` abre el mismo diálogo que el botón.

## Ajustes

- **Ambientación** y **Mostrar compendios de todas las ambientaciones** (mundo).
- **Magia vanciana** (mundo).
- **Reiniciar AC e iniciativa cada turno** (mundo).
- **Dificultad 7 contra secundarios**, **Fatiga por combate cuerpo a cuerpo** y **Estados de token automáticos** (mundo).
- **Envejecer documentos** (cliente): desactívalo si prefieres hojas limpias sin manchas.

## Notas

- Las cifras de armas, protecciones y vehículos se han extraído de las tablas del manual. Algunas armas no tienen coste porque el manual no lo indica.
- Los efectos de las partes del cuerpo se recuerdan en el chat, pero su aplicación (soltar el arma, caer…) la decide el DJ.
- Las estadísticas de los personajes relevantes son una propuesta: el anexo del manual solo publica sus biografías.
- Con Vigor 0, el límite de estorbo se calcula como si fuera 1.

## Traducir

Todo el texto del sistema está en `lang/es.json`. Para traducirlo, copia ese archivo como `lang/xx.json` (con el código del idioma), traduce los textos sin tocar las claves ni lo que va entre llaves, como `{nombre}`, y añádelo a `languages` en `system.json`. Los pasos y detalles están en la [wiki](https://github.com/elfonochasis/foundryvtt_walkure/wiki/Traducir). Las traducciones son bienvenidas como *pull request*.

## Licencia

El código y los estilos de este sistema se distribuyen bajo licencia MIT. Los textos de *CdB Engine* (Pablo Jaime Conill «Zonk-PJ») y *Peacemaker* (Pedro Gil, Cristóbal Sánchez y Zonk-PJ, Nosolorol Ediciones) incluidos en sus compendios se distribuyen bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), igual que los originales; se han reformateado para Foundry. Las fuentes incluidas conservan sus licencias (ver `fonts/`). Los retratos de `assets/retratos` usan iconos de [game-icons.net](https://game-icons.net) bajo [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), recoloreados y compuestos; los autores de cada icono figuran en `assets/retratos/CREDITOS.md`. Las texturas de papel, lino y madera son de [Subtle Patterns](https://www.toptal.com/designers/subtlepatterns/) (CC BY-SA 3.0) y los florones y manecillas vienen de los tipos Fell del siglo XVII digitalizados por Igino Marini (OFL); detalles en `assets/ui/texturas/CREDITOS.md`. El cuero del diario de Peacemaker es de [Poly Haven](https://polyhaven.com) (CC0) y el boceto del jinete es un dibujo de Degas del [Cleveland Museum of Art](https://www.clevelandart.org/open-access) (CC0); ver `assets/ui/arte/CREDITOS.md`. Ningún gráfico del sistema está generado con IA. La dirección visual de cada ambientación está en `DESIGN.md`. *Walküre* y sus contenidos pertenecen a sus autores y editores; los datos de los compendios se incluyen para uso personal con el manual.

## Soporte y otros sistemas

Dentro de Foundry, en **Configurar ajustes → CdB Engine · Walküre · Peacemaker → Soporte y otros sistemas** o con los botones de la sección **Soporte y comunidad** de la pestaña de ajustes, tienes:

- **Informar de un error:** abre una [incidencia en GitHub](https://github.com/elfonochasis/foundryvtt_walkure/issues) o un correo a [elfonochasis@gmail.com](mailto:elfonochasis@gmail.com) con el diagnóstico ya rellenado (versiones, módulos activos y últimos errores de la consola). También puedes copiarlo para pegarlo donde quieras.
- **Más sistemas y módulos:** el catálogo del [recopilatorio](https://github.com/elfonochasis/recopilatorio_foundryvtt), con lo que ya usas marcado, aviso cuando hay una versión nueva y el manifiesto de cada uno listo para copiar.
- **Apoyar el proyecto** en [Ko-fi](https://ko-fi.com/elfonochasis): todo esto se hace en ratos libres y es gratis.

## Desarrollo

- Los compendios se guardan como JSON en `src/packs` y se compilan con `npm install && npm run build` (genera `packs/`).
- Si editas un compendio dentro de Foundry, vuélcalo de nuevo a JSON con `npm run extract`.
- Los retratos se generan con `npm run retratos` a partir de `tools/retratos.config.mjs` (qué iconos usa cada actor) y actualizan los compendios.
- Cada commit en `main` publica automáticamente una release (`v1.1.N`, donde N es el número de ejecución) con `walkure.zip` y `system.json`. Para subir de versión menor o mayor, cambia `version` en `system.json`.

Las capturas de `docs/img` se generan sin Foundry, con las plantillas reales y los datos de los compendios: `npm install --no-save handlebars jsdom playwright` y `node tools/capturas/capturar.mjs` (Chrome o Chromium; ruta en `CHROME` si no se encuentra). Qué se captura está en `tools/capturas/capturas.config.mjs`.

