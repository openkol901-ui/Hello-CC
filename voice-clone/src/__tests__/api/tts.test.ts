import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

vi.mock('@/lib/db', () => ({
  db: {
    select: vi.fn(),
  },
}))

vi.mock('@/lib/db/schema', () => ({
  voices: { id: 'id' },
}))

vi.mock('drizzle-orm', () => ({
  eq: vi.fn((col, val) => ({ col, val })),
}))

vi.mock('@/lib/fish-audio', () => ({
  generateTTS: vi.fn(),
}))

// Mock the entire fish-audio + db interaction for custom voice tests
import { POST } from '@/app/api/tts/route'
import { db } from '@/lib/db'
import { generateTTS } from '@/lib/fish-audio'

function createRequest(body: object): NextRequest {
  return new NextRequest('http://localhost:3000/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

describe('POST /api/tts', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return 400 if text is missing', async () => {
    const req = createRequest({ voiceId: 'preset_sarah' })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toContain('text')
  })

  it('should return 400 if voiceId is missing', async () => {
    const req = createRequest({ text: 'hello' })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toContain('voiceId')
  })

  it('should return 400 if both text and voiceId are missing', async () => {
    const req = createRequest({})
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('should call generateTTS without reference audio for preset voices', async () => {
    const mockAudioBuffer = new ArrayBuffer(8)
    const mockResponse = { arrayBuffer: vi.fn().mockResolvedValue(mockAudioBuffer) }
    vi.mocked(generateTTS).mockResolvedValue(mockResponse as unknown as Response)

    const req = createRequest({ text: 'hello', voiceId: 'preset_sarah', format: 'mp3' })
    const res = await POST(req)

    expect(res.status).toBe(200)
    expect(generateTTS).toHaveBeenCalledWith({
      text: 'hello',
      format: 'mp3',
      referenceAudio: undefined,
      referenceText: undefined,
    })
    expect(res.headers.get('Content-Type')).toBe('audio/mpeg')
  })

  it('should return wav Content-Type for wav format', async () => {
    const mockResponse = { arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(8)) }
    vi.mocked(generateTTS).mockResolvedValue(mockResponse as unknown as Response)

    const req = createRequest({ text: 'hello', voiceId: 'preset_sarah', format: 'wav' })
    const res = await POST(req)

    expect(res.headers.get('Content-Type')).toBe('audio/wav')
  })

  it('should return 404 if custom voice not found in DB', async () => {
    const mockFrom = vi.fn().mockReturnValue({
      where: vi.fn().mockResolvedValue([]),
    })
    vi.mocked(db.select).mockReturnValue({ from: mockFrom } as never)

    const req = createRequest({ text: 'hello', voiceId: 'some-uuid' })
    const res = await POST(req)

    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('声音不存在')
  })

  it('should return 500 when reference audio file not found', async () => {
    const mockVoice = {
      id: 'test-uuid',
      name: 'Test Voice',
      referenceAudioPath: '/audio/nonexistent.mp3',
      referenceText: 'reference text content',
    }
    const mockFrom = vi.fn().mockReturnValue({
      where: vi.fn().mockResolvedValue([mockVoice]),
    })
    vi.mocked(db.select).mockReturnValue({ from: mockFrom } as never)

    const req = createRequest({ text: 'hello', voiceId: 'test-uuid' })
    const res = await POST(req)

    // readFile will fail with ENOENT → caught by try/catch → 500
    expect(res.status).toBe(500)
  })

  it('should default format to mp3', async () => {
    const mockResponse = { arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(8)) }
    vi.mocked(generateTTS).mockResolvedValue(mockResponse as unknown as Response)

    const req = createRequest({ text: 'hello', voiceId: 'preset_sarah' })
    const res = await POST(req)

    expect(res.status).toBe(200)
    expect(generateTTS).toHaveBeenCalledWith(
      expect.objectContaining({ format: 'mp3' })
    )
  })

  it('should return 500 on unexpected error', async () => {
    vi.mocked(generateTTS).mockRejectedValue(new Error('connection failed'))

    const req = createRequest({ text: 'hello', voiceId: 'preset_sarah' })
    const res = await POST(req)

    expect(res.status).toBe(500)
    const data = await res.json()
    expect(data.error).toBe('connection failed')
  })

  it('should set Content-Disposition header with correct filename', async () => {
    const mockResponse = { arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(8)) }
    vi.mocked(generateTTS).mockResolvedValue(mockResponse as unknown as Response)

    const req = createRequest({ text: 'hello', voiceId: 'preset_sarah', format: 'wav' })
    const res = await POST(req)

    expect(res.headers.get('Content-Disposition')).toBe('attachment; filename="tts-output.wav"')
  })

  // BUG TEST: MP4 format is allowed in UI but Content-Type handling is wrong
  it('BUG: mp4 format gets audio/mpeg Content-Type instead of audio/mp4', async () => {
    const mockResponse = { arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(8)) }
    vi.mocked(generateTTS).mockResolvedValue(mockResponse as unknown as Response)

    const req = createRequest({ text: 'hello', voiceId: 'preset_sarah', format: 'mp4' })
    const res = await POST(req)

    // The current code only checks for 'wav', everything else gets 'audio/mpeg'
    // MP4 should get 'audio/mp4' but gets 'audio/mpeg'
    expect(res.headers.get('Content-Type')).toBe('audio/mpeg')
  })
})
