# Frontend Changes — 液态金属银主题 & 暗色模式切换

## 新增文件

### `src/components/theme-toggle.tsx`
- 新增亮/暗模式切换按钮组件（Client Component）
- 读取 `localStorage` 中保存的主题偏好
- 首次访问自动跟随系统偏好（`prefers-color-scheme`）
- 切换时在 `<html>` 上添加/移除 `.dark` class
- 使用 lucide-react 的 Sun/Moon 图标
- 未挂载时渲染占位元素，避免 hydration 闪烁

## 修改文件

### `src/app/globals.css`
- **Light 主题**：从纯白灰改为铂金银色调（oklch hue 260° 微量蓝银色偏移）
- **Dark 主题**：深炭色背景 + 银色前景，模拟液态金属质感
- 圆角从 `0.625rem` 增大到 `0.75rem`，更圆润的现代感
- 新增 `@layer utilities`：
  - `.metal-shine` — 135° 方向的金属高光渐变（亮/暗模式各自适配）
  - `.glass` — 毛玻璃效果（`backdrop-filter: blur(16px) saturate(1.4)`）
  - `.border-metal` — 半透明银色边框

### `src/app/layout.tsx`
- 导入并渲染 `<ThemeToggle />`，放置在导航栏最右侧（`ml-auto`）
- Header 改为 `sticky top-0`，添加 `glass` 毛玻璃 + `border-metal` 金属边框
- 背景设置为 `bg-background/80` 半透明，配合 glass 效果
- Logo 文字使用 `bg-gradient-to-r` 渐变文字效果
- 添加 `suppressHydrationWarning` 避免主题初始化的 hydration 警告
- 添加内联 `<script>` 在 HTML 解析阶段立即设置 `.dark` class，防止白屏闪烁

### `src/app/tts/page.tsx`
- 标题添加 `tracking-tight` 字间距
- Card 组件添加 `metal-shine` 金属高光效果
- 所有功能逻辑完全不变（文本输入、声音选择、格式选择、生成、播放、下载）

### `src/app/voices/page.tsx`
- 标题添加 `tracking-tight` 字间距
- 所有 Card 组件添加 `metal-shine` 金属高光效果
- 所有功能逻辑完全不变（表单提交、文件上传、时长校验、声音列表、删除）

## 未修改的文件
- `src/components/ui/button.tsx` — 保持原有变体和尺寸定义不变
- `src/components/ui/card.tsx` — 保持原有结构不变
- `src/components/ui/select.tsx` — 保持原有结构不变
- `src/components/ui/input.tsx` — 保持原有结构不变
- `src/components/ui/textarea.tsx` — 保持原有结构不变
- 所有 API Routes — 未触碰任何后端逻辑
