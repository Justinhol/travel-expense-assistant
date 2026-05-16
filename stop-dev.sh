#!/bin/bash

echo "========== 差旅报销助手 - 停止 =========="

pkill -f "tsx watch src/index.ts" 2>/dev/null && echo "后端已停止" || echo "后端未运行"
pkill -f "vite" 2>/dev/null && echo "前端已停止" || echo "前端未运行"

echo "服务已停止"
