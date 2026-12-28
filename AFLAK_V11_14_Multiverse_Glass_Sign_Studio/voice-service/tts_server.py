"""Optional offline Kokoro TTS service for AFLĀK V11.4.
Run with: python3 voice-service/tts_server.py
The first run downloads the model/voice weights. No API key is used.
"""
from __future__ import annotations
import io
import os
from typing import Literal
import numpy as np
import soundfile as sf
from fastapi import FastAPI, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel, Field
from kokoro import KPipeline

app = FastAPI(title="AFLĀK Local Voice")
_pipeline: KPipeline | None = None

class TTSRequest(BaseModel):
    text: str = Field(min_length=1, max_length=3600)
    voice: Literal["af_heart", "af_bella", "af_sarah", "am_michael", "am_adam"] = "af_heart"

@app.on_event("startup")
def load_model() -> None:
    global _pipeline
    # 'a' selects American English. Other language pipelines can be added later.
    _pipeline = KPipeline(lang_code="a")

@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ready" if _pipeline is not None else "loading", "engine": "Kokoro-82M"}

@app.post("/tts")
def synthesize(payload: TTSRequest) -> Response:
    if _pipeline is None:
        raise HTTPException(status_code=503, detail="Voice model is loading")
    try:
        chunks: list[np.ndarray] = []
        for _graphemes, _phonemes, audio in _pipeline(payload.text, voice=payload.voice, speed=1.12):
            if hasattr(audio, "detach"):
                audio = audio.detach().cpu().numpy()
            chunks.append(np.asarray(audio, dtype=np.float32).reshape(-1))
        if not chunks:
            raise ValueError("No audio generated")
        waveform = np.concatenate(chunks)
        output = io.BytesIO()
        sf.write(output, waveform, 24000, format="WAV", subtype="PCM_16")
        return Response(content=output.getvalue(), media_type="audio/wav", headers={"Cache-Control": "no-store"})
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Kokoro synthesis failed: {type(exc).__name__}") from exc

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=int(os.getenv("KOKORO_PORT", "8765")))
