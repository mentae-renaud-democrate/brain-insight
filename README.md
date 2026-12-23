# Brain Insight

Carnet de suivi de l'humeur pour les personnes vivant avec un trouble bipolaire.

- Saisie quotidienne en moins d'une minute : humeur (0–10), sommeil, énergie, anxiété, émotions, déclencheurs, ce qui aide, traitement, idées noires.
- Tendances : ce qui va, ce qui est à travailler, signaux à surveiller.
- Synthèse prête à copier avant un rendez-vous (psychiatre, psychologue, infirmière).
- Analyse IA facultative de la période depuis le dernier rendez-vous (voir Confidentialité).
- Plan de sécurité personnel et numéros d'urgence toujours accessibles (3114, 15, 112).

## Confidentialité

L'app fonctionne entièrement dans le navigateur. Les données restent sur l'appareil, chiffrées (AES-GCM 256, clé dérivée du code d'accès par PBKDF2-SHA256). Brain Insight n'a pas de serveur. Un code oublié rend les données illisibles : utiliser la sauvegarde par fichier.

Seule exception : l'analyse IA. Elle est désactivée par défaut. Si la personne saisit sa propre clé API Claude, donne son accord et appuie sur « Analyser cette période », les journées de la période et ses questions sont envoyées directement du navigateur à l'API d'Anthropic. Le plan de sécurité, les contacts et le code ne partent jamais. La clé est chiffrée avec le reste du carnet et exclue des sauvegardes ; aucune clé ne doit figurer dans ce dépôt.

Brain Insight ne pose pas de diagnostic et ne remplace pas l'avis des soignants.

## Installation

Ouvrir le lien de l'app dans le navigateur du téléphone, puis « Installer l'app » (Android) ou Partager > « Sur l'écran d'accueil » (iPhone).

## Polices

Figtree et Bricolage Grotesque, hébergées dans `fonts/` (licence OFL) : ouvrir l'app ne contacte aucun service tiers.
