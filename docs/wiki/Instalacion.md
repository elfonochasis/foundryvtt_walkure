# Instalación y primeros pasos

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

## Compatibilidad

Foundry VTT 13 a 14.

## Primeros pasos

1. Crea un mundo nuevo y elige **CdB Engine · Walküre · Peacemaker** como sistema.
2. Al entrar, el sistema muestra un aviso sobre los derechos del juego y los manuales. Puedes marcar «No volver a mostrar».
3. Crea los personajes desde la pestaña **Actores**. Tipos disponibles: Personaje, PNJ, Vehículo.
4. Los objetos del juego se crean en la pestaña **Objetos** (Habilidad, Talento, Don, Limitación, Aspecto, Plantilla, Arma, Protección, Equipo, Implante / biomod, Maniobra) o se arrastran desde los compendios.
