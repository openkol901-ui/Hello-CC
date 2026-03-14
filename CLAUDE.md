# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## 工作流约定

- 每次开发前，将商量好的待办任务写入根目录的 `plan.md`，每完成一项标记 `[x]`，实时跟踪进度
- 合理使用 Agent 工具创建多个子代理并行开发，每个子代理负责独立文件，互不干扰

---

## 项目位置

实际代码在 `voice-clone/` 子目录，所有命令需在该目录下执行。

---

## 常用命令

```bash
cd voice-clone

npm run dev        # 启动开发服务器（默认 3000 端口，被占用时自动切换）
npm run build      # 生产构建（同时执行 TypeScript 类型检查）
npm run lint       # ESLint 检查

# 数据库 schema 变更后执行
npx drizzle-kit generate   # 生成迁移文件
npx drizzle-kit migrate    # 应用迁移到 local.db
```

---

## 架构概览

全栈 Next.js App Router 应用，无独立后端服务器，API Routes 即后端。

### 数据流

```
前端页面（Client Component）
  → fetch /api/tts 或 /api/voices
  → API Route（服务端）
      → lib/db（Drizzle + better-sqlite3 → local.db）
      → lib/fish-audio（Fish Audio REST API）
  → 音频二进制流直接返回前端，用 Blob URL 播放/下载
```

### 关键约定

**声音分两类，由 `voiceId` 前缀区分**：
- `preset_*`：Fish Audio 预设声音（`preset_egirl`、`preset_sarah` 等 6 个），直接调用 TTS，不携带参考音频
- 其他 UUID：用户克隆声音，从 DB 查参考音频路径，读文件转 base64，随 TTS 请求发送

**音频文件存储**：参考音频上传后保存到 `public/audio/`，DB 只存相对路径（`/audio/xxx.mp3`）。TTS 生成结果不落盘，直接流式返回前端。

**DB 实例**：`src/lib/db/index.ts` 在模块加载时同步初始化 `better-sqlite3`，导出单例 `db`，在所有 API Route 中直接 `import { db }`。

**Fish Audio API 调用细节**：`model` 参数通过 HTTP 请求头（`'model': model`）传递，不在请求体中；`referenceAudio` 以 base64 字符串放在请求体字段 `reference_audio`。

### 核心文件

| 文件 | 职责 |
|------|------|
| `src/lib/db/schema.ts` | `voices` 表定义（唯一一张表） |
| `src/lib/fish-audio.ts` | Fish Audio API 封装，读取 `FISH_API_KEY` 环境变量 |
| `src/app/api/tts/route.ts` | POST，生成语音并流式返回 |
| `src/app/api/voices/route.ts` | GET 列表 / POST 创建（FormData） |
| `src/app/api/voices/[id]/route.ts` | DELETE 删除声音+文件 |
| `src/app/tts/page.tsx` | TTS 主页面（Client Component），`/` 重定向到此 |
| `src/app/voices/page.tsx` | 声音管理页面，上传参考音频克隆声音 |

### 环境变量

`voice-clone/.env.local`：
```
FISH_API_KEY=your_api_key_here
```

在 https://fish.audio/app/api-keys/ 获取。
