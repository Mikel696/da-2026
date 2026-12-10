"""Dibuja la XR 125 L de Miguel (lado izquierdo) como SVG por piezas -> frontend/data/mecanica/xr-izquierda.svg.

Referencia visual: sus fotos (no van al repo). Medidas de proporción: manual de taller Honda XR125LK/LEK 2012
(entre ejes 1.361 mm, asiento 825 mm). Escala 0,68 px/mm. Cada pieza es un <g class="pieza" data-pieza="id">.
Los metales del motor usan var(--m1..3) para el probador de color.
"""
import math, pathlib

OUT = pathlib.Path(__file__).resolve().parents[2] / "frontend" / "data" / "mecanica" / "xr-izquierda.svg"

def P(*pts):
    return " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)

def add(a, b, k=1.0):
    return (a[0] + b[0] * k, a[1] + b[1] * k)

def tube(s, e, w):
    dx, dy = e[0] - s[0], e[1] - s[1]
    L = math.hypot(dx, dy); nx, ny = -dy / L * w / 2, dx / L * w / 2
    return P((s[0] + nx, s[1] + ny), (e[0] + nx, e[1] + ny), (e[0] - nx, e[1] - ny), (s[0] - nx, s[1] - ny))

def annulus(cx, cy, ro, ri):
    return (f"M{cx-ro},{cy} a{ro},{ro} 0 1,0 {2*ro},0 a{ro},{ro} 0 1,0 {-2*ro},0 Z "
            f"M{cx-ri},{cy} a{ri},{ri} 0 1,1 {2*ri},0 a{ri},{ri} 0 1,1 {-2*ri},0 Z")

GROUND = 820
F = (330, 616); R = (1255, 616); RT = 204; RIM = 152
U = (0.454, -0.891)       # eje de la horquilla
B = (728, 492)            # base del cilindro
V = (-0.208, -0.978)      # eje del cilindro (inclinado hacia adelante)
M = (0.978, -0.208)

def g(pid, body, extra=""):
    return f'<g class="pieza" data-pieza="{pid}" tabindex="0" role="button"{extra}>{body}</g>\n'

def wheel(c, knobby, pid):
    cx, cy = c; s = []
    s.append(f'<path d="{annulus(cx, cy, RT, RIM)}" fill="url(#caucho)" fill-rule="evenodd"/>')
    s.append(f'<circle cx="{cx}" cy="{cy}" r="{RT-5}" fill="none" stroke="#3a3b3e" stroke-width="1.2"/>')
    s.append(f'<circle cx="{cx}" cy="{cy}" r="{RIM+14}" fill="none" stroke="#2c2d30" stroke-width="1"/>')
    if knobby:
        n = 46
        for i in range(n):
            a = 2 * math.pi * i / n
            w = 0.045
            p = [(cx + (RT - 1) * math.cos(a - w), cy + (RT - 1) * math.sin(a - w)),
                 (cx + (RT + 7) * math.cos(a - w * .7), cy + (RT + 7) * math.sin(a - w * .7)),
                 (cx + (RT + 7) * math.cos(a + w * .7), cy + (RT + 7) * math.sin(a + w * .7)),
                 (cx + (RT - 1) * math.cos(a + w), cy + (RT - 1) * math.sin(a + w))]
            s.append(f'<polygon points="{P(*p)}" fill="#1c1d1f"/>')
    else:
        for r0 in (RT - 14, RT - 26):
            s.append(f'<circle cx="{cx}" cy="{cy}" r="{r0}" fill="none" stroke="#111" stroke-width="2" stroke-dasharray="38 22"/>')
    s.append(f'<path d="{annulus(cx, cy, RIM, RIM-13)}" fill="#18191b" fill-rule="evenodd"/>')
    s.append(f'<circle cx="{cx}" cy="{cy}" r="{RIM-3}" fill="none" stroke="#5d6168" stroke-width="1.2"/>')
    s.append(f'<circle cx="{cx}" cy="{cy}" r="{RIM-11}" fill="none" stroke="#3d4045" stroke-width="1"/>')
    sp = []
    for i in range(36):
        a = 2 * math.pi * i / 36
        side = 1 if i % 2 else -1
        h = (cx + 26 * math.cos(a), cy + 26 * math.sin(a))
        b = a + side * 0.62
        r = (cx + (RIM - 12) * math.cos(b), cy + (RIM - 12) * math.sin(b))
        sp.append(f"M{h[0]:.1f},{h[1]:.1f}L{r[0]:.1f},{r[1]:.1f}")
    s.append(f'<path d="{"".join(sp)}" stroke="url(#rayo)" stroke-width="1.7" fill="none"/>')
    s.append(f'<circle cx="{cx}" cy="{cy}" r="34" fill="url(#cromo)"/>')
    s.append(f'<circle cx="{cx}" cy="{cy}" r="27" fill="none" stroke="#7d838a" stroke-width="2"/>')
    s.append(f'<circle cx="{cx}" cy="{cy}" r="10" fill="#2a2b2e" stroke="#9aa0a7" stroke-width="2"/>')
    return g(pid, "".join(s))

