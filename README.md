# 9 — AI Command Center (Tauri Android aarch64)

Single-page HUD frontend for Tauri. No bundler required.

## Layout
```
src/index.html            app (HTML + JS, no external scripts)
src/assets/tailwind.css   precompiled Tailwind (replaces the old CDN script, so it works offline on-device)
tools/build-css.mjs       regenerates tailwind.css (needs the `tailwindcss` v4 package)
```

## Build
1. `npx tauri init` (frontend dist = `../src`, no dev server), or copy `src/` into your existing Tauri `dist/`/`src/`.
2. `npx tauri android init`
3. `npx tauri android build --debug --apk --target aarch64`

## Notes
- Fonts (Inter, Orbitron, JetBrains Mono) load from Google Fonts when online and fall back to system fonts offline. To make them fully offline, download the font files into `src/assets/` and replace the `@import` in `index.html` with `@font-face` rules.
- If you add or rename Tailwind classes, rebuild the CSS: `node tools/build-css.mjs src/index.html src/assets/tailwind.css` (the script's `@import` paths assume `tailwindcss` is at `/opt/npm-tools/node_modules/`; adjust `root` for your install).
- If you set a Tauri CSP, allow `connect-src` for the AI providers you use (OpenAI, Gemini, your OpenRouter or local endpoint) and `style-src`/`font-src` for Google Fonts if you keep them.
- API keys are stored in WebView `localStorage` on the device.
