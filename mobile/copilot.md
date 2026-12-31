# Copilot Context — Qualitick Mobile

## Purpose and technology

This directory contains the native Qualitick applications for Android and iOS. The app uses React Native 0.80.1, React 19 and TypeScript. It uses React Navigation, TanStack Query, React Hook Form, Yup, Axios, Firebase React Native modules, Google Sign-In, i18next, `react-native-config`, and `react-native-keychain`. Confirm implementation and installed versions before changing or adding dependencies.

## Code organization

- `App.tsx` and `index.tsx` — app root and native entry point.
- `src/navigation/` — navigators and route definitions.
- `src/screens/` — screens grouped by feature.
- `src/components/` — reusable native UI.
- `src/services/` — API, authentication, environment, secure storage and integrations.
- `src/config/` — centralized app configuration.
- `src/contexts/`, `src/hooks/` — shared state and reusable logic.
- `src/i18n/` — translation configuration and language integration.
- `src/shared/`, `src/types/`, `src/utils/`, `src/styles/` — shared models, helpers and presentation.
- `android/` and `ios/` — native projects, platform settings and build configuration.
- `assets/` — app icons, splash resources and other local assets.
- `scripts/generate-env.ts` — generates `src/env.generated.ts` from `.env`; generated output must not be edited manually.
- `scripts/i18n-sync.ts` — translation synchronization helper; inspect its behavior before changing translation workflows.
- `patches/` — maintained local dependency patches; avoid removing or bypassing them without understanding why they exist.

## Important behavior and conventions

- Authentication includes sign-in, registration, verification and recovery flows. Preserve navigation and auth/session contracts when working on these screens.
- Backend requests and WebSocket configuration are centralized in services/config. Maintain the current API contract, token handling, refresh/error behavior and platform-specific network configuration.
- The authenticated root subscribes to profile WebSocket events; profile/settings snapshots must update the `['user', 'profile']` React Query cache and relevant contexts so mounted screens react without a manual reload. Password-change/reset events log out other connected devices; re-evaluate native RTL layout behavior for remote language changes.
- The interface supports English, French and Arabic. Use the existing i18next translation resources; retain right-to-left behavior for Arabic.
- Prefer existing functional component, hook, service and strict TypeScript patterns. Preserve platform-specific behavior and accessibility.
- Use `react-native-keychain` for sensitive credentials/tokens according to existing service behavior. Do not add an insecure fallback that writes sensitive values in plaintext to AsyncStorage.
- Client environment values are embedded in the app and are not private. Never add private keys, passwords, signing secrets or production credentials to `.env`, generated TypeScript or source control.
- Preserve Android package IDs, iOS bundle IDs, permissions, Firebase configuration and signing setup. Never replace release signing with debug signing or casually swap platform Firebase files.
- `.env` is local configuration. Keep `.env.example` in sync with variables the app actually reads, and run `yarn env` after environment changes. Do not hand-edit `src/env.generated.ts`.
- Use `ThemeContext.colors` for every screen/modal/picker/list text and surface. Do not add fixed white or dark text/background combinations in components; apply resolved native picker themes and keep AA text contrast.

## Useful commands

Run from `mobile/`:

- Install: `yarn install`
- Generate environment file: `yarn env`
- Start Metro: `yarn start`
- Tests: `yarn test --runInBand`
- Lint: `yarn lint`
- Type check: `npx tsc --noEmit`
- Android: `yarn android` (requires Android Studio/SDK and a running emulator or device)
- iOS: `yarn ios` (requires macOS, Xcode and CocoaPods)

For local endpoints and device/emulator setup, see [the mobile README](README.md), [Android local setup](../set%20up/run_android_on_local.txt) and [iOS local setup](../set%20up/run_ios_on_local.txt).

## Before completing a task

Inspect current Git changes, the relevant implementation and tests before editing. Preserve unrelated user work, public interfaces, route names, storage keys and translation keys. Add/update targeted tests for functional changes, run applicable checks, and document notable user-facing, native or setup behavior in the mobile README.