out = []
out.append('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" class="xr" aria-label="Honda XR 125 L de Miguel, lado izquierdo">')
out.append("""<defs>
<linearGradient id="rojo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5252"/><stop offset=".3" stop-color="#e3141f"/><stop offset=".72" stop-color="#b00c16"/><stop offset="1" stop-color="#5e0610"/></linearGradient>
<linearGradient id="brillo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="negroPl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4c50"/><stop offset=".25" stop-color="#232427"/><stop offset="1" stop-color="#0c0c0d"/></linearGradient>
<linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--m1)"/><stop offset=".45" style="stop-color:var(--m2)"/><stop offset="1" style="stop-color:var(--m3)"/></linearGradient>
<linearGradient id="metalH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--m3)"/><stop offset=".35" style="stop-color:var(--m1)"/><stop offset=".7" style="stop-color:var(--m2)"/><stop offset="1" style="stop-color:var(--m3)"/></linearGradient>
<radialGradient id="tapaMag" cx=".38" cy=".32" r=".8"><stop offset="0" style="stop-color:var(--m1)"/><stop offset=".55" style="stop-color:var(--m2)"/><stop offset="1" style="stop-color:var(--m3)"/></radialGradient>
<linearGradient id="cromo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".35" stop-color="#9ea5ad"/><stop offset=".55" stop-color="#e6e9ec"/><stop offset="1" stop-color="#5d636a"/></linearGradient>
<linearGradient id="oro" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a5410"/><stop offset=".3" stop-color="#ffd76a"/><stop offset=".55" stop-color="#d9a42a"/><stop offset="1" stop-color="#6b470b"/></linearGradient>
<linearGradient id="barra" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0d0d0e"/><stop offset=".35" stop-color="#4b4e53"/><stop offset="1" stop-color="#121214"/></linearGradient>
<radialGradient id="caucho" cx=".5" cy=".5" r=".5"><stop offset=".72" stop-color="#1a1b1d"/><stop offset=".9" stop-color="#2b2c2f"/><stop offset="1" stop-color="#121213"/></radialGradient>
<linearGradient id="rayo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e5e8eb"/><stop offset="1" stop-color="#868c93"/></linearGradient>
<linearGradient id="disco" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9dde1"/><stop offset=".5" stop-color="#8d939a"/><stop offset="1" stop-color="#c3c8cd"/></linearGradient>
<linearGradient id="ambar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#e07b00"/></linearGradient>
<linearGradient id="stopL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a7a"/><stop offset="1" stop-color="#a30010"/></linearGradient>
<linearGradient id="faroL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#9fb6c9"/></linearGradient>
<filter id="sombra" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="9"/></filter>
</defs>""")
out.append(f'<ellipse cx="800" cy="{GROUND+2}" rx="660" ry="20" fill="#000" opacity=".55" filter="url(#sombra)"/>')

