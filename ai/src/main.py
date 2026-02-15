"""FastAPI server — AI analysis, signals, and chat for OsEngine."""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from src.config import settings
from src.data.client import get_candles, get_servers, get_securities, get_portfolio
from src.analysis.indicators import compute_all
from src.analysis.patterns import summarize_recent
from src.signals.generator import generate_signal
from src.chat.assistant import chat, chat_without_api_key
import numpy as np

app = FastAPI(title="OsEngine AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Models ---

class AnalyzeRequest(BaseModel):
    server_id: str
    security_name: str
    time_frame: str = "1h"
    count: int = 200


class ChatRequest(BaseModel):
    messages: list[dict]
    server_id: str | None = None


class ChatResponse(BaseModel):
    reply: str


# --- Routes ---

@app.get("/health")
async def health():
    return {"status": "ok", "service": "ai"}


@app.get("/servers")
async def list_servers():
    servers = await get_servers()
    return {"servers": servers}


@app.get("/securities/{server_id}")
async def list_securities(server_id: str):
    secs = await get_securities(server_id)
    return {"securities": secs}


@app.post("/analyze")
async def analyze(req: AnalyzeRequest):
    candles = await get_candles(req.server_id, req.security_name, req.time_frame, req.count)
    if not candles:
        raise HTTPException(400, "No candle data available")

    signal = generate_signal(candles)

    return {
        "security": req.security_name,
        "timeFrame": req.time_frame,
        "signal": {
            "type": signal.type,
            "confidence": signal.confidence,
            "reasons": signal.reasons,
        },
        "indicators": signal.indicators,
        "patterns": signal.patterns,
        "lastPrice": candles[-1]["close"],
        "candleCount": len(candles),
    }


@app.post("/indicators")
async def indicators(req: AnalyzeRequest):
    candles = await get_candles(req.server_id, req.security_name, req.time_frame, req.count)
    if not candles:
        raise HTTPException(400, "No candle data available")

    ind = compute_all(candles)
    # Return last N values as lists for charting
    n = min(50, len(candles))
    result = {}
    for key, arr in ind.items():
        vals = arr[-n:].tolist()
        result[key] = [round(v, 6) if not np.isnan(v) else None for v in vals]

    return {
        "security": req.security_name,
        "timeFrame": req.time_frame,
        "count": n,
        "indicators": result,
    }


@app.post("/patterns")
async def patterns(req: AnalyzeRequest):
    candles = await get_candles(req.server_id, req.security_name, req.time_frame, req.count)
    if not candles:
        raise HTTPException(400, "No candle data available")

    pats = summarize_recent(candles, lookback=20)
    return {
        "security": req.security_name,
        "timeFrame": req.time_frame,
        "patterns": pats,
    }


@app.post("/chat", response_model=ChatResponse)
async def chat_endpoint(req: ChatRequest):
    if settings.anthropic_api_key and settings.anthropic_api_key != "your-api-key-here":
        reply = await chat(req.messages, req.server_id)
    else:
        reply = await chat_without_api_key(req.messages, req.server_id)
    return ChatResponse(reply=reply)


@app.get("/portfolio/{server_id}")
async def portfolio(server_id: str):
    data = await get_portfolio(server_id)
    return data


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("src.main:app", host="0.0.0.0", port=settings.ai_port, reload=True)
