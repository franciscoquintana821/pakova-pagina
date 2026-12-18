#!/usr/bin/env python3
"""
AUDITORÍA DEL CÓDIGO DE PAKOVA (solo lectura: no modifica ningún archivo)

Cómo usarlo, desde la carpeta raíz del proyecto (donde está index.html):
    python3 docs/herramientas/auditar_codigo.py
    python3 docs/herramientas/auditar_codigo.py > docs/auditoria-resultado.txt

Qué revisa:
  1. Archivos de img/ y fonts/ que ningún archivo usa, y rutas que apuntan a archivos que no existen.
  2. CSS: reglas que no pueden aplicarse a nada (usan una clase o id que no existe en el HTML ni en el JS).
  3. HTML/JS: clases que se escriben pero no tienen ninguna regla CSS.
  4. CSS: reglas idénticas repetidas, selectores definidos en varios archivos, uso de !important.
  5. CSS de los cursos: cuánto se repite entre las 7 páginas.
  6. JS: funciones o variables que nadie usa, e ids o clases que busca y no existen.
  7. HTML: bloques que se repiten.

Limitaciones: no ejecuta la página. Las clases que el JS arma por pedazos
("pk-btn--" + variante) figuran como "posible dinámica". Antes de borrar algo,
buscar su nombre en todo el proyecto y probar la página en computadora y celular.
"""
import re, glob, os, collections

EXCLUIR = {'.git', '.vscode', 'node_modules'}
HTMLS = ['index.html'] + sorted(glob.glob('cursos/*.html'))
JSS = sorted(glob.glob('js/**/*.js', recursive=True))


def lee(p):
    return open(p, encoding='utf-8', errors='ignore').read()


def sin_comentarios_css(t):
    return re.sub(r'/\*.*?\*/', lambda m: '\n' * m.group(0).count('\n'), t, flags=re.S)


def sin_comentarios_js(t):
    t = re.sub(r'/\*.*?\*/', '', t, flags=re.S)
    return re.sub(r'(?m)^\s*//.*$|(?<=[;{}\s])//(?=\s).*$', '', t)


def parsear(t, archivo):
    """Lector simple de CSS: devuelve reglas con selector, contexto (@media...) y declaraciones."""
    t = sin_comentarios_css(t)
    reglas, n, i = [], len(t), 0
    while i < n:
        while i < n and t[i].isspace():
            i += 1
        if i >= n or t[i] == '}':
            break
        j = i
        while j < n and t[j] not in '{;}':
            if t[j] in '"\'':
                q = t[j]; j += 1
                while j < n and t[j] != q:
                    j += 1
            j += 1
        if j >= n:
            break
        if t[j] in ';}':
            i = j + 1
            continue
        cab, linea = t[i:j].strip(), t.count('\n', 0, i) + 1
        prof, k = 1, j + 1
        while k < n and prof:
            if t[k] in '"\'':
                q = t[k]; k += 1
                while k < n and t[k] != q:
                    k += 1
            elif t[k] == '{':
                prof += 1
            elif t[k] == '}':
                prof -= 1
            k += 1
        cuerpo = t[j + 1:k - 1]
        if cab.startswith('@'):
            nombre = cab.split()[0]
            if nombre in ('@media', '@supports', '@layer', '@container'):
                for r in parsear(cuerpo, archivo):
                    r['ctx'] = (cab + ' ' + r['ctx']).strip()
                    r['line'] += linea - 1
                    reglas.append(r)
            elif 'keyframes' in nombre:
                reglas.append(dict(file=archivo, line=linea, ctx='', sel=cab, decl={'k': re.sub(r'\s+', ' ', cuerpo)}, kind='keyframes'))
        else:
            decl = {}
            for d in cuerpo.split(';'):
                if ':' in d:
                    a, b = d.split(':', 1)
                    decl[a.strip().lower()] = re.sub(r'\s+', ' ', b.strip())
            reglas.append(dict(file=archivo, line=linea, ctx='', sel=re.sub(r'\s+', ' ', cab), decl=decl, kind='rule'))
        i = k
    return reglas


