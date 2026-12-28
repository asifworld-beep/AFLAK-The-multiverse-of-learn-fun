# V11.9 synchronized motion QA

## Deterministic animation-state tests
- For progress values 0.00, 0.10, 0.25, 0.50, 0.75, 0.90 and 1.00, portalOpacity equals faceOpacity exactly.
- Portal zoom is strictly increasing from the same deep start point to the same end progress; no delayed activation stage is present.
- The portal zoom curve is computed from the portrait plane scale and perspective depth, normalized to end at 1.00.
- Exit feeds the same progress curve in reverse because `animateTo(0)` tweens the shared `level` back to zero.
- The texture portal, procedural portal, 2D portrait and CSS portrait fallbacks all consume the same synchronized progress/zoom state.
- The aura consumes CSS variables updated from the same frame state; it no longer has a separately timed opacity transition.

## Static checks to run at release
- `node --check assets/js/companion-3d.js`
- `node --check assets/js/voice-conversation.js`
- `npm start` and verify `http://localhost:4173` plus the face/portal assets return 200.

## Hardware caveat
Real GPU frame pacing, device-specific WebGL, physical microphone permissions and audio output must be retested on actual devices. The deterministic tests validate synchronized control values, not every device's rendered frame timing.


## Additional equal-transparency checks
- Canvas 2D portrait `globalAlpha` equals shared face progress (no separate power curve).
- CSS portrait `opacity` equals shared face progress (no separate power curve).
- Portal image layer global alpha uses the same shared portal progress.
- Aura opacity is driven by `--aflak-presence-level`, written from the same frame progress.
