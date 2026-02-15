"""Claude-powered trading assistant with function calling."""

import json
from anthropic import AsyncAnthropic
from src.config import settings
from src.data.client import (
    get_servers, get_securities, get_candles, get_portfolio, place_order,
)
from src.signals.generator import generate_signal

SYSTEM_PROMPT = """You are an AI trading assistant for OsEngine — a professional algorithmic trading platform.

You help traders with:
- Market analysis (technical indicators, patterns, signals)
- Portfolio management (balances, positions, P&L)
- Trade execution (placing/canceling orders)
- Strategy advice and risk management

You have access to real-time market data, portfolio info, and can execute trades on behalf of the user.
Always explain your reasoning. When suggesting trades, mention risk/reward ratio and recommended stop-loss levels.
Be concise but thorough. Use numbers and data to support your analysis.
Respond in the same language the user writes in."""

TOOLS = [
    {
        "name": "get_servers",
        "description": "Get list of connected exchange servers",
        "input_schema": {"type": "object", "properties": {}, "required": []},
    },
    {
        "name": "get_securities",
        "description": "Get available trading instruments for a server",
        "input_schema": {
            "type": "object",
            "properties": {
                "server_id": {"type": "string", "description": "Server UUID"},
            },
            "required": ["server_id"],
        },
    },
    {
        "name": "get_candles",
        "description": "Get historical candlestick data for a security",
        "input_schema": {
            "type": "object",
            "properties": {
                "server_id": {"type": "string", "description": "Server UUID"},
                "security_name": {"type": "string", "description": "e.g. BTCUSDT"},
                "time_frame": {"type": "string", "description": "e.g. 1h, 4h, 1d", "default": "1h"},
                "count": {"type": "integer", "description": "Number of candles", "default": 100},
            },
            "required": ["server_id", "security_name"],
        },
    },
    {
        "name": "analyze_market",
        "description": "Run full technical analysis (indicators + patterns + signal) on a security",
        "input_schema": {
            "type": "object",
            "properties": {
                "server_id": {"type": "string", "description": "Server UUID"},
                "security_name": {"type": "string", "description": "e.g. BTCUSDT"},
                "time_frame": {"type": "string", "description": "e.g. 1h", "default": "1h"},
            },
            "required": ["server_id", "security_name"],
        },
    },
    {
        "name": "get_portfolio",
        "description": "Get portfolio balances and positions for a server",
        "input_schema": {
            "type": "object",
            "properties": {
                "server_id": {"type": "string", "description": "Server UUID"},
            },
            "required": ["server_id"],
        },
    },
    {
        "name": "place_order",
        "description": "Place a buy or sell order",
        "input_schema": {
            "type": "object",
            "properties": {
                "server_id": {"type": "string", "description": "Server UUID"},
                "security_name": {"type": "string", "description": "e.g. BTCUSDT"},
                "side": {"type": "string", "enum": ["Buy", "Sell"]},
                "price": {"type": "number", "description": "Order price"},
                "volume": {"type": "number", "description": "Order volume"},
                "order_type": {"type": "string", "enum": ["Limit", "Market"], "default": "Limit"},
            },
            "required": ["server_id", "security_name", "side", "price", "volume"],
        },
    },
]


async def _execute_tool(name: str, args: dict) -> str:
    try:
        if name == "get_servers":
            result = await get_servers()
        elif name == "get_securities":
            result = await get_securities(args["server_id"])
        elif name == "get_candles":
            result = await get_candles(
                args["server_id"],
                args["security_name"],
                args.get("time_frame", "1h"),
                args.get("count", 100),
            )
        elif name == "analyze_market":
            candles = await get_candles(
                args["server_id"],
                args["security_name"],
                args.get("time_frame", "1h"),
                200,
            )
            signal = generate_signal(candles)
            result = {
                "signal": signal.type,
                "confidence": signal.confidence,
                "reasons": signal.reasons,
                "indicators": signal.indicators,
                "patterns": signal.patterns,
                "last_price": candles[-1]["close"] if candles else None,
                "candle_count": len(candles),
            }
        elif name == "get_portfolio":
            result = await get_portfolio(args["server_id"])
        elif name == "place_order":
            result = await place_order(
                args["server_id"],
                args["security_name"],
                args["side"],
                args["price"],
                args["volume"],
                args.get("order_type", "Limit"),
            )
        else:
            result = {"error": f"Unknown tool: {name}"}
    except Exception as e:
        result = {"error": str(e)}

    return json.dumps(result, default=str)


