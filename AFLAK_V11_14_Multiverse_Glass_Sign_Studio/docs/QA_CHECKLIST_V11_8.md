# AFLĀK V11.8 — QA report

## Companion sequence
- Ran the companion renderer in headless Chromium with its actual source portrait, actual wormhole PNG, and project CSS/JS embedded locally.
- Confirmed the portal reaches full opening before the face begins travelling forward.
- Confirmed the face is visible at full presence, retreats back through the event horizon, and the portal remains briefly before disappearing.
- Confirmed the transition reverses from the current progress value instead of resetting to the beginning.
- Confirmed the portrait loads at 820 px source width and remains a single face.
- The Canvas 2D depth fallback was exercised because the test Chromium did not expose WebGL.

## Voice interaction
- Injected the legacy header microphone; cleanup removed it.
- Confirmed exactly one floating voice assistant button exists.
- Confirmed one tap enables the voice session (it no longer immediately toggles itself off).
- Confirmed the spoken first greeting is exactly “Welcome to AFLĀK.” when no profile name is saved.
- Confirmed the session remains active after the greeting and the second tap stops it.
- Confirmed the mocked browser speech turn completed without JavaScript errors.

## Responsive companion viewport checks
- 320×568
- 360×800
- 390×844
- 430×932
- 768×1024
- 1024×768
- 1280×800
- 1458×596 (the supplied desktop reference ratio)
- 1920×1080
- 844×390 (landscape phone)

No horizontal document overflow was detected at those sizes.

## Fallback and reliability corrections
- Corrected the CSS portrait fallback mask; the previous gradient became transparent at 14%, obscuring most of the face.
- Added a direct image fallback while the WebGL portrait texture is delayed or unavailable.
- Kept the presence layer and both canvases transparent so the application is not covered by a black modal/overlay.
- Removed the duplicate click listener that caused a single tap to enable and immediately disable the assistant.
- Increased browser speech rate to 1.08 and optional Kokoro speed to 1.12; the Kokoro voice preset is `am_michael`.

## Local server checks
- `npm start` reported the V11.8 server ready.
- HTTP 200 was returned for `/`, the voice JavaScript, the original companion PNG and the wormhole PNG.
- All six project JavaScript files passed `node --check`.
- The HTML source has no duplicate IDs or missing local script/image references.
- The release ZIP passed `unzip -t`.

## Not verified in this environment
- Browser WebGL on the user's actual Mac GPU. Chromium in this test environment did not provide a WebGL context, so the Canvas 2D fallback was tested instead.
- Physical iPhone Safari, Android Chrome, Windows, Linux and macOS browser/microphone/speaker behavior. Responsive viewport emulation is not a substitute for physical-device testing.
- Actual Kokoro model startup/playback and Ollama conversation on the user's Mac.
- Phoneme-perfect lip-sync. Mouth movement is still audio-energy/speech-boundary reactive, not a full viseme rig.
