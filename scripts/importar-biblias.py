#!/usr/bin/env python3
"""Convierte los USFX de RV1909 y VBL en JSON compactos dentro de public/datos.
Uso: importar-biblias.py rv.xml vbl.xml   (fuente: github.com/seven1m/open-bibles)
"""
import json, re, sys
from pathlib import Path
import xml.etree.ElementTree as ET
RAIZ = Path(__file__).resolve().parent.parent
LIBROS = [l.split('|')[0] for l in (RAIZ/'contenido/libros.txt').read_text('utf8').splitlines() if l]

def leer(archivo):
    raiz = ET.fromstring(Path(archivo).read_bytes())
    textos, notas = {}, {}
    for libro in raiz.iter('book'):
        lid = libro.get('id')
        if lid not in LIBROS: continue
        caps, est = {}, {'c': 0, 'v': 0}
        def poner(t):
            if t and est['v']: caps[est['c']][est['v']] += t
        def andar(n):
            tag = n.tag
            if tag == 'c': est.update(c=int(n.get('id')), v=0); caps[est['c']] = {}
            elif tag == 'v':
                est['v'] = int(re.match(r'\d+', n.get('id')).group()); caps[est['c']].setdefault(est['v'], '')
            elif tag == 've': est['v'] = 0
            elif tag == 'f':
                t = ' '.join(''.join(x.itertext()) for x in n if x.tag != 'fr')
                if est['v']: notas.setdefault(f"{lid}.{est['c']}.{est['v']}", []).append(re.sub(r'\s+', ' ', t).strip())
            elif tag in ('x', 'd', 's', 'h', 'toc', 'id', 'r'): pass
            else:
                if tag in ('p', 'q'): poner(' ')
                poner(n.text)
                for h in n:
                    andar(h); poner(h.tail)
        for h in libro: andar(h); poner(h.tail)
        textos[lid] = [[re.sub(r'\s+([,.;:?!”»)])', r'\1', re.sub(r'\s+', ' ', caps[c].get(v, ''))).strip()
                        for v in range(1, max(caps[c])+1)] for c in sorted(caps)]
    return textos, notas

def modernizar(t):
    """Solo ortografía de 1909: á/é/ó/ú sueltas, fué, dió... No cambia palabras."""
    t = re.sub(r'(?<!\w)([áéóúÁÉÓÚ])(?!\w)', lambda m: m[1].translate(str.maketrans('áéóúÁÉÓÚ', 'aeouAEOU')), t)
    t = re.sub(r'\b([Ff]u|[Dd]i|[Vv]i)(é|ó|í)\b', lambda m: m[1] + m[2].translate(str.maketrans('éóí', 'eoi')), t)
    return t

NOMBRES = {'jehová', 'dios', 'david', 'moisés', 'israel', 'jesús', 'jesus', 'job', 'salomón', 'pablo', 'faraón', 'josué', 'samuel', 'saúl', 'abraham', 'jacob', 'josé', 'judá', 'jerusalem', 'cristo', 'satán', 'achab', 'anna', 'athalía', 'balaam', 'booz', 'coré', 'ezechîas', 'hiram',
           'joram', 'josaphat', 'josías', 'pashur', 'roboam', 'sarai', 'saulo'}
rv, _ = leer(sys.argv[1]); vbl, notas = leer(sys.argv[2])
titulos = {}
for lid, caps in rv.items():
    for nc, c in enumerate(caps, 1):
        if lid == 'PSA':  # "Salmo de David. JEHOVÁ es mi pastor": el título va antes de la primera palabra en mayúsculas
            m = re.search(r'[¿¡(]*\b(?:[AO] )?[A-ZÁÉÍÓÚÑ]{2,}\b', c[0])
            if m and m.start() > 0: titulos[nc] = modernizar(c[0][:m.start()]).strip(); c[0] = c[0][m.start():]
        for i, v in enumerate(c):
            if i == 0:  # la edición impresa abre cada capítulo con mayúsculas: "EN el principio", "Y ACONTECIÓ que"
                pal = v.split(' ')
                for k in range(min(2, len(pal))):
                    if re.search(r'[A-ZÁÉÍÓÚÑ]{2}', pal[k]) and pal[k].upper() == pal[k]:
                        baja = pal[k].lower()
                        nombre = k == 0 or baja.strip(',.;:') in NOMBRES
                        pal[k] = re.sub(r'[a-záéíóúñ]', lambda m: m[0].upper(), baja, count=1) if nombre else baja
                v = ' '.join(pal)
            if lid == 'PSA' and nc == 119: v = re.sub(r'^([A-Za-z]+\.|BETH|MEM)[.:,]? (?=[\wÁÉÍÓÚ¿¡])', '', v) if i % 8 == 0 else v
            v = re.sub(r'^Y (A|El) (SUS )?(?=[a-zá])', lambda m: 'Y ' + m[0][2:].lower(), v) if i == 0 else v
            v = re.sub(r'\b(HUBO|EL hijo sabio)\b', lambda m: m[0].capitalize(), v)
            v = v[0].upper() + v[1:]
            c[i] = modernizar(v).replace('JEHOVÁ', 'Jehová')
# Erratas evidentes de los archivos de origen: (versión, libro, cap, vers, dice, debe decir)
for d, l, c, v, mal, bien in (
    (rv, '2CH', 7, 14, 'ni nombre', 'mi nombre'),
    (vbl, 'PSA', 73, 26, 'podrás fallar', 'podrán fallar'),
    (vbl, 'PSA', 51, 1, 'mimsericordia de mi', 'misericordia de mí'),
    (vbl, 'ZEP', 3, 17, 'que te salvas', 'que te salva'),
    (rv, '1SA', 2, 1, 'dijo: mi', 'dijo: Mi'),
    (vbl, 'MAT', 6, 9, 'tu nombre sean', 'tu nombre sea')):
    assert mal in d[l][c-1][v-1], (l, c, v)
    d[l][c-1][v-1] = d[l][c-1][v-1].replace(mal, bien)
out = RAIZ/'public/datos'; out.mkdir(parents=True, exist_ok=True)
for n, d in (('rv', rv), ('vbl', vbl)):
    assert list(d) and set(d) == set(LIBROS), set(LIBROS) - set(d)
    d = {l: d[l] for l in LIBROS}
    (out/f'{n}.json').write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')), 'utf8')
    print(n, sum(len(c) for b in d.values() for c in b), 'versículos;', sum(len(b) for b in d.values()), 'capítulos; vacíos:',
          [f'{l}.{i+1}.{j+1}' for l, b in d.items() for i, c in enumerate(b) for j, v in enumerate(c) if not v][:20])
(out/'titulos.json').write_text(json.dumps(titulos, ensure_ascii=False), 'utf8')
(out/'notas.json').write_text(json.dumps(notas, ensure_ascii=False, separators=(',', ':')), 'utf8')
