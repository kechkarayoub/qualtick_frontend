# Installation et lancement en local

Ce dossier rassemble les instructions pratiques pour démarrer les applications Qualitick sur le poste de développement. Il contient aussi les ressources nécessaires à certaines configurations Firebase.

## Rôle de ce dossier dans l'application

Ce dossier n'est pas une application exécutable : il aide à installer, configurer et lancer les applications web et mobile Qualitick. Ses guides couvrent les démarrages locaux sur Android, iOS et navigateur, ainsi que quelques informations de préparation iOS pour la production et de configuration Firebase.

## Contenu du dossier

- `run_android_on_local.txt` — procédure PowerShell pour lancer l'application mobile sur Android.
- `run_ios_on_local.txt` — procédure pour lancer l'application mobile sur iOS en environnement macOS.
- `run_ios_on_prod.txt` — procédures liées à la préparation ou au lancement iOS dans un environnement de production.
- `run_web_on_local.txt` — procédure pour installer et lancer l'application web en local.
- `Firebase/` — documents et informations de configuration Firebase pour les plateformes concernées.

## Prérequis

- Git, Node.js 18 ou supérieur et Yarn.
- Backend Qualitick démarré séparément pour les fonctions connectées. Les exemples utilisent l'API sur le port `8080` et le WebSocket sur `9000` ; adaptez les fichiers `.env` si votre backend utilise d'autres adresses.
- Pour Android sous Windows : JDK 17+, Android Studio, Android SDK/Platform-Tools et un émulateur ou appareil Android.
- Pour iOS : un Mac avec Xcode, Ruby/Bundler et CocoaPods, selon les versions de `mobile/Gemfile`.
- Valeurs de configuration Firebase/OAuth de développement si vous testez ces intégrations. Ne copiez pas de secrets serveur dans les variables client `REACT_APP_*`.

## Ordre conseillé : Web, puis Mobile

Démarrez d'abord le backend selon sa propre documentation, puis suivez le guide web. Gardez le backend lancé pendant que vous démarrez le mobile.

## 1. Démarrer le web

```powershell
Set-Location .\web
yarn install
# Créer web/.env depuis l'exemple uniquement s'il n'existe pas déjà.
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
yarn start
```

Ouvrez `http://localhost:3000`. Détails, configuration backend et dépannage : [run_web_on_local.txt](run_web_on_local.txt).

## 2. Démarrer Mobile sur Android (Windows)

```powershell
Set-Location ..\mobile
yarn install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
# Modifier mobile/.env : émulateur Android = 10.0.2.2 pour joindre le PC.
yarn env
```

Dans un premier terminal mobile, démarrez Metro :

```powershell
yarn start
```

Dans un deuxième terminal, depuis `mobile`, lancez l'application :

```powershell
yarn android
```

Détails des prérequis, de `.env` et du dépannage : [run_android_on_local.txt](run_android_on_local.txt). Si PowerShell est déjà dans `mobile`, ne répétez pas `Set-Location ..\mobile`.

## 3. Démarrer Mobile sur iOS (macOS seulement)

La compilation iOS est impossible sous Windows. Sur un Mac, installez les dépendances puis les Pods :

```bash
cd mobile
yarn install
bundle install
cd ios && bundle exec pod install && cd ..
```

Dans un terminal, démarrez Metro avec `yarn start`; dans un second terminal `mobile`, lancez `yarn ios`. Voir [run_ios_on_local.txt](run_ios_on_local.txt). Les notes de publication sont séparées dans [run_ios_on_prod.txt](run_ios_on_prod.txt).

## Documentation associée

- [README principal](../README.md)
- [Documentation de l'application web](../web/README.md)
- [Documentation de l'application mobile](../mobile/README.md)
