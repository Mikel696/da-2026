---
paths:
  - "src/english-engine/**"
  - "frontend/pages/english-engine.html"
---

<!-- Se carga solo cuando Claude lee, escribe o edita un archivo de `paths`. Extraído de CLAUDE.md el 12-nov-2026; el contenido no cambió. -->

## 🏗 3-ENG · EL ÚNICO MÓDULO CON BUILD

`frontend/pages/english-engine.html` (1,2 MB) **NO se edita a mano**. Se ensambla desde las
piezas de `src/english-engine/`:

```bash
bash src/english-engine/build.sh
```

Es la excepción a «cada módulo es un `.html` autocontenido que se edita directo». La
arquitectura del resultado no cambia: sigue siendo un solo archivo, vanilla, sin dependencias,
que funciona sin internet. Lo que cambia es de dónde sale.

**La regla:** si tocas el HTML construido y no tocas las piezas, tu cambio muere en el
siguiente build. Hasta el 11-sep-2026 esas piezas vivían en un directorio temporal fuera del
repositorio — el HTML publicado no tenía fuente versionada.

- `src/english-engine/README.md` documenta el orden del build, el formato de los datos, cómo
  añadir vocabulario y **cinco trampas que ya han roto cosas** (el acento grave con comillas
  dobles en `build.sh`, las copias sueltas de módulos que NO entran en el build,
  `String.replace` interpretando `$&` dentro del reemplazo, correr los números de las entradas
  y `toISOString()` dando la fecha UTC).
- **Candado del orden (4-dic-2026):** las ★, las cajas de Práctica, el Club y las Bifurcaciones
  guardan el NÚMERO de cada entrada. `build.sh` se niega a construir si una palabra, frase o
  bifurcación cambia de número (`orden/*.txt`); lo nuevo va **al final** y el candado se sube
  en el mismo commit. Corrección en su sitio: `ORDEN_CAMBIO=1`. Prueba: `bash src/english-engine/prueba-orden.sh`.
- **Fechas de calendario en hora local** (`ymd()`, `today()`, `addDays()`), nunca `toISOString()`:
  en Colombia el día UTC cambia a las 7 p. m. Prueba en el navegador: `prueba-racha.js`.
- `.gitattributes` fija `eol=lf` en estas piezas: con `core.autocrlf=true` el build dejaría de
  ser reproducible.
- Todo el motor está en `08_app.js` (461 kB al 3-dic-2026). **No hay copias sueltas de los módulos** y es a
  propósito: existían y eran una trampa.
- `node --check` **no es prueba de nada**. La verificación real son las 9 auditorías en el
  navegador sobre el HTML construido (la novena, `CHUNKS.auditar()`, desde el 3-dic), y
  **en producción**, no solo en el preview. Sin navegador: `node src/english-engine/prueba-chunks.js`
  prueba el detector de chunks (forma larga, apóstrofo curvo, posesivo, huecos en orden) y
  `bash src/english-engine/prueba-orden.sh` el candado del orden.
- **Chunks (3-dic-2026):** datos en `34_chunks.js` (ids fijos `xx00`: Práctica guarda `c:<id>`
  en `eng_srs`, así que **un id no se renombra ni se reutiliza**; para quitar un chunk se borra
  su línea y su id no vuelve a usarse). Estado en `eng_ch` (★ `f:<id>` y sesiones de Habla
  `h:<tema>:<ts>`, cada una con `ts`; se mezcla con `mergeSrs`). El ciclo: entenderlo (pestaña),
  oírlo (Frases y Vídeos), sacarlo (Práctica), usarlo (Habla 1 minuto y Escribir).
- **Nunca suena nada solo:** el audio sale al pulsar 🔊. Al probar en el PC de Miguel, silenciar
  `speechSynthesis` antes y no usar el micrófono real (Habla se prueba con un `SpeechRecognition` simulado).
