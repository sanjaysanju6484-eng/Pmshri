#!/usr/bin/env bash
set -e

APP_DIR="$(cd "$(dirname "$0")" && pwd)"
APP_USER="$(whoami)"
PORT="${PORT:-8080}"
SERVICE_NAME="pm-shri-school"

echo "Setting up $SERVICE_NAME to start automatically on Ubuntu boot..."
echo "Project folder: $APP_DIR"
echo "User account  : $APP_USER"
echo "Port          : $PORT"
echo ""

sudo tee "/etc/systemd/system/${SERVICE_NAME}.service" > /dev/null <<EOF
[Unit]
Description=PM SHRI Government Adarsha Vidyalaya Local Website
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=${APP_USER}
WorkingDirectory=${APP_DIR}
Environment=PORT=${PORT}
ExecStart=/usr/bin/python3 ${APP_DIR}/server.py
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable "${SERVICE_NAME}"
sudo systemctl restart "${SERVICE_NAME}"

IP=$(hostname -I 2>/dev/null | awk '{print $1}')
echo ""
echo "DONE! The school website is now running 24/7 and will auto-start after reboot."
echo "Open from any phone/PC on the same router: http://${IP:-YOUR_UBUNTU_IP}:${PORT}"
echo "Admin login page                         : http://${IP:-YOUR_UBUNTU_IP}:${PORT}/admin.html"
echo ""
echo "Useful commands:"
echo "  Check status : sudo systemctl status ${SERVICE_NAME}"
echo "  Stop server  : sudo systemctl stop ${SERVICE_NAME}"
echo "  Restart      : sudo systemctl restart ${SERVICE_NAME}"
echo "  View logs    : sudo journalctl -u ${SERVICE_NAME} -f"
