# V9 QA Notes

## JavaScript syntax

- `node --check assets/js/app.js` — passed.
- `node --check assets/js/companion.js` — passed.
- `node --check assets/js/localization.js` — passed.
- `node --check assets/js/gesture-controls.js` — passed.

## Browser interaction checks

Using Chromium with deterministic mock SpeechRecognition and SpeechSynthesis:

- Guide is hidden at initial load.
- Transparent avatar asset loads at 1000 px native width.
- `AFLAK_GUIDE.listen()` opens the guide in Listening state.
- `AFLAK_GUIDE.say()` transitions through Thinking to Speaking and Response Ready.
- Tapping the microphone returns a deterministic `open missions` phrase; Missions becomes active and the guide responds.
- Replay control invokes a new spoken response.
- Close button hides the portal, unlocks the page and returns focus to the microphone control.
- No JavaScript page errors or console errors recorded.

## Tested responsive viewports

| Viewport | Guide card within viewport | Horizontal overflow |
|---|---:|---:|
| 320 × 640 | Yes | No |
| 360 × 800 | Yes | No |
| 375 × 812 | Yes | No |
| 390 × 844 | Yes | No |
| 412 × 915 | Yes | No |
| 430 × 932 | Yes | No |
| 667 × 375 | Yes | No |
| 844 × 390 | Yes | No |
| 1024 × 768 | Yes | No |
| 1440 × 900 | Yes | No |
| 1920 × 1080 | Yes | No |

## Important limits

- These checks use Chromium responsive emulation, not physical iPhone / Android hardware.
- Speech recognition and speech synthesis are mocked for deterministic automated tests. Real microphone permission, recognition accuracy, available voice quality and language pronunciation need device/browser testing.
- The face is a static transparent 3D image with CSS movement and a voice waveform. It is not a fully rigged real-time 3D character and does not have phoneme-accurate lip sync.
- The app's spoken responses are guided/navigation replies, not free-form AI conversation.

## Additional product-view matrix

The seven main views (Orbit, Evolution, Missions, Reading, Library, Family and Academy) were switched programmatically at seven responsive sizes (320×640, 360×800, 390×844, 430×932, 844×390, 1024×768 and 1440×900): **49 view/viewport combinations**. Each combination reported no horizontal overflow and the requested view became active.

The guide card, scene, copy block and actions were measured at eleven sizes. Portrait and landscape layouts kept the complete card inside the viewport; scene and response copy remained in separate grid areas. The generated desktop and mobile previews are included in this folder.

A local server smoke test (`node server.js`) served the home document and the WebP avatar asset successfully (HTTP 200). Browser navigation to localhost was restricted by the test environment, so automated interaction tests used an inline copy of the same project source with deterministic API mocks.
