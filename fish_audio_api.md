# Fish Audio API 文档

> 来源：https://docs.fish.audio/api-reference/introduction + Context7 文档
> 整理日期：2026-03-11

---

## 目录

1. [简介](#简介)
2. [认证](#认证)
3. [API 基础信息](#api-基础信息)
4. [文本转语音 (TTS)](#文本转语音-tts)
5. [语音克隆](#语音克隆)
6. [语音识别 (STT/ASR)](#语音识别-sttatsr)
7. [声音模型管理](#声音模型管理)
8. [WebSocket 实时流](#websocket-实时流)
9. [SDK 使用](#sdk-使用)
10. [定价与速率限制](#定价与速率限制)
11. [错误处理与最佳实践](#错误处理与最佳实践)

---

## 简介

Fish Audio 提供 API 和 SDK，用于高级音频处理，核心功能包括：
- **文本转语音 (TTS)**：将文字合成为自然语音
- **语音克隆**：通过短音频样本克隆特定声音
- **语音转文字 (ASR/STT)**：将音频转录为文字
- **实时流式传输**：通过 WebSocket 进行实时音频传输

**官方文档**：https://docs.fish.audio
**API Base URL**：`https://api.fish.audio`

---

## 认证

所有 API 请求使用 **Bearer Token** 认证。

**获取 API Key**：https://fish.audio/app/api-keys/

**请求头格式**：
```http
Authorization: Bearer YOUR_API_KEY
```

---

## API 基础信息

| 属性 | 值 |
|------|-----|
| Base URL | `https://api.fish.audio` |
| 认证方式 | Bearer Token |
| 默认响应格式 | 二进制音频流 / JSON |
| 支持协议 | HTTP REST + WebSocket |

---

## 文本转语音 (TTS)

### `POST /v1/tts`

将文本合成为语音音频。

#### 请求头

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `Authorization` | string | 是 | Bearer Token |
| `Content-Type` | string | 是 | `application/json` |
| `model` | string | 否 | 模型名称，如 `s1`、`s2-pro`，默认最新模型 |

#### 请求体参数

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `text` | string | 是 | 要合成的文本内容 |
| `format` | string | 否 | 输出音频格式：`mp3`、`wav` 等，默认 `mp3` |
| `reference_audio` | string | 否 | Base64 编码的参考音频（用于声音克隆） |
| `reference_text` | string | 否 | `reference_audio` 对应的文字转录（用于声音克隆） |

#### 请求示例

```json
{
  "text": "Hello! Welcome to Fish Audio. This is my first AI-generated voice.",
  "format": "mp3"
}
```

#### 响应

- **状态码 200**：返回二进制音频流（MP3/WAV 格式）
- 响应体为原始音频数据，非 JSON

#### cURL 示例

```bash
export FISH_API_KEY="your_api_key_here"

curl -X POST https://api.fish.audio/v1/tts \
  -H "Authorization: Bearer $FISH_API_KEY" \
  -H "Content-Type: application/json" \
  -H "model: s1" \
  -d '{
    "text": "Hello! Welcome to Fish Audio.",
    "format": "mp3"
  }' \
  --output welcome.mp3
```

#### Python SDK 示例

```python
# pip install fish-audio-sdk
from fish_audio_sdk import Session, TTSRequest

session = Session("your_api_key_here")

with open("welcome.mp3", "wb") as f:
    for chunk in session.tts(TTSRequest(
        text="Hello! Welcome to Fish Audio."
    )):
        f.write(chunk)

print("音频已保存到 welcome.mp3")
```

---

## 语音克隆

通过提供参考音频和对应的文字转录来克隆特定声音。

### `POST /v1/tts`（含声音克隆参数）

#### 额外请求体参数

| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `reference_audio` | string | 是 | Base64 编码的参考音频数据 |
| `reference_text` | string | 是 | 参考音频的精确文字转录 |

#### 参考音频建议
- 使用清晰、无背景噪音的音频
- 推荐时长：**10~30 秒**
- 确保文字转录与音频完全一致

#### 请求示例

```json
{
  "text": "This is a test of voice cloning technology.",
  "reference_audio": "BASE64_ENCODED_AUDIO_DATA_HERE",
  "reference_text": "Transcription of the reference audio goes here.",
  "format": "mp3"
}
```

#### cURL 示例

```bash
curl -X POST https://api.fish.audio/v1/tts \
  -H "Authorization: Bearer $FISH_API_KEY" \
  -H "Content-Type: application/json" \
  -H "model: s1" \
  -d '{
    "text": "This is a test of voice cloning technology.",
    "reference_audio": "base64_encoded_audio_data",
    "reference_text": "Transcription of the reference audio",
    "format": "mp3"
  }' \
  --output cloned_voice.mp3
```

---

## 语音识别 (STT/ASR)

### 模型：`transcribe-1`

将音频转录为文字。

#### 定价
- `$0.36 / 音频小时`，按实际时长计费，向上取整到最近的秒

---

## 声音模型管理

Fish Audio 支持创建、查询、更新和删除自定义声音模型（Voice Model）。

### 主要 API 端点（通过 `/model` 相关接口）

| 操作 | 描述 |
|------|------|
| 创建模型 | 上传参考音频，建立自定义声音模型 |
| 查询模型 | 获取特定模型详情 |
| 列出模型 | 获取所有声音模型列表 |
| 更新模型 | 修改模型信息 |
| 删除模型 | 删除指定声音模型 |

---

## WebSocket 实时流

Fish Audio 支持通过 WebSocket 进行实时音频流传输，适合低延迟场景。

#### Python 异步流式 TTS 示例

```python
from fish_audio import FishAudioClient
import asyncio

async def stream_tts(text: str, voice_id: str):
    """实时流式 TTS"""
    client = FishAudioClient(api_key="your-api-key")

    async for chunk in client.tts.stream(
        text=text,
        model_id=voice_id,
        chunk_size=1024
    ):
        # 处理音频数据块
        yield chunk
```

---

## SDK 使用

### Python SDK

```bash
pip install fish-audio-sdk
```

```python
from fish_audio_sdk import Session, TTSRequest

# 初始化
session = Session("your_api_key_here")

# 基础 TTS
with open("output.mp3", "wb") as f:
    for chunk in session.tts(TTSRequest(text="你好，世界！")):
        f.write(chunk)
```

### 带重试逻辑的 Python 示例

```python
from fish_audio_sdk import Session, TTSRequest
import time

session = Session("your_api_key_here")

def generate_with_retry(text, max_retries=3):
    for attempt in range(max_retries):
        try:
            chunks = []
            for chunk in session.tts(TTSRequest(text=text)):
                chunks.append(chunk)
            return b''.join(chunks)
        except Exception as e:
            if "rate limit" in str(e).lower():
                wait_time = 2 ** attempt  # 指数退避
                print(f"触发速率限制，等待 {wait_time} 秒...")
                time.sleep(wait_time)
            else:
                raise
    raise Exception("超过最大重试次数")
```

### JavaScript SDK

Fish Audio 同样提供官方 JavaScript SDK，支持 TTS、STT、语音克隆和 WebSocket 功能。

---

## 定价与速率限制

### TTS 定价

| 模型 | 价格 |
|------|------|
| `s2-pro` | $15.00 / 百万 UTF-8 字节 |
| `s1` | $15.00 / 百万 UTF-8 字节 |

> 1M UTF-8 字节 ≈ 180,000 英文单词 ≈ 约 12 小时语音

### ASR 定价

| 模型 | 价格 |
|------|------|
| `transcribe-1` | $0.36 / 音频小时 |

### 速率限制（并发请求数）

| 等级 | 条件 | 并发限制 |
|------|------|---------|
| Starter | 累计消费 < $100 | 5 个并发请求 |
| Elevated | 累计消费 ≥ $100 | 15 个并发请求 |
| Enterprise | 自定义 | 自定义限制 |

**计费模式**：按量付费，无订阅费或月费

### 成本估算

```python
# 估算 TTS 费用
text = "你的文字内容..."
utf8_bytes = len(text.encode('utf-8'))
estimated_cost = (utf8_bytes / 1_000_000) * 15.00

print(f"文本大小：{utf8_bytes} 字节")
print(f"预估费用：${estimated_cost:.4f}")
```

---

## 错误处理与最佳实践

### 常见问题排查

**速率限制错误**
- 使用指数退避重试
- 控制并发请求数量

**自托管 CUDA 内存不足**
- 减小 batch size
- 使用 `--half` 参数启用 fp16
- 关闭其他占用 GPU 的程序

**音频质量差**
- 使用清晰、无噪音的参考音频
- 确保参考文字转录准确
- 参考音频时长保持 10~30 秒
- 尝试使用不同的情感标记

**模型加载错误（自托管）**
```bash
# 重新下载模型权重
hf download fishaudio/openaudio-s1-mini --local-dir checkpoints/
```

---

## 可用预设声音

Fish Audio 提供多个预配置声音：

| 名称 | 类型 |
|------|------|
| E-girl | 女声 |
| Energetic Male | 男声（活力） |
| Sarah | 女声 |
| Adrian | 男声 |
| Selene | 女声 |
| Ethan | 男声 |

---

## 相关资源

- **官方文档**：https://docs.fish.audio
- **API Keys 管理**：https://fish.audio/app/api-keys/
- **定价页面**：https://docs.fish.audio/developer-guide/models-pricing/pricing-and-rate-limits
- **OpenAPI 规范**：文档包含完整 OpenAPI 和 AsyncAPI 规范
- **集成支持**：LiveKit、n8n、Pipecat 等平台集成指南
