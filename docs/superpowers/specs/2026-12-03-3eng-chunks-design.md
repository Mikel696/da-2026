# 3-ENG · Chunks · diseño (3-dic-2026)

Aprobado por Miguel el 3-dic-2026 («Sí, constrúyelo»), después de corregir el enfoque.

## Intención

Miguel pidió una sección de **chunks** (bloques de palabras que se dicen de una pieza) para ganar **fluidez al hablar**,
y que los módulos del English Engine se conecten y se complementen. Su corrección, textual: *«no construyamos alrededor
del examen, sino en un aprendizaje completo»*. El examen de clasificación de la CUN (selección múltiple y, desde A2, un
oral de 15 min) es una consecuencia, no el centro.

**El problema real:** el motor ya tiene contenido de sobra (4231 palabras, 1000 frases, 231 expresiones) y enseña bien
las piezas por separado, pero **nunca entrena el paso de saber a decir sin pensar**: todo es frase a frase, y la
práctica por defecto es reconocer (inglés → español), no producir. Medido el 3-dic en su navegador: 10 días con actividad
entre el 26-ago y el 9-oct, 10 tarjetas de Práctica, 38 frases del Club.

**Evidencia** (moderada, muestras pequeñas): Boers et al. 2006 (LTR 10(3), N=32): quienes aprendieron a notar bloques
fueron juzgados más fluidos en una entrevista oral por jueces ciegos. Tavakoli y Uchihara 2020 (Language Learning 70(2),
56 alumnos B1–C1): los bloques van con la fluidez y en niveles bajos se usan tal cual. 4/3/2: Nation 1989; de Jong y
Perfetti 2011 (Language Learning 61(2)): repetir la misma charla con menos tiempo sube la velocidad y se transfiere.

## Objetivos

1. Una pestaña nueva, **🗣 Chunks**, con 150–200 chunks de conversación real.
2. Cada chunk recorre un **ciclo de 4 pasos**, y cada paso usa una pestaña que ya existe:
   - **Entender:** qué significa, cuándo se usa, su molde pintado con los colores de Piezas (`paintMold`).
   - **Oírlo:** en qué Frases aparece (con el mismo conteo que la búsqueda de Frases) y en qué Vídeos sale (los
     subtítulos ya se escanean para las expresiones con `expresionesDelVideo`).
   - **Sacarlo:** Práctica con una fuente nueva «🗣 Chunks», de español a inglés, en voz alta.
   - **Usarlo:** «Habla 1 minuto» (dentro de la pestaña) y Escribir, que dice qué chunks usaste.
3. Las 231 expresiones de `EXPR` se ven por fin en un bloque propio de la pestaña.
4. Avance visible por grupo (cuántos chunks de cada grupo ya están en caja 3 o más de Práctica).

## No objetivos

- Simulacro del examen de selección múltiple: no hay fuente de su formato (sería inventarlo).
- Etiquetas MCER (A1, A2, B1) por chunk: no hay fuente por chunk. Los escalones son propios y se dice.
- Tocar el Club, las Bifurcaciones o las listas de Palabras y Frases (salvo el enlace de entrada).
- Migrar los favoritos viejos (`eng_fav_w`, `eng_fav_p`, por número) a ids fijos: otra tarea, con su prueba propia.

## Anti-objetivos (fracaso aunque funcione)

- Que la pestaña **le diga qué hacer con su tiempo**: nada de recordatorios, avisos, «hoy te toca» ni cuentas atrás
  (la Vista HOY se quitó el 17-ago).
- Que **suene algo solo**: en Habla 1 minuto y en la lista, el audio sale solo al pulsar 🔊.
- **Perder progreso**: ni el de Chunks ni el de antes. El progreso nuevo va por **id fijo**, nunca por posición.
- Romper lo que funciona: las 8 auditorías, falsos positivos 0/0/0/0, `ANL.probar()`, pestañas visibles, la tira de
  pestañas en una sola fila en escritorio.

## Restricciones

- Vanilla JS, sin dependencias, funciona sin internet. El HTML construido no se edita a mano: piezas + `build.sh`.
- El reconocimiento de voz solo existe en Chrome/Edge; sin él, todo funciona menos la medición (y se dice).
- La tira de pestañas: hoy las 11 suman 1217 de 1244 px útiles. Una 12.ª tiene que caber en la misma fila.
- Repo público: nada interno de su empleador en los temas ni en los ejemplos.

