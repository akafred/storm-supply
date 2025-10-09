# 2. Use Minimal Viable Vue 3 Toolchain

**Status:** Accepted

## Context
We need to establish a technical foundation for a small Vue application. Vue 3 is the my employer's standard frontend framework. The project prioritizes rapid iteration on user-facing features using Test-Driven Development practices.

The team values immediate feedback loops and wishes to start development from the end user experience rather than infrastructure concerns. Small application scope means complexity should be deferred until proven necessary.

## Decision
We will use Vue 3 with the minimal viable toolchain:
- **TypeScript** for type safety without Babel overhead
- **Vitest** for unit testing (Vue/Vite team standard)
- **Playwright** for E2E testing (cross-browser, no vendor lock-in)
- **ESLint + Prettier** for consistent code during refactoring cycles
- **Native CSS** (no preprocessors initially)

We will explicitly exclude:
- **Pinia/Vuex** - Vue's reactivity is sufficient for small app state
- **Vue Router** - Single-page scope doesn't justify routing complexity
- **PWA features** - Premature optimization for offline capability
- **JSX** - Template syntax aligns with team Vue experience
- **Experimental tools** (Oxlint, rolldown) - TDD requires stable infrastructure

## Consequences
**Positive:**
- Sub-second test execution enables rapid TDD cycles
- Zero configuration conflicts from competing tools
- Minimal dependency footprint reduces security surface
- Easy onboarding for Vue-experienced developers
- Clear migration path if complexity increases (add Pinia/Router later)

**Negative:**
- Manual browser testing required for PWA features if needed later
- State sharing between components requires prop drilling initially
- No differential loading for legacy browsers (acceptable in 2025)

**Neutral:**
- E2E tests may be overkill for initial scope but provide regression safety
- TypeScript compilation adds minimal overhead offset by type safety benefits