def todas_las_reglas():
    R = []
    for f in sorted(glob.glob('css/**/*.css', recursive=True)):
        R += parsear(lee(f), f)
    return R


def titulo(n, t):
    print('\n' + '=' * 78 + f'\n{n}. {t}\n' + '=' * 78)


# ---------------------------------------------------------------------------
def activos():
    titulo(1, 'ARCHIVOS SIN USO Y RUTAS ROTAS')
    todos = []
    for r, d, f in os.walk('.'):
        d[:] = [x for x in d if x not in EXCLUIR]
        todos += [os.path.relpath(os.path.join(r, x), '.') for x in f]
    def limpio(f):
        t = lee(f)
        if f.endswith('.js'):
            return sin_comentarios_js(t)
        if f.endswith('.css'):
            return sin_comentarios_css(t)
        return re.sub(r'<!--.*?-->', '', t, flags=re.S)
    textos = {f: limpio(f) for f in todos if f.endswith(('.html', '.css', '.js'))}
    assets = {f for f in todos if f.startswith(('img/', 'fonts/'))}
    refs = collections.defaultdict(set)
    pat = re.compile(r'''["'(=]\s*((?:\.\./|\./)*(?:img|fonts)/[^"'()\s\\`$]+?\.(?:png|jpg|jpeg|svg|avif|webp|woff2|gif|mp4))''')
    rotas = collections.defaultdict(set)
    for f, t in textos.items():
        base = os.path.dirname(f)
        for m in pat.findall(t):
            m = m.split('?')[0]
            cands = [os.path.normpath(os.path.join(base, m)), os.path.normpath(m), os.path.normpath(m.replace('../', ''))]
            hit = next((c for c in cands if c in assets), None)
            if hit:
                refs[hit].add(f)
            else:
                rotas[m].add(f)
    sin = [a for a in sorted(assets) if a not in refs]
    print(f'Imágenes y fuentes que ningún archivo usa: {len(sin)}')
    for a in sin:
        print(f'   {a}  ({os.path.getsize(a) // 1024} KB)')
    print(f'\nRutas que apuntan a archivos que no existen: {len(rotas)}')
    for m, fs in sorted(rotas.items()):
        print(f'   {m}   <- {", ".join(sorted(fs))}')
    enl = set()
    for h in HTMLS:
        for m in re.findall(r'(?:href|src)="([^"#?]+\.(?:css|js))', lee(h)):
            enl.add(os.path.normpath(os.path.join(os.path.dirname(h), m)))
    sin_enlazar = [f for f in todos if f.endswith(('.css', '.js')) and f not in enl]
    print(f'\nArchivos .css/.js que ningún HTML enlaza: {len(sin_enlazar)}', sin_enlazar)


