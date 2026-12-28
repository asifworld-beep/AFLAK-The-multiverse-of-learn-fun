# AFLĀK V11.9 — synchronized wormhole and companion

- The wormhole and the approved humanoid face now start appearing at the same instant.
- Both use the same eased presence progress, opacity envelope, and projected-depth zoom curve.
- Portal texture, procedural portal fallback, portrait mesh, 2D portrait fallback, CSS fallback, dust and ambient aura are driven by the same timeline.
- The portal zoom curve is derived from the face mesh's perspective projection, so the two elements move through depth together rather than using unrelated scales.
- The exact same curve reverses on exit: portal and face zoom out and dissolve together.
- Reversing mid-transition starts from the current progress without a visual jump.
- Added a deterministic visual-state debug hook for synchronization tests.
- Retained the existing single voice button and concise “Welcome to AFLĀK” greeting.

## V11.10 — Expressive companion
- Kept the exact same approved companion face; no alternate portrait assets.
- Recalibrated eye, brow and mouth landmarks against the 820×700 source image.
- Added expression presets, smooth eyebrow changes, blinking and smile-corner movement.
- Added Kokoro audio-envelope/formant mouth control and approximate SpeechSynthesis word-boundary visemes.
- Fixed a shared-uniform precision mismatch found by OpenGL ES shader link testing.

## V11.11 — Video-matched fast depth entrance
- Entrance and exit were 860 ms (460 ms with reduced motion).
- The exact approved face and wormhole started together at depth; no portal-only intro and no circular face wipe.
- Portal and portrait shared one easing/progress value, one projected zoom curve, and the same global opacity value.
- The complete face began defocused and sharpened as it moved toward the UI; exit reversed the same curve.
- The existing expressive face, one voice button, calendar, resolutions and localization features remained intact.

## V11.12 — synchronized video timing and shared anchor
- Tuned the combined portal/face travel to 760 ms (420 ms reduced-motion) to match the uploaded motion reference more closely.
- Both start, zoom, blur-resolve and fade at the same instant; the full face stays visible as one image throughout the fade.
- Portrait anchor is centered; desktop-wide anchor remains tuned to the wide layout.
- Greeting starts just after the entrance completes.
- Converted the original custom multiverse glyphs from a font to an SVG symbol sprite; no font binaries are included.


## V11.13 — Language Lab & Mind Arena expansion
- Added an in-platform Language Lab with ten target languages, beginner phrases, flashcards, multiple-choice translation rounds, phrase building, speech playback and optional microphone practice.
- Added local XP, known-phrase progress, daily practice and lesson counts.
- Added a learning-mission bridge into the existing yearly resolution and mission system.
- Added local AI Tic-Tac-Toe and Quasar Reflex games to Mind Arena; retained 2048 and the chess knight trainer.
- All learner content and games run inside AFLĀK; lesson practice does not send users to external websites.


## V11.14 — Multiverse Glass + Sign Studio
- Introduced a shared cross-platform liquid-glass button system with restrained cyan/violet refraction, translucent surfaces, fine edge highlights, active/hover feedback and reduced-motion support.
- Applied the glass system to primary/secondary/quiet buttons, navigation, tabs, calendar, language practice, games, reader and inputs.
- Reduced prominent explanatory copy and shortened several common action labels.
- Rebuilt Sign Language Academy panel as an in-app ISL lesson player, search, local practice tracker, translated visual message board for non-speaking users, and navigation panel.
- Added a one-tap Sign Studio entry in desktop and mobile More navigation; camera hand shortcuts open only from Sign Studio or the More menu.
- Retained camera hand shortcuts but clearly identified them as generic navigation poses, not full ISL interpretation.
- Yearly resolutions, missions, calendar, companion, language learning and Mind Arena remain in the same app.
