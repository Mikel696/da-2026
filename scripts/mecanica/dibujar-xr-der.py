"""Dibuja el lado derecho de la XR 125 L de Miguel -> frontend/data/mecanica/xr-derecha.svg.

Parte del dibujo del lado izquierdo (xr-izquierda.svg, que genera dibujar-xr-izq.py): las piezas que se ven igual por los
dos lados (chasis, ruedas, horquilla, plásticos, tanque, luces) se reflejan, y encima se dibuja lo que solo tiene el lado
derecho, según las fotos de Miguel del 10-dic-2026 (no van al repo): tapa derecha del motor con «HONDA», pedal de arranque,
carburador con su manguera a la caja del filtro, toma, tubo de escape que pasa sobre la tapa, mofle derecho, freno trasero de
tambor con su pedal y llave de gasolina. Correr primero dibujar-xr-izq.py.
"""
import pathlib, re

D = pathlib.Path(__file__).resolve().parents[2] / "frontend" / "data" / "mecanica"
izq = (D / "xr-izquierda.svg").read_text(encoding="utf-8")

defs = re.search(r"<defs>.*?</defs>", izq, re.S).group(0)
sombra = re.search(r'<ellipse cx="800"[^>]*filter="url\(#sombra\)"/>', izq).group(0)
piezas = re.findall(r'(<g class="pieza" data-pieza="([\w-]+)"[^>]*>.*?</g>\n)', izq, re.S)

QUEDAN = {"amortiguador", "chasis", "rueda-trasera", "rueda-delantera", "cilindro", "culata", "tijera", "horquilla",
          "guardabarro-delantero", "tapa-lateral", "guardabarro-trasero", "sillin", "tanque", "farola", "tablero",
          "manubrio", "comando", "estribo", "stop", "direccionales", "placa"}
reflejo = "".join(re.sub(r"<text.*?</text>", "", cuerpo, flags=re.S) for cuerpo, pid in piezas if pid in QUEDAN)

def g(pid, body):
    return f'<g class="pieza" data-pieza="{pid}" tabindex="0" role="button">{body}</g>\n'

def tubo(s, e, w):
    import math
    dx, dy = e[0] - s[0], e[1] - s[1]
    L = math.hypot(dx, dy); nx, ny = -dy / L * w / 2, dx / L * w / 2
    return " ".join(f"{x:.1f},{y:.1f}" for x, y in ((s[0]+nx, s[1]+ny), (e[0]+nx, e[1]+ny), (e[0]-nx, e[1]-ny), (s[0]-nx, s[1]-ny)))

FONT = 'font-family="Barlow Condensed, Arial Narrow, sans-serif"'
out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" class="xr" aria-label="Honda XR 125 L de Miguel, lado derecho">',
       defs, sombra]

# mofle izquierdo, al fondo
out.append(g("escape", f'<polygon points="{tubo((520, 338), (285, 296), 38)}" fill="url(#cromo)" opacity=".55"/>'))
out.append(f'<g transform="translate(1600 0) scale(-1 1)">{reflejo}</g>')
# letreros del tanque, sin reflejar
out.append(g("tanque", f'<text x="972" y="300" text-anchor="end" {FONT} font-style="italic" font-weight="800" font-size="70" fill="#fff" stroke="#111" '
             f'stroke-width="3" paint-order="stroke" transform="rotate(8 972 300)">XR</text>'
             f'<text x="900" y="214" text-anchor="end" {FONT} font-weight="700" font-size="22" fill="#fff" letter-spacing="3" transform="rotate(-8 900 214)">HONDA</text>'))

# motor: bloque y tapa derecha (embrague)
out.append(g("carter", '<path d="M960,505 L895,486 L715,492 Q682,510 690,590 L708,655 Q740,686 820,686 L916,682 Q956,666 962,612 Z" '
             'fill="url(#metal)" stroke="#3b3f44" stroke-width="2"/>'))
out.append(g("tapa-embrague", f'''<path d="M760,520 Q850,500 930,540 Q962,590 930,640 Q860,676 772,656 Q726,630 730,580 Q736,536 760,520 Z" fill="url(#tapaMag)" stroke="#2e3236" stroke-width="2.5"/>
<circle cx="900" cy="575" r="30" fill="url(#metal)" stroke="#2e3236" stroke-width="2"/>
<circle cx="790" cy="530" r="10" fill="#1d1f22" stroke="#7b8189" stroke-width="2"/>
<text x="828" y="612" text-anchor="middle" {FONT} font-weight="700" font-size="24" fill="#000" fill-opacity=".3" letter-spacing="2">HONDA</text>'''))
out.append(g("embrague", '<path d="M700,505 Q760,500 800,520" fill="none" stroke="#111" stroke-width="4"/><circle cx="800" cy="520" r="6" fill="url(#cromo)"/>'))
out.append(g("pedal-arranque", '''<path d="M772,560 L742,600 L706,650" fill="none" stroke="url(#cromo)" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="772" cy="560" r="11" fill="url(#cromo)" stroke="#555" stroke-width="1.5"/><rect x="694" y="644" width="26" height="12" rx="4" fill="#1c1d1f"/>'''))

