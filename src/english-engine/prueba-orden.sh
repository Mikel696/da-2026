#!/bin/bash
# Prueba del candado de orden del build (sin navegador):
#     bash src/english-engine/prueba-orden.sh
#
# Las ★, las cajas de Práctica, el Club y las Bifurcaciones guardan el NÚMERO
# de cada palabra, frase o bifurcación. El build se tiene que negar a construir
# si ese número cambia de dueño (una línea metida en medio, una borrada, un
# archivo _W2 nuevo que se ordena entre dos viejos) y dejar pasar lo que se
# añade al final. Cada caso trabaja sobre una copia: el repo no se toca.
SP="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
n=0; fallos=0
ok(){ n=$((n+1)); if [ "$1" != 0 ]; then fallos=$((fallos+1)); echo "✗ $2"; fi; }

copia(){ rm -rf "$TMP/c"; cp -r "$SP" "$TMP/c"; rm -f "$TMP/out.html"; }
construye(){ bash "$TMP/c/build.sh" "$TMP/out.html" > "$TMP/log.txt" 2>&1; }

# 0 · Lo de hoy construye y el candado existe
copia; construye; ok $? 'la versión actual construye'
[ -s "$TMP/c/orden/palabras.txt" ] && [ -s "$TMP/c/orden/frases.txt" ] && [ -s "$TMP/c/orden/bifur.txt" ]
ok $? 'existen orden/palabras.txt, orden/frases.txt y orden/bifur.txt'
[ "$(wc -l < "$TMP/c/orden/palabras.txt" 2>/dev/null)" = "$(cat "$SP/_W.txt" "$SP"/_W2*.txt | grep -c '|')" ]
ok $? 'orden/palabras.txt tiene una línea por palabra'

# 1 · Una palabra metida en medio: no construye y no deja HTML a medias
copia; sed -i '10i zzmetida|metida|x|uso|Ex.|Ej.' "$TMP/c/_W.txt"
construye; [ $? != 0 ]; ok $? 'una palabra metida en medio de _W.txt no construye'
[ ! -e "$TMP/out.html" ]; ok $? 'y no escribe el HTML'
grep -q 'palabra' "$TMP/log.txt" && grep -q '10' "$TMP/log.txt"; ok $? 'el aviso dice qué lista y en qué número: '"$(head -3 "$TMP/log.txt" | tr '\n' ' ')"

# 2 · Una palabra borrada: no construye
copia; sed -i '5d' "$TMP/c/_W.txt"
construye; [ $? != 0 ]; ok $? 'una palabra borrada no construye'

# 3 · Un lote nuevo que se ordena entre dos viejos (_W2aa va antes de _W2b)
copia; printf 'zzlote|lote|x|uso|Ex.|Ej.\n' > "$TMP/c/_W2aa.txt"
construye; [ $? != 0 ]; ok $? 'un _W2aa.txt (se ordena en medio) no construye'

# 4 · Una frase metida en medio y una bifurcación cambiada: no construyen
copia; sed -i '3i Zz metida.|Zz.|x|y|m|n' "$TMP/c/_P.txt"
construye; [ $? != 0 ]; ok $? 'una frase metida en medio de _P.txt no construye'
copia; sed -i "0,/q:'QUE'/s//q:'ZZQUE'/" "$TMP/c/12_bifur_data.js"
construye; [ $? != 0 ]; ok $? 'una bifurcación cambiada de sitio no construye'

# 5 · Añadir al final sí construye y el candado crece
copia; antes=$(wc -l < "$TMP/c/orden/palabras.txt" 2>/dev/null || echo 0)
printf 'zzfinal|final|x|uso|Ex.|Ej.\n' >> "$TMP/c/_W2m.txt"
construye; ok $? 'una palabra añadida al final construye'
[ "$(wc -l < "$TMP/c/orden/palabras.txt" 2>/dev/null)" = $((antes+1)) ] && [ "$(tail -1 "$TMP/c/orden/palabras.txt" 2>/dev/null)" = zzfinal ]
ok $? 'orden/palabras.txt crece con la nueva al final'

# 6 · Una corrección a propósito pasa solo con ORDEN_CAMBIO=1
copia; sed -i '1s/^[^|]*|/zzcorregida|/' "$TMP/c/_P.txt"
construye; [ $? != 0 ]; ok $? 'cambiar el inglés de la frase 1 sin avisar no construye'
ORDEN_CAMBIO=1 bash "$TMP/c/build.sh" "$TMP/out.html" > "$TMP/log.txt" 2>&1; ok $? 'con ORDEN_CAMBIO=1 construye'
[ "$(head -1 "$TMP/c/orden/frases.txt" 2>/dev/null)" = zzcorregida ]; ok $? 'y el candado queda con la corrección'

echo "$([ $fallos = 0 ] && echo "OK · $n pruebas" || echo "FALLA · $fallos de $n")"
[ $fallos = 0 ]
