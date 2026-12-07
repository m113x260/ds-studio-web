# DS Studio Nintendo — mise à jour GitHub Pages

## Contenu
- Interface Nintendo rétro moderne, portrait/paysage.
- Import local `.nds` et `.zip` (le ZIP doit contenir au moins un `.nds`).
- Bibliothèque locale IndexedDB avec ROMs et jaquettes ajoutées manuellement.
- Commandes intégrées EmulatorJS, raccourcis pause/redémarrage et accès au menu du moteur.
- PWA : manifeste et cache de l'interface.
- Aide AirPlay/Chromecast.

## Mise à jour du dépôt GitHub Pages
1. Décompresser cette archive sur l'iPhone dans Fichiers.
2. Ouvrir le dépôt GitHub `m113x260/ds-studio-web` dans Safari.
3. Remplacer les anciens `index.html`, `style.css`, `app.js`, `manifest.webmanifest`, `sw.js` et le dossier `assets` par ceux de cette archive.
4. Commit les changements sur la branche publiée (habituellement `main`, racine `/`).
5. Attendre la publication Pages, puis recharger le site dans Safari. Si l'ancienne interface reste affichée, vider les données du site ou attendre l'expiration du cache service worker.

## Limites techniques importantes
- Le cœur DS est chargé depuis le CDN EmulatorJS et dépend d'Internet. Le service worker met en cache uniquement l'interface du site, pas l'intégralité du moteur WASM ni les ressources externes : le jeu hors ligne complet n'est donc pas garanti.
- La fonction de sauvegarde/chargement est gérée par le menu EmulatorJS (Save State / Load State, Quick Save / Quick Load) lorsque disponible pour le cœur DS. Les boutons externes sont des raccourcis informatifs, pas une API de sauvegarde inventée.
- Les options de remappage et l'avance rapide sont exposées dans le menu du moteur selon le cœur et sa version. Le sélecteur x1/x2/x4 est un profil visuel et n'impose pas une vitesse au moteur.
- Les jaquettes automatiques nécessitent une base de données/API externe avec identifiants. Cette version propose une jaquette de remplacement et l'ajout manuel d'une image.
- Sur iPhone, AirPlay se lance depuis Centre de contrôle > Recopie de l'écran. Safari iOS ne fournit pas de commande standard pour caster directement le canvas d'un émulateur vers Chromecast. La diffusion dépend du téléviseur, du navigateur et du périphérique.
- Les ROMs sont stockées dans IndexedDB du navigateur. Les limites de stockage Safari, le nettoyage des données et le mode privé peuvent affecter leur conservation.
- Aucun jeu commercial, BIOS ou firmware Nintendo n'est fourni. N'utilisez que les fichiers que vous êtes autorisé à utiliser.

## Moteur
EmulatorJS : https://emulatorjs.org/docs/
Fonctionnalités : https://emulatorjs.org/docs/features/
Options : https://emulatorjs.org/docs/options/
