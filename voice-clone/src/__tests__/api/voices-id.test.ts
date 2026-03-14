import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

vi.mock('@/lib/db', () => ({
  db: {
    select: vi.fn(),
    delete: vi.fn(),
  },
}))

vi.mock('@/lib/db/schema', () => ({
  voices: { id: 'id' },
}))

vi.mock('drizzle-orm', () => ({
  eq: vi.fn((col, val) => ({ col, val })),
}))

import { DELETE } from '@/app/api/voices/[id]/route'
import { db } from '@/lib/db'

function createDeleteRequest(id: string) {
  const req = new NextRequest(`http://localhost:3000/api/voices/${id}`, {
    method: 'DELETE',
  })
  const params = Promise.resolve({ id })
  return { req, params }
}

describe('DELETE /api/voices/[id]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return 404 if voice does not exist', async () => {
    const mockFrom = vi.fn().mockReturnValue({
      where: vi.fn().mockResolvedValue([]),
    })
    vi.mocked(db.select).mockReturnValue({ from: mockFrom } as never)

    const { req, params } = createDeleteRequest('nonexistent-id')
    const res = await DELETE(req, { params })

    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('声音不存在')
  })

  it('should delete voice from DB successfully', async () => {
    const mockVoice = {
      id: 'test-id',
      name: 'Test',
      referenceAudioPath: '/audio/test.mp3',
    }
    const mockFrom = vi.fn().mockReturnValue({
      where: vi.fn().mockResolvedValue([mockVoice]),
    })
    vi.mocked(db.select).mockReturnValue({ from: mockFrom } as never)

    const mockDeleteWhere = vi.fn().mockResolvedValue(undefined)
    vi.mocked(db.delete).mockReturnValue({ where: mockDeleteWhere } as never)

    const { req, params } = createDeleteRequest('test-id')
    const res = await DELETE(req, { params })

    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.success).toBe(true)
    expect(db.delete).toHaveBeenCalled()
  })

  it('should return 500 on DB error', async () => {
    const mockFrom = vi.fn().mockReturnValue({
      where: vi.fn().mockRejectedValue(new Error('DB error')),
    })
    vi.mocked(db.select).mockReturnValue({ from: mockFrom } as never)

    const { req, params } = createDeleteRequest('test-id')
    const res = await DELETE(req, { params })

    expect(res.status).toBe(500)
    const data = await res.json()
    expect(data.error).toBe('删除失败')
  })
})
