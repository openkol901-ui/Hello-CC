# 声音克隆网站 — 开发任务清单

> 技术栈：Next.js + TypeScript + Tailwind CSS v4 + shadcn/ui + SQLite + Drizzle ORM
> API：Fish Audio (`https://api.fish.audio`)

---

## 第一组：安装所有依赖

- [x] 1.1 在 `声音Model/` 目录下初始化 Next.js 项目（App Router + TypeScript + Tailwind + ESLint + src 目录）
- [x] 1.2 安装数据库依赖：`drizzle-orm`、`better-sqlite3`
- [x] 1.3 安装开发工具：`drizzle-kit`、`@types/better-sqlite3`
- [x] 1.4 初始化 shadcn/ui（`npx shadcn@latest init`）
- [x] 1.5 添加 shadcn 组件：`button`、`input`、`textarea`、`select`、`card`、`label`、`badge`
- [x] 1.6 创建 `.env.local` 文件，写入 `FISH_API_KEY=` 占位符

---

## 第二组：开发后端功能

- [x] 2.1 **Drizzle Schema**：创建 `src/lib/db/schema.ts`，定义 `voices` 表
  ```
  id, name, reference_audio_path, reference_text, created_at
  ```
- [x] 2.2 **DB 连接**：创建 `src/lib/db/index.ts`，初始化 better-sqlite3 + Drizzle 实例
- [x] 2.3 **Drizzle 配置**：创建 `drizzle.config.ts`
- [x] 2.4 **数据库迁移**：运行 `drizzle-kit generate` 生成迁移文件，再运行 `drizzle-kit migrate` 创建数据库表
- [x] 2.5 **创建音频目录**：确保 `public/audio/` 目录存在（用于存放参考音频文件）
- [x] 2.6 **Fish Audio 封装**：创建 `src/lib/fish-audio.ts`
  - 导出 `generateTTS(text, format, referenceAudio?, referenceText?)` 函数
  - 读取 `process.env.FISH_API_KEY`
  - 调用 `POST https://api.fish.audio/v1/tts`，返回 `Response`（音频流）
- [x] 2.7 **API Route — 声音列表 & 创建**：创建 `src/app/api/voices/route.ts`
  - `GET`：查询 voices 表，返回 JSON 列表
  - `POST`：接收 FormData（音频文件 + name + reference_text），保存文件到 `public/audio/`，写入 DB
- [x] 2.8 **API Route — 删除声音**：创建 `src/app/api/voices/[id]/route.ts`
  - `DELETE`：从 DB 删除记录，删除对应音频文件
- [x] 2.9 **API Route — 文本转语音**：创建 `src/app/api/tts/route.ts`
  - `POST`：接收 `{ text, voiceId, format }`
  - 若 `voiceId` 是克隆声音：读取参考音频文件转为 base64，调用 Fish Audio（含 reference_audio + reference_text）
  - 若 `voiceId` 是预设声音：直接调用 Fish Audio（无 reference 参数）
  - 将音频流直接 pipe 返回给前端

---

## 第三组：开发前端页面

- [x] 3.1 **全局布局**：修改 `src/app/layout.tsx`
  - 简单顶部导航：「文本转语音」链接到 `/tts`，「声音管理」链接到 `/voices`
- [x] 3.2 **首页重定向**：修改 `src/app/page.tsx`，`redirect('/tts')`
- [x] 3.3 **声音管理页** `/voices`：创建 `src/app/voices/page.tsx`
  - 上传区域：文件选择（mp3/wav/m4a）
  - 输入：声音名称、文字转录（textarea）
  - 保存按钮 → 调用 `POST /api/voices`
  - 声音列表：展示所有已保存声音（名称 + 删除按钮）
- [x] 3.4 **文本转语音页** `/tts`：创建 `src/app/tts/page.tsx`
  - 文本输入区（textarea）
  - 声音选择下拉框：克隆声音（从 `/api/voices` 读取）+ 预设声音（6个）
  - 生成按钮 → 调用 `POST /api/tts`
  - 生成后：`<audio>` 播放器 + 下载按钮（Blob URL）
- [x] 3.5 **修复样式**：调整 `globals.css`，确保 Tailwind v4 基础样式正常

---

## 完成标准

- `npm run dev` 启动无报错
- 能在声音管理页上传参考音频并保存
- 能在 TTS 页选择声音、输入文字、生成音频并播放/下载
