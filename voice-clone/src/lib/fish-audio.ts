const FISH_AUDIO_API = 'https://api.fish.audio'

export type AudioFormat = 'mp3' | 'wav'

export interface TTSOptions {
  text: string
  format?: AudioFormat
  referenceAudio?: string  // base64 编码的参考音频
  referenceText?: string   // 参考音频对应的文字转录
  model?: string           // 默认 's1'
}

/**
 * 调用 Fish Audio TTS 接口，返回音频流 Response
 * 失败时抛出错误
 */
export async function generateTTS(options: TTSOptions): Promise<Response> {
  const apiKey = process.env.FISH_API_KEY
  if (!apiKey) {
    throw new Error('FISH_API_KEY 未配置，请在 .env.local 中设置')
  }

  const { text, format = 'mp3', referenceAudio, referenceText, model = 's1' } = options

  const body: Record<string, string> = { text, format }
  if (referenceAudio) body.reference_audio = referenceAudio
  if (referenceText) body.reference_text = referenceText

  const response = await fetch(`${FISH_AUDIO_API}/v1/tts`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'model': model,
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Fish Audio API 错误 ${response.status}: ${errorText}`)
  }

  return response
}
