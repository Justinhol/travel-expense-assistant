#!/bin/bash

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

echo "========== 差旅报销助手 - 启动 =========="

# 清理旧进程
echo "[1/3] 清理旧进程..."
pkill -f "tsx watch src/index.ts" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true
sleep 1

# 启动后端
echo "[2/3] 启动后端 (端口 3001)..."
cd "$SCRIPT_DIR/backend"
npm run dev &
BACKEND_PID=$!
cd "$SCRIPT_DIR"

# 等待后端就绪
sleep 2

# 启动前端
echo "[3/3] 启动前端 (端口 5173)..."
cd "$SCRIPT_DIR/frontend"
npm run dev &
FRONTEND_PID=$!
cd "$SCRIPT_DIR"

echo ""
echo "========== 服务已启动 =========="
echo "前端: http://localhost:5173"
echo "后端: http://localhost:3001"
echo "健康检查: http://localhost:3001/health"
echo ""
echo "后端 PID: $BACKEND_PID  前端 PID: $FRONTEND_PID"
echo "停止服务: bash stop-dev.sh"
echo ""
echo "按 Ctrl+C 可停止所有服务"

# 等待子进程
wait