# ── lado derecho (lejos): silenciadores dobles
m1 = tube((1075, 345), (1335, 300), 44); m2 = tube((1068, 372), (1318, 330), 38)
out.append(g("escape", f'''<polygon points="{m2}" fill="url(#cromo)" opacity=".8"/><polygon points="{m1}" fill="url(#cromo)"/>
<ellipse cx="1335" cy="300" rx="9" ry="22" transform="rotate(-10 1335 300)" fill="#1b1c1e" stroke="#9aa0a7" stroke-width="3"/>
<ellipse cx="1318" cy="330" rx="8" ry="19" transform="rotate(-10 1318 330)" fill="#1b1c1e" stroke="#8d939a" stroke-width="3"/>
<polygon points="{tube((1120,338),(1250,316),5)}" fill="#ffffff" opacity=".35"/>'''))

# ── amortiguador trasero
coil = []
top, bot = (965, 300), (1018, 560)
for i in range(15):
    t0 = 0.12 + i * 0.05; t1 = t0 + 0.025
    a = (top[0] + (bot[0] - top[0]) * t0, top[1] + (bot[1] - top[1]) * t0)
    b = (top[0] + (bot[0] - top[0]) * t1, top[1] + (bot[1] - top[1]) * t1)
    coil.append(f'<line x1="{a[0]-17:.1f}" y1="{a[1]+2:.1f}" x2="{b[0]+17:.1f}" y2="{b[1]-3:.1f}" stroke="#d4111b" stroke-width="7" stroke-linecap="round"/>')
out.append(g("amortiguador", f'<polygon points="{tube(top, bot, 18)}" fill="url(#cromo)"/>{"".join(coil)}'
             f'<circle cx="{bot[0]}" cy="{bot[1]}" r="11" fill="#2a2b2e" stroke="#888" stroke-width="2"/>'))

# ── chasis
fr = []
fr.append(f'<polygon points="{tube(add(F,U,440), add(F,U,528), 30)}" fill="url(#barra)"/>')
fr.append(f'<polygon points="{tube((558,180),(842,236),22)}" fill="url(#barra)"/>')
fr.append('<path d="M560,205 L622,500 Q640,600 652,690 L872,694 Q905,690 908,598 L846,236" fill="none" stroke="#16171a" stroke-width="21" stroke-linejoin="round"/>')
fr.append('<path d="M560,205 L622,500 Q640,600 652,690 L872,694" fill="none" stroke="#4a4d52" stroke-width="3" opacity=".7"/>')
fr.append(f'<polygon points="{tube((850,252),(1300,254),14)}" fill="#16171a"/>')
fr.append(f'<polygon points="{tube((912,432),(1192,292),14)}" fill="url(#barra)"/>')
out.append(g("chasis", "".join(fr)))

# ── tubo de escape (sale al frente de la culata y baja)
hp = add(B, V, 135); hp = add(hp, M, -56)
out.append(g("escape", f'<path d="M{hp[0]:.0f},{hp[1]:.0f} C612,385 598,432 614,482 C626,522 640,560 662,602" fill="none" stroke="url(#cromo)" stroke-width="22" stroke-linecap="round"/>'
             f'<path d="M{hp[0]:.0f},{hp[1]:.0f} C612,385 598,432 614,482" fill="none" stroke="#b07a3c" stroke-width="6" opacity=".45"/>'))

# ── ruedas
out.append(wheel(R, True, "rueda-trasera"))
out.append(wheel(F, False, "rueda-delantera"))

# ── carburador, admisión y cables
c = (784, 374)
out.append(g("carburador", f'''<path d="M808,370 Q835,352 866,360 L870,392 Q840,392 812,394 Z" fill="#1c1d20"/>
<rect x="{c[0]-25}" y="{c[1]-21}" width="50" height="42" rx="9" fill="url(#cromo)" transform="rotate(-9 {c[0]} {c[1]})"/>
<rect x="{c[0]-12}" y="{c[1]-44}" width="24" height="26" rx="5" fill="url(#cromo)" transform="rotate(-9 {c[0]} {c[1]})"/>
<rect x="{c[0]-14}" y="{c[1]+18}" width="28" height="22" rx="4" fill="#9aa0a7" transform="rotate(-9 {c[0]} {c[1]})"/>
'''))
out.append('<path d="M776,332 Q700,250 650,108" fill="none" stroke="#111" stroke-width="3" pointer-events="none"/>')

