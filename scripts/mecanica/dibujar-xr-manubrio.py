"""Dibuja el manubrio de la XR 125 L de Miguel visto desde el puesto del piloto -> frontend/data/mecanica/xr-manubrio.svg.

Referencia: sus fotos del 10-dic-2026 (no van al repo). Arriba la máscara de la farola, al centro el velocímetro y la chapa,
la barra con su protector, a la izquierda manigueta del embrague y comando; a la derecha bomba y manigueta del freno, caja
del acelerador con el botón rojo y el puño. Abajo el tanque con su tapa.
"""
import pathlib

D = pathlib.Path(__file__).resolve().parents[2] / "frontend" / "data" / "mecanica"
FONT = 'font-family="Barlow Condensed, Arial Narrow, sans-serif"'

def g(pid, body):
    return f'<g class="pieza" data-pieza="{pid}" tabindex="0" role="button">{body}</g>\n'

out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" class="xr" aria-label="Manubrio de la XR 125 L de Miguel, visto desde el puesto del piloto">',
"""<defs>
<linearGradient id="mrojo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4d4d"/><stop offset=".5" stop-color="#d4111b"/><stop offset="1" stop-color="#7a0a12"/></linearGradient>
<linearGradient id="mbarra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5d62"/><stop offset=".45" stop-color="#1d1e21"/><stop offset="1" stop-color="#0b0b0c"/></linearGradient>
<linearGradient id="mholo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c2185b"/><stop offset=".35" stop-color="#ffd54f"/><stop offset=".6" stop-color="#4dd0e1"/><stop offset="1" stop-color="#c2185b"/></linearGradient>
<linearGradient id="moro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset=".5" stop-color="#d9a42a"/><stop offset="1" stop-color="#7a5410"/></linearGradient>
<radialGradient id="mcromo" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".6" stop-color="#9ea5ad"/><stop offset="1" stop-color="#4d535a"/></radialGradient>
<filter id="msombra" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-opacity=".45"/></filter>
</defs>""",
'<g filter="url(#msombra)">']

out.append(g("tanque", f'''<path d="M600,900 L630,640 Q800,590 970,640 L1000,900 Z" fill="url(#mrojo)"/>
<path d="M690,900 L705,660 Q800,632 895,660 L910,900 Z" fill="#141416"/>
<circle cx="800" cy="735" r="58" fill="url(#mcromo)" stroke="#2a2b2e" stroke-width="3"/><circle cx="800" cy="735" r="16" fill="#2a2b2e"/>
<text x="640" y="800" {FONT} font-weight="700" font-size="30" fill="#fff" transform="rotate(-80 640 800)">HONDA</text>'''))
out.append(g("farola", '''<path d="M560,190 Q800,20 1040,190 L1000,215 Q800,90 600,215 Z" fill="#f1f1ef" stroke="#c9c9c4" stroke-width="2"/>
<path d="M640,180 Q800,70 960,180 L930,200 Q800,115 670,200 Z" fill="url(#mrojo)"/><path d="M720,170 L800,105 L880,170 L800,140 Z" fill="#141416"/>'''))
out.append(g("horquilla", '<circle cx="660" cy="330" r="34" fill="url(#moro)" stroke="#5c3f0a" stroke-width="3"/><circle cx="940" cy="330" r="34" fill="url(#moro)" stroke="#5c3f0a" stroke-width="3"/>'
             '<circle cx="660" cy="330" r="12" fill="#2a2b2e"/><circle cx="940" cy="330" r="12" fill="#2a2b2e"/>'))
out.append(g("tablero", f'''<circle cx="720" cy="245" r="66" fill="#b87333"/><circle cx="720" cy="245" r="58" fill="#151618"/>
<path d="M720,245 L682,272" stroke="#e53935" stroke-width="5" stroke-linecap="round"/><circle cx="720" cy="245" r="7" fill="#444"/>
<rect x="700" y="210" width="40" height="16" rx="2" fill="#0d0d0e" stroke="#555" stroke-width="1"/>
<text x="752" y="262" {FONT} font-size="26" font-weight="700" fill="#e8c63a">8</text>'''))
out.append(g("chapa", '<circle cx="880" cy="255" r="36" fill="url(#mcromo)" stroke="#2a2b2e" stroke-width="3"/><rect x="876" y="236" width="8" height="38" rx="3" fill="#2a2b2e"/>'))