## Enfoques considerados

| | Enfoque | Qué cambia | Por qué no / por qué sí |
|---|---|---|---|
| A | Lista grande de chunks para leer (otro diccionario) | Barato | **Descartado:** el cuello de botella no es contenido; sería la 4.ª lista |
| B | Taller centrado en el examen oral | Temas y orden del examen | **Descartado por Miguel:** quiere aprendizaje completo |
| C | **Chunks como puente** con ciclo de 4 pasos que reutiliza Piezas, Frases, Vídeos, Práctica y Escribir | Una pestaña + enganches pequeños | **Elegido:** entrena lo que falta (producir rápido) y conecta lo que ya existe sin duplicarlo |

## Cómo se construye (decidido)

**Datos · pieza nueva `src/english-engine/34_chunks.js`** (como `33_expr.js`, va antes de `09_sync.js`):

- `RAW_CHUNKS`, una línea por chunk: `id|esc|fun|en|es|cuando|molde|xe|xs`
  - `id`: fijo y escrito a mano (`op01`), **nunca** derivado de la posición ni del texto.
  - `esc`: escalón 1 Sobrevivir · 2 Conversar · 3 Matizar (progresión propia, no MCER).
  - `fun`: uno de 12 grupos: `abrir` (abrir y cerrar una charla), `yo` (hablar de ti), `rutina`, `pasado`, `planes`,
    `opinar`, `acuerdo`, `pensar` (ganar tiempo), `reparar` (no entender y arreglarlo), `conectar`, `pedir` (pedir,
    ofrecer, sugerir), `reaccionar`.
  - `en`: el chunk; el hueco se escribe `…` (ej. `I'm thinking of…`). `molde`: con la sintaxis de `paintMold`.
- `RAW_TEMAS` para Habla 1 minuto: `id|tema|pregunta EN|guía ES (; separa)|ids sugeridos (,)`. Temas de su vida, en
  general: trabajo, estudio, familia, música, fútbol, tecnología e IA, un viaje, tu ciudad, un día normal, algo que
  aprendiste, una película o serie, planes para el año que viene.
- Módulo `CHUNKS` (IIFE): `LISTA`, `FUN`, `ESC`, `TEMAS`, `buscar(q)`, `enTexto(t)`, `auditar()`.
  - `enTexto`: minúsculas, apóstrofos rectos, contracciones expandidas en el texto y en el chunk (solo las de pronombre
    y auxiliar: `i'm`, `you're`, `it's`, `that's`, `don't`, `didn't`, `can't`, `i'd`, `i'll`, `i've`, `let's`…; nunca la
    `'s` posesiva), sin puntuación. El chunk se parte por `…` en segmentos que tienen que salir **en orden** y con
    límite de palabra.

**Motor · `08_app.js`:**

- Módulo `CH` (la pestaña), pintado perezoso al abrirla. Dos vistas: «📖 Los chunks» y «🎙 Habla 1 minuto».
- Tarjeta: chunk + 🔊, español, cuándo, molde pintado, ejemplo EN/ES + 🔊, y botones ★ Practicar, 💬 Frases (n),
  📓 Cuaderno. Filtros: grupo, escalón, buscar, ★.
- Cabecera de la pestaña con el ciclo (Entender → Oírlo → Sacarlo → Usarlo) y el botón **«🗣 Sácalos en Práctica»**
  (va a Práctica con fuente Chunks y dirección español → inglés).
- **Práctica (`SRS`):** `idOf` admite `c:<id>`; fuente nueva `chunks` (★ primero, luego por escalón y orden del
  archivo); `fav` y `mix` incluyen los chunks con ★; la tarjeta de chunk enseña su molde y su ejemplo. Los registros van
  en `eng_srs`, que ya se sincroniza y se mezcla tarjeta a tarjeta.
- **Habla 1 minuto:** eliges tema → pregunta, guía y 3–5 chunks sugeridos → 3 vueltas de 90, 60 y 45 s. En Chrome
  escucha (`continuous`, se relanza si se corta) y al final de cada vuelta cuenta palabras, palabras por minuto y chunks
  usados (todos los detectados; los sugeridos resaltados). Sin reconocimiento: cronómetro y casillas «lo usé», sin
  palabras por minuto. Compara con tu última sesión de ese tema. Llama a `Streak.ping()`.
