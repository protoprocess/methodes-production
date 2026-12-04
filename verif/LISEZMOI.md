# Vérification de MYCenter Prep avant mise en ligne

À lancer avant chaque publication de `methodes/index.html` :

    cd verif && npm install   (la première fois)
    cd .. && python3 verif/verifier.py

Elle contrôle :
1. la syntaxe de chaque bloc de code de la page ;
2. le moteur du Comparateur BOM, rejoué sur les cas de `cas.js` (verdict attendu pour chaque ligne) ;
3. la page dans un navigateur : les 5 onglets s'ouvrent sans erreur, et le comparateur affiche les bons compteurs.

Si un point échoue, on ne publie pas.

Chaque nouvelle règle du comparateur décidée par Jérôme ajoute un cas dans `cas.js`.
Données génériques uniquement (dépôt public) : références catalogue, aucun nom de client, SO fictif.
