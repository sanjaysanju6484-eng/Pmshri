#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

PORT="${PORT:-8080}"
IP=$(hostname -I 2>/dev/null | awk '{print $1}')
if [ -z "$IP" ]; then
  IP="127.0.0.1"
fi

echo "Starting PM SHRI Government Adarsha Vidyalaya website on port $PORT..."
echo "Open on this PC      : http://localhost:$PORT"
echo "Open on School Wi-Fi : http://$IP:$PORT"
echo "Admin Panel          : http://$IP:$PORT/admin.html"
echo ""

exec python3 server.py
