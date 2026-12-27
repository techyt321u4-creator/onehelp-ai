# ONEHELP — Unified Futuristic AI Web Application

A responsive, bilingual (**English + മലയാളം**) AI web application featuring 8 integrated screens and Firebase Google Authentication.

## Screens
1. **Splash Screen** – Animated ONEHELP emblem & bilingual tagline
2. **Login** – Continue with Google (Firebase Auth v11.6.0 + Demo Mode fallback)
3. **Home** – AI Assistant with bilingual responses & `/api/chat` Bearer token integration
4. **Education (പഠനസഹായം)** – Concept explainer, interactive quiz, and study checklist
5. **Career (ജോലി സഹായം)** – ATS resume summary builder, mock interview coach, and skill roadmap
6. **Technology (ടെക്നിക്കൽ സഹായം)** – Device troubleshooter, AI code & error helper, and password strength checker
7. **Emergency (അടിയന്തര സഹായ വിവരങ്ങൾ)** – India/Kerala helplines (`112`, `108`, `100`, `101`, `1091`, `1098`, `1930`, `1077`), first-aid guide, and SOS alert copier
8. **Profile** – User account, theme switcher (Midnight Obsidian / Arctic Light), and language mode (`EN+ML`, `EN`, `മലയാളം`)

## Setup
1. Paste your Firebase Console config into `firebase-config.js`.
2. Serve the directory with any static server (e.g., `python3 -m http.server 4173`).
