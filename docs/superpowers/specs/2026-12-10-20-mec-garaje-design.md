# 20-MEC · Garaje de la XR — diseño (10-dic-2026)

## Por qué
Miguel tiene una **Honda XR 125 L 2014 con el pistón modificado a 190 cc** y dice tener «conocimientos básicos o nulos de piezas,
modificaciones y mecánica». Quiere aprender sobre **su** moto (a futuro, carros) y, sobre todo, saber **qué debe ir a comprar** y
por qué. Pidió que este sea «el módulo más completo». Es aprendiz visual y no programa: todo se explica con analogías y paso a paso.

## Metas
1. **Garaje** (`frontend/mecanica.html`, código **20-MEC**): sus fotos de la moto con un punto numerado sobre cada pieza. Al tocar un
   punto, la foto hace zoom suave a esa pieza y se abre su **ficha**.
2. **Ficha de pieza**: qué es (con analogía), para qué sirve, cómo se ve cuando falla, qué hacer con ella en tres pestañas
   (**Arreglar · Mejorar · Modificar**), «en tu moto» (lo que Miguel ya contó) y el dato de fábrica con fuente.
3. **Diagnóstico** del síntoma («no desarrolla todas las velocidades y se queda al acelerar»): separa **lo comprobado** (lo que él
   reportó) de **lo probable** (causas en orden de costo y facilidad, cada una con su prueba para confirmarla o descartarla). Si una
   prueba toca frenos u otra cosa de seguridad, lo dice claro.
4. **Mi moto**: ficha de fábrica de la XR 125 L 2014 (cada dato con fuente y fecha; sin fuente, el campo queda vacío) y lo que se
   sabe de la modificación a 190 cc.
5. **Lo que ya sabe que necesita** (CDI, carburador, tacómetro, stop, direccionales, pintura del motor), como lista visible con
   estado «por investigar». La lista de compras con precios se hace **después, con él** (fase 2).
6. Tarjeta en la portada (`js/inicio.js` → `MODS`, `data/modulos.json`) y rail.

## No metas (esta entrega)
- 3D o vista 360 (Miguel lo descartó: «no debe ser 360, solo que me muestres todas las partes»).
- Precios, tiendas y lista de compras: fase 2, con él.
- Carros: módulo futuro.
- Sincronizar datos del usuario con Supabase: v1 casi no guarda nada suyo; no se toca `cloud-sync.js` (P0, cache-bust en 9 páginas).

## Anti-metas (fallaría aunque funcione)
- Un dato, chiclé, referencia o precio sin fuente.
- Una moto dibujada por código como aspecto final (rechazado en 19-JUE).
- Su casa o su placa en el repo público.
- Decirle qué marca comprar sin datos, o callar un riesgo de seguridad.
- Que una función exista pero no se vea en pantalla («si no se ve, para él no existe»).

## Restricciones
- 100 % Vanilla JS, sin build, funciona sin red (todo es local: HTML, CSS, JS, JSON e imágenes del repo).
- Repo público: las fotos entran **solo recortadas a la moto** (sin casa, placa tapada). Las fotos 1 y 5 son de la tienda donde
  la compró: **no entran** (derechos de autor de terceros).
- Fotos originales en `.claude/mecanica/fotos-miguel/` (ignorado por git).

## Cambio de enfoque (10-dic, palabras de Miguel)
«Las fotos no son necesarias que estén en el proyecto, es para que hagas el diseño en 2D… solo para la creación, que veas las
modificaciones y el diseño, y con eso crees el modelo 2D». Las fotos 1 y 5 **son de su moto**: la compró en esa tienda.
Pidió además buscar fotos de mejor resolución del modelo como referencia.

**Enfoque vigente: ilustración vectorial (SVG) de su XR, pieza por pieza.** Cada pieza es su propio grupo `<g id>` del SVG:
contorno que brilla al pasar el dedo, zoom nítido a cualquier escala, ficha al tocar. Dibujada con sus modificaciones (plásticos
rojos con gráficas «XR», barras doradas, rines de supermoto, doble escape slip-on, motor plateado). Ninguna foto entra al repo
(se usan solo como referencia, igual que las de internet). Esto reemplaza «foto con puntos» de abajo: las secciones de fotos,
placa y resolución ya no aplican.
- **Vistas:** lado izquierdo y lado derecho de perfil; manubrio visto desde arriba (tacómetro). Motor por dentro: tarjetas.
- **Probador de estética** (barato con SVG): motor plateado / negro; después, stop y direccionales de la fase 2.
- **Puerta de calidad:** Miguel rechazó lo dibujado en 19-JUE. Se dibuja **solo el lado izquierdo** primero y se le muestra; si no
  lo aprueba al verlo, se para y se cambia de camino antes de dibujar el resto.
- Vistas = datos sigue igual: `mecanica.json` dice qué `<g id>` es qué pieza.

## Enfoques considerados
- **A · Foto con puntos y lupa (elegido por Miguel, 10-dic).** Sus fotos reales, puntos numerados en coordenadas %, zoom CSS a la
  pieza y ficha lateral. Preciso (los puntos caen sobre la pieza real), barato y se ve como taller profesional.
- B · Cada pieza recortada que se ilumina: más vistoso, pero exige trazar ~30 contornos a ojo; si quedan chuecos, se ve peor que A.
- C · Dibujo despiezado tipo manual: muestra lo interno, pero es dibujo hecho por código; Miguel ya rechazó ese aspecto.
- (Antes) 3D con three.js: descartado por Miguel en favor de 2D.

