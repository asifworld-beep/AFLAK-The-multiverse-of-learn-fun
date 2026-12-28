# V8 QA notes

## Viewport matrix checked in Chromium

| Viewport | Use | Horizontal overflow |
|---|---|---|
| 320 × 640 | narrow phone | none observed |
| 360 × 800 | small phone | none observed |
| 375 × 812 | phone | none observed |
| 390 × 844 | common phone | none observed |
| 412 × 915 | large phone | none observed |
| 430 × 932 | large phone | none observed |
| 844 × 390 | landscape phone | none observed |
| 1024 × 768 | tablet / small laptop | none observed |
| 1440 × 900 | desktop | none observed |

## Interaction checks

- Locale selection from the mobile More panel.
- Arabic selection sets `lang="ar-SA"` and `dir="rtl"`; key navigation labels, the home greeting, date labels and book-count labels translate. Date/time formatting follows the selected locale.
- Locale can be switched back to English.
- Gesture settings open without starting the camera.
- Camera is not requested until the Start camera button is pressed.
- The 3D companion opens as a focused dialogue layer on a triggered reply, does not float over page controls, can be dismissed by button or Escape, and returns focus to the invoking control.
- Voice-command matching uses Unicode letters/marks and the selected speech locale; Hindi route matching was simulated and opened Missions; Arabic and Urdu library commands opened Library, and Persian mission commands opened Missions after normalizing ZWNJ characters.
- All main views were checked for horizontal overflow: Home, Evolution, Missions, Reading, Library, Family and Academy; Academy's Learn, Build Lab, Idea Lab and Mind Arena tabs were also checked.
- JavaScript files pass `node --check`.

## Testing boundaries

This environment cannot grant a real camera permission or validate real hand tracking against a physical camera. The MediaPipe model is loaded at runtime from its CDN, so full recognition testing must be done over HTTPS or localhost in a supported browser with a camera and a working internet connection. Speech recognition hardware, microphone permissions, voice quality and actual installed voices also require device testing. A simulated recognition result can test navigation logic but does not prove a specific browser's speech recognition quality.

Viewport checks measure layout overflow and inspect visible screen layouts; they are not a substitute for testing on a physical set of iOS and Android devices, assistive technologies, and real users. Before public release, complete a native-speaker review of every locale and a signing-community-led review before adding any full sign-language feature.


## V8.1 follow-up review

- Rechecked 9 emulated viewport sizes: 320×640, 360×800, 375×812, 390×844, 412×915, 430×932, 844×390, 1024×768 and 1440×900.
- Rechecked 7 primary views and 4 Academy tabs at each size (99 layout combinations); no document-level horizontal overflow was observed. Intentional horizontal filter/category rails remain swipeable within their own containers.
- Arabic RTL switched to `lang=ar-SA`; Hindi voice navigation was simulated and routed to Missions. The gesture dialog opens without requesting camera access.
- The companion dialogue was inspected at 390×844 and 320×640; it now uses a centered focus layer instead of floating above cards and buttons.
- Browser JavaScript syntax checks passed. External requests may fail in this isolated test environment because catalogue/CDN hosts are unreachable. The actual camera and microphone still require a physical device and a supported HTTPS/localhost browser.
- These are Chromium responsive-emulation tests, not physical iOS/Android device certification. Complete real-device checks before a public launch.
