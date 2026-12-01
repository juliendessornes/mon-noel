# Mon Noël

Compte à rebours de Noël et organisateur de Secret Santa, en français. Partagez
le lien sur Facebook, WhatsApp, par e-mail ou avec le menu de partage du
téléphone. Le site est une application web installable (PWA) et peut fonctionner
hors ligne après son premier chargement.

## Déploiement gratuit sur Netlify

1. Connectez-vous à Netlify avec GitHub.
2. Choisissez **Add new site → Import an existing project**.
3. Sélectionnez le dépôt `juliendessornes/mon-noel` et la branche `main`.
4. Laissez la commande de build vide et utilisez `.` comme dossier de publication.
5. Netlify publie le site sous une adresse `*.netlify.app`.

La configuration `netlify.toml` est déjà incluse. Une fois l’adresse Netlify
choisie, mettez à jour l’URL canonique et le sitemap pour le référencement.

## Utilisation

- **Web** : ouvrez l’adresse publique Netlify ou GitHub Pages.
- **Android** : ouvrez le site HTTPS dans Chrome, puis choisissez
  **⋮ → Installer l’application**.
- **iPhone/iPad** : ouvrez le site HTTPS dans Safari, puis choisissez
  **Partager → Sur l’écran d’accueil**.
- **Windows sans hébergement** : lancez `Lancer-Mon-Noel.ps1` dans PowerShell.

Une connexion HTTPS publique est requise pour installer la PWA sur téléphone.
Les noms et le tirage sont conservés dans le stockage local du navigateur et ne
sont pas synchronisés entre appareils. Consultez [la politique de
confidentialité](privacy.html).

## Téléchargement Windows

Téléchargez [`Mon-Noel.zip`](Mon-Noel.zip), extrayez-le, puis lancez
`powershell -ExecutionPolicy Bypass -File .\Lancer-Mon-Noel.ps1`.