# freno trasero: pedal, varilla y tambor
out.append(g("freno-trasero", '''<path d="M748,672 L820,690" stroke="#26282b" stroke-width="10" stroke-linecap="round"/>
<rect x="812" y="682" width="26" height="14" rx="4" fill="#c8121c"/><circle cx="748" cy="672" r="8" fill="url(#cromo)"/>
<path d="M742,664 L386,598" stroke="#8a9098" stroke-width="3"/>
<circle cx="345" cy="616" r="50" fill="#2a2b2e" stroke="#6a6f76" stroke-width="3"/><circle cx="345" cy="616" r="34" fill="none" stroke="#4a4d52" stroke-width="2"/>
<path d="M345,616 L388,594" stroke="#1d1e21" stroke-width="9" stroke-linecap="round"/>'''))

# motor de arranque, al frente del motor y debajo del cilindro (tus fotos)
out.append(g("motor-arranque", '''<rect x="930" y="512" width="58" height="34" rx="12" fill="url(#cromo)" stroke="#4a4d52" stroke-width="2"/>
<rect x="976" y="518" width="14" height="22" rx="4" fill="#2a2b2e"/>'''))

# escape: sale al frente de la culata, baja y pasa sobre la tapa derecha hacia el mofle
hdr = "M955,372 C988,385 1002,432 986,482 C966,520 900,506 820,497 C720,487 616,440 560,388"
out.append(g("escape", f'''<path d="{hdr}" fill="none" stroke="url(#cromo)" stroke-width="22" stroke-linecap="round"/>
<path d="{hdr}" fill="none" stroke="#b07a3c" stroke-width="6" opacity=".4"/>
<path d="M905,502 l4,-20 M885,500 l4,-20" stroke="#b07a3c" stroke-width="4" opacity=".7"/>
<polygon points="{tubo((560, 378), (268, 322), 50)}" fill="url(#cromo)"/>
<polygon points="{tubo((470, 362), (330, 335), 8)}" fill="#ffffff" opacity=".35"/>
<ellipse cx="268" cy="322" rx="10" ry="25" transform="rotate(-11 268 322)" fill="#1b1c1e" stroke="#9aa0a7" stroke-width="3"/>
<polygon points="{tubo((520, 371), (500, 367), 52)}" fill="#1d1e21"/>'''))

# carburador PD de hoy, toma y manguera a la caja del filtro; llave de gasolina
out.append(g("toma", '<polygon points="822,344 846,336 852,356 828,366" fill="#1c1d20" stroke="#4a4d52" stroke-width="1.5"/>'))
out.append(g("carburador", '''<path d="M780,352 Q740,330 690,330 L686,356 Q736,358 778,382 Z" fill="#1c1d20"/>
<path d="M700,334 L700,354 M714,335 L713,357 M728,338 L726,361 M742,343 L739,366 M756,349 L752,372" stroke="#3a3c40" stroke-width="3"/>
<rect x="780" y="340" width="46" height="40" rx="8" fill="url(#cromo)" transform="rotate(8 803 360)"/>
<rect x="791" y="312" width="24" height="30" rx="5" fill="url(#cromo)" transform="rotate(8 803 327)"/>
<rect x="788" y="378" width="30" height="24" rx="4" fill="#9aa0a7" transform="rotate(8 803 390)"/>
<path d="M812,382 l22,10" stroke="#1d1e21" stroke-width="5" stroke-linecap="round"/>'''))
out.append(g("llave-gasolina", '''<rect x="854" y="296" width="26" height="20" rx="3" fill="url(#cromo)"/>
<path d="M867,316 L867,334" stroke="#9aa0a7" stroke-width="5"/><path d="M856,300 l-14,-6" stroke="#2a2b2e" stroke-width="6" stroke-linecap="round"/>'''))
out.append("</svg>\n")

dest = D / "xr-derecha.svg"
dest.write_text("".join(out), encoding="utf-8")
print("ok", dest, dest.stat().st_size, "bytes")
