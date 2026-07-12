#!/usr/bin/env bash
# WealthMind 开发启动脚本

echo "🚀 启动 WealthMind..."

# 启动后端 API (port 3001)
echo "📦 启动 API 服务..."
cd apps/api
node dist/main.js &
API_PID=$!
echo "   API PID: $API_PID (http://localhost:3001)"
cd ../..

# 等待 API 启动
sleep 3

# 启动前端 (port 3000)
echo "🌐 启动 Web 前端..."
cd apps/web
node_modules/.bin/next dev -p 3000 &
WEB_PID=$!
echo "   Web PID: $WEB_PID (http://localhost:3000)"
cd ../..

echo ""
echo "✅ WealthMind 已启动！"
echo "   前端: http://localhost:3000"
echo "   API:  http://localhost:3001"
echo "   Docs: http://localhost:3001/api/docs"
echo ""
echo "按 Ctrl+C 停止所有服务"

# 等待任意子进程退出
wait $API_PID $WEB_PID
