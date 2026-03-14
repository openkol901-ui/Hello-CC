# 声音克隆 TTS 平台

基于 [Fish Audio](https://fish.audio) API 构建的全栈声音克隆与文字转语音应用，使用 Next.js 15 + App Router。

## 功能特性

- **文字转语音（TTS）**：支持预设声音与用户自定义克隆声音
- **声音克隆**：上传参考音频，克隆任意声音
- **声音管理**：创建、预览、删除克隆声音
- **实时播放**：语音流式生成，即时播放或下载
- **暗色模式**：支持明暗主题切换

## 技术栈

| 层级 | 技术 |
|------|------|
| 框架 | Next.js 16 (App Router) |
| 语言 | TypeScript |
| 样式 | Tailwind CSS v4 + shadcn/ui |
| 数据库 | SQLite（better-sqlite3 + Drizzle ORM） |
| AI API | Fish Audio TTS & Voice Clone |
| 测试 | Vitest + Testing Library |

## 快速开始

### 1. 克隆仓库

```bash
git clone https://github.com/openkol901-ui/Hello-CC.git
cd Hello-CC/voice-clone
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

在 `voice-clone/` 目录下创建 `.env.local`：

```env
FISH_API_KEY=your_fish_audio_api_key
```

> 在 [https://fish.audio/app/api-keys/](https://fish.audio/app/api-keys/) 获取 API Key。

### 4. 初始化数据库

```bash
npx drizzle-kit generate
npx drizzle-kit migrate
```

### 5. 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000)

## 项目结构

```
voice-clone/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── tts/route.ts        # TTS 生成接口
│   │   │   └── voices/             # 声音管理接口
│   │   ├── tts/page.tsx            # TTS 主页面
│   │   └── voices/page.tsx         # 声音管理页面
│   └── lib/
│       ├── db/                     # Drizzle ORM 数据库层
│       └── fish-audio.ts           # Fish Audio API 封装
└── public/audio/                   # 参考音频文件存储
```

## 常用命令

```bash
npm run dev        # 启动开发服务器
npm run build      # 生产构建（含 TypeScript 类型检查）
npm run lint       # ESLint 代码检查
npm run test       # 运行测试
```

## 预设声音

内置 6 个预设声音（无需参考音频）：`egirl`、`sarah` 等，可在 TTS 页面直接选用。

## License

MIT
