# Brain Insight

Carnet de suivi de l'humeur pour les personnes vivant avec un trouble bipolaire.

- Saisie quotidienne en moins d'une minute : humeur (0–10), sommeil, énergie, anxiété, émotions, déclencheurs, ce qui aide, traitement, idées noires.
- Tendances : ce qui va, ce qui est à travailler, signaux à surveiller.
- Synthèse prête à copier avant un rendez-vous (psychiatre, psychologue, infirmière).
- Éclairage facultatif (analyse par IA) de la période depuis le dernier rendez-vous (voir Confidentialité).
- Plan de sécurité personnel et numéros d'urgence toujours accessibles (3114, 15, 112).

## Confidentialité

L'app fonctionne entièrement dans le navigateur. Les données restent sur l'appareil, chiffrées (AES-GCM 256, clé dérivée du code d'accès par PBKDF2-SHA256). Aucun carnet n'est stocké en ligne. Un code oublié rend les données illisibles : utiliser la sauvegarde par fichier.

Seule exception : l'Éclairage, une analyse par IA, sur invitation et après accord. Quand la personne le demande, les journées de la période et ses questions passent par un relais (`supabase/functions/analyse`) puis par l'API d'Anthropic. Le relais n'enregistre et ne journalise aucun contenu ; sa base ne contient que des codes d'invitation hachés et des compteurs. Le plan de sécurité, les contacts et le code d'accès ne partent jamais. La clé API est un secret du relais : elle ne doit jamais figurer dans ce dépôt.

Brain Insight ne pose pas de diagnostic et ne remplace pas l'avis des soignants.

## Installation

Ouvrir le lien de l'app dans le navigateur du téléphone, puis « Installer l'app » (Android) ou Partager > « Sur l'écran d'accueil » (iPhone).

## Relais de l'Éclairage

- Base : `supabase/migrations`. Fonction : `supabase/functions/analyse`, déployée sans vérification JWT (elle vérifie elle-même le code d'invitation).
- Secret à définir : `ANTHROPIC_API_KEY`.
- Invitation : une ligne dans `acces_analyse` avec le SHA-256 d'un code `BI-XXXXX-XXXXX-XXXXX` (lettres et chiffres 2 à 9), puis le lien `…/brain-insight/#invite=CODE`. Pour couper un accès : `actif = false`.