# ---------------------------------------------------------------------------
def reglas_muertas(R):
    titulo(2, 'CSS: REGLAS QUE NO PUEDEN APLICARSE A NADA')
    htmls = {f: lee(f) for f in HTMLS}
    js = {f: lee(f) for f in JSS}
    alljs = '\n'.join(js.values())
    pref = set(re.findall(r'([\w-]{3,})\$\{', alljs)) | set(re.findall(r"['\"`]([\w-]{3,})['\"`]\s*\+", alljs))
    corpus_global = '\n'.join(htmls.values()) + '\n' + alljs
    corpus_curso = {}
    for h in htmls:
        if h.startswith('cursos/'):
            corpus_curso[os.path.basename(h)[:-5]] = htmls[h] + '\n' + '\n'.join(js[f] for f in js if f.startswith('js/cursos/') or 'logo' in f)

    def usado(tok, corpus):
        return re.search(r'(?<![\w-])' + re.escape(tok) + r'(?![\w-])', corpus) is not None

    def tokens(sel):
        s = re.sub(r'\[[^\]]*\]|:{1,2}[\w-]+(\([^)]*\))?|"[^"]*"', '', sel)
        return re.findall(r'\.([A-Za-z_][\w-]*)', s), re.findall(r'#([A-Za-z_][\w-]*)', s)

    res = collections.defaultdict(lambda: dict(reglas=0, muertas=[], huerfanas=set(), dinamicas=set()))
    for r in R:
        if r['kind'] != 'rule':
            continue
        f = r['file']
        corpus = corpus_curso[os.path.basename(f)[:-4]] if f.startswith('css/cursos/') else corpus_global
        d = res[f]; d['reglas'] += 1
        vivas = 0; sels = [s.strip() for s in r['sel'].split(',') if s.strip()]
        for s in sels:
            cl, ids = tokens(s); muerto = False
            for t in cl + ids:
                if not usado(t, corpus):
                    if any(t.startswith(p) for p in pref):
                        d['dinamicas'].add(t)
                    else:
                        d['huerfanas'].add(t); muerto = True
            vivas += 0 if muerto else 1
        if sels and not vivas:
            d['muertas'].append((r['line'], (r['ctx'] + ' ' if r['ctx'] else '') + r['sel']))
    print(f"{'archivo':42s}{'reglas':>7s}{'muertas':>9s}")
    total = 0
    for f in sorted(res):
        d = res[f]; total += len(d['muertas'])
        print(f"{f:42s}{d['reglas']:7d}{len(d['muertas']):9d}")
    print(f'TOTAL de reglas muertas: {total}\n')
    for f in sorted(res):
        d = res[f]
        if d['huerfanas']:
            print(f'{f}\n   clases/ids huérfanos: {", ".join(sorted(d["huerfanas"]))}')
        if d['dinamicas']:
            print(f'   posible dinámica (revisar a mano): {", ".join(sorted(d["dinamicas"]))}')
    print('\nDetalle de reglas muertas (archivo:línea  selector):')
    for f in sorted(res):
        for linea, sel in res[f]['muertas']:
            print(f'   {f}:{linea}  {sel[:100]}')


# ---------------------------------------------------------------------------
def clases_sin_estilo(R):
    titulo(3, 'CLASES QUE SE USAN EN HTML/JS Y NO TIENEN NINGUNA REGLA CSS')
    css_tok = set()
    for r in R:
        if r['kind'] == 'rule':
            s = re.sub(r'\[[^\]]*\]', '', r['sel'])
            css_tok |= set(re.findall(r'\.([A-Za-z_][\w-]*)', s)) | set(re.findall(r'#([A-Za-z_][\w-]*)', s))
    js = {f: lee(f) for f in JSS}
    alljs = '\n'.join(js.values())
    cadenas = ' '.join(re.findall(r"'[^'\n]*'|\"[^\"\n]*\"|`[^`]*`", alljs))
    ganchos = set(re.findall(r'\.([A-Za-z_][\w-]*)', cadenas))
    sin = collections.defaultdict(set)
    for h in HTMLS:
        for m in re.findall(r'class="([^"]*)"', lee(h)):
            for c in m.split():
                if c not in css_tok and not re.search(r'[${}]', c):
                    sin[c].add(h)
    for f, t in js.items():
        for m in re.findall(r'class="([^"$]*)"', t):
            for c in m.split():
                if c not in css_tok:
                    sin[c].add(f)
    print(f'Total: {len(sin)}')
    for c, fs in sorted(sin.items()):
        marca = 'gancho de JS (no tocar)' if c in ganchos else 'sin uso aparente'
        print(f'   {c:34s} {", ".join(sorted(os.path.basename(x) for x in fs))[:44]:44s} {marca}')


