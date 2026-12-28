# AFLĀK V11.10 QA checklist

## Passed in this environment
- `node --check` for every project JavaScript file.
- WebGL vertex and fragment shader compile and program link under an OpenGL ES 3.0 / ANGLE context using the production shader source.
- Source portrait SHA-256 matches V11.9; only one portrait is referenced by the companion renderer.
- Corrected measured coordinates in the WebGL shader and Canvas 2D fallback.
- Static call-path checks for Kokoro analyser, SpeechSynthesis word boundaries, sentence fallback visemes, `setExpression`, `setMouth`, and cleanup at the end of speech.
- Local server startup and HTTP 200 for the application and the original portrait/portal assets.
- HTML parse, unique IDs, and local referenced asset existence.

## Not verified here
- The embedded Chromium browser in this environment was blocked by its administrator policy for both local HTTP and `file://` navigation. Therefore an interactive browser screenshot of the new facial animation could not be captured here.
- No physical device microphone or speaker tests were performed on macOS, iOS, Android, Windows, or Linux.
- No phoneme-level timing data is produced by the current Kokoro endpoint; its mouth motion is amplitude/formant-reactive. Browser speech uses word-boundary events with a syllable approximation fallback.
- The face is a 2.5D mesh of the same original portrait, not a volumetric 3D face model.

## Manual device acceptance
- Start the app, enable voice and confirm the same portrait blinks naturally while listening.
- Say a short and long phrase; confirm mouth opening follows Kokoro playback or speech word boundaries.
- Trigger happy/curious/empathy replies and confirm brows and smile change subtly without the face identity changing.
- Test on Safari/macOS, Safari/iOS, Chrome/Android, Chrome/Edge/Windows, and Chromium/Linux.
