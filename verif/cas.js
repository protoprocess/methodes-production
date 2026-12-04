/* Cas de test du Comparateur BOM — verdict attendu pour chaque ligne.
   Données GÉNÉRIQUES (dépôt public, NDA clients) : références catalogue, aucun nom de client, SO fictif.
   Chaque règle tranchée par Jérôme a au moins un cas ici. Ajouter un cas à chaque nouvelle règle.
   v1.0 — 04/12/2026 (JM) */

const L = (refs, mpn, pkg, desc, ipn) => ({ refs, mpn, pkg, desc, ipn: ipn || '', mount: 'SMT', appr: '', note: '' });

module.exports = [
  {
    nom: 'Règles v1.5 — client non strict, colonne « équivalent »',
    strict: false,
    client: [
      ['Repère', 'Qté', 'Valeur', 'Boîtier', 'Fabricant', 'MPN', 'Tension', 'Description', 'équivalent'],
      ['C1, C5', '2', '10uF', '1210', 'KEMET', 'C1210C106K5PAC7800', '50V', 'X5R 10uF/50V 1210', 'Oui'],
      ['C2, C6', '2', '100nF', '0603', 'KEMET', 'C0603C104J5RECAUTO7411', '50V', 'X7R 100nF/50V 0603', 'Oui'],
      ['C7', '1', '10nF', '0603', 'MURATA', 'GRM188R71H103KA01D', '50V', 'X7R 10nF 0603', 'Non'],
      ['C8', '1', '10nF', '0603', 'MURATA', 'GRM188R71H103KA01D', '50V', 'X7R 10nF 0603', ''],
      ['C12', '1', '47uF', '0805', 'MURATA', 'GRM21BR61A476ME15L', '10V', 'X5R 47uF 0805', 'Oui'],
      ['R8', '1', '10k', '0603', 'VISHAY', 'CRCW060310K0FKEA', '', 'RES 10k 1% 0603', 'Oui'],
      ['R3', '1', '10k', '0603', 'VISHAY', 'CRCW060310K0FKEA', '', 'RES 10k 1% 0603', 'Oui'],
      ['D3', '1', '', 'SOD323', 'NEXPERIA', 'BAT54WT', '', 'Schottky', 'Oui'],
      ['U4', '1', '', 'LQFP48', 'ST', 'STM32F103C8T6', '', 'MCU', 'Oui'],
    ],
    lumi: [
      L(['C1', 'C5'], 'C1210C106K5PACTU', '1210', 'Ceramic Capacitor, Multilayer, Ceramic, 50V, 10% +Tol, 10% -Tol, X5R, 15% TC, 10uF, Surface Mount, 1210'),
      L(['C2', 'C6'], 'CC0603JRX7R9BB104', '0603', 'Cap Ceramic 0.1uF 50V X7R 5% Pad SMD 0603 125°C T/R', 'C100N-0603-50V-5P-X7R'),
      L(['C7'], 'CC0603KRX7R9BB103', '0603', 'Cap Ceramic 0.01uF 50V X7R 10% 0603'),
      L(['C8'], 'CC0603KRX7R9BB103', '0603', 'Cap Ceramic 0.01uF 50V X7R 10% 0603'),
      L(['C12'], 'GRM21BR60J107ME15L', '0805', 'Cap Ceramic 100uF 6.3V X5R 20% 0805'),
      L(['R8'], 'RC0805FR-0710KL', '0805', 'RES SMD 10K OHM 1% 1/8W 0805'),
      L(['R3'], 'RC0603FR-0710KL', '0603', 'RES SMD 10K OHM 1% 1/10W 0603'),
      L(['D3'], 'BAT54W', 'SOD323', 'Schottky'),
      L(['U4'], 'GD32F103C8T6', 'LQFP48', 'MCU'),
    ],
    attendu: {
      'C1,C5': 'ok',     // même pièce, seul l'emballage change (7800 / TU)
      'C2,C6': 'warn',   // équivalent accepté, mais version automobile demandée
      'C7': 'err',       // « équivalent : Non »
      'C8': 'warn',      // mêmes caractéristiques, pas de « Oui »
      'C12': 'err',      // valeur et tension ne collent pas
      'R8': 'err',       // boîtier différent
      'R3': 'ok',        // équivalent accepté, mêmes caractéristiques
      'D3': 'warn',      // MPN proche (BAT54W / BAT54WT)
      'U4': 'err',       // autre référence sur un CI
    },
  },
  {
    nom: 'Règles v1.5 — même BOM, client MPN strict',
    strict: true,
    reprendDe: 0,
    attendu: { 'C1,C5': 'ok', 'C2,C6': 'warn', 'C7': 'err', 'C8': 'warn', 'C12': 'err', 'R8': 'err', 'R3': 'warn', 'D3': 'warn', 'U4': 'err' },
  },
  {
    nom: 'Règles v1.6 — décisions du client dans FabStory',
    strict: false,
    so: 'SO2600-001',
    client: [
      ['Repère', 'Qté', 'Valeur', 'Boîtier', 'Fabricant', 'MPN', 'Description'],
      ['FB1', '1', '', '0402', 'MURATA', 'BLM15PD121SN1D', 'Ferrite 120R'],
      ['L5', '1', '1uH', '4020', 'COILCRAFT', 'XGL4020-102MEC', 'XGL4020-102MEC'],
      ['U13, U15', '2', '', 'SOT363', 'DIODES', 'MMDT2222A-7-F', 'MMDT2222A'],
      ['U37', '1', '', 'FBGA96', 'ALLIANCE', 'AS4C256M16D4B-75BIN', 'DDR4'],
      ['U40', '1', '', 'SOT23', 'TI', 'TLV431BCDBZR', 'Shunt ref'],
      ['C17', '1', '4.7uF', '0402', 'SAMSUNG', 'CL05A475MP5NRNC', '4.7uF 10V X5R 0402'],
    ],
    lumi: [
      L(['FB1'], 'CR0402-J/-000GLF', '0402', 'RES 0R 0402'),
      L(['L5'], 'XAL4020-102MEC', '4020', 'Inductor 1uH 4020'),
      L(['U13', 'U15'], 'MMDT4401-7-F', 'SOT363', 'NPN dual'),
      L(['U37'], '', '', ''),
      L(['U40'], 'TLV431BCDBZR', 'SOT23', 'Shunt ref'),
      L(['C17'], 'GRM155R61A475KE15D', '0402', 'Cap 4.7uF 10V X5R 0402'),
    ],
    fabstory: [
      { id: 1, type: 'question_client', repere: 'FB1, L5, U13, U15, J15', cree_le: '2026-12-02T10:00:00', so_canonique: 'SO2600-001', texte_brut: 'Trois lignes incohérentes', choix_reponse: { choix: [{ libelle: 'Seul le PCB change, la nomenclature est bonne' }, { libelle: 'Autre (précisez)' }] } },
      { id: 2, type: 'reponse_client', repond_a: 1, cree_le: '2026-12-02T10:13:00', so_canonique: 'SO2600-001', texte_brut: 'Autre (précisez) — FB1 remplacé par 0 ohm, XAL équivalent du XGL, MMDT4401 ok.' },
      { id: 3, type: 'question_client', repere: 'U37', mpn: 'AS4C256M16D4B-75BIN', cree_le: '2026-11-26T10:00:00', so_canonique: 'SO2600-001', texte_brut: 'MOQ trop élevé', choix_reponse: { choix: [{ libelle: 'Je fournis ce composant' }] } },
      { id: 4, type: 'reponse_client', repond_a: 3, cree_le: '2026-11-27T10:00:00', so_canonique: 'SO2600-001', texte_brut: 'Je fournis ce composant' },
      { id: 5, type: 'question_client', repere: 'U40', cree_le: '2026-11-28T10:00:00', so_canonique: 'SO2600-001', texte_brut: 'Composant à ne pas monter ?', choix_reponse: { choix: [{ libelle: 'Ne pas câbler' }] } },
      { id: 6, type: 'reponse_client', repond_a: 5, cree_le: '2026-11-29T10:00:00', so_canonique: 'SO2600-001', texte_brut: 'Ne pas câbler' },
      { id: 7, type: 'question_client', repere: 'C17', mpn: 'CL05A475MP5NRNC', cree_le: '2026-11-30T10:00:00', so_canonique: 'SO2600-001', texte_brut: 'Rupture', choix_reponse: { vars: { PROPOSITION: 'GRM155R61A475KE15D' }, choix: [] } },
      { id: 8, type: 'question_client', repere: 'C17', cree_le: '2026-10-01T10:00:00', so_canonique: 'SO2500-999', texte_brut: 'Ancien SO, à ignorer', choix_reponse: { choix: [{ libelle: 'Je fournis ce composant' }] } },
      { id: 9, type: 'reponse_client', repond_a: 8, cree_le: '2026-10-02T10:00:00', so_canonique: 'SO2500-999', texte_brut: 'Je fournis ce composant' },
    ],
    attendu: {
      'FB1': 'warn',     // ferrite demandée, 0 Ω chez nous : réponse en texte libre → Erreur passe en À vérifier
      'L5': 'warn',      // texte libre : réponse à lire
      'U13,U15': 'warn', // texte libre : l'Erreur passe en À vérifier
      'U37': 'ok',       // « Je fournis » : verdict automatique
      'U40': 'err',      // « Ne pas câbler » mais pièce prévue chez nous
      'C17': 'warn',     // question encore en attente ; l'entrée d'un autre SO est ignorée
    },
  },
];
