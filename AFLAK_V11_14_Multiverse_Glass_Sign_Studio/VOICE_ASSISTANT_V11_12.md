# AFLĀK V11.12 — Same-face expressions and speech motion

- No replacement companion portrait is introduced. The renderer uses only `assets/images/aflak-original-companion.png`.
- The reference image landmarks were measured at the brows (~40/63% x, 59/59.5% y), eyes (~40/62.4% x, 66.7/67.4% y), and mouth (~50.5% x, 91% y). The WebGL shader converts image-top y to flipped texture UV coordinates.
- Blinks remap the eye region to the same portrait's upper-eyelid pixels. Blink timing is ~185 ms with irregular 2.5–5.8 s intervals and occasional double-blinks.
- Expression presets animate eyebrow lift, eye openness and mouth-corner smile movement: calm, listening, thinking, happy, curious, empathy and speaking.
- Kokoro playback uses Web Audio time-domain RMS plus low/mid/high frequency energy to drive mouth opening and rounded-vowel bias.
- Browser SpeechSynthesis uses `onboundary` word events to animate approximate vowel/consonant visemes; a syllable-timed fallback is used where boundary events are absent.
- The same canvas fallback targets the corrected eye and mouth coordinates.

## Accuracy note

This is an expression-enhanced 2.5D portrait, not a full 3D facial rig. The current source portrait has only one neutral expression frame. Eyebrow/eyelid movement is shader/texture remapping, and the mouth is warped with a generated cavity. Kokoro provides audio-energy/formant-based synchronization; browser speech uses word/character timing. True phoneme-perfect synchronization requires aligned phoneme/viseme timestamps from the speech engine and a multi-region facial rig.

First spoken greeting is concise: “Welcome to AFLĀK.” It begins shortly after the 760 ms companion entrance.
