# AFLĀK V11.8 — QA results

## Verified in a headless Chromium companion harness
- The same reference face image is loaded and shown, not an alternative portrait.
- The separate wormhole texture appears first; face zoom begins only once the portal has opened.
- The face advances from a distant depth scale, reaches a stable speaking/listening presence, and travels backward on hide.
- The full exit leaves both face and portal at zero presence; no opaque page overlay is introduced.
- The Canvas 2D fallback was exercised because this test Chromium did not expose WebGL.
- Reference desktop 1458×596, portrait phone 390×844, and landscape 844×390 all rendered without horizontal overflow.
- The companion image was loaded from a data URL in the harness; the portal VFX was also embedded locally for the test.
- JavaScript syntax passed for application, companion, voice, localization, gestures and server files.

## Root causes corrected
- The CSS-only face fallback had a radial mask that went transparent at 14%, masking almost the entire face. It now feathers only the outer silhouette.
- The newly created voice button was receiving two click listeners. One click could enable and immediately disable the assistant, reversing the entrance before the face had time to arrive. It now receives exactly one listener.
- A WebGL renderer with a delayed/failed portrait texture now shows the same source image through the CSS fallback rather than displaying only the portal.

## Voice behavior
- Initial greeting is now only “Welcome to AFLĀK.”; a saved profile name is appended briefly when available.
- Browser TTS rate increased to 1.08. Optional local Kokoro rate increased to 1.12 and voice preset set to `am_michael`.

## Not verified here
- Real WebGL output in browser on the user's Mac; this sandbox Chromium has no WebGL context.
- Physical iPhone Safari, Android Chrome, Windows, Linux and macOS microphone/speaker testing.
- Ollama and Kokoro performance on the user's Mac.
- Phoneme-perfect viseme lip-sync; current mouth movement remains audio-energy/boundary driven.
