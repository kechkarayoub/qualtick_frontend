# Application mobile Qualitick

Ce dossier contient l'application native React Native de Qualitick pour Android et iOS. Elle fournit les écrans d'authentification, la navigation, les fonctionnalités principales de l'application et les services de communication avec le backend.

## Ce que fait l'application mobile

L'application mobile React Native permet aux utilisateurs d'accéder à Qualitick depuis Android et iOS. Elle fournit les parcours d'inscription et de connexion, le tableau de bord, le profil, les paramètres, les préférences de langue et de thème, les notifications et les accès autorisés selon les droits utilisateur. Elle sert d'interface mobile aux fonctionnalités de gestion de la qualité exposées par le backend.

## Synchronisation entre appareils

Quand la connexion WebSocket est active, les changements de profil et de paramètres effectués sur un autre appareil sont appliqués à l'état utilisateur partagé, sans rechargement manuel. Les changements de langue sont aussi appliqués au contexte i18n; un changement vers ou depuis l'arabe peut nécessiter un redémarrage natif pour que toute la disposition RTL soit recalculée. Un changement ou une réinitialisation de mot de passe révoque les anciens jetons côté backend et déconnecte les autres sessions connectées.

## Contenu du dossier

- `App.tsx` — composant racine de l'application.
- `index.tsx` — point d'entrée React Native.
- `android/` — projet natif Android, configuration Gradle et fichiers de build.
- `ios/` — projet natif iOS, configuration Xcode et fichiers CocoaPods.
- `assets/` — icônes, ressources de démarrage et autres médias.
- `patches/` — corrections locales appliquées aux dépendances.
- `scripts/` — génération des environnements, des traductions et des autres fichiers générés.
- `src/components/` — composants d'interface réutilisables.
- `src/config/` — configuration de l'application.
- `src/contexts/` — contextes React pour l'état global, notamment le thème.
- `src/hooks/` — hooks personnalisés.
- `src/i18n/` — fichiers et configuration des traductions.
- `src/navigation/` — navigateurs et routes de l'application.
- `src/screens/` — écrans regroupés par fonctionnalité.
- `src/services/` — appels API, authentification et stockage sécurisé.
- `src/shared/` — types, composants ou utilitaires utilisés dans plusieurs modules.
- `src/styles/` — styles, thèmes et ressources visuelles.
- `src/types/` — définitions TypeScript globales.
- `src/utils/` — fonctions utilitaires.

## Technologies principales

- React Native 0.80.1 et React 19
- TypeScript
- React Navigation
- TanStack Query
- React Hook Form et Yup
- React Native Keychain
- Firebase et Google Sign-In
- i18next
- Jest

## Installation

Prérequis : Node.js 18 ou supérieur, Yarn, Android Studio/SDK ou Xcode sur macOS.

```powershell
cd mobile
yarn install
```

## Lancer l'application

Android :

```powershell
yarn start
yarn android
```

iOS sur macOS :

```powershell
yarn start
yarn ios
```

La commande mobile exécute aussi `scripts/generate-env.ts` afin de générer la configuration d'environnement avant le lancement.

## Notes de sécurité et de publication

- Les jetons sensibles utilisent Keychain; si Keychain est indisponible, l'opération échoue au lieu d'écrire ces données en clair dans AsyncStorage.
- Les valeurs `REACT_APP_*` intégrées à une application cliente ne sont pas des secrets. Ne placez aucune clé privée dans `.env`.
- Les identifiants Android/iOS du dépôt correspondent à la configuration Firebase de développement. Avant une publication, configurez l'identifiant de bundle/package et les fichiers Firebase fournis pour l'environnement de production.
- Pour signer Android, créez localement `mobile/android/keystore.properties` avec `storeFile`, `storePassword`, `keyAlias` et `keyPassword`; ce fichier et le keystore sont ignorés par Git. Sans cette configuration, la variante release n'est pas signée pour le store.
- Pour iOS, ouvrez le workspace généré par `pod install`, sélectionnez une équipe de signature et configurez le profil de provisionnement de production.

## Connexion sociale

Les parcours natifs Facebook et Apple utilisent des jetons vérifiés par le backend : Facebook envoie `access_token`; Apple et Google envoient `id_token`. Configurez d'abord Facebook et Apple dans les portails développeur correspondants et autorisez leurs identifiants d'audience dans le backend.

- Facebook : renseignez `REACT_APP_FACEBOOK_APP_ID` et `REACT_APP_FACEBOOK_CLIENT_TOKEN` dans le `.env` mobile (valeurs publiques SDK uniquement), et activez `REACT_APP_ENABLE_FACEBOOK_LOGIN=true`. L'identifiant d'application doit être identique à `FACEBOOK_APP_ID` côté backend. Le manifeste Android, le schéma URL iOS et le rappel d'URL AppDelegate sont configurés dans le projet natif.
- Apple iOS : activez Sign In with Apple pour l'App ID correspondant, sélectionnez une équipe de signature Xcode et vérifiez que l'identifiant client Apple est autorisé par `APPLE_SIGN_IN_CLIENT_IDS` côté backend.
- Apple Android : définissez `REACT_APP_APPLE_SIGN_IN_ANDROID_CLIENT_ID` sur le Service ID Apple et `REACT_APP_APPLE_REDIRECT_URI` sur l'URL HTTPS de retour déclarée pour ce Service ID. La redirection doit correspondre exactement à celle enregistrée chez Apple.
- Activez chaque fournisseur avec son indicateur `REACT_APP_ENABLE_*_LOGIN`; les boutons restent cachés lorsque la configuration nécessaire à la plateforme manque.
- N'ajoutez jamais `FACEBOOK_APP_SECRET` dans l'application mobile ou son `.env`; il est réservé au backend.

Après toute modification d'environnement native, reconstruisez l'application; un rechargement Metro ne met pas à jour les valeurs natives compilées.

## Vérification

```powershell
yarn test
yarn lint
npx tsc --noEmit
```

Pour le lancement Android détaillé, consulter [les instructions locales](../set%20up/run_android_on_local.txt). Pour iOS, voir [run_ios_on_local.txt](../set%20up/run_ios_on_local.txt).

## Documentation associée

- [README principal](../README.md)
- [Documentation de l'application web](../web/README.md)
- [Instructions d'installation](../set%20up/README.md)

## Mode sombre

L'application prend en charge les thèmes clair, sombre et système lorsqu'il est disponible. Les écrans, modales, sélecteurs de langue/fuseau horaire, champs de date, listes et boutons utilisent les palettes centrales `ThemeContext`. Les variantes sombre utilisent des fonds bleutés contrastés et des textes clairs, avec des couleurs de statut adaptées.