bar = "M180,450 Q300,420 520,400 L1080,400 Q1300,420 1420,450"
out.append(g("manubrio", f'''<path d="{bar}" fill="none" stroke="url(#mbarra)" stroke-width="30" stroke-linecap="round"/>
<rect x="760" y="380" width="80" height="44" rx="6" fill="#26282b" stroke="#55595f" stroke-width="2"/>
<rect x="590" y="372" width="420" height="58" rx="29" fill="url(#mholo)" stroke="#7a0a12" stroke-width="3"/>
<text x="800" y="412" text-anchor="middle" {FONT} font-style="italic" font-weight="800" font-size="32" fill="#1b1b1b" letter-spacing="1">PROTAPER</text>
<rect x="140" y="420" width="150" height="54" rx="20" fill="url(#mrojo)" transform="rotate(8 215 447)"/>
<path d="M165,428 v40 M185,430 v40 M205,433 v40 M225,436 v40 M245,439 v40 M265,442 v40" stroke="#7a0a12" stroke-width="3" transform="rotate(8 215 447)"/>'''))
out.append(g("embrague", '''<rect x="300" y="404" width="56" height="44" rx="8" fill="#1d1e21" stroke="#55595f" stroke-width="2"/>
<path d="M310,450 Q220,500 70,520" fill="none" stroke="#1d1e21" stroke-width="16" stroke-linecap="round"/>
<circle cx="64" cy="521" r="10" fill="#1d1e21"/><path d="M340,404 Q420,300 560,290" fill="none" stroke="#111" stroke-width="4"/>'''))
out.append(g("comando", '''<rect x="368" y="396" width="86" height="66" rx="12" fill="#1b1c1f" stroke="#55595f" stroke-width="2"/>
<rect x="384" y="420" width="26" height="14" rx="3" fill="#e07b00"/><circle cx="436" cy="427" r="9" fill="#4a4d52"/><rect x="384" y="442" width="52" height="10" rx="3" fill="#3a3d42"/>'''))
out.append(g("freno-delantero", '''<rect x="1140" y="350" width="110" height="64" rx="8" fill="#1d1e21" stroke="#55595f" stroke-width="2"/>
<rect x="1156" y="362" width="78" height="38" rx="4" fill="#3c3f44"/><rect x="1168" y="370" width="54" height="10" rx="2" fill="#9fb6c9"/>
<path d="M1250,400 Q1380,360 1530,330" fill="none" stroke="#1d1e21" stroke-width="16" stroke-linecap="round"/><circle cx="1536" cy="329" r="10" fill="#1d1e21"/>
<path d="M1150,350 Q1060,300 1000,270" fill="none" stroke="#111" stroke-width="4"/>'''))
out.append(g("acelerador", '''<rect x="1262" y="404" width="64" height="66" rx="12" fill="#1b1c1f" stroke="#55595f" stroke-width="2"/>
<circle cx="1294" cy="432" r="13" fill="#d4111b" stroke="#7a0a12" stroke-width="2"/>
<rect x="1316" y="420" width="150" height="54" rx="20" fill="url(#mrojo)" transform="rotate(-8 1391 447)"/>
<path d="M1340,428 v40 M1360,425 v40 M1380,422 v40 M1400,420 v40 M1420,417 v40 M1440,414 v40" stroke="#7a0a12" stroke-width="3" transform="rotate(-8 1391 447)"/>
<path d="M1280,404 Q1180,330 1080,320" fill="none" stroke="#111" stroke-width="4"/>'''))
out.append("</g></svg>\n")

dest = D / "xr-manubrio.svg"
dest.write_text("".join(out), encoding="utf-8")
print("ok", dest, dest.stat().st_size, "bytes")
