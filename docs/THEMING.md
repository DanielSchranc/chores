# Theming — Dark Mode

The app supports a site-wide dark mode built on Tailwind CSS v4 and React Context.

## How it works

| Layer | File | Responsibility |
|---|---|---|
| Tailwind config | `apps/web/styles/app.css` | Enables class-based dark mode via `@custom-variant`; defines `dark-base` and `dark-surface` color tokens |
| Base styles | `apps/web/src/theme.css` | `@layer base` rules for `body`, links, `hr`, and form elements in both themes |
| State management | `apps/web/src/context/ThemeContext.tsx` | Stores `isDark`, toggles `.dark` on `<html>`, persists to `localStorage`, respects OS preference |
| Toggle UI | `apps/web/src/components/ThemeToggle.tsx` | Sun/moon button in the Header; accessible via `aria-label` and `aria-pressed` |
| App root | `apps/web/app/routes/__root.tsx` | `ThemeProvider` wraps the entire tree via the `Providers` component |

## Dark-gray color palette

| Token | Value | Usage |
|---|---|---|
| `dark-base` | `#1a1a1a` | Page background (`body`) |
| `dark-surface` | `#252525` | Cards, modals, header, sidebar |

Use these as any Tailwind color utility: `bg-dark-base`, `text-dark-surface`, etc.

## Using `dark:` variants in components

Add a `dark:` prefixed class alongside the light class:

```tsx
// Background
<div className="bg-white dark:bg-dark-surface">

// Text
<p className="text-gray-900 dark:text-gray-100">

// Border
<div className="border-gray-200 dark:border-gray-700">

// Hover state
<button className="hover:bg-gray-100 dark:hover:bg-gray-700">
```

## Toggle behaviour

- On first load the theme is read from `localStorage` (`"light"` or `"dark"`).
- If nothing is stored, the OS `prefers-color-scheme` setting is used.
- Clicking the moon/sun button in the Header toggles the theme and persists the choice.
- The `.dark` class is applied to `<html>` — all `dark:` variants respond to it automatically.

## Adding dark styles to a new component

1. Write the light styles as normal.
2. Add `dark:` variants for backgrounds, text, and borders.
3. Use `bg-dark-surface` for elevated surfaces (modals, cards) and `bg-dark-base` for page-level backgrounds.

## Updating snapshots after visual changes

If you intentionally change the look of a themed component, regenerate the visual regression snapshots:

```bash
cd apps/web
npx vitest run --update-snapshots src/components/__tests__/snapshots.test.tsx
```
