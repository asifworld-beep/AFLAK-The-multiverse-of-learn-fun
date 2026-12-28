# V9.1 In-Screen Presence QA

## Change reviewed

The V9 modal/dialog presence has been replaced by an in-screen, click-through appearance. The character rises through a wormhole layered over the existing universe UI. No backdrop, modal semantics, focus trap, page dimming or scroll lock is used.

## Automated interaction checks

- Presence is hidden when the app first loads.
- `AFLAK_GUIDE.listen()` opens the character in Listening state.
- `AFLAK_GUIDE.say()` updates the subtitle and transitions into Speaking when the speech engine starts.
- The visible close control retracts the character.
- Replay invokes the previous response again.
- Escape dismisses the companion.
- The root overlay is transparent, has `pointer-events:none`, and has no `aria-modal` attribute.
- `body.guide-open` is not set; the page is not scroll-locked by the companion.
- Desktop navigation and the mobile bottom navigation remain clickable while the character is visible.
- Arabic language direction can be applied while the companion is active.
- No JavaScript page errors or console errors were recorded in the test harness.

Speech synthesis and recognition were deterministically mocked for automated checks. The tests validate interaction state transitions, not the actual microphone or voice quality of a physical device.

## Responsive geometry matrix

The active presence was measured at the following sizes. In each case the transcript remains within the viewport and the document has no horizontal overflow. The navigation hit-test also confirms that the companion layer does not intercept taps.

| Viewport | Horizontal overflow | Subtitle within screen | Navigation click-through |
|---|---:|---:|---:|
| 320 × 640 | No | Yes | Yes |
| 360 × 800 | No | Yes | Yes |
| 375 × 812 | No | Yes | Yes |
| 390 × 844 | No | Yes | Yes |
| 412 × 915 | No | Yes | Yes |
| 430 × 932 | No | Yes | Yes |
| 667 × 375 | No | Yes | Yes |
| 844 × 390 | No | Yes | Yes |
| 1024 × 768 | No | Yes | Yes |
| 1280 × 800 | No | Yes | Yes |
| 1440 × 900 | No | Yes | Yes |
| 1920 × 1080 | No | Yes | Yes |

## Application-view matrix

Seven main views were checked at ten responsive sizes (70 view/viewport combinations): Orbit, Evolution, Missions, Reading, Library, Family and Academy. Each view activated successfully without horizontal overflow.

## Visual review assets

- `presence-desktop-preview.png` — desktop presence integrated into the left universe scene while Library remains clear on the right.
- `presence-mobile-preview.png` — compact right-edge presence in phone layout.
- `presence-mobile-speaking.png` — speaking state with a short caption and no separate dialogue window.
- `presence-landscape-preview.png` — short landscape layout.

## Manual device checks still recommended

- Actual microphone permission and recognition on the target Safari / Chrome / Edge version.
- Spoken voice selection and pronunciation for each installed locale.
- Touch interaction and safe-area behavior on physical iPhone and Android devices.
- Reduced-motion preference on the target device.

The face is a transparent 3D illustration with CSS emergence and ambient movement; it is not a rigged realtime model and does not have phoneme-accurate lip-sync.
