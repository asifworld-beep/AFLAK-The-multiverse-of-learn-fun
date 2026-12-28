# AFLĀK V11.14 — Multiverse Glass & Sign Studio

AFLĀK remains a resolution and personal-growth product: people create yearly resolutions, break them into missions and actions, and review progress through the calendar. V11.14 refines the interface with a shared liquid-glass system and adds Sign Studio without replacing that core.

## Language Lab

- Ten target languages: Spanish, French, Hindi, Telugu, Urdu, Arabic, Bengali, Tamil, Japanese and Persian.
- Twelve locally bundled beginner phrases per language, grouped into First Contact, Everyday Life, Find Your Way and Kind Words.
- Word cards with meaning reveal, device speech playback, known-phrase tracking and local XP.
- Translation Rift multiple-choice rounds.
- Phrase Forge word-order activity.
- Listen & Speak with device speech synthesis and optional browser speech recognition.
- Local learning progress, daily practice count and a bridge into the existing yearly resolution system.
- No external language-learning websites are used by the new Language Lab.

See `docs/LANGUAGE_LAB_V11_13.md` for scope, privacy and limitations.

## Mind Arena

- Tic-Tac-Toe with a minimax companion opponent or two-player same-device mode.
- Quasar Reflex, a timed reaction game with a saved local best.
- Existing 2048 and chess knight trainer remain available.

## Product features retained

- Yearly resolutions remain the product's central commitment.
- Mission Control retains daily, weekly, monthly, quarterly and yearly planning.
- The Study / Work / Project / Personal calendar is retained.
- Reading, Library, Academy, Family, Evolution, Ideas and accessibility areas remain in the existing product.
- The exact original companion face and synchronized wormhole animation from V11.12 are retained.
- The single Voice assistant button and the custom AFLĀK geometric icon system remain.

## Privacy and device behavior

- Language lessons, XP, known phrases, games and local best scores are stored in browser local storage on the current device.
- Speech playback uses voices installed on the user's device; voice availability and quality vary by OS/browser.
- Optional speech recognition uses the Web Speech API where available. Browser recognition may rely on a browser/vendor service, so it is not claimed to be fully offline.
- The new games and language modules do not require an API key or extra npm packages.

## Run locally

Requirements: Node.js 18 or newer.

```bash
npm start
```

Run the built-in automated checks with `npm test`.

Open `http://localhost:4173`. Keep Terminal open while using AFLĀK.

For optional free local conversation and natural speech, see `LOCAL_FREE_VOICE.md` for Ollama and Kokoro setup.

## Validation and limitations

V11.14 JavaScript syntax, 21 automated tests, duplicate HTML IDs, local static asset references, localization keys, Sign Studio modes and local server routes were checked. Physical iPhone, Android, Windows, Linux and macOS device testing is still outstanding. Native-language educators should review the beginner translations and reading guides before public educational release.

The Language Lab is an interactive beginner starter curriculum, not a complete CEFR-aligned course or certified language assessment. Speaking practice is an attempt-and-feedback feature, not phoneme-accurate pronunciation scoring.

## V11.14 — Multiverse Glass & Sign Studio

- Shared glass controls across navigation, buttons, tabs, calendar, learning panels, games, reader and the single voice button.
- Shorter interface copy and a direct Sign Studio entry in desktop and mobile navigation.
- In-app ISL learning player, searchable sign dictionary, saved practice marks, visual communication board and direct app navigation tiles.
- Camera poses are generic navigation shortcuts only, not full ISL interpretation.

See `DESIGN_SYSTEM_V11_14.md`, `SIGN_STUDIO_V11_14.md` and `docs/QA_CHECKLIST_V11_14.md`.