async def chat(messages: list[dict], server_id: str | None = None) -> str:
    """Process a chat conversation with tool use. Returns assistant text."""
    client = AsyncAnthropic(api_key=settings.anthropic_api_key)

    system = SYSTEM_PROMPT
    if server_id:
        system += f"\n\nThe user's active server ID is: {server_id}"

    api_messages = []
    for m in messages:
        api_messages.append({"role": m["role"], "content": m["content"]})

    # Up to 5 tool-use loops
    for _ in range(5):
        response = await client.messages.create(
            model="claude-sonnet-4-5-20250929",
            max_tokens=2048,
            system=system,
            tools=TOOLS,
            messages=api_messages,
        )

        # Collect text and tool calls
        text_parts = []
        tool_calls = []
        for block in response.content:
            if block.type == "text":
                text_parts.append(block.text)
            elif block.type == "tool_use":
                tool_calls.append(block)

        if not tool_calls:
            return "\n".join(text_parts)

        # Append assistant response (with tool_use blocks)
        api_messages.append({"role": "assistant", "content": response.content})

        # Execute tools and append results
        tool_results = []
        for tc in tool_calls:
            result_str = await _execute_tool(tc.name, tc.input)
            tool_results.append({
                "type": "tool_result",
                "tool_use_id": tc.id,
                "content": result_str,
            })
        api_messages.append({"role": "user", "content": tool_results})

    return "\n".join(text_parts) if text_parts else "I completed the analysis."


async def chat_without_api_key(messages: list[dict], server_id: str | None = None) -> str:
    """Fallback chat when no Anthropic API key — uses local analysis only."""
    last_msg = messages[-1]["content"] if messages else ""
    lower = last_msg.lower()

    if server_id and any(w in lower for w in ["анализ", "analyze", "signal", "сигнал"]):
        # Try to find a security name in the message
        securities = await get_securities(server_id)
        sec_names = [s["name"] for s in securities]

        target = None
        for name in sec_names:
            if name.lower() in lower:
                target = name
                break
        if not target and sec_names:
            target = sec_names[0]

        if target:
            candles = await get_candles(server_id, target, "1h", 200)
            signal = generate_signal(candles)
            lines = [
                f"**{target} Analysis (1h)**",
                f"Signal: **{signal.type}** (confidence: {signal.confidence:.0%})",
                "",
                "Reasons:",
            ]
            for r in signal.reasons:
                lines.append(f"- {r}")
            if signal.indicators:
                lines.append("")
                lines.append("Key indicators:")
                for k, v in signal.indicators.items():
                    if v is not None:
                        lines.append(f"- {k}: {v}")
            return "\n".join(lines)

    if any(w in lower for w in ["портфел", "portfolio", "баланс", "balance"]):
        if server_id:
            portfolio = await get_portfolio(server_id)
            if portfolio:
                lines = [
                    f"**Portfolio: {portfolio.get('number', 'N/A')}**",
                    f"- Start: {portfolio.get('valueBegin', 0):,.2f}",
                    f"- Current: {portfolio.get('valueCurrent', 0):,.2f}",
                    f"- Blocked: {portfolio.get('valueBlocked', 0):,.2f}",
                ]
                positions = portfolio.get("positions", [])
                if positions:
                    lines.append("\nPositions:")
                    for p in positions:
                        lines.append(f"- {p['securityName']}: {p['valueCurrent']}")
                return "\n".join(lines)

    if any(w in lower for w in ["сервер", "server", "биржа", "exchange"]):
        servers = await get_servers()
        lines = ["**Connected servers:**"]
        for s in servers:
            lines.append(f"- {s.get('displayName', s.get('serverType', '?'))}: {s.get('state', '?')}")
        return "\n".join(lines)

    return (
        "I'm your AI trading assistant. I can:\n"
        "- **Analyze** securities (technical indicators + patterns)\n"
        "- Show **portfolio** balances and positions\n"
        "- List connected **servers** and instruments\n\n"
        "Try: *analyze BTCUSDT* or *show portfolio*"
    )
