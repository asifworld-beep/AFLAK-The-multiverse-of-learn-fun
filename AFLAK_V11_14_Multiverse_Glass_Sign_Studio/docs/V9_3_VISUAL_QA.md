# V9.3.7 Visual QA

## Portal and guide
- Replaced the previous bust with a transparent, head-only faceted portrait. The asset contains no shoulders or torso.
- Added a transparent reference-matched wormhole visual with a dark event horizon, warm gold rim, blue-violet plasma and horizontal light rays.
- Portal artwork is screen-blended and oval-masked so the crop boundary is not visible over the application's cosmic background.
- Face and wormhole enter from the centre and dissolve out together. The subtitle remains text-only; no separate modal or chat panel is opened.
- The guide and visual layers are click-through; the app remains available underneath.

## Responsive matrix
Chromium responsive emulation was checked at:

| Viewport | Width x height | Horizontal overflow |
|---|---:|---|
| Desktop | 1440 x 900 | None |
| Wide desktop | 1920 x 1080 | None |
| Tablet | 1024 x 768 | None |
| Narrow phone | 320 x 640 | None |
| Phone | 360 x 800 | None |
| Phone | 390 x 844 | None |
| Phone | 430 x 932 | None |
| Short landscape | 667 x 375 | None |
| Mobile landscape | 844 x 390 | None |
| Landscape tablet | 1024 x 600 | None |

The document may naturally be taller than a portrait viewport because the app uses vertical scrolling; the companion scene itself stays bounded to the viewport.

## Interaction checks
- Listening state opens the portal and head.
- Responding state changes the guide state, subtitle, head motion and waveform.
- Closing waits for the dissolve to finish before hiding the layer.
- The guide layer does not intercept clicks on underlying navigation.
- Both WebP image assets loaded in the browser.
- `prefers-reduced-motion` disables the portal/face animations.
- JavaScript console error list was empty in the tested runs.

## Limits
The test used Chromium responsive emulation and simulated speech state. It does not replace testing microphone permissions and speech voices on physical Safari, Chrome, Android or iOS devices. The face is a rendered character image with CSS animation, not a rigged real-time 3D model or phoneme-synchronised avatar.

Mobile portrait reply captions are checked above the bottom navigation.