# ── motor
eng = []
eng.append('<path d="M640,505 L705,486 L885,492 Q918,510 910,590 L892,655 Q860,686 780,686 L684,682 Q644,666 638,612 Z" fill="url(#metal)" stroke="#3b3f44" stroke-width="2"/>')
eng.append('<path d="M646,512 L705,494 L880,499" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>')
eng.append('<path d="M858,548 Q906,545 913,592 Q905,636 860,640 Q842,595 858,548 Z" fill="url(#metal)" stroke="#2e3236" stroke-width="2"/>')
eng.append('<ellipse cx="760" cy="592" rx="72" ry="62" fill="url(#tapaMag)" stroke="#2e3236" stroke-width="2.5"/>')
eng.append('<ellipse cx="760" cy="592" rx="56" ry="47" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="2"/>')
for a in range(0, 360, 60):
    x = 760 + 64 * math.cos(math.radians(a)); y = 592 + 55 * math.sin(math.radians(a))
    eng.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4" fill="#7b8189" stroke="#2b2e32"/>')
eng.append('<text x="760" y="600" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="700" font-size="22" fill="#000" fill-opacity=".28" letter-spacing="2">HONDA</text>')
out.append(g("carter", "".join(eng)))

cyl = []
def quad(s0, s1, hw):
    a, b = add(B, V, s0), add(B, V, s1)
    return P(add(a, M, -hw), add(a, M, hw), add(b, M, hw), add(b, M, -hw))
cyl.append(f'<polygon points="{quad(0, 100, 58)}" fill="url(#metalH)"/>')
for i in range(9):
    s0 = 6 + i * 10.5
    cyl.append(f'<polygon points="{quad(s0, s0 + 5, 74)}" fill="url(#metalH)" stroke="#2d3135" stroke-width=".8"/>')
out.append(g("cilindro", "".join(cyl)))
hd = [f'<polygon points="{quad(100, 168, 62)}" fill="url(#metalH)"/>']
for i in range(6):
    s0 = 104 + i * 10.5
    hd.append(f'<polygon points="{quad(s0, s0 + 5, 78)}" fill="url(#metalH)" stroke="#2d3135" stroke-width=".8"/>')
hd.append(f'<polygon points="{quad(168, 184, 44)}" fill="url(#metal)" stroke="#2d3135" stroke-width="1.5"/>')
out.append(g("culata", "".join(hd)))

# ── corona, cadena, tijera
out.append(g("corona", f'''<circle cx="{R[0]}" cy="{R[1]}" r="66" fill="#26282b"/>
<circle cx="{R[0]}" cy="{R[1]}" r="66" fill="none" stroke="#3c3f44" stroke-width="7" stroke-dasharray="4.2 3.9"/>
{"".join(f'<circle cx="{R[0]+40*math.cos(math.radians(a)):.1f}" cy="{R[1]+40*math.sin(math.radians(a)):.1f}" r="11" fill="#141416"/>' for a in range(0,360,72))}
<circle cx="{R[0]}" cy="{R[1]}" r="22" fill="#4a4d52"/>'''))
out.append(g("cadena", f'''<path d="M882,577 L{R[0]},549 A67,67 0 0,1 {R[0]},683 L882,623" fill="none" stroke="#2a2b2e" stroke-width="10"/>
<path d="M882,577 L{R[0]},549 A67,67 0 0,1 {R[0]},683 L882,623" fill="none" stroke="#8a9098" stroke-width="4" stroke-dasharray="5 4"/>
<polygon points="{P((935,562),(1125,551),(1128,560),(938,572))}" fill="#16171a"/>'''))
out.append(g("tijera", f'''<polygon points="{P((893,573),(1240,600),(1268,610),(1268,624),(1240,634),(893,620),(882,597))}" fill="url(#barra)" stroke="#000" stroke-width="1.5"/>
<polygon points="{P((900,580),(1235,604),(1235,608),(900,586))}" fill="#fff" opacity=".18"/>
<rect x="1226" y="604" width="28" height="12" rx="2" fill="url(#cromo)"/>
<circle cx="905" cy="597" r="12" fill="url(#cromo)"/><circle cx="{R[0]}" cy="{R[1]}" r="11" fill="url(#cromo)"/>'''))

