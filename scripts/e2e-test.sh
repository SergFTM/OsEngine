#!/usr/bin/env bash
# E2E smoke test for OsEngine platform
# Tests: health checks, auth, CRUD operations, AI analysis

set -e

API_URL="${API_URL:-http://localhost:3000}"
AI_URL="${AI_URL:-http://localhost:8000}"
WEB_URL="${WEB_URL:-http://localhost:5173}"

PASS=0
FAIL=0

green() { echo -e "\033[32m  PASS\033[0m $1"; PASS=$((PASS+1)); }
red()   { echo -e "\033[31m  FAIL\033[0m $1: $2"; FAIL=$((FAIL+1)); }

test_endpoint() {
  local desc="$1" url="$2" method="${3:-GET}" body="$4" token="$5"
  local args=(-s -o /dev/null -w "%{http_code}" -X "$method")
  [[ -n "$token" ]] && args+=(-H "Authorization: Bearer $token")
  [[ -n "$body" ]]  && args+=(-H "Content-Type: application/json" -d "$body")
  local code
  code=$(curl "${args[@]}" "$url" 2>/dev/null) || code="000"
  if [[ "$code" =~ ^2 ]]; then
    green "$desc ($code)"
  else
    red "$desc" "HTTP $code"
  fi
}

test_json() {
  local desc="$1" url="$2" method="${3:-GET}" body="$4" token="$5" field="$6"
  local args=(-s -X "$method")
  [[ -n "$token" ]] && args+=(-H "Authorization: Bearer $token")
  [[ -n "$body" ]]  && args+=(-H "Content-Type: application/json" -d "$body")
  local resp
  resp=$(curl "${args[@]}" "$url" 2>/dev/null)
  if echo "$resp" | grep -qF "$field"; then
    green "$desc"
  else
    red "$desc" "missing '$field' in response"
  fi
}

echo ""
echo "========================================="
echo "  OsEngine E2E Smoke Tests"
echo "========================================="
echo ""

# --- Health checks ---
echo "--- Health Checks ---"
test_endpoint "API health"       "$API_URL/health"
test_endpoint "AI health"        "$AI_URL/health"
test_endpoint "Web frontend"     "$WEB_URL"

# --- Auth ---
echo ""
echo "--- Authentication ---"

# Register a test user (may already exist — that's ok)
REG_RESP=$(curl -s "$API_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"email":"e2e@test.com","password":"test123","name":"E2E Tester"}')
if echo "$REG_RESP" | grep -qF '"token"'; then
  green "Register user (new)"
elif echo "$REG_RESP" | grep -qF "already"; then
  green "Register user (already exists)"
else
  red "Register user" "unexpected response"
fi

# Login
TOKEN=$(curl -s "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"e2e@test.com","password":"test123"}' | \
  python -c "import sys,json; print(json.load(sys.stdin).get('token',''))" 2>/dev/null || echo "")

if [[ -n "$TOKEN" && "$TOKEN" != "None" ]]; then
  green "Login (got token)"
else
  red "Login" "no token received"
  # Try demo user
  TOKEN=$(curl -s "$API_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"email":"demo@osengine.com","password":"demo123"}' | \
    python -c "import sys,json; print(json.load(sys.stdin).get('token',''))" 2>/dev/null || echo "")
fi

# --- Servers ---
echo ""
echo "--- Servers ---"
test_json "List server types" \
  "$API_URL/servers/types" GET "" "$TOKEN" '"types"'

test_json "List servers" \
  "$API_URL/servers" GET "" "$TOKEN" '"servers"'

# Create a server
SERVER_RESP=$(curl -s "$API_URL/servers" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"serverType":"Kraken"}')
SERVER_ID=$(echo "$SERVER_RESP" | python -c "import sys,json; print(json.load(sys.stdin).get('id',''))" 2>/dev/null || echo "")

if [[ -n "$SERVER_ID" && "$SERVER_ID" != "None" ]]; then
  green "Create server (id: ${SERVER_ID:0:8}...)"
else
  red "Create server" "no id returned"
fi

# Connect server
if [[ -n "$SERVER_ID" && "$SERVER_ID" != "None" ]]; then
  test_endpoint "Connect server" \
    "$API_URL/servers/$SERVER_ID/connect" POST "" "$TOKEN"

  test_endpoint "Disconnect server" \
    "$API_URL/servers/$SERVER_ID/disconnect" POST "" "$TOKEN"

  test_endpoint "Delete server" \
    "$API_URL/servers/$SERVER_ID" DELETE "" "$TOKEN"
fi

# --- Bots ---
echo ""
echo "--- Bots ---"
test_json "List strategies" \
  "$API_URL/bots/strategies" GET "" "$TOKEN" '"strategies"'

test_json "List bots" \
  "$API_URL/bots" GET "" "$TOKEN" "["

# Create bot
BOT_RESP=$(curl -s "$API_URL/bots" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"strategyName":"GridBot","instanceName":"E2E_Test_Bot"}')
BOT_ID=$(echo "$BOT_RESP" | python -c "import sys,json; print(json.load(sys.stdin).get('id',''))" 2>/dev/null || echo "")

if [[ -n "$BOT_ID" && "$BOT_ID" != "None" ]]; then
  green "Create bot (id: ${BOT_ID:0:8}...)"
  test_endpoint "Start bot" "$API_URL/bots/$BOT_ID/start" POST "" "$TOKEN"
  test_endpoint "Stop bot"  "$API_URL/bots/$BOT_ID/stop"  POST "" "$TOKEN"
  test_endpoint "Delete bot" "$API_URL/bots/$BOT_ID" DELETE "" "$TOKEN"
else
  red "Create bot" "no id returned"
fi

# --- Portfolio ---
echo ""
echo "--- Portfolio ---"

# Get first server ID from list
FIRST_SERVER=$(curl -s "$API_URL/servers" \
  -H "Authorization: Bearer $TOKEN" | \
  python -c "import sys,json; s=json.load(sys.stdin).get('servers',[]); print(s[0]['id'] if s else '')" 2>/dev/null || echo "")

if [[ -n "$FIRST_SERVER" && "$FIRST_SERVER" != "None" ]]; then
  test_json "Get portfolio" \
    "$API_URL/portfolio/$FIRST_SERVER" GET "" "$TOKEN" '"portfolios"'
fi

# --- AI ---
echo ""
echo "--- AI Module ---"
test_json "AI analyze (via proxy)" \
  "$API_URL/ai/analyze" POST \
  '{"server_id":"any","security_name":"BTCUSDT","time_frame":"1h"}' \
  "$TOKEN" '"signal"'

test_json "AI chat (via proxy)" \
  "$API_URL/ai/chat" POST \
  '{"messages":[{"role":"user","content":"hello"}],"server_id":null}' \
  "$TOKEN" '"reply"'

test_json "AI analyze (direct)" \
  "$AI_URL/analyze" POST \
  '{"server_id":"any","security_name":"BTCUSDT","time_frame":"1h"}' \
  "" '"signal"'

# --- Summary ---
echo ""
echo "========================================="
echo "  Results: $PASS passed, $FAIL failed"
echo "========================================="
echo ""

[[ $FAIL -eq 0 ]] && exit 0 || exit 1
