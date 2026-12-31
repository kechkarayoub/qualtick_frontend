# Application web Qualitick

Ce dossier contient l'application web React.js de Qualitick. Elle est exécutée dans le navigateur et communique avec les services backend et les services Firebase utilisés par la plateforme.

## Ce que fait l'application web

L'application web React offre l'accès navigateur à Qualitick. Elle comprend les parcours d'inscription, de connexion, de récupération de mot de passe et de vérification d'e-mail, puis les pages protégées pour le tableau de bord, le profil, les paramètres et la gestion des permissions. Elle constitue l'interface web des processus de gestion de la qualité, avec un tableau de bord, une gestion des droits, une expérience multilingue et des notifications.

## Synchronisation entre appareils

Les pages authentifiées maintiennent une connexion WebSocket au canal du profil. Les modifications de profil et de paramètres reçues depuis un autre navigateur ou l'application mobile sont immédiatement fusionnées dans l'état utilisateur partagé; la langue et le thème réagissent également à cet état. La synchronisation nécessite une connexion WebSocket active. Après un changement ou une réinitialisation de mot de passe, le backend révoque les anciens jetons et les autres sessions connectées sont automatiquement déconnectées.

## Contenu du dossier

- `public/` — fichiers statiques servis tels quels : HTML, manifest PWA, robots, icônes et traductions publiques.
- `src/App.tsx` — composition principale de l'application.
- `src/index.tsx` — point d'entrée React du navigateur.
- `src/assets/` — images, logos et autres ressources locales.
- `src/components/` — composants d'interface réutilisables.
- `src/pages/` — écrans ou pages organisées par fonctionnalité.
- `src/config/` — configuration de l'application et des services.
- `src/contexts/` — contextes React pour l'état partagé.
- `src/hooks/` — hooks personnalisés.
- `src/i18n/` — traductions et configuration i18n.
- `src/services/` — appels API, authentification et intégrations externes.
- `src/types/` — modèles et types TypeScript.
- `src/utils/` — fonctions utilitaires.
- `src/tests/` — données ou utilitaires de test.
- `src/__mocks__/` — mocks Jest.
- `scripts/generate-sw.js` — génération du service worker pour la PWA.
- `build/` — sortie générée par la compilation de production.
- `craco.config.js` — configuration CRACO de Create React App.
- `package.json` — dépendances et scripts de l'application.

## Technologies principales

- React 19 et Create React App
- TypeScript
- React Router
- TanStack Query
- React Hook Form et Yup
- Axios
- Firebase
- i18next
- CRACO
- Jest et Testing Library

## Installation

Prérequis : Node.js 18 ou supérieur et Yarn.

```powershell
cd web
yarn install
```

## Démarrage et compilation

```powershell
# Serveur de développement
yarn start

# Tests
yarn test

# Vérification du lint
yarn lint

# Compilation de production
yarn build
```

Le serveur de développement ouvre généralement l'application sur `http://localhost:3000`. Les commandes `start` et `build` exécutent aussi la génération du service worker.

## Configuration

Les paramètres de projet sont fournis par les variables d'environnement. `scripts/generate-sw.js` lit le `.env` et génère le service worker public depuis son modèle avant le démarrage ou la compilation; ne modifiez pas le fichier généré pour y stocker des secrets.

Le chiffrement côté navigateur avec une clé embarquée dans le bundle ne protège pas les jetons contre du JavaScript malveillant ou une faille XSS. Pour une protection renforcée, privilégiez des cookies `HttpOnly`, `Secure` et `SameSite` gérés par le backend.

Pour le lancement en local, consulter [run_web_on_local.txt](../set%20up/run_web_on_local.txt).

### Connexion sociale Facebook et Apple

Les connexions web utilisent Firebase Authentication avec fenêtres popup. Activez Facebook et Apple dans Firebase Authentication, configurez leurs paramètres OAuth et domaines autorisés, puis renseignez `REACT_APP_ENABLE_FACEBOOK_LOGIN=true` / `REACT_APP_ENABLE_APPLE_LOGIN=true` ainsi que les identifiants client correspondants dans `.env`. Le projet Firebase doit correspondre à celui configuré dans le frontend; les audiences Apple et Facebook doivent aussi être autorisées par le backend. Facebook transmet `access_token`; Apple et Google transmettent `id_token`.

Ces valeurs `REACT_APP_*` sont publiques et intégrées au bundle. Ne placez jamais `FACEBOOK_APP_SECRET` ou une clé privée Apple dans le frontend; conservez-les côté backend.

## Mode sombre

L'application prend en charge les thèmes clair, sombre et système lorsqu'il est disponible. Les contrôles, listes, menus, modales, sélecteurs, calendriers et messages utilisent les variables de thème centralisées afin que le texte reste lisible sur son fond. Les couleurs principales sont vérifiées avec un seuil de contraste AA pour les contenus normaux.

## Documentation associée

- [README principal](../README.md)
- [Documentation de l'application mobile](../mobile/README.md)
- [Instructions d'installation](../set%20up/README.md)
