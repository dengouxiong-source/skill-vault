@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动 Skill 仓库独立中文管理面板...
node dist\web-server.mjs
pause
