# AFLĀK V11.13 QA report

## Automated checks completed
- All project JavaScript files pass `node --check`.
- Tic-Tac-Toe pure logic tests pass: row/column wins, draws, open board, immediate win, immediate block, board immutability and finished-board handling.
- Language curriculum tests pass: ten target languages, twelve phrases per language, valid categories and populated pronunciation fields.
- HTML parsed with no duplicate IDs and no missing local script/image/style references.
- Language Lab has one Academy tab and one panel; existing yearly resolutions/calendar panels remain in the same application.
- New language content uses the existing interface-language dictionary for phrase meanings, while learner target phrases are protected from auto-translation.
- The new language lesson and game scripts are local assets; they do not direct learners to external learning websites.
- Local server returns 200 for the app, language-learning script, game-logic script, stylesheet and original face/portal assets.

## Feature behavior in code
- Flashcards: reveal, listen, mark known, XP and local known-phrase progress.
- Rift quiz: four-option translation test, answer feedback and next round.
- Phrase Forge: selectable fragments, reorder/remove, answer validation and XP.
- Listen & Speak: device speech synthesis plus optional Web Speech recognition. Recognition availability and processing are browser-dependent; it is not claimed to be fully offline.
- Tic-Tac-Toe: local two-player mode and minimax companion opponent.
- Quasar Reflex: random signal delay, false-start detection, reaction timing and local best record.
- Language practice can open the existing Mission modal with a suggested daily learning goal.

## Not verified in this environment
- Physical iOS Safari, Android Chrome, Windows, Linux and macOS device testing.
- Actual speech output quality depends on installed operating-system voices. Microphone recognition depends on browser/device support and may use a remote vendor service.
- Native speakers/teachers should review the starter translations and romanized reading guides before public educational release.
- A production course needs broader grammar, spaced repetition, level progression and expert-reviewed assessment. This build is an interactive beginner starter.
