import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { voices } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { generateTTS } from '@/lib/fish-audio'
import { readFile } from 'fs/promises'
import path from 'path'

const PRESET_PREFIX = 'preset_'

export async function POST(request: NextRequest) {
  try {
    const { text, voiceId, format = 'mp3' } = await request.json()

    if (!text || !voiceId) {
      return NextResponse.json({ error: '缺少 text 或 voiceId' }, { status: 400 })
    }

    let referenceAudio: string | undefined
    let referenceText: string | undefined

    if (!voiceId.startsWith(PRESET_PREFIX)) {
      const [voice] = await db.select().from(voices).where(eq(voices.id, voiceId))
      if (!voice) {
        return NextResponse.json({ error: '声音不存在' }, { status: 404 })
      }
      const audioFilePath = path.join(process.cwd(), 'public', voice.referenceAudioPath)
      const audioBuffer = await readFile(audioFilePath)
      referenceAudio = audioBuffer.toString('base64')
      referenceText = voice.referenceText
    }

    const fishResponse = await generateTTS({
      text,
      format: format as 'mp3' | 'wav',
      referenceAudio,
      referenceText,
    })

    const audioBuffer = await fishResponse.arrayBuffer()

    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        'Content-Type': format === 'wav' ? 'audio/wav' : 'audio/mpeg',
        'Content-Disposition': `attachment; filename="tts-output.${format}"`,
      },
    })
  } catch (error) {
    console.error(error)
    const message = error instanceof Error ? error.message : '生成失败'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