# ── freno delantero (disco a la izquierda) y horquilla
holes = "".join(f'<circle cx="{F[0]+96*math.cos(math.radians(a)):.1f}" cy="{F[1]+96*math.sin(math.radians(a)):.1f}" r="5" fill="#2a2b2e"/>' for a in range(0, 360, 20))
cal = add(F, (math.cos(math.radians(-25)), math.sin(math.radians(-25))), 104)
out.append(g("freno-delantero", f'''<path d="{annulus(F[0], F[1], 116, 72)}" fill="url(#disco)" fill-rule="evenodd"/>{holes}
<path d="{annulus(F[0], F[1], 72, 40)}" fill="#2c2e31" fill-rule="evenodd"/>
<rect x="{cal[0]-22}" y="{cal[1]-38}" width="44" height="76" rx="12" fill="#1e1f22" stroke="#555a60" stroke-width="2" transform="rotate(-25 {cal[0]:.1f} {cal[1]:.1f})"/>
<rect x="{cal[0]-12}" y="{cal[1]-26}" width="10" height="52" rx="4" fill="#c8121c" transform="rotate(-25 {cal[0]:.1f} {cal[1]:.1f})"/>'''))

out.append(g("guardabarro-delantero", '''<path d="M128,320 Q300,222 470,236 L566,258 L562,280 L470,260 Q300,250 138,340 Z" fill="url(#rojo)"/>
<path d="M140,318 Q300,232 466,244" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4"/>'''))

fk = []   # barras invertidas (no originales): tubo exterior grueso dorado arriba, barra interior abajo
fk.append(f'<polygon points="{tube(add(F,U,-30), add(F,U,46), 50)}" fill="url(#barra)"/>')
fk.append(f'<polygon points="{tube(add(F,U,40), add(F,U,262), 30)}" fill="url(#cromo)"/>')
fk.append(f'<polygon points="{tube(add(F,U,60), add(F,U,240), 34)}" fill="url(#barra)" opacity=".92"/>')
fk.append(f'<polygon points="{tube(add(F,U,250), add(F,U,548), 46)}" fill="url(#oro)"/>')
fk.append(f'<polygon points="{tube(add(F,U,250), add(F,U,262), 50)}" fill="#2a2b2e"/>')
fk.append(f'<polygon points="{tube(add(F,U,442), add(F,U,472), 72)}" fill="#111214"/>')
fk.append(f'<polygon points="{tube(add(F,U,516), add(F,U,546), 66)}" fill="#111214"/>')
fk.append(f'<circle cx="{add(F,U,532)[0]:.1f}" cy="{add(F,U,532)[1]:.1f}" r="7" fill="url(#cromo)"/>')
out.append(g("horquilla", "".join(fk)))