# ---------------------------------------------------------------------------
def repetidos_y_capas(R):
    titulo(4, 'CSS: REGLAS REPETIDAS, SELECTORES EN VARIOS ARCHIVOS Y !important')
    portada = [r for r in R if r['kind'] == 'rule' and not r['file'].startswith('css/cursos/')]
    g = collections.defaultdict(list)
    for r in portada:
        g[(r['sel'], r['ctx'], tuple(sorted(r['decl'].items())))].append(f"{r['file']}:{r['line']}")
    rep = [(k, v) for k, v in g.items() if len(v) > 1 and k[2]]
    print(f'Reglas idénticas repetidas (sin contar los CSS de cursos): {len(rep)} grupos')
    for k, v in sorted(rep, key=lambda x: -len(x[1])):
        print(f'   x{len(v)}  {(k[1] + " ") if k[1] else ""}{k[0][:60]}   <- {"; ".join(v)[:120]}')
    s = collections.defaultdict(set); c = collections.Counter()
    for r in portada:
        s[r['sel']].add(r['file']); c[r['sel']] += 1
    multi = sorted(((k, len(v), c[k]) for k, v in s.items() if len(v) >= 3), key=lambda x: -x[2])
    print(f'\nSelectores definidos en 3 o más archivos distintos: {len(multi)}')
    for k, nf, nr in multi:
        print(f'   {nr:3d} reglas en {nf} archivos: {k[:70]}')
    imp, tot = collections.Counter(), collections.Counter()
    for r in R:
        if r['kind'] == 'rule':
            for v in r['decl'].values():
                tot[r['file']] += 1
                imp[r['file']] += '!important' in v
    print(f'\n!important: {sum(imp.values())} de {sum(tot.values())} declaraciones. Los que más usan:')
    for f in sorted(tot, key=lambda f: -imp[f])[:8]:
        print(f'   {imp[f]:4d} de {tot[f]:4d}  {f}')
    fuentes = collections.Counter()
    for f in glob.glob('css/**/*.css', recursive=True):
        fuentes[f] = len(re.findall(r'@font-face', lee(f)))
    print('\n@font-face declarados por archivo (las mismas 6 fuentes se repiten):',
          {os.path.basename(f): n for f, n in fuentes.items() if n})


# ---------------------------------------------------------------------------
def cursos_css():
    titulo(5, 'CSS DE LOS CURSOS: CUÁNTO SE REPITE ENTRE LAS 7 PÁGINAS')
    archivos = sorted(glob.glob('css/cursos/*.css'))
    P = {}
    for f in archivos:
        d = set()
        for r in parsear(lee(f), f):
            d.add((r['sel'], r['ctx'], tuple(sorted(r['decl'].items()))))
        P[f] = d
    cont = collections.Counter(k for d in P.values() for k in d)
    N = len(archivos)
    en_todos = sum(1 for v in cont.values() if v == N)
    print(f'Reglas distintas en total: {len(cont)}   idénticas en los {N} archivos: {en_todos} ({100 * en_todos // max(1, len(cont))}%)')
    tam = sum(os.path.getsize(f) for f in archivos)
    print(f'Peso de css/cursos/: {tam // 1024} KB')
    for f, d in P.items():
        print(f'   {os.path.basename(f):32s} reglas propias (solo en este curso): {sum(1 for k in d if cont[k] == 1):3d} de {len(d):3d}   {os.path.getsize(f) // 1024} KB')


