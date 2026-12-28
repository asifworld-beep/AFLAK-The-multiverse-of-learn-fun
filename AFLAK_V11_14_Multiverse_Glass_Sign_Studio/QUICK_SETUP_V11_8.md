# AFLĀK V11.8 — Quick setup

1. Stop an older server with `Control + C`.
2. Extract `AFLAK_V11_8_Portal_First_Companion.zip`.
3. Open a terminal in the extracted folder.
4. Create local config: `cp .env.example .env`.
5. Start: `npm start`.
6. Open `http://localhost:4173`.

The welcome is short: “Welcome to AFLĀK.” The wormhole opens first; just as the face begins moving forward, the greeting starts. Tap the same single voice button again to stop; the face retreats, dissolves, then the portal closes.

Node.js 18+ is required. Optional local AI: install Ollama and run `ollama pull gemma4:e2b`. Optional natural local speech: follow `LOCAL_FREE_VOICE.md` for Kokoro. Browser recognition support varies by browser; Chrome/Edge support is generally better than Safari. Microphone access from a phone over Wi-Fi needs HTTPS.
