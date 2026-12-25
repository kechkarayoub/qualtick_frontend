# Qualitick Frontend

Ce dossier contient le frontend du projet Qualitick. Il regroupe les applications web et mobile ainsi que les fichiers d'aide pour lancer les projets en local.

## Ce que fait l'application

Qualitick est une application de gestion de la qualité. Son frontend web et mobile fournit les interfaces d'accès aux fonctionnalités liées à la qualité : authentification des utilisateurs, tableaux de bord, consultation des informations et statistiques, gestion du profil, préférences, notifications, gestion des droits et accès multilingues. Les détails opérationnels spécifiques — modules qualité, types d'audits, contrôles, indicateurs ou workflows — doivent être définis à partir des écrans métier et de l'API backend.

## Contenu du dossier

- `mobile/` — application React Native pour Android et iOS.
- `web/` — application React.js destinée au navigateur.
- `set up/` — instructions PowerShell, paramètres et ressources utiles pour préparer les environnements locaux.
- `.gitignore` — règles des fichiers ignorés par Git.

## Documentation associée

- [Documentation de l'application mobile](mobile/README.md)
- [Documentation de l'application web](web/README.md)
- [Documentation de l'installation et du lancement](set%20up/README.md)

## Prérequis généraux

- Node.js 18 ou supérieur pour les scripts des applications
- Yarn
- Git
- Android Studio et son SDK pour Android
- Xcode pour iOS sur macOS

## Démarrage rapide

```powershell
# Application web
cd web
yarn install
yarn start

# Application mobile
cd ../mobile
yarn install
yarn start
```

Voir les README spécifiques pour les commandes détaillées, les variables d'environnement et le déploiement.

## Prompt de contexte pour les autres agents IA

```text
Tu travailles sur le frontend du projet Qualitick dans le dossier `c:\Users\PC\Desktop\Qualitick\qualitick_frontend`.

Mission générale : modifier, corriger, tester ou documenter uniquement ce qui est demandé, sans casser les applications web et mobile ni modifier leur comportement métier hors périmètre.

Architecture :
- `web/` est une application React 19 + Create React App + TypeScript destinée au navigateur. Elle utilise CRACO, React Router, TanStack Query, React Hook Form, Yup, Axios, Firebase, i18next et Jest/Testing Library.
- `mobile/` est une application React Native 0.80.1 + React 19 + TypeScript pour Android et iOS. Elle utilise React Navigation, TanStack Query, React Hook Form, Yup, Keychain/EncryptedSharedPreferences, Firebase, i18next et Jest.
- `set up/` contient les instructions locales pour démarrer Android, iOS et le web.

Fonctionnalités principales :
- inscription, connexion, déconnexion, vérification d'e-mail, mot de passe oublié/réinitialisation et connexion sociale ;
- tableau de bord, accueil, profil, paramètres, thème clair/sombre, langue et préférences ;
- permissions et écrans protégés ;
- appels API authentifiés, rafraîchissement des jetons, WebSocket authentifié et notifications FCM ;
- gestion des sessions et stockage de données sensibles ;
- interfaces en français, anglais et arabe, avec prise en compte du RTL.

Règles impératives :
1. Avant toute modification, analyse les changements Git non validés et lis les fichiers concernés avec leurs tests.
2. Préserve les API publiques, les noms de routes, les clés de stockage, les clés i18n et les contrats TypeScript existants.
3. N'ajoute pas de secrets, clés privées, mots de passe ou identifiants de production au code source. Les variables `REACT_APP_*` sont visibles côté client et ne doivent pas contenir de secret privé.
4. Pour les données sensibles mobiles, utilise le stockage sécurisé Keychain/EncryptedSharedPreferences via `react-native-keychain`; ne fais pas de fallback silencieux vers AsyncStorage.
5. Pour la donnée sensible web, comprends que le chiffrement côté client n'est pas une sécurité absolue. Préfère les mécanismes serveur/HttpOnly en production et ne remplace pas les cookies de sécurité sans demande explicite.
6. Les modifications Android/iOS doivent conserver les identifiants, permissions, Firebase et configurations de signature appropriées. Ne remplace pas les signatures de production par les clés de debug.
7. N'utilise pas de configurations ou clés réelles issues des builds générés dans des fichiers sources nouveaux.
8. Corrige les tests ou ajoute des tests pertinents lorsque ton changement affecte un comportement. Ne masque pas une régression en supprimant ou désactivant un test.
9. Utilise les conventions existantes : TypeScript strict pour les nouvelles structures, composants fonctionnels React, hooks, services centralisés et traductions i18n.
10. Chaque nouvelle fonctionnalité ou modification fonctionnelle doit être documentée dans le ou les fichiers `README.md` concernés (web, mobile ou racine, selon le périmètre) ; mets également à jour ce prompt de contexte si l'architecture, les fonctionnalités principales, les règles ou les commandes de travail évoluent.
11. Après chaque modification, vérifie les erreurs VS Code, lance les tests ciblés puis les suites web/mobile disponibles, puis lance les builds utiles si l'environnement le permet.

Commandes utiles depuis la racine :
- web : `cd web && yarn install && yarn start`, `yarn test --watchAll=false --runInBand`, `yarn build`, `yarn lint`
- mobile : `cd mobile && yarn install && yarn env && yarn start`, `yarn test --runInBand`, `yarn lint`, `npx tsc --noEmit`
- Android : `cd mobile && yarn android`
- iOS sur macOS : `cd mobile && yarn ios`

Bonnes pratiques de livraison :
- résume précisément les fichiers modifiés et pourquoi ;
- indique les tests exécutés et les éventuelles limitations d'environnement ;
- ne remplace pas une fonctionnalité existante par une implémentation simplifiée sans expliquer la conséquence ;
- demande une clarification uniquement si une décision peut affecter fortement la sécurité, la navigation, l'API backend ou le comportement utilisateur.
```
