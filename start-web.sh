#!/usr/bin/env bash
cd "$(dirname "$0")"
echo "正在启动 Skill 仓库独立中文管理面板..."
node dist/web-server.mjs "$@"
