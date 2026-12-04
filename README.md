# Walküre para Foundry VTT

Sistema **no oficial** para jugar a *Walküre* (CdB Engine) en Foundry Virtual Tabletop v13 y v14. Necesitas el manual básico para el texto completo de las reglas: los compendios incluyen resúmenes y la página de referencia de cada elemento.

<p align="center"><img src="docs/img/expediente.webp" alt="Hoja de personaje: expediente" width="720"></p>

## Instalación

En Foundry: *Configuración → Sistemas de juego → Instalar sistema* y pega esta URL de manifiesto:

```
https://github.com/elfonochasis/foundryvtt_walkure/releases/latest/download/system.json
```

Instalación manual:

1. Descarga `walkure.zip` de la [última release](https://github.com/elfonochasis/foundryvtt_walkure/releases/latest) y descomprímelo dentro de la carpeta `Data/systems/` de tu instalación de Foundry (debe quedar `Data/systems/walkure/system.json`).
2. Reinicia Foundry y crea un mundo con el sistema **Walküre**.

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

### Compendios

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

## Ajustes

- **Reiniciar AC e iniciativa cada turno** (mundo).
- **Dificultad 7 contra secundarios**, **Fatiga por combate cuerpo a cuerpo** y **Estados de token automáticos** (mundo).
- **Envejecer documentos** (cliente): desactívalo si prefieres hojas limpias sin manchas.

## Notas

- Las cifras de armas, protecciones y vehículos se han extraído de las tablas del manual. Algunas armas no tienen coste porque el manual no lo indica.
- Los efectos de las partes del cuerpo se recuerdan en el chat, pero su aplicación (soltar el arma, caer…) la decide el DJ.
- Las estadísticas de los personajes relevantes son una propuesta: el anexo del manual solo publica sus biografías.
- Con Vigor 0, el límite de estorbo se calcula como si fuera 1.

## Licencia

El código y los estilos de este sistema se distribuyen bajo licencia MIT. Las fuentes incluidas conservan sus licencias (ver `fonts/`). Los retratos de `assets/retratos` usan iconos de [game-icons.net](https://game-icons.net) bajo [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), recoloreados y compuestos; los autores de cada icono figuran en `assets/retratos/CREDITOS.md`. *Walküre* y sus contenidos pertenecen a sus autores y editores; los datos de los compendios se incluyen para uso personal con el manual.

## Desarrollo

- Los compendios se guardan como JSON en `src/packs` y se compilan con `npm install && npm run build` (genera `packs/`).
- Si editas un compendio dentro de Foundry, vuélcalo de nuevo a JSON con `npm run extract`.
- Los retratos se generan con `npm run retratos` a partir de `tools/retratos.config.mjs` (qué iconos usa cada actor) y actualizan los compendios.
- Las capturas de `docs/img` se generan desde las plantillas reales de la hoja.
- Cada commit en `main` publica automáticamente una release (`v1.1.N`, donde N es el número de ejecución) con `walkure.zip` y `system.json`. Para subir de versión menor o mayor, cambia `version` en `system.json`.