## Decisiones del cómo
- **Vistas = datos.** `frontend/data/mecanica.json`: `vistas` (id, nombre, imagen, puntos `{pieza, x%, y%}`) y `piezas` (id,
  nombre, sistema, que_es, analogia, sirve, falla[], arreglar[], mejorar[], modificar[], en_tu_moto, fabrica[{dato, valor, fuente,
  fecha}], seguridad?). Un solo código pinta cualquier vista. Pieza nueva o foto nueva = editar el JSON.
- **Vistas de esta entrega:** Izquierda (foto 3), Frente (foto 2), Atrás (foto 4, placa tapada). **Derecha** y **Manubrio** quedan
  como hueco visible con la instrucción de qué foto tomar (Miguel las manda después). **Motor por dentro**: tarjetas de las piezas
  internas (pistón 190, cilindro, culata y válvulas, cigüeñal, embrague, caja) sin foto, porque no se ven desde fuera.
- **Sistemas** como filtro y color del punto: motor, combustible, encendido y eléctrico, transmisión, frenos, suspensión y ruedas,
  chasis y carrocería, luces e instrumentos.
- **Diagnóstico** en `mecanica.json → diagnostico`: síntoma, comprobado[], probables[{causa, por_que, prueba, costo, seguridad,
  fuente}] en orden. La prueba que haga Miguel puede marcarse (estado local `mec_diag`, sin sincronizar; perderlo no daña nada).
- **Aspecto:** garaje oscuro (concreto, luz cálida de taller, acentos rojo Honda), tipografía condensada para títulos. Se diseña
  con la skill `frontend-design`. Móvil primero en la ficha (Miguel puede estar junto a la moto con el celular).
- **Fotos:** recorte a la moto; fondo oscurecido o retirado; placa tapada. El método exacto (recorte + oscurecer con máscara, o
  quitar el fondo con una herramienta local) lo decide el constructor; si exige bajar un modelo grande, se le pide permiso a Miguel.

## Respuestas a la revisión del constructor (10-dic)
- **Fuentes:** el constructor investiga en la web. Valen manual del propietario o de taller de Honda, ficha oficial de Honda
  Colombia (también archivada en web.archive.org) y portales técnicos serios. Los foros cuentan solo como «reporte de usuarios» y
  se marcan así. Lo general de mecánica (cómo funciona un carburador, por qué un chiclé tapado empobrece la mezcla) va marcado
  «explicación general», **sin cifras**. Para la modificación a 190 cc no hay ficha de fábrica: se muestra lo que dicen los
  vendedores de kits, con su fuente, y lo que no se sabe de **su** kit (diámetro real, carburador actual) queda como pregunta
  visible para medir. Investigación en curso guardada en las notas de la sesión (`20-MEC-investigacion-specs.md`).
- **Fotos:** 2 = frente ¾ izquierdo (de noche), 3 = lado izquierdo (de día), 4 = atrás ¾ (con placa). El constructor las ve y
  ubica los puntos. Placa: desenfoque fuerte o bloque sobre la zona, revisado a ojo (*decisión del constructor*). Las copias que
  llegaron por el chat miden 513 × 911; **se le piden a Miguel los originales del celular** para que el zoom no se vea borroso.
  Si no llegan, se construye con estas y se cambian luego (solo cambia la imagen; los puntos van en %).
- **Verificación en producción:** en el Chrome de Miguel, que ya tiene su sesión (así se verificó el 9-dic).
- **Sincronización:** `mecanica.html` **no carga `cloud-sync.js`** ni Supabase; `mec_diag` es local. El portero del Worker ya
  protege la página (*decisión del constructor*).
- **Derecha y Manubrio:** son botones de vista navegables; al abrirlos se ve una tarjeta «Falta esta foto» con cómo tomarla
  (*decisión del constructor*).

## Lo que queda al constructor
- Lista concreta de piezas por vista (se espera 25-35 entre todas) y posición de cada punto.
- Textos de cada ficha, **con fuente** para todo dato numérico o referencia; lo general de mecánica (qué hace un carburador) va
  como explicación, sin cifras inventadas.
- Diseño visual, animación del zoom, accesibilidad (puntos con teclado, `aria`), comportamiento en móvil.
- Regla del módulo en `.claude/rules/20-mec.md`, fila en la tabla de `CLAUDE.md`, entrada en `CEREBRO_STATE.md`.

## Listo significa
Publicado y verificado en producción (`cerebro.migueiro69.workers.dev`, con la sesión de Miguel): vistas con sus fotos, cada
punto abre su ficha, diagnóstico con comprobado/probable, tarjeta en la portada, 0 errores en consola; `contraparte` pasada.

## v2 · rediseño (10-dic, aprobado por Miguel con correcciones)
Pedido: todo desplegable y en ventanas, minimalista e interconectado («con qué otra parte se relaciona»), lado derecho y manubrio, solo motor negro,
«lo que debo saber y decirle» en lugar de la nota al mecánico, comprar en Amazon / Bogotá / pueblo, explicaciones técnicas con qué conviene y qué no.
Correcciones: el carburador actual lo puso un mecánico del pueblo (la moto andaba bien al comprarla); la llave de gasolina se muestra sin análisis;
todo viaja por encomienda terrestre. Después pidió antirrobo: se agregó como explicación técnica y al plan.

Decisiones: la ficha es un `<dialog>` no modal para que el dibujo siga a la vista con la pieza resaltada; cada pieza lleva `rel` (lista de ids) y un chip
salta a la vista que la dibuja; la vista derecha refleja las piezas simétricas del dibujo izquierdo y dibuja encima lo propio del lado derecho;
sin precios por almacén de Bogotá mientras no haya fuente (se dice en la página).
