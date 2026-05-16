# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 通用规则

本项目的父目录 CLAUDE.md (`/Users/justinhol/汇元数据/FastGPT/CLAUDE.md`) 中的规则同样适用于本项目：
1. 修改 FastGPT 工作流 JSON 配置前必须使用 `aibuilder-json-config` skill
2. FastGPT 引擎避免循环崩溃的黄金法则（单主循环、分支只做数据准备、进入循环前重置状态）
3. 回复时引用节点名字而非节点 ID

## 常用命令

```bash
# 后端（端口 3001）
cd backend && npm run dev          # 开发模式（tsx watch，热重载）
cd backend && npm run build        # 编译 TypeScript

# 前端（端口 5173，开发时自动代理 /api 到后端 3001）
cd frontend && npm run dev         # Vite 开发服务器
cd frontend && npm run build       # 生产构建（tsc + vite build）
```

## 项目架构

差旅报销助手 = **React 前端网站** + **Express 薄代理层** + **FastGPT 工作流应用**

```
浏览器 (React SPA, :5173)
  │  Vite dev proxy 转发 /api → localhost:3001
  ▼
Express 代理 (:3001) — 附加 API Key, 禁用 TLS 校验, 透传 SSE 流
  │  POST /api/chat/completions → FastGPT API
  ▼
FastGPT (59.37.133.113:18443, 自签证书) — 执行工作流, 返回 SSE 事件流
```

### 多轮交互机制

FastGPT 的 `userSelect` / `formInput` 节点是工作流的**暂停/恢复点**。一轮交互的完整流程：

1. 前端 `sendChatMessage()` 发送 POST 请求（携带 `chatId`），接收 SSE 流
2. 工作流执行到交互节点时暂停，先由前一个 `answerNode` 输出结构化 JSON，再发出 `interactive` 事件
3. 前端 SSE 解析器收到 `answer` 事件 → 累积文本；收到 `interactive` 事件 → 从累积文本中提取 JSON payload，回调上层
4. 上层 `useChat` 将 `interactive` 事件渲染为自定义 UI（行程卡片/确认按钮/表单）
5. 用户操作后，`respondToInteractive()` 将用户选择作为新的 user message 发送，**沿用同一个 chatId**
6. 工作流从暂停点恢复执行，进入下一阶段

### 关键设计决策

**answerNode + 交互节点的配对模式**：在每个交互节点前插入一个 `answerNode`，输出纯 JSON 数据。前端从 SSE 文本流中解析 JSON payload，用自定义 UI（TravelCard、OrderResultCard 等）渲染，而非 FastGPT 默认的简单交互组件。

**chatId 管理**：前端在 `useChat` 中用 `crypto.randomUUID()` 生成初始 chatId，每次请求都携带。FastGPT 根据 chatId 维护会话上下文。`newChat()` 时生成新的 UUID。

### 关键文件

| 文件 | 职责 |
|------|------|
| `frontend/src/api/chat.ts` | SSE 流解析、interactive 事件提取、chatId 传递 |
| `frontend/src/hooks/useChat.ts` | 聊天状态管理、消息列表、多轮交互控制 |
| `frontend/src/utils/parseResponse.ts` | JSON payload 提取、Markdown 渲染、类型守卫 |
| `frontend/src/components/Messages/InteractiveSelector.tsx` | 根据 jsonPayload 类型路由到不同卡片组件 |
| `backend/src/routes/chat.ts` | 透明代理，转发 SSE 流，附加 Authorization 头 |
| `差旅助手（Demo）.json` | FastGPT 工作流配置（56 节点，62 边） |

### 重要注意事项

- **TLS 证书**：FastGPT 使用自签证书，后端必须设置 `NODE_TLS_REJECT_UNAUTHORIZED=0`
- **interactive 事件格式**：FastGPT 发出的数据是嵌套结构 `{interactive: {type, params: {description, userSelectOptions, inputForm}}}`，不是扁平结构
- **answerNode 模板引用**：FastGPT 使用 output ID（如 `iUPRdp4AdWgPzs6u`）而非 output key（如 `confirm_info`），修改 JSON 时必须确认引用的是正确的 ID
- **userSelectOptions 的 value 字段**：FastGPT 返回 `[{key: "option1", value: "确认"}]`，前端渲染按钮时应显示 `opt.value || opt.key`
- **流式文本与 interactive 的时序**：收到 `interactive` 事件时，之前的 `answer` 事件已累积了文本（含 JSON）。`findJSONPayload()` 从文本末尾向前扫描提取最后一个有效 JSON 对象，提取成功后清空累积文本避免重复展示