# ---------------------------------------------------------------------------
def js_y_html():
    titulo(6, 'JAVASCRIPT: CÓDIGO SIN USO Y BÚSQUEDAS QUE NO ENCUENTRAN NADA')
    js = {f: lee(f) for f in JSS}
    html = {h: lee(h) for h in HTMLS}
    todo = sin_comentarios_js('\n'.join(list(js.values()) + list(html.values())))
    sin_uso = []
    for f, t in js.items():
        c = sin_comentarios_js(t)
        nombres = set(re.findall(r'\bfunction\s+([A-Za-z_$][\w$]*)\s*\(', c)) | set(re.findall(r'\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=', c))
        for n in sorted(nombres):
            if len(n) > 2 and len(re.findall(r'(?<![\w$.])' + re.escape(n) + r'(?![\w$])', todo)) <= 1:
                sin_uso.append(f'{f}: {n}')
    print(f'Funciones o variables cuyo nombre aparece una sola vez en todo el proyecto: {len(sin_uso)}')
    for x in sin_uso:
        print('   ', x)
    ids_html = set()
    for t in html.values():
        ids_html |= set(re.findall(r'\bid="([^"$]+)"', t))
    ids_html |= set(re.findall(r'\bid="([\w-]+)"', ' '.join(js.values())))
    print('\nIds que el JS busca y no existen en ningún HTML:')
    hay = False
    for f, t in js.items():
        c = sin_comentarios_js(t)
        for m in set(re.findall(r'getElementById\(\s*[\'"]([\w-]+)[\'"]', c)) | set(re.findall(r'querySelector(?:All)?\(\s*[\'"]#([\w-]+)', c)):
            if m not in ids_html:
                print(f'   {f}: #{m}'); hay = True
    if not hay:
        print('   (ninguno)')
    clases = set()
    for t in html.values():
        for m in re.findall(r'class="([^"]*)"', t):
            clases |= set(m.split())
    for t in js.values():
        for m in re.findall(r'class[=:]\s*[\'"`]([^\'"`]*)', t):
            clases |= set(m.replace('${', ' ').replace('}', ' ').split())
        clases |= set(re.findall(r"classList\.(?:add|toggle|replace)\(\s*['\"]([\w-]+)", t))
        clases |= set(re.findall(r'className\s*=\s*[\'"]([\w -]+)', t))
    print('\nClases que el JS busca (querySelector/closest/matches) y no existen en el HTML:')
    hay = False
    for f, t in js.items():
        for sel in re.findall(r'(?:querySelector(?:All)?|closest|matches)\(\s*[\'"`]([^\'"`]+)', sin_comentarios_js(t)):
            for k in re.findall(r'\.([A-Za-z_][\w-]*)', re.sub(r'\[[^\]]*\]', '', sel)):
                if k not in clases and not any(k in h for h in html.values()):
                    print(f'   {f}: .{k}   (selector: {sel[:50]})  <- si se arma por pedazos desde JS, es falso positivo'); hay = True
    if not hay:
        print('   (ninguna)')

    titulo(7, 'HTML: BLOQUES QUE SE REPITEN')
    paginas = [h for h in HTMLS if h.startswith('cursos/')]
    lin = [set(l.strip() for l in html[h].split('\n') if len(l.strip()) > 40) for h in paginas]
    comun = set.intersection(*lin)
    print(f'Líneas largas idénticas en las {len(paginas)} páginas de curso: {len(comun)}')
    c = collections.Counter(l.strip() for l in html['index.html'].split('\n') if len(l.strip()) > 110)
    print(f'Líneas largas repetidas dentro de index.html: {sum(1 for n in c.values() if n > 1)}')
    for h in HTMLS:
        t = html[h]
        print(f'   {h:38s} {len(t) // 1024:3d} KB  style="" en línea: {len(re.findall("style=", t)):3d}   <script> en línea: {len(re.findall(r"<script(?![^>]*src)[^>]*>", t))}')
    t = re.sub(r'<!--.*?-->', '', html['index.html'], flags=re.S)
    print('\nVeces que se repite cada tipo de bloque escrito a mano en index.html:')
    for nombre, pat in (('integrantes del equipo', 'class="pk-equipo__persona"'), ('paradas del Recorrido', '<li class="rc-stop'), ('enlaces a un curso (lista del inicio + pie de página)', '<li><a href="#cursos" data-curso')):
        print(f'   {nombre}: {len(re.findall(re.escape(pat), t))}')


if __name__ == '__main__':
    if not os.path.exists('index.html'):
        raise SystemExit('Correlo desde la carpeta raíz del proyecto (donde está index.html).')
    R = todas_las_reglas()
    print(f'Reglas CSS leídas: {len([r for r in R if r["kind"] == "rule"])} en {len(glob.glob("css/**/*.css", recursive=True))} archivos')
    activos()
    reglas_muertas(R)
    clases_sin_estilo(R)
    repetidos_y_capas(R)
    cursos_css()
    js_y_html()
