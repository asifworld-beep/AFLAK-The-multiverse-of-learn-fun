# AFLĀK V11.14 QA report

## Automated checks completed
- `npm test`: 21 tests pass (Mind Arena logic, language curriculum, Sign Studio modes, communication actions, navigation links and liquid-glass compatibility rules).
- All app and test JavaScript files pass `node --check`.
- HTML parsed; duplicate IDs: 0; missing local script/style/image references: 0.
- Topbar Sign Studio action and mobile More-menu Sign Studio action are present.
- Exactly one assistant button is dynamically created by `voice-conversation.js`; no static duplicate exists in the HTML.
- Sign Studio exposes Learn ISL, Show a message and Navigate modes.
- Four ISLRTC starter video entries load in the embedded player. Search uses the AI4Bharat dictionary JSON feed on demand; results are validated and displayed in an in-app privacy-enhanced YouTube player.
- Communication messages are shown in large text, optional device speech is available, and message text follows the selected interface language.
- Navigation tiles open Orbit, Goals, Reading, Library, Academy and Evolution.
- Sign practice count is stored locally.
- Local Node server returned HTTP 200 for the app, glass stylesheet, Sign Studio script, original companion and wormhole visual assets.

## Important limitations
- Camera navigation still uses a few generic static hand poses. It is not a full ISL interpreter and must not be presented as one.
- Sign lessons are shown in an in-app player but the video stream and searchable dictionary data require internet access. Video/data attribution is displayed in Sign Studio.
- Full ISL recognition would require Deaf-led expert annotation and modelling of two-hand motion, facial grammar, body position and temporal sequence.
- The browser QA harness blocked local page navigation, so no browser screenshot/visual run was completed in this environment. Device checks on macOS, iOS Safari, Android Chrome, Windows and Linux remain outstanding.
