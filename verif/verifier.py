"""Vérification de MYCenter Prep avant chaque mise en ligne.
   1. syntaxe de chaque bloc de code de la page
   2. moteur du comparateur rejoué sur les cas de verif/cas.js (verdicts attendus)
   3. page ouverte dans un navigateur : les 5 onglets s'ouvrent sans erreur,
      et le comparateur chargé avec le 1er cas affiche les bons compteurs
   Usage (depuis la racine du dépôt) : python3 verif/verifier.py
   Prérequis : node, le paquet npm xlsx (cd verif && npm install), python playwright + chromium.
   Rien ne part sur internet : la librairie Excel est servie en local, le reste est coupé.
   v1.0 — 04/12/2026 (JM)"""
import json, os, re, subprocess, sys, tempfile

ICI = os.path.dirname(os.path.abspath(__file__))
PAGE = os.path.join(ICI, '..', 'methodes', 'index.html')
XLSX_LOCAL = os.path.join(ICI, 'node_modules', 'xlsx', 'dist', 'xlsx.full.min.js')
ONGLETS = ['pane-mcp', 'pane-exp', 'pane-aoi', 'pane-cmp', 'pane-sens']
fautes = []

def titre(t): print('\n== ' + t)

# 1. syntaxe
titre('Syntaxe des blocs de code')
html = open(PAGE, encoding='utf-8').read()
blocs = re.findall(r'<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>', html, re.S)
tmp = tempfile.mkdtemp()
for i, b in enumerate(blocs):
    f = os.path.join(tmp, 'bloc%d.js' % i); open(f, 'w', encoding='utf-8').write(b)
    r = subprocess.run(['node', '--check', f], capture_output=True, text=True)
    if r.returncode: fautes.append('bloc %d : %s' % (i, r.stderr.strip().splitlines()[-1] if r.stderr else 'erreur'))
print('%d blocs, %s' % (len(blocs), 'ok' if not fautes else '%d en erreur' % len(fautes)))

# 2. moteur
titre('Moteur du comparateur')
r = subprocess.run(['node', os.path.join(ICI, 'moteur.js'), '--xlsx', tmp], capture_output=True, text=True)
print(r.stdout.rstrip() or r.stderr.rstrip())
if r.returncode: fautes.append('moteur du comparateur : verdicts différents des verdicts attendus')

# 3. navigateur
titre('Navigateur')
try:
    from playwright.sync_api import sync_playwright
except ImportError:
    fautes.append('playwright absent : test navigateur non fait'); sync_playwright = None
if sync_playwright:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1300, 'height': 900})
        if os.path.exists(XLSX_LOCAL):
            pg.route('https://cdnjs.cloudflare.com/ajax/libs/xlsx/**', lambda rt: rt.fulfill(path=XLSX_LOCAL, content_type='application/javascript'))
        pg.route(lambda u: not u.startswith('file:') and 'ajax/libs/xlsx' not in u, lambda rt: rt.abort())
        err = []; pg.on('pageerror', lambda e: err.append(str(e)))
        pg.goto('file://' + os.path.abspath(PAGE)); pg.wait_for_timeout(500)
        for o in ONGLETS:
            n = len(err); pg.click('button[data-pane="%s"]' % o); pg.wait_for_timeout(250)
            visible = pg.is_visible('#' + o)
            print('%-10s %s' % (o, 'ok' if visible and len(err) == n else 'PROBLÈME'))
            if not visible: fautes.append('onglet %s : ne s\'affiche pas' % o)
        pg.click('button[data-pane="pane-cmp"]')
        pg.set_input_files('#cmp-fileClient', os.path.join(tmp, 'bom-client.xlsx'))
        pg.set_input_files('#cmp-fileLumi', os.path.join(tmp, 'Luminovo-Sourcing.xlsx'))
        pg.wait_for_timeout(800)
        att = json.load(open(os.path.join(tmp, 'compteurs.json')))
        lu = {k: int(re.sub(r'\D', '', pg.inner_text('#cmp-n' + n) or '0') or 0) for k, n in [('err', 'Err'), ('warn', 'Warn'), ('ok', 'Ok')]}
        print('comparateur : %s (attendu %s)' % (lu, att))
        if lu != att: fautes.append('comparateur à l\'écran : compteurs %s au lieu de %s' % (lu, att))
        for e in err: fautes.append('erreur dans la page : ' + e[:200])
        b.close()

titre('Résultat')
if fautes:
    print('À CORRIGER AVANT DE PUBLIER :'); [print(' - ' + f) for f in fautes]; sys.exit(1)
print('Tout est bon, publication possible.')
