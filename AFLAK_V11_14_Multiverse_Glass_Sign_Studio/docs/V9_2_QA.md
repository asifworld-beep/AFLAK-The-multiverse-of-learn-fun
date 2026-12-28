# V9.2 Central Portal QA

## Design change

The guide is positioned at the centre of the viewport. Its event horizon, rings and character share the same central composition; the face is revealed outward from a small aperture in the black-hole core. It no longer rises from the bottom edge or peeks from a screen corner. The spoken reply is a floating subtitle, not a separate card or dialogue window.

## Interaction

- Listen, thinking, speaking and response states are retained.
- The central portal and guide are visible only during an intentional voice interaction or guided response.
- The character dissolves back into the centre of the event horizon when dismissed or when the response ends.
- The full-screen layer remains transparent and click-through. Only replay and dismiss controls accept pointer input.
- No dimmer, modal dialog, scroll lock or focus trap is introduced.
- Reduced-motion preferences disable the portal, character and waveform motion while preserving a visible static state.

## Responsive verification

Chromium responsive emulation was run at 320×640, 360×800, 375×812, 390×844, 412×915, 430×932, 667×375, 844×390, 1024×768, 1280×800, 1440×900 and 1920×1080. The portal centre is aligned to the viewport centre, the floating subtitle stays within viewport bounds and navigation remains clickable. Seven application views were checked at each size.

Voice and microphone tests use simulated browser speech events. Real microphone capture and installed device voice quality still require checking on a physical device and supported browser.
