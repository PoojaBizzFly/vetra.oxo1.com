# Vozango logo: use the same one on the website and in the app

The Login and Sign Up pages are part of the Vozango app at https://vetra.oxo1.com/login and /signup.
That app has its own codebase. Its logo should match the website's header logo exactly.

## Files

All three are served by the website, so the app can link to them directly or copy them:

| File | Use |
| --- | --- |
| `/brand/vozango-mark.svg` | Mark only (same as the favicon) |
| `/brand/vozango-logo-light.svg` | Mark and "Vozango" wordmark, for the light theme (text `#14122f`) |
| `/brand/vozango-logo-dark.svg` | Mark and "Vozango" wordmark, for the dark theme (text `#eeedfc`) |

The exact source is `src/components/ui/Logo.tsx` in this repo (`LogoMark` and `Logo`). In a React app,
copying that component gives a pixel-exact match.

## Header lockup spec

- Mark: 36 × 36 px, corner radius 14 px, shadow `0 10px 15px -3px rgb(79 70 229 / .3)`.
- Gap between mark and wordmark: 10 px.
- Wordmark: "Vozango", Inter Bold (700), 20 px, line height 28 px, letter spacing −0.025em.
- Wordmark colour: `#14122f` in the light theme, `#eeedfc` in the dark theme. The mark is the same in both themes.
- Mark gradient: diagonal `#A78BFA` → `#6366F1` (45%) → `#3B82F6`, with a white top highlight (30% to 0% at half height).

## Swapping by theme

```html
<picture>
  <source srcset="https://vetra.oxo1.com/brand/vozango-logo-dark.svg" media="(prefers-color-scheme: dark)">
  <img src="https://vetra.oxo1.com/brand/vozango-logo-light.svg" alt="Vozango Logo" width="131" height="36">
</picture>
```

If the app has its own theme toggle (as the website does, with the `dark` class on `<html>`), switch the
`src` from that toggle instead of using `prefers-color-scheme`.
