import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { generateTTS } from '@/lib/fish-audio'

describe('generateTTS', () => {
  const originalEnv = process.env

  beforeEach(() => {
    process.env = { ...originalEnv, FISH_API_KEY: 'test-api-key' }
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    process.env = originalEnv
    vi.restoreAllMocks()
  })

  it('should throw if FISH_API_KEY is not set', async () => {
    delete process.env.FISH_API_KEY
    await expect(generateTTS({ text: 'hello' })).rejects.toThrow('FISH_API_KEY 未配置')
  })

  it('should call Fish Audio API with correct params for basic TTS', async () => {
    const mockResponse = new Response('audio-data', { status: 200 })
    vi.mocked(fetch).mockResolvedValue(mockResponse)

    const result = await generateTTS({ text: 'hello' })

    expect(fetch).toHaveBeenCalledWith('https://api.fish.audio/v1/tts', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer test-api-key',
        'Content-Type': 'application/json',
        'model': 's1',
      },
      body: JSON.stringify({ text: 'hello', format: 'mp3' }),
    })
    expect(result).toBe(mockResponse)
  })

  it('should include reference audio and text when provided', async () => {
    const mockResponse = new Response('audio-data', { status: 200 })
    vi.mocked(fetch).mockResolvedValue(mockResponse)

    await generateTTS({
      text: 'hello',
      format: 'wav',
      referenceAudio: 'base64audio',
      referenceText: 'reference text',
      model: 'custom-model',
    })

    expect(fetch).toHaveBeenCalledWith('https://api.fish.audio/v1/tts', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer test-api-key',
        'Content-Type': 'application/json',
        'model': 'custom-model',
      },
      body: JSON.stringify({
        text: 'hello',
        format: 'wav',
        reference_audio: 'base64audio',
        reference_text: 'reference text',
      }),
    })
  })

  it('should throw on non-ok response', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response('API error details', { status: 401 })
    )

    await expect(generateTTS({ text: 'hello' })).rejects.toThrow(
      'Fish Audio API 错误 401: API error details'
    )
  })

  it('should default format to mp3', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response('audio', { status: 200 }))

    await generateTTS({ text: 'test' })

    const callBody = JSON.parse(vi.mocked(fetch).mock.calls[0][1]!.body as string)
    expect(callBody.format).toBe('mp3')
  })

  it('should default model to s1', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response('audio', { status: 200 }))

    await generateTTS({ text: 'test' })

    const callHeaders = vi.mocked(fetch).mock.calls[0][1]!.headers as Record<string, string>
    expect(callHeaders.model).toBe('s1')
  })

  it('should not include reference_audio/reference_text if not provided', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response('audio', { status: 200 }))

    await generateTTS({ text: 'test' })

    const callBody = JSON.parse(vi.mocked(fetch).mock.calls[0][1]!.body as string)
    expect(callBody).not.toHaveProperty('reference_audio')
    expect(callBody).not.toHaveProperty('reference_text')
  })
})
