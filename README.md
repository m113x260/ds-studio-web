DS Studio Web — iPhone 15

Application Web progressive (PWA), interface en français et orientation portrait.
Le moteur Nintendo DS est chargé depuis le CDN officiel d'EmulatorJS (`stable`) avec le cœur `nds`/melonDS.

## Fonctionnalités préparées
- Interface DS Studio premium adaptée au mobile.
- Import local de fichiers `.nds` via le sélecteur iOS.
- Lancement dans EmulatorJS / cœur Nintendo DS.
- Bibliothèque locale avec stockage des fichiers importés dans IndexedDB (selon les limites de stockage de Safari).
- Manifeste PWA et service worker pour mettre en cache l'interface.
- Aucun jeu commercial ou BIOS Nintendo fourni.

## Publication sans Mac depuis iPhone
Le projet doit être publié sur un hébergement HTTPS pour installer la PWA.

### Option simple : GitHub Pages
1. Créez un compte sur https://github.com si nécessaire.
2. Dans Safari, ouvrez https://github.com/new et créez un dépôt public nommé `ds-studio-web`.
3. Décompressez l'archive dans l'app Fichiers de l'iPhone.
4. Dans le dépôt GitHub, utilisez **Add file → Upload files** et sélectionnez les fichiers du dossier (index.html, style.css, app.js, manifest.webmanifest, sw.js et le dossier assets).
5. Validez avec **Commit changes**.
6. Dans **Settings → Pages**, choisissez **Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**.
7. Attendez la publication. L'adresse sera de la forme `https://VOTRE-PSEUDO.github.io/ds-studio-web/`.

### Installation sur iPhone
1. Ouvrez le lien publié dans Safari (pas un navigateur intégré).
2. Touchez **Partager**.
3. Choisissez **Sur l’écran d’accueil** puis **Ajouter**.
4. Lancez DS Studio depuis l'icône créée.

## Limites à connaître
- Le shell de l'application est mis en cache, mais le moteur WASM d'EmulatorJS est téléchargé depuis son CDN et nécessite une connexion lors du premier chargement. Cette configuration ne garantit pas une émulation hors ligne.
- L'émulation DS peut être exigeante sur iPhone. Les performances et la compatibilité dépendent du jeu et de la version iOS/Safari.
- Les fichiers importés sont conservés dans le stockage local IndexedDB du navigateur. La persistance dépend des réglages et de l’espace disponible dans Safari.
- Les sauvegardes de jeu dépendent du stockage géré par le moteur EmulatorJS et des limites de stockage du navigateur.
- Aucun ROM, BIOS propriétaire ou firmware Nintendo n'est fourni. N'utilisez que des copies que vous êtes légalement autorisé à utiliser.

## Moteur et crédits
- EmulatorJS : https://github.com/EmulatorJS/EmulatorJS
- Documentation cœur Nintendo DS : https://www.emulatorjs.com/core/nds.html
- Ce projet est un habillage web indépendant et n'est ni affilié à Nintendo ni approuvé par Nintendo.
