# Voice assistant — V11.9

- One floating AFLĀK button starts/stops the complete voice session.
- Browser `SpeechRecognition` / `webkitSpeechRecognition` is the no-key microphone path where supported. Browser/vendor privacy behavior varies.
- Local one-to-one conversation uses the Node endpoint `/api/assistant`, which calls Ollama on `127.0.0.1:11434` by default. No hosted API key is required for this path.
- Optional Kokoro TTS runs locally at `127.0.0.1:8765/tts`; without it, the browser's speech synthesis is used.
- The welcome asks for the visitor's preferred name on first use and stores it locally on that device. It does not create an authenticated account.
- Navigation commands use the same listening session. Say “open missions”, “open calendar”, “open library”, “open academy”, “open sign language”, “open reading”, “open evolution”, or “stop listening”.
- The companion's mouth reacts to audio amplitude / speech boundaries. It is not phoneme-perfect lip-sync. Precise visemes require a speech provider or phoneme model that supplies time-aligned viseme events.
- Microphone use is opt-in and never starts on page load.


The V11.9 companion uses the reference-matched face and native WebGL 1.0 portal renderer. The visual mouth response is audio-energy driven and is not phoneme-perfect viseme lip-sync.