# ── plásticos y sillín
out.append(g("tapa-lateral", '''<path d="M880,258 L1160,264 Q1140,300 1110,330 L990,392 Q950,402 920,380 L895,330 Z" fill="url(#rojo)"/>
<path d="M915,350 L1120,276 L1135,284 L935,372 Z" fill="#fff" opacity=".9"/>
<path d="M930,372 L1105,300 L1112,306 L944,382 Z" fill="#111"/>'''))
out.append(g("guardabarro-trasero", '''<path d="M1150,262 L1290,250 L1470,206 Q1486,210 1480,224 L1320,282 L1200,300 Q1160,296 1150,262 Z" fill="url(#rojo)"/>
<path d="M1300,254 L1466,212" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>'''))
out.append(g("sillin", '''<path d="M778,214 Q800,204 842,209 L1270,236 Q1294,240 1291,253 L1270,263 L860,259 Q800,251 778,236 Z" fill="url(#negroPl)"/>
<path d="M800,215 L1268,244" stroke="#55585d" stroke-width="1.5" stroke-dasharray="6 5"/>
<path d="M800,209 Q830,205 860,208 L1240,232" stroke="#fff" stroke-opacity=".18" stroke-width="3" fill="none"/>'''))
out.append(g("tanque", '''<path d="M582,160 Q650,140 760,172 L832,205 Q822,240 792,262 L745,300 Q700,338 640,343 L598,331 Q578,300 588,250 Z" fill="url(#rojo)"/>
<path d="M600,170 Q660,152 755,180" fill="none" stroke="url(#brillo)" stroke-width="10" stroke-linecap="round"/>
<path d="M602,318 L812,214 L826,222 L626,330 Z" fill="#fff"/>
<path d="M630,333 L818,234 L812,246 L662,340 Z" fill="#111"/>
<text x="628" y="300" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-style="italic" font-weight="800" font-size="70" fill="#fff" stroke="#111" stroke-width="3" paint-order="stroke" transform="rotate(-8 628 300)">XR</text>
<text x="700" y="214" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="700" font-size="22" fill="#fff" letter-spacing="3" transform="rotate(8 700 214)">HONDA</text>
<ellipse cx="690" cy="152" rx="17" ry="5" fill="url(#cromo)"/>'''))

# ── frente: farola, tablero, manubrio, espejo
out.append(g("farola", '''<path d="M470,142 L540,118 L562,140 L558,252 L520,264 L478,242 Z" fill="url(#rojo)"/>
<path d="M472,150 L482,238 L490,236 L482,150 Z" fill="url(#faroL)"/>
<path d="M500,140 L548,126 L552,150 L506,232 Z" fill="#fff" opacity=".88"/>
<path d="M512,232 L552,160 L554,246 L522,256 Z" fill="#111"/>'''))
out.append(g("tablero", '''<rect x="540" y="94" width="40" height="26" rx="6" fill="#141517" stroke="#4d5157" stroke-width="2" transform="rotate(-20 560 107)"/>
<circle cx="560" cy="106" r="8" fill="#2c3d4a" stroke="#8fa3b3" stroke-width="1.5"/>'''))
out.append(g("manubrio", '''<path d="M582,120 L646,92" stroke="#1d1e21" stroke-width="11" stroke-linecap="round"/>
<path d="M584,116 L644,90" stroke="#6a6e74" stroke-width="2"/>
<polygon points="640,86 692,74 696,90 644,102" fill="#d4111b"/>
<path d="M648,88 L648,100 M658,86 L658,98 M668,83 L668,96 M678,81 L678,94" stroke="#8a0a12" stroke-width="2"/>
<path d="M650,98 L598,132" stroke="url(#cromo)" stroke-width="6" stroke-linecap="round"/>
<path d="M628,96 L612,40" stroke="#1d1e21" stroke-width="5"/>
<ellipse cx="606" cy="32" rx="28" ry="13" transform="rotate(-12 606 32)" fill="#151618" stroke="#55595f" stroke-width="2"/>'''))

out.append(g("comando", '''<rect x="626" y="86" width="22" height="22" rx="5" fill="#1b1c1f" stroke="#55595f" stroke-width="1.5" transform="rotate(-24 637 97)"/>
<circle cx="633" cy="96" r="3" fill="#e07b00"/>'''))

