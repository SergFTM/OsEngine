"""Signal generator: combines indicators + patterns into BUY/SELL/HOLD signals."""

import numpy as np
from dataclasses import dataclass
from src.analysis.indicators import compute_all
from src.analysis.patterns import summarize_recent


@dataclass
class Signal:
    type: str  # BUY, SELL, HOLD
    confidence: float  # 0-1
    reasons: list[str]
    indicators: dict
    patterns: list[dict]


def generate_signal(candles: list[dict]) -> Signal:
    if len(candles) < 30:
        return Signal("HOLD", 0.0, ["Insufficient data"], {}, [])

    indicators = compute_all(candles)
    patterns = summarize_recent(candles, lookback=5)

    score = 0.0  # positive = bullish, negative = bearish
    reasons: list[str] = []
    last = len(candles) - 1

    # --- RSI ---
    rsi_val = indicators["rsi_14"][last]
    if not np.isnan(rsi_val):
        if rsi_val < 30:
            score += 2.0
            reasons.append(f"RSI oversold ({rsi_val:.1f})")
        elif rsi_val > 70:
            score -= 2.0
            reasons.append(f"RSI overbought ({rsi_val:.1f})")
        elif rsi_val < 45:
            score += 0.5
        elif rsi_val > 55:
            score -= 0.5

    # --- MACD ---
    macd_h = indicators["macd_histogram"][last]
    macd_h_prev = indicators["macd_histogram"][last - 1] if last > 0 else np.nan
    if not np.isnan(macd_h) and not np.isnan(macd_h_prev):
        if macd_h > 0 and macd_h_prev <= 0:
            score += 2.0
            reasons.append("MACD bullish crossover")
        elif macd_h < 0 and macd_h_prev >= 0:
            score -= 2.0
            reasons.append("MACD bearish crossover")
        elif macd_h > macd_h_prev:
            score += 0.5
        else:
            score -= 0.5

    # --- Bollinger Bands ---
    bb_lower = indicators["bb_lower"][last]
    bb_upper = indicators["bb_upper"][last]
    close = candles[last]["close"]
    if not np.isnan(bb_lower) and not np.isnan(bb_upper):
        if close <= bb_lower:
            score += 1.5
            reasons.append("Price at lower Bollinger Band")
        elif close >= bb_upper:
            score -= 1.5
            reasons.append("Price at upper Bollinger Band")

    # --- EMA trend ---
    ema_20 = indicators["ema_20"][last]
    ema_50 = indicators["ema_50"][last]
    if not np.isnan(ema_20) and not np.isnan(ema_50):
        if ema_20 > ema_50:
            score += 1.0
            reasons.append("EMA 20 > EMA 50 (uptrend)")
        else:
            score -= 1.0
            reasons.append("EMA 20 < EMA 50 (downtrend)")

    # --- Stochastic ---
    stoch_k = indicators["stoch_k"][last]
    if not np.isnan(stoch_k):
        if stoch_k < 20:
            score += 1.0
            reasons.append(f"Stochastic oversold ({stoch_k:.1f})")
        elif stoch_k > 80:
            score -= 1.0
            reasons.append(f"Stochastic overbought ({stoch_k:.1f})")

    # --- Patterns ---
    for p in patterns:
        if p["direction"] == "bullish":
            score += p["strength"] * 2
            reasons.append(f"Pattern: {p['name']} (bullish)")
        elif p["direction"] == "bearish":
            score -= p["strength"] * 2
            reasons.append(f"Pattern: {p['name']} (bearish)")

    # Convert score to signal
    max_possible = 10.0
    confidence = min(abs(score) / max_possible, 1.0)

    if score > 1.5:
        signal_type = "BUY"
    elif score < -1.5:
        signal_type = "SELL"
    else:
        signal_type = "HOLD"
        if not reasons:
            reasons.append("No strong signals detected")

    # Serialize indicator snapshot
    ind_snapshot = {}
    for key, arr in indicators.items():
        val = arr[last]
        ind_snapshot[key] = round(float(val), 4) if not np.isnan(val) else None

    return Signal(
        type=signal_type,
        confidence=round(confidence, 3),
        reasons=reasons,
        indicators=ind_snapshot,
        patterns=patterns,
    )
