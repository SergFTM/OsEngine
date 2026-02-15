"""Candlestick pattern recognition."""

from dataclasses import dataclass


@dataclass
class PatternMatch:
    name: str
    direction: str  # bullish / bearish / neutral
    strength: float  # 0-1
    index: int  # candle index where pattern ends


def _body(c: dict) -> float:
    return abs(c["close"] - c["open"])


def _range(c: dict) -> float:
    return c["high"] - c["low"]


def _is_bullish(c: dict) -> bool:
    return c["close"] > c["open"]


def _upper_shadow(c: dict) -> float:
    return c["high"] - max(c["open"], c["close"])


def _lower_shadow(c: dict) -> float:
    return min(c["open"], c["close"]) - c["low"]


def detect_patterns(candles: list[dict]) -> list[PatternMatch]:
    if len(candles) < 5:
        return []

    patterns: list[PatternMatch] = []

    for i in range(2, len(candles)):
        c = candles[i]
        p = candles[i - 1]
        pp = candles[i - 2]
        r = _range(c)
        if r == 0:
            continue
        body = _body(c)
        body_ratio = body / r

        # Doji
        if body_ratio < 0.1:
            patterns.append(PatternMatch("Doji", "neutral", 0.5, i))

        # Hammer (bullish)
        if _lower_shadow(c) > body * 2 and _upper_shadow(c) < body * 0.5 and not _is_bullish(p):
            patterns.append(PatternMatch("Hammer", "bullish", 0.7, i))

        # Shooting Star (bearish)
        if _upper_shadow(c) > body * 2 and _lower_shadow(c) < body * 0.5 and _is_bullish(p):
            patterns.append(PatternMatch("Shooting Star", "bearish", 0.7, i))

        # Engulfing
        if i >= 1:
            pb = _body(p)
            if pb > 0:
                if _is_bullish(c) and not _is_bullish(p) and body > pb * 1.2:
                    if c["open"] <= p["close"] and c["close"] >= p["open"]:
                        patterns.append(PatternMatch("Bullish Engulfing", "bullish", 0.8, i))
                elif not _is_bullish(c) and _is_bullish(p) and body > pb * 1.2:
                    if c["open"] >= p["close"] and c["close"] <= p["open"]:
                        patterns.append(PatternMatch("Bearish Engulfing", "bearish", 0.8, i))

        # Morning Star (3-candle bullish reversal)
        if i >= 2:
            if (not _is_bullish(pp) and _body(pp) / max(_range(pp), 1e-10) > 0.5
                    and _body(p) / max(_range(p), 1e-10) < 0.3
                    and _is_bullish(c) and _body(c) / max(_range(c), 1e-10) > 0.5):
                patterns.append(PatternMatch("Morning Star", "bullish", 0.85, i))

        # Evening Star (3-candle bearish reversal)
        if i >= 2:
            if (_is_bullish(pp) and _body(pp) / max(_range(pp), 1e-10) > 0.5
                    and _body(p) / max(_range(p), 1e-10) < 0.3
                    and not _is_bullish(c) and _body(c) / max(_range(c), 1e-10) > 0.5):
                patterns.append(PatternMatch("Evening Star", "bearish", 0.85, i))

        # Three White Soldiers
        if i >= 2:
            if (all(_is_bullish(candles[i - j]) for j in range(3))
                    and candles[i - 1]["close"] > candles[i - 2]["close"]
                    and c["close"] > candles[i - 1]["close"]):
                patterns.append(PatternMatch("Three White Soldiers", "bullish", 0.9, i))

        # Three Black Crows
        if i >= 2:
            if (all(not _is_bullish(candles[i - j]) for j in range(3))
                    and candles[i - 1]["close"] < candles[i - 2]["close"]
                    and c["close"] < candles[i - 1]["close"]):
                patterns.append(PatternMatch("Three Black Crows", "bearish", 0.9, i))

    return patterns


def summarize_recent(candles: list[dict], lookback: int = 10) -> list[dict]:
    """Return patterns from the last `lookback` candles as dicts."""
    all_p = detect_patterns(candles)
    cutoff = len(candles) - lookback
    recent = [p for p in all_p if p.index >= cutoff]
    return [
        {"name": p.name, "direction": p.direction, "strength": p.strength, "candleIndex": p.index}
        for p in recent
    ]
