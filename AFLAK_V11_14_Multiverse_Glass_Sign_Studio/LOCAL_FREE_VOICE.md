# Free local voice — AFLĀK V11.8

This setup avoids a paid speech API and OpenAI key. It uses local software on your computer.

## 1. Local conversation brain: Ollama

Install Ollama from https://ollama.com/download, open the app, and run:

```bash
ollama pull gemma4:e2b
ollama run gemma4:e2b
```

Keep Ollama running. The AFLĀK server uses `OLLAMA_BASE_URL=http://127.0.0.1:11434` and model `gemma4:e2b` from `.env`.

## 2. Natural local speech: Kokoro

In the AFLĀK project folder:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r voice-service/requirements.txt
python3 voice-service/tts_server.py
```

Keep this service running in a second terminal. AFLĀK calls `/api/tts`; the Node server forwards to the local Kokoro service. If it is not available, the browser system voice is used instead.

Windows activation differs:

```powershell
.venv\Scripts\Activate.ps1
```

## 3. Microphone

The bundled no-key fallback uses browser speech recognition (`SpeechRecognition` or `webkitSpeechRecognition`) where available. Recognition can be handled by a browser/vendor cloud service; it is not guaranteed fully offline. A fully local microphone path needs an additional local speech-to-text server such as Whisper.cpp. That integration is not bundled in this package.

## 4. What remains approximate

- The face is a single screenshot-matched portrait asset rendered on a subdivided mesh with perspective, vertex displacement and a shader reveal/dissolve. It is a stylized 2.5D presentation, not a fully rigged volumetric face model.
- Blinking and eyebrow movement are shader-based sampling effects. Mouth movement follows output-audio level or browser speech boundary events; this is not phoneme-perfect lip-sync.
- For truly realistic facial performance, use a custom rigged 3D head with blend shapes and time-aligned visemes from the chosen speech engine.
