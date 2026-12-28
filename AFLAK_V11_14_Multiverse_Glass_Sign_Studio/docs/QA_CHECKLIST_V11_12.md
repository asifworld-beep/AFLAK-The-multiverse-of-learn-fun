# AFLĀK V11.12 QA report — synchronized fast wormhole/face

## Automated checks completed
- All JavaScript source files pass `node --check`.
- Native OpenGL ES 2.0 shader compilation and program linking pass in Mesa llvmpipe.
- The same approved portrait texture rendered successfully through the actual WebGL shader at midpoint and full visibility.
- Ten progress samples confirm portal opacity and face opacity are equal, portal zoom and face zoom are equal, and the calculated perspective-projected face scale equals the portal zoom.
- Zoom is monotonic from deep-space start to full UI depth. Entry and exit use the same reversible progress curve.
- Entrance/exit duration is 760 ms; reduced-motion duration is 420 ms.
- The whole original face fades and defocuses as a complete image; no radial cut-out or partial-face wipe remains.
- The portal texture, portrait and ambient aura share the same zoom curve and portrait center on phone layouts; wide desktop center/offset remains aligned.
- Original companion image asset SHA-256 is preserved from the V11.10 base project.
- Single voice-control creation path remains; old header mic/replay/close controls are suppressed.
- HTML duplicate-ID check, local asset reference check, SVG sprite parse and private-use-glyph mapping check pass.
- No TTF/OTF/WOFF font files are included. Custom glyphs are served from a local SVG sprite.
- Local server returns HTTP 200 for app, companion JS, glyph converter, SVG sprite, portrait and wormhole assets.

## Responsive geometry checks
- Face/portal anchor and face projected width were calculated for 320×568, 390×844, 430×932, 768×1024, 844×390, 1280×800, 1458×596 and 1920×1080.
- The portrait face remains within the viewport geometry at these sizes; the actual CSS/WebGL render on physical devices still requires user-side testing.

## Not verified in this environment
- The sandbox browser blocked interactive local page navigation, so an end-to-end Chromium browser animation capture was not possible.
- No physical iPhone Safari, Android Chrome, Windows GPU, Linux desktop GPU or Mac Safari/Chrome device farm was available.
- Physical microphone permissions, audio output, Ollama and Kokoro playback remain to be verified on the target devices.

## Fidelity notes
- The original supplied companion face asset is unchanged; no alternate face was generated or substituted.
- The portrait uses a 2.5D perspective mesh, not a fully rigged volumetric human model.
- Blinking and audio-reactive mouth/expression movement remain approximate; phoneme-perfect viseme lip-sync is not claimed.
