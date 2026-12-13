# 9 — AI Command Center (Tauri Android aarch64)

Single-page HUD frontend for Tauri. No bundler required.

## Layout
```
src/index.html            app (HTML + JS, no external scripts)
src/assets/tailwind.css   precompiled Tailwind (replaces the old CDN script, so it works offline on-device)
build-css.mjs             regenerates tailwind.css (needs the `tailwindcss` v4 package)
```

## Build
1. `npx tauri init` (frontend dist = `../src`, no dev server), or copy `src/` into your existing Tauri `dist/`/`src/`.
2. `npx tauri android init`
3. `npx tauri android build --debug --apk --target aarch64`

## Android releases
Configure these GitHub Actions repository secrets before pushing a version tag:

- `ANDROID_KEYSTORE_BASE64`: Base64-encoded release keystore.
- `ANDROID_KEYSTORE_PASSWORD`: Keystore password.
- `ANDROID_KEY_ALIAS`: Signing key alias.
- `ANDROID_KEY_PASSWORD`: Signing key password.

Keep the keystore and passwords private and back them up securely; releases signed with the same key can update one another. Then push a version tag such as `v0.1.2` to build and verify a release-mode aarch64 APK. The workflow attaches `nine-command-center-aarch64.apk` to the matching GitHub Release and also uploads it as a workflow artifact. Builds from branches and manual runs continue to produce debug APK artifacts.

## Voice input and chat
Use the **Talk to 9** tab for a conversation. On Android WebViews without the Web Speech API, voice transcription uses OpenAI Whisper and requires an OpenAI API key, network access, and microphone permission. Voice audio is sent to OpenAI for transcription; typed chat remains available without it.

On first launch, the app offers microphone permission setup. You must tap **Allow microphone** to trigger Android's permission prompt; **Skip for now** dismisses setup, and it can be reopened under **Settings → Permissions & setup**. API keys are optional provider credentials, not Android permissions.
Add provider credentials in **Settings → API Keys**; key fields are masked and values are stored on-device. Chat requests use the provider selected in the workspace: Gemini, Claude, OpenAI, Grok, DeepSeek, NVIDIA, OpenRouter, or Ollama. Ollama defaults to `http://127.0.0.1:11434/v1`; set a reachable endpoint and model for your device.

## Notes
- Fonts (Inter, Orbitron, JetBrains Mono) load from Google Fonts when online and fall back to system fonts offline. To make them fully offline, download the font files into `src/assets/` and replace the `@import` in `index.html` with `@font-face` rules.
- If you add or rename Tailwind classes, rebuild the CSS with `npm install` followed by `node build-css.mjs src/index.html src/assets/tailwind.css`.
- If you set a Tauri CSP, allow `connect-src` for the AI providers you use (OpenAI, Gemini, your OpenRouter or local endpoint) and `style-src`/`font-src` for Google Fonts if you keep them.
- API keys are stored in WebView `localStorage` on the device.