- **Estado nuevo `eng_ch`** (mapa plano, cada entrada con `ts`): `f:<id>` = `{on, ts}` (★) y `h:<tema>` =
  `{ts, ses:[…]}` (últimas 10 sesiones). Entra en `KEYS` de `09_sync.js` y se mezcla con `mergeSrs`. El ★ graba en
  `UNDO`.
- **Enganches:** Frases (enlace que pone el primer segmento en la búsqueda de Frases; el número sale del mismo filtro);
  Escribir (tarjeta «🗣 Chunks que usaste», cada uno abre su ficha); Vídeos (bloque «🗣 Chunks en este vídeo» junto al de
  expresiones); buscador global Ctrl+K (tipo «chunk»); Cuaderno (`data-nb-en`/`data-nb-es`).
- **Pestaña:** `🗣 Chunks`, id `ch`, entre Frases y Práctica, sin número. Para que quepan 12 en una fila, «🎮 Club de
  Frases» pasa a «🎮 Club» (el panel conserva su nombre); si aún no cabe, el aire lateral de las pestañas baja de 10 a 9 px.
  Se mide después de construir, con las fuentes cargadas.

**Auditoría nueva (la 9.ª): `CHUNKS.auditar()`** → `malas: []` cuando: campos completos, ids únicos, `fun` y `esc`
válidos, el ejemplo contiene su chunk (`enTexto`), `ANL` sin rojos en `xe`, `ES` sin rojos en `xs`, los temas apuntan a
ids que existen, y pruebas de fuego: `I am thinking of moving` detecta `I'm thinking of…`; una frase sin chunks no
devuelve ninguno; la `'s` posesiva no se expande.

## Criterio de éxito

- **Técnico (en producción, `cerebro.migueiro69.workers.dev`):** las 8 auditorías en verde + `CHUNKS.auditar()` sin
  malas; falsos positivos 0/0/0/0; `ANL.probar()` 0 fallos; 12 pestañas visibles y en una sola fila a 1536 px; 0
  desbordes a 360 px; 0 errores de consola; una tarjeta de chunk respondida en Práctica sube a `eng_srs` como `c:<id>`.
- **Uso (lo mide la propia herramienta, sin avisos):** en Habla 1 minuto, palabras por minuto más altas en la 3.ª vuelta
  que en la 1.ª, y de una sesión a otra en el mismo tema.
- `contraparte` pasada antes de publicar. Entrada en `CEREBRO_STATE.md`.

## Respuestas a la revisión del constructor (3-dic)

- **3-ENG·5 existe** (`docs/noche/COLA.md`, «3-ENG · 5», estado `[r]`, rama `claude/noche-20261116`, commit `5a32284`).
  Se toman tal cual las 2 líneas de `_W2m.txt` (no son chunks). Con eso el build pasa de 4231 a **4233 palabras**: el
  criterio técnico espera 4233.
- **Verificación en producción:** la hace Claude en el Chrome de Miguel, donde su sesión del portero ya está abierta (el
  3-dic ya se corrieron ahí las auditorías). La contraseña la escribe él, nunca Claude. El `mikel696.github.io` del
  README está viejo: se corrige en el README.
- **Sesiones de Habla:** una entrada por sesión, `h:<tema>:<ts>` = `{ts, v:[…]}`, para que `mergeSrs` (último gana por
  entrada) **sume** las sesiones de dos equipos en vez de pisarlas. Sin poda (≈ 200 bytes por sesión). *Decisión mía.*
- **Cache-bust:** no aplica. `english-engine.html` no carga `cloud-sync.js` ni `nb-shared.js` (solo los nombra en
  comentarios); su nube es `09_sync.js`, dentro del mismo build.
- **Listo el contenido** cuando `CHUNKS.auditar()` da 0 malas y `contraparte` revisó el contenido. *Decisión mía.*
- **Reconocimiento de voz:** `en-US`, como el modo Hablar del Club. Un chunk con hueco cuenta como usado solo si
  aparecen **todos** sus segmentos en orden.

## Lo que queda al constructor

- Redacción de los chunks, ejemplos y temas (inglés natural; cada ejemplo pasa por `ANL` y `ES`).
- Estilos en una pieza CSS propia (`35_chunks.css`) dentro del `<style>` del build, con los tokens existentes.
- Absorber la tarea nocturna 3-ENG·5 (`English`, `Spanish` al final de `_W2m.txt`, commit `5a32284`) y marcarla en
  `docs/noche/COLA.md`.
