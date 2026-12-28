# AFLĀK V11.8 — Reference portal and single voice control

1. Stop the old AFLĀK server with `Control + C`.
2. Extract `AFLAK_V11_8_Reference_Portal_Single_Voice.zip` into a new folder.
3. Open Terminal in the extracted folder.
4. Start the app with `npm start`.
5. Open `http://localhost:4173`.

V11.8 keeps the exact companion portrait asset extracted from the screenshot you approved. It adds a dedicated feathered-alpha wormhole VFX layer behind that same face. The portal opens first; the face then moves forward. Hiding the companion reverses the same depth/transparency transition.

There is one floating **Voice assistant** button. The previous header microphone (`voiceCommandBtn` / `.voice-command-btn`), old guide overlay, “Hear again” replay button and dismiss/close button are removed or suppressed. The cleanup also catches older controls inserted later by legacy scripts.

Requirements: Node.js 18+. The companion uses native WebGL 1.0 with Canvas 2D fallback and needs no Three.js CDN. Microphone access is opt-in. Browser speech recognition may use a browser/vendor service.
