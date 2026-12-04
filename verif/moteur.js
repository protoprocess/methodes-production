/* Test du moteur du Comparateur BOM : rejoue les cas de cas.js et compare aux verdicts attendus.
   Lit le moteur directement dans ../methodes/index.html (bloc « const CMP_CORE = … })(); »).
   Usage : node verif/moteur.js            → code de sortie 0 si tout est conforme, 1 sinon
           node verif/moteur.js --xlsx DIR → écrit aussi les fichiers du 1er cas (BOM client + export Luminovo) pour le test navigateur
   v1.0 — 04/12/2026 (JM) */
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'methodes', 'index.html'), 'utf8');
const m = /^const CMP_CORE = [\s\S]*?^\}\)\(\);/m.exec(html);
if (!m) { console.error('Moteur du comparateur introuvable dans methodes/index.html'); process.exit(1); }
const CMP_CORE = new Function(m[0] + '\nreturn CMP_CORE;')();
const cas = require('./cas.js');

let ko = 0;
cas.forEach((c, i) => {
  const base = c.reprendDe != null ? cas[c.reprendDe] : c;
  const p = CMP_CORE.readClient(base.client);
  const lumi = base.lumi.map((l, idx) => Object.assign({ idx }, l));
  const res = CMP_CORE.compare(p.rows, lumi, p.notes, { strict: !!c.strict });
  if (c.fabstory) CMP_CORE.applyFabstory(res, c.fabstory, c.so || '');
  const vu = {}; res.forEach(r => { vu[r.refs.join(',')] = r; });
  const fautes = [];
  Object.entries(c.attendu).forEach(([refs, att]) => {
    const r = vu[refs];
    if (!r) fautes.push(refs + ' : ligne absente du résultat');
    else if (r.verdict !== att) fautes.push(refs + ' : ' + r.verdict + ' au lieu de ' + att + ' — ' + [...r.err, ...r.warn, ...r.ok].join(' / ').slice(0, 160));
  });
  console.log((fautes.length ? 'ÉCHEC ' : 'ok    ') + c.nom + ' (' + Object.keys(c.attendu).length + ' lignes)');
  fautes.forEach(f => console.log('       ' + f));
  ko += fautes.length;
});

const ix = process.argv.indexOf('--xlsx');
if (ix > 0) {
  const X = require('xlsx'), dir = process.argv[ix + 1], c = cas[0];
  const lumiAoa = [['Designator', 'Qty', 'Approved internal part number', 'MPN', 'Package', 'Mounting', 'Description']]
    .concat(c.lumi.map(l => [l.refs.join(', '), l.refs.length, l.ipn, l.mpn, l.pkg, l.mount, l.desc]));
  let wb = X.utils.book_new(); X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(c.client), 'BOM'); X.writeFile(wb, path.join(dir, 'bom-client.xlsx'));
  wb = X.utils.book_new(); X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(lumiAoa), 'Achats'); X.writeFile(wb, path.join(dir, 'Luminovo-Sourcing.xlsx'));
  const att = Object.values(c.attendu);
  fs.writeFileSync(path.join(dir, 'compteurs.json'), JSON.stringify({ err: att.filter(v => v === 'err').length, warn: att.filter(v => v === 'warn').length, ok: att.filter(v => v === 'ok').length }));
}
process.exit(ko ? 1 : 0);
