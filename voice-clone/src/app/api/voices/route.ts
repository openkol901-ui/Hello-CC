import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { voices } from '@/lib/db/schema'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { randomUUID } from 'crypto'

export async function GET() {
  try {
    const list = await db.select().from(voices)
    return NextResponse.json(list)
  } catch (error) {
    return NextResponse.json({ error: '查询失败' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const name = formData.get('name') as string
    const referenceText = formData.get('referenceText') as string
    const audioFile = formData.get('audio') as File

    if (!name || !referenceText || !audioFile) {
      return NextResponse.json({ error: '缺少必填字段' }, { status: 400 })
    }

    const audioDir = path.join(process.cwd(), 'public', 'audio')
    await mkdir(audioDir, { recursive: true })

    const ext = audioFile.name.split('.').pop() || 'mp3'
    const fileName = `${randomUUID()}.${ext}`
    const filePath = path.join(audioDir, fileName)
    const buffer = Buffer.from(await audioFile.arrayBuffer())
    await writeFile(filePath, buffer)

    const id = randomUUID()
    const newVoice = {
      id,
      name,
      referenceAudioPath: `/audio/${fileName}`,
      referenceText,
      createdAt: new Date(),
    }
    await db.insert(voices).values(newVoice)

    return NextResponse.json(newVoice, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: '创建失败' }, { status: 500 })
  }
}
