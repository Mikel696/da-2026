# Soldados de cuerpo real (19-JUE)

Genera los `.glb` de `frontend/juegos/assets/soldados/` con MakeHuman (CC0) dentro de Blender, sin abrir ventanas.

## Lo que hace falta (fuera del repo, en el PC)
- Blender 4.5.17 LTS portátil (`blender-4.5.17-windows-x64.zip`, download.blender.org) con una carpeta `portable` junto a
  `blender.exe`: así la configuración queda dentro de la carpeta y no toca Windows.
- MPFB 2.0.18 instalado como extensión:
  `blender.exe --factory-startup --command extension install-file -r user_default -e add-on-mpfb-v2.0.18.zip`
- Los paquetes CC0 `makehuman_system_assets_cc0.zip`, `hats02_cc0.zip` (casco M1), `makehuman_system_poses_cc0.zip` y
  `poses01_cc0.zip` descomprimidos en `portable/extensions/.user/user_default/mpfb/data`.
- En el PC de Miguel todo esto está en `F:\Herramientas\soldados\` (descargado con su permiso el 27-nov-2026).

- Movimientos (30-nov-2026, con su permiso): `universal_animation_librarystandard.zip` y `universal_animation_library_2standard.zip`
  de Quaternius (CC0, OpenGameArt), descomprimidos en `F:\Herramientas\soldados\animaciones\ual1` y `ual2`.

## Generar una variante
- **Animada (la que usa el juego):** `blender.exe -b --python animar.py -- variante.json salida.glb` · cada variante de
  `variantes.json` va en su propio `.json`; `clips` = [biblioteca 1 o 2, nombre del movimiento].
- Fija (versión vieja, pose horneada): `soldado.py`.

## Cómo se pasan los movimientos (`animar.py`)
- Pose común: los huesos emparejados del soldado se orientan como los de la biblioteca en su T; la diferencia queda como
  corrección fija por hueso. Cada cuadro: orientación en el mundo del hueso de la biblioteca × corrección. La cadera además
  se traslada, escalada por la altura de la cadera. Los huesos sin pareja (segundos tramos, columna intermedia) siguen al padre.
- El casco va rígido en el hueso `head` (con pesos repartidos se rasgaba al agacharse).
- Malla con Draco (de 5,9 a 3,3 MB): el juego carga `DRACOLoader` con el decodificador vendorizado de three.js.

## Trampas aprendidas
- `create_human(detailed_helpers=True)`: sin los grupos de articulaciones los huesos quedan mal ubicados y el brazo gira
  alrededor de otro punto (la manga subía cuando el brazo bajaba).
- Primero el esqueleto (`add_builtin_rig(..., 'default')`) y después la ropa: si no, la ropa no sigue la pose.
- Las poses `.bvh` de MakeHuman deforman este cuerpo (torsos doblados, dedos estirados): las poses son giros propios de
  huesos (`huesos`: nombre, eje en el espacio del esqueleto con Z arriba y el soldado mirando a -Y, grados).
  Brazo izquierdo abajo: `upperarm01.L` +38 en Y; derecho, -38. Codo hacia adelante: `lowerarm01` negativo en X.
- El casco M1 trae 72 mil triángulos: `aligerar_casco` lo baja (20000 → ~12 mil; a 3500 se rompe el casquete).
- PowerShell se come las comillas de un JSON pasado como argumento: la variante va en un archivo.
- Después de generar: actualizar `CREDITOS.json` (sumas y bytes) y probarlos en el juego.
