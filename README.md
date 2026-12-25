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

## Contexte Copilot

Les consignes et le contexte de travail pour Copilot sont maintenant maintenus dans des fichiers dédiés :

- [Contexte global du frontend](copilot.md)
- [Contexte de l'application web](web/copilot.md)
- [Contexte de l'application mobile](mobile/copilot.md)
