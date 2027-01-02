# Brain Insight

Carnet de suivi de l'humeur pour les personnes vivant avec un trouble bipolaire.

- Saisie quotidienne, une question à la fois, enregistrée au fur et à mesure : humeur (0–10), sommeil, énergie, anxiété, émotions, déclencheurs, ce qui aide, traitement, idées noires.
- Repères personnels : sommeil, humeur et traitement comparés aux habitudes de la personne, calculés sur l'appareil.
- Déclencheurs : ce qui va souvent avec une nuit suivante plus courte ou une humeur différente, sur 90 jours. Seuls les écarts nets sont montrés, sans parler de cause.
- Tendances : ce qui va, ce qui est à travailler, signaux à surveiller.
- Document avec la courbe et synthèse, à imprimer, enregistrer en PDF ou partager avant un rendez-vous (psychiatre, psychologue, infirmière).
- Envoi à un soignant (généraliste, psychiatre, psychologue, infirmier·ère) : nom et email enregistrés dans le carnet, email prêt à son nom, document PDF verrouillé par un code à donner par un autre canal.
- Éclairage facultatif (analyse par IA) de la période depuis le dernier rendez-vous (voir Confidentialité).
- Plan de sécurité personnel et numéros d'urgence toujours accessibles (3114, 15, 112).

## Confidentialité

L'app fonctionne entièrement dans le navigateur. Les données restent sur l'appareil, chiffrées (AES-GCM 256, clé dérivée du code d'accès par PBKDF2-SHA256). Aucun carnet n'est stocké en ligne. Un code oublié rend les données illisibles : utiliser la sauvegarde par fichier.

Seule exception : l'Éclairage, une analyse par IA, sur invitation et après accord. Quand la personne le demande, les journées de la période et ses questions passent par un relais (`supabase/functions/analyse`) puis par l'API d'Anthropic. Le relais n'enregistre et ne journalise aucun contenu ; sa base ne contient que des codes d'invitation hachés et des compteurs. Le plan de sécurité, les contacts et le code d'accès ne partent jamais. La clé API est un secret du relais : elle ne doit jamais figurer dans ce dépôt.

L'envoi à un soignant ne passe par aucun serveur de l'app : `pdf.js` fabrique le PDF sur l'appareil, chiffré en AES-256 avec un code de 16 chiffres propre à chaque soignant, et la personne l'envoie depuis sa propre messagerie. Le message lui-même n'est pas chiffré, il reste donc neutre. La personne peut choisir, soignant par soignant et après avertissement, d'envoyer sans code : la synthèse est alors écrite en clair dans l'email, ou jointe dans un PDF ordinaire. Changer l'adresse annule ce choix. L'app demande de ne jamais mettre le code dans l'email, comme le recommande la [CNIL](https://cnil.fr/fr/securite-securiser-les-echanges-avec-lexterieur).

Brain Insight ne pose pas de diagnostic et ne remplace pas l'avis des soignants.

## Installation

Ouvrir le lien de l'app dans le navigateur du téléphone, puis « Installer l'app » (Android) ou Partager > « Sur l'écran d'accueil » (iPhone). Sur iPhone et iPad, installer avant de créer son code : l'app installée ne reprend pas les données de Safari.

## Polices

Figtree et Bricolage Grotesque, hébergées dans `fonts/` (licence OFL) : ouvrir l'app ne contacte aucun service tiers.

## Relais de l'Éclairage

- Base : `supabase/migrations`. Fonction : `supabase/functions/analyse`, déployée sans vérification JWT (elle vérifie elle-même le code d'invitation).
- Secret à définir : `ANTHROPIC_API_KEY`.
- Invitation : une ligne dans `acces_analyse` avec le SHA-256 d'un code `BI-XXXXX-XXXXX-XXXXX` (lettres et chiffres 2 à 9), puis le lien `…/brain-insight/#invite=CODE`. Pour couper un accès : `actif = false`.
- Durée : `duree_mois = 2` ferme l'invitation deux mois après le premier Éclairage. Vide : pas de limite de temps. Le carnet reste gratuit dans tous les cas.
