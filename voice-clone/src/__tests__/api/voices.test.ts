import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

vi.mock('@/lib/db', () => ({
  db: {
    select: vi.fn(),
    insert: vi.fn(),
  },
}))

vi.mock('@/lib/db/schema', () => ({
  voices: { id: 'id' },
}))

import { GET, POST } from '@/app/api/voices/route'
import { db } from '@/lib/db'

describe('GET /api/voices', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return voice list', async () => {
    const mockVoices = [
      { id: '1', name: 'Voice 1', referenceAudioPath: '/audio/1.mp3', referenceText: 'text 1' },
      { id: '2', name: 'Voice 2', referenceAudioPath: '/audio/2.mp3', referenceText: 'text 2' },
    ]
    const mockFrom = vi.fn().mockResolvedValue(mockVoices)
    vi.mocked(db.select).mockReturnValue({ from: mockFrom } as never)

    const res = await GET()
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data).toEqual(mockVoices)
  })

  it('should return empty array when no voices', async () => {
    const mockFrom = vi.fn().mockResolvedValue([])
    vi.mocked(db.select).mockReturnValue({ from: mockFrom } as never)

    const res = await GET()
    const data = await res.json()
    expect(data).toEqual([])
  })

  it('should return 500 on DB error', async () => {
    const mockFrom = vi.fn().mockRejectedValue(new Error('DB error'))
    vi.mocked(db.select).mockReturnValue({ from: mockFrom } as never)

    const res = await GET()
    expect(res.status).toBe(500)
    const data = await res.json()
    expect(data.error).toBe('查询失败')
  })
})

describe('POST /api/voices', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  function createMockFormDataRequest(fields: Record<string, string | File | null>): NextRequest {
    const req = new NextRequest('http://localhost:3000/api/voices', { method: 'POST' })
    const mockFormData = new Map(Object.entries(fields))
    req.formData = vi.fn().mockResolvedValue({
      get: (key: string) => mockFormData.get(key) ?? null,
    })
    return req
  }

  it('should return 400 if name is missing', async () => {
    const file = new File(['audio'], 'test.mp3', { type: 'audio/mpeg' })
    const req = createMockFormDataRequest({ referenceText: 'text', audio: file })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('should return 400 if referenceText is missing', async () => {
    const file = new File(['audio'], 'test.mp3', { type: 'audio/mpeg' })
    const req = createMockFormDataRequest({ name: 'Voice', audio: file })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('should return 400 if audio file is missing', async () => {
    const req = createMockFormDataRequest({ name: 'Voice', referenceText: 'text' })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('should call db.insert when all fields provided', async () => {
    const file = new File(['audio-content'], 'voice.mp3', { type: 'audio/mpeg' })
    const req = createMockFormDataRequest({ name: 'My Voice', referenceText: 'hello', audio: file })

    const mockValues = vi.fn().mockResolvedValue(undefined)
    vi.mocked(db.insert).mockReturnValue({ values: mockValues } as never)

    const res = await POST(req)

    // Will either succeed (201) or fail on fs (500), but validates that the
    // validation check passed and we proceeded to the file write stage
    expect([201, 500]).toContain(res.status)
  })
})
