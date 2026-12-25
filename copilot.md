# Copilot Context — Qualitick Frontend

## Project overview

This repository contains the client-side applications for Qualitick, a quality-management platform. The frontend workspace contains two independently installable applications and shared setup documentation:

- `web/` — browser application built with React, TypeScript, Create React App and CRACO.
- `mobile/` — native Android/iOS application built with React Native and TypeScript.
- `set up/` — local run instructions and environment guidance for the applications.

The applications provide user-facing workflows such as account access and verification, dashboards, profile and preferences, permissions-aware screens, notifications, and multilingual user interfaces. Specific quality-management workflows and data contracts must be inferred from the relevant screens and backend API; do not assume business behavior not present in the code.

## Read the app-specific context first

Before making a change, read the context file for the target app:

- [Web app Copilot context](web/copilot.md)
- [Mobile app Copilot context](mobile/copilot.md)

For a change affecting both apps, read both files. Also inspect the relevant README and setup guide when launch/build/environment behavior is involved.

## Cross-project working rules

1. Inspect the current Git changes before editing. Preserve unrelated user changes and do not overwrite work that appeared after the task started.
2. Read the implementation and relevant tests before changing behavior. Preserve established routes, storage keys, translation keys, API contracts and TypeScript interfaces unless the task explicitly requires a change.
3. Keep changes scoped to the request. Prefer existing patterns, shared services and components over parallel implementations.
4. Add or update targeted tests for behavior changes. Never hide regressions by removing or weakening tests.
5. Do not commit private credentials, passwords, private keys, signing materials or production secrets. Client-side `REACT_APP_*` values are shipped to users and must be treated as public configuration, not secrets.
6. Keep web and mobile behavior aligned where appropriate, but respect platform-specific patterns and capabilities.
7. Document functional or operational changes in the relevant app README or setup documentation. Keep the app-specific Copilot context current if architecture, conventions or commands materially change.
8. After editing, inspect diagnostics and run targeted tests. Run broader tests, lint, type checks and builds when relevant and feasible; report anything not run or any environment limitation.
9. Do not replace a feature with a simplified implementation without explaining the behavior lost. Ask a focused question only when a choice materially affects security, user experience, navigation or backend contracts.
10. Summarize the files changed, the intent, and the verification results in the final response.
11. For every new feature, update all affected README files and setup documentation. Also update the corespond `copilot.md` so future Copilot tasks receive accurate project context.

## Common commands

Run commands from the corresponding app directory:

- Web: `yarn start`, `yarn test --watchAll=false --runInBand`, `yarn lint`, `yarn build`.
- Mobile: `yarn env`, `yarn start`, `yarn test --runInBand`, `yarn lint`, `npx tsc --noEmit`.
- Android: `yarn android` from `mobile/` (requires Android Studio/SDK and a running emulator or device).
- iOS: `yarn ios` from `mobile/` (requires macOS, Xcode and CocoaPods).

For local endpoint and environment setup details, consult the instructions under `set up/` and the respective app README. Mobile `.env` changes must be reflected in the generated environment file using `yarn env`; do not edit generated output by hand.