# ── pie: estribo, palanca de cambios, pata
out.append(g("palanca-cambios", '''<path d="M850,628 L790,660" stroke="#25272a" stroke-width="9" stroke-linecap="round"/>
<circle cx="850" cy="628" r="8" fill="url(#cromo)"/><rect x="772" y="652" width="24" height="12" rx="5" fill="#111"/>'''))
out.append(g("estribo", '''<rect x="852" y="642" width="60" height="18" rx="5" fill="#111"/>
<path d="M860,646 L860,656 M870,646 L870,656 M880,646 L880,656 M890,646 L890,656 M900,646 L900,656" stroke="#444" stroke-width="2"/>'''))
out.append(g("pata", '''<path d="M864,690 L906,808" stroke="#1d1e21" stroke-width="10" stroke-linecap="round"/>
<rect x="890" y="804" width="36" height="10" rx="3" fill="#1d1e21"/>'''))

# ── luces traseras, direccionales y placa
out.append(g("stop", '''<path d="M1428,214 L1468,205 L1475,219 L1434,229 Z" fill="url(#stopL)" stroke="#5e0610" stroke-width="1.5"/>
<path d="M1436,216 L1464,210" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>'''))
out.append(g("direccionales", '''<path d="M1404,240 L1396,264" stroke="#111" stroke-width="5"/><ellipse cx="1392" cy="270" rx="13" ry="7" fill="url(#ambar)"/>
<path d="M534,250 L522,270" stroke="#111" stroke-width="5"/><ellipse cx="516" cy="275" rx="13" ry="7" fill="url(#ambar)"/>'''))
out.append(g("placa", '''<path d="M1422,232 L1436,292" stroke="#111" stroke-width="6"/>
<rect x="1404" y="290" width="68" height="42" rx="3" fill="#f2c400" stroke="#111" stroke-width="3" transform="rotate(-6 1438 311)"/>'''))


# ── lo escondido (se ve con «Ver lo escondido»). Ubicación: manual de taller Honda XR125LK/LEK 2012
def oc(pid, body):
    return f'<g class="pieza oculta" data-pieza="{pid}" tabindex="-1" role="button">{body}</g>\n'
out.append('<g class="arnes" pointer-events="none"><path d="M526,186 Q600,230 740,252 L800,252 Q860,300 872,322 L940,330 L1012,300 L1300,252 L1430,226" fill="none" stroke="#6fd3ff" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/></g>')
E = 'fill="rgba(111,211,255,.22)" stroke="#6fd3ff" stroke-width="3" stroke-dasharray="7 5"'
out.append(oc("cdi", f'<rect x="846" y="302" width="50" height="40" rx="5" {E}/><text x="871" y="327" text-anchor="middle" class="et">CDI</text>'))
out.append(oc("bateria", f'<rect x="912" y="300" width="74" height="62" rx="5" {E}/><text x="949" y="336" text-anchor="middle" class="et">BAT</text>'))
out.append(oc("fusible", f'<rect x="996" y="290" width="26" height="30" rx="4" {E}/>'))
out.append(oc("rele-arranque", f'<rect x="996" y="326" width="30" height="30" rx="4" {E}/>'))
out.append(oc("bobina", f'<rect x="716" y="238" width="44" height="30" rx="6" {E}/>'))
out.append(oc("regulador", f'<rect x="776" y="236" width="44" height="34" rx="3" {E}/>'))
out.append(oc("rele-direccionales", f'<rect x="510" y="172" width="28" height="26" rx="4" {E}/>'))
out.append(oc("filtro-aire", f'<rect x="1036" y="282" width="86" height="64" rx="8" {E}/><text x="1079" y="319" text-anchor="middle" class="et">filtro</text>'))
out.append(oc("pito", f'<circle cx="604" cy="330" r="20" {E}/>'))
out.append(oc("estator", f'<circle cx="760" cy="592" r="44" {E}/><text x="760" y="597" text-anchor="middle" class="et">estator</text>'))
out.append(oc("bujia", f'<rect x="676" y="322" width="18" height="34" rx="4" {E} transform="rotate(-12 685 339)"/>'))
out.append("</svg>\n")
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text("".join(out), encoding="utf-8")
print("ok", OUT, OUT.stat().st_size, "bytes")
