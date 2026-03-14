import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { voices } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { unlink } from 'fs/promises'
import path from 'path'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const [voice] = await db.select().from(voices).where(eq(voices.id, id))
    if (!voice) {
      return NextResponse.json({ error: '声音不存在' }, { status: 404 })
    }

    await db.delete(voices).where(eq(voices.id, id))

    const filePath = path.join(process.cwd(), 'public', voice.referenceAudioPath)
    try {
      await unlink(filePath)
    } catch {
      // 文件不存在时忽略
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: '删除失败' }, { status: 500 })
  }
}
