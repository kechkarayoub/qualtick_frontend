# Copilot Context — Qualitick Web

## Purpose and technology

This directory contains the browser-facing Qualitick application. It is a React 19 and TypeScript application using Create React App through CRACO. It communicates with the backend over HTTP and WebSockets and integrates with Firebase services. It is a client application: anything bundled into the browser, including `REACT_APP_*` values, is visible to users.

Main dependencies and patterns include React Router, TanStack Query, React Hook Form, Yup, Axios, Firebase, i18next, Jest and Testing Library. Check the installed code and package manifest before introducing or assuming a library.

## Code organization

- `src/App.tsx` — application composition and top-level routing/layout.
- `src/pages/` — route-level screens, organized by feature.
- `src/components/` — reusable UI and modal components.
- `src/services/` — API, authentication, storage and external service integrations.
- `src/config/` — app/service configuration.
- `src/contexts/` and `src/hooks/` — shared state and reusable React logic.
- `src/i18n/` — i18next configuration and translation integration.
- `src/types/` and `src/utils/` — TypeScript models and helpers.
- `public/locales/` — public translation resources loaded by i18next HTTP backend.
- `scripts/generate-sw.js` and `public/firebase-messaging-sw.js` — service worker generation/template workflow; inspect the script before editing generated service-worker output.
- `craco.config.js` — CRA overrides; do not eject CRA for routine changes.

## Important behavior and conventions

- Authentication features include account creation/sign-in, e-mail verification and password recovery. Protected pages and permissions rely on existing routing/auth conventions; inspect the relevant route guards and services before changing access behavior.
- API and WebSocket configuration is centralized in the existing config/services. Preserve URL, authentication, error handling and token-refresh behavior when modifying requests.
- Authenticated routes subscribe to profile WebSocket events; profile/settings snapshots must update the `['user', 'profile']` React Query cache (and language state where relevant) so all mounted UI reacts without a page reload. Password-change/reset events log out other connected devices.
- The UI supports English, French and Arabic. Use the established i18next keys/resources rather than hardcoding user-facing strings; maintain Arabic RTL behavior.
- Keep TypeScript strict and follow existing functional component and hook patterns.
- Avoid introducing secrets into browser code. A key included in a frontend build cannot be treated as secret. Client-side encryption does not protect against a compromised browser or XSS; prefer backend-managed secure cookies such as `HttpOnly`, `Secure` and appropriate `SameSite` settings for sensitive sessions.
- Firebase configuration and OAuth client IDs are public client configuration. Never put Firebase service-account credentials, OAuth client secrets or private keys in `.env` or source files.
- `.env` is local configuration and should not be committed. Keep `.env.example` aligned with the variables actually read by the app, tests or build scripts. Restart the dev server after changing CRA environment values.

## Dark mode

- Dark mode must use theme variables for text, background, border and overlay colors. Cover native widgets and third-party popovers/pickers explicitly, and preserve WCAG AA contrast for normal text.

## Useful commands

Run from `web/`:

- Install: `yarn install`
- Develop: `yarn start` (CRACO start script runs the service-worker generation lifecycle)
- Tests: `yarn test --watchAll=false --runInBand`
- Lint: `yarn lint`
- Production build: `yarn build`

The tests use Jest/Testing Library. When changing a service, page or component, run its targeted test first, then the relevant broader suite. For local API and environment details, see [the web README](README.md) and [web local setup instructions](../set%20up/run_web_on_local.txt).

## Before completing a task

Inspect current Git changes and relevant implementation/tests first. Preserve unrelated edits and established route, i18n, storage and API contracts. Add or update tests for functional changes, run applicable checks, and document notable behavior or setup changes in the web README.
