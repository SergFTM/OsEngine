"""Technical indicators: RSI, MACD, Bollinger Bands, EMA, SMA, ATR, Stochastic."""

import numpy as np


def sma(closes: np.ndarray, period: int) -> np.ndarray:
    out = np.full_like(closes, np.nan)
    for i in range(period - 1, len(closes)):
        out[i] = closes[i - period + 1 : i + 1].mean()
    return out


def ema(closes: np.ndarray, period: int) -> np.ndarray:
    out = np.full_like(closes, np.nan)
    k = 2.0 / (period + 1)
    out[period - 1] = closes[:period].mean()
    for i in range(period, len(closes)):
        out[i] = closes[i] * k + out[i - 1] * (1 - k)
    return out


def rsi(closes: np.ndarray, period: int = 14) -> np.ndarray:
    deltas = np.diff(closes)
    gains = np.where(deltas > 0, deltas, 0.0)
    losses = np.where(deltas < 0, -deltas, 0.0)

    out = np.full(len(closes), np.nan)
    if len(deltas) < period:
        return out

    avg_gain = gains[:period].mean()
    avg_loss = losses[:period].mean()

    for i in range(period, len(deltas)):
        avg_gain = (avg_gain * (period - 1) + gains[i]) / period
        avg_loss = (avg_loss * (period - 1) + losses[i]) / period
        if avg_loss == 0:
            out[i + 1] = 100.0
        else:
            rs = avg_gain / avg_loss
            out[i + 1] = 100.0 - 100.0 / (1.0 + rs)

    if avg_loss == 0:
        out[period] = 100.0
    else:
        out[period] = 100.0 - 100.0 / (1.0 + gains[:period].mean() / losses[:period].mean())

    return out


def macd(
    closes: np.ndarray,
    fast: int = 12,
    slow: int = 26,
    signal_period: int = 9,
) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    ema_fast = ema(closes, fast)
    ema_slow = ema(closes, slow)
    macd_line = ema_fast - ema_slow
    signal_line = ema(macd_line, signal_period)
    histogram = macd_line - signal_line
    return macd_line, signal_line, histogram


def bollinger_bands(
    closes: np.ndarray, period: int = 20, std_dev: float = 2.0
) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    middle = sma(closes, period)
    std = np.full_like(closes, np.nan)
    for i in range(period - 1, len(closes)):
        std[i] = closes[i - period + 1 : i + 1].std()
    upper = middle + std_dev * std
    lower = middle - std_dev * std
    return upper, middle, lower


def atr(
    highs: np.ndarray, lows: np.ndarray, closes: np.ndarray, period: int = 14
) -> np.ndarray:
    tr = np.maximum(
        highs[1:] - lows[1:],
        np.maximum(
            np.abs(highs[1:] - closes[:-1]),
            np.abs(lows[1:] - closes[:-1]),
        ),
    )
    out = np.full(len(closes), np.nan)
    if len(tr) < period:
        return out
    out[period] = tr[:period].mean()
    for i in range(period, len(tr)):
        out[i + 1] = (out[i] * (period - 1) + tr[i]) / period
    return out


def stochastic(
    highs: np.ndarray,
    lows: np.ndarray,
    closes: np.ndarray,
    k_period: int = 14,
    d_period: int = 3,
) -> tuple[np.ndarray, np.ndarray]:
    k = np.full(len(closes), np.nan)
    for i in range(k_period - 1, len(closes)):
        h = highs[i - k_period + 1 : i + 1].max()
        l = lows[i - k_period + 1 : i + 1].min()
        if h == l:
            k[i] = 50.0
        else:
            k[i] = 100.0 * (closes[i] - l) / (h - l)
    d = sma(k, d_period)
    return k, d


def compute_all(candles: list[dict]) -> dict:
    """Compute all indicators from a candle list. Returns dict of named arrays."""
    if len(candles) < 30:
        return {}

    closes = np.array([c["close"] for c in candles], dtype=float)
    highs = np.array([c["high"] for c in candles], dtype=float)
    lows = np.array([c["low"] for c in candles], dtype=float)

    rsi_14 = rsi(closes, 14)
    macd_line, macd_signal, macd_hist = macd(closes)
    bb_upper, bb_middle, bb_lower = bollinger_bands(closes)
    atr_14 = atr(highs, lows, closes, 14)
    stoch_k, stoch_d = stochastic(highs, lows, closes)
    ema_20 = ema(closes, 20)
    ema_50 = ema(closes, 50)
    sma_200 = sma(closes, min(200, len(closes)))

    return {
        "rsi_14": rsi_14,
        "macd_line": macd_line,
        "macd_signal": macd_signal,
        "macd_histogram": macd_hist,
        "bb_upper": bb_upper,
        "bb_middle": bb_middle,
        "bb_lower": bb_lower,
        "atr_14": atr_14,
        "stoch_k": stoch_k,
        "stoch_d": stoch_d,
        "ema_20": ema_20,
        "ema_50": ema_50,
        "sma_200": sma_200,
    }
