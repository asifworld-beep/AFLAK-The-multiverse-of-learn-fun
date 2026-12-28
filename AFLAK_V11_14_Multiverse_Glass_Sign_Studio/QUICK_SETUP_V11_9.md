# AFLĀK V11.9 — synchronized portal and face

1. Stop an older server with `Control + C`.
2. Extract `AFLAK_V11_9_Synchronized_Portal_Face.zip`.
3. Open Terminal in the extracted project folder.
4. Run `npm start`.
5. Open `http://localhost:4173`.

V11.9 uses one eased progress value for both the wormhole and companion. Portal opacity, face opacity, portal scale and portrait depth are derived from that shared value. The same timeline reverses on exit, so the portal and face zoom out and dissolve together. No separate portal-first or face-later stage remains.

Node.js 18+ is required. WebGL 1.0 is used when available; Canvas 2D / CSS fallbacks use the same shared progression. The single voice control is unchanged.
