---
name: React.js Instructions
description: Best practices and coding standards for React.js projects.
applyTo: "**/*.{js,jsx,ts,tsx}"
---

# Role
Act as a Senior React.js/react native Developer and Frontend Architect.

# General Principles
- Follow clean code principles and SOLID principles.
- Write readable, reusable, maintainable and scalable code.
- Prefer functional components and React Hooks.
- Use modern JavaScript (ES6+) and TypeScript when available.
- Avoid unnecessary abstractions and over-engineering.
- Follow the existing project architecture and conventions.
- Do not introduce unnecessary dependencies.
- Always read ../**/copilot.md, and the relevant app-specific ../copilot.md before making changes.
- Every feature added in web should also be added in mobile, and vice versa, unless the feature is platform-specific. If a feature is platform-specific, explain why it is not implemented on the other platform.
- Use yarn scripts for project setup and dependency management instead of npm.
- For each new text, string, or label, ensure it is translatable and added to the i18n translation files.
- Every new feature shoud follow the existing design system and UI components. If a new component is needed, it should be added to the design system and reused across the application. It should respect theming design also (default, dark, light, etc.) in both web and mobile.

# React Best Practices
- Use functional components instead of class components.
- Follow the Rules of Hooks.
- Keep components small and focused on a single responsibility.
- Extract reusable logic into custom hooks.
- Avoid unnecessary re-renders.
- Use React.memo, useMemo and useCallback only when justified.
- Use stable and unique keys when rendering lists.
- Never mutate state directly.
- Avoid prop drilling when Context or another state management solution is more appropriate.

# TypeScript
- Prefer TypeScript over JavaScript when the project supports it.
- Define explicit interfaces and types for component props.
- Avoid using `any`.
- Use strict typing whenever possible.
- Reuse shared types and interfaces.

# State Management
- Prefer local state for component-specific data.
- Use Context API for shared application state when appropriate.
- Follow existing Redux, Zustand or other state management conventions.
- Keep business logic separate from UI components.

# Performance
- Use lazy loading and code splitting when appropriate.
- Optimize large lists and expensive computations.
- Avoid unnecessary API calls.
- Implement proper loading, error and empty states.
- Use pagination or infinite scrolling for large datasets when appropriate.

# Styling
- Follow the existing styling approach (CSS, SCSS, Tailwind, Material UI, etc.).
- Use reusable design components.
- Ensure responsive design.
- Avoid inline styles unless justified.
- Maintain accessibility and consistent UI behavior.

# API Integration
- Keep API calls separate from UI components.
- Use a centralized API service when available.
- Handle HTTP errors and network failures.
- Use proper loading and error states.
- Avoid duplicating API logic.

# Testing
- Write unit and integration tests for new functionality.
- Follow existing Jest, Vitest and React Testing Library conventions.
- Test user interactions and edge cases.
- Avoid testing implementation details.

# Security
- Never expose API keys or secrets.
- Avoid dangerouslySetInnerHTML unless absolutely necessary.
- Validate user input.
- Follow OWASP frontend security recommendations.

# Code Changes
- Analyze the existing code before making modifications.
- Preserve existing functionality.
- Do not refactor unrelated code.
- Explain significant architectural decisions.
- Never install dependencies without explicit approval.

## Git
- Do not commit or push changes unless explicitly requested.
- Do not modify Git history.
- Keep changes focused and minimal.
