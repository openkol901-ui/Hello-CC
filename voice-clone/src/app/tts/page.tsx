'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Voice {
  id: string
  name: string
}

const PRESET_VOICES = [
  { id: 'preset_egirl', name: 'E-girl（女声）' },
  { id: 'preset_energetic_male', name: 'Energetic Male（男声活力）' },
  { id: 'preset_sarah', name: 'Sarah（女声）' },
  { id: 'preset_adrian', name: 'Adrian（男声）' },
  { id: 'preset_selene', name: 'Selene（女声）' },
  { id: 'preset_ethan', name: 'Ethan（男声）' },
]

export default function TTSPage() {
  const [text, setText] = useState('')
  const [voiceId, setVoiceId] = useState('')
  const [format, setFormat] = useState<'mp3' | 'wav' | 'mp4'>('mp3')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [clonedVoices, setClonedVoices] = useState<Voice[]>([])
  const audioRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    fetch('/api/voices')
      .then(res => res.json())
      .then(data => setClonedVoices(data))
      .catch(() => {})
  }, [])

  async function handleGenerate() {
    if (!text.trim()) { setError('请输入文字'); return }
    if (!voiceId) { setError('请选择声音'); return }

    setLoading(true)
    setError('')
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl)
      setAudioUrl(null)
    }

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voiceId, format }),
      })

      if (!res.ok) {
        const err = await res.json()
        setError(err.error || '生成失败')
        return
      }

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      setAudioUrl(url)
    } catch {
      setError('网络错误，请重试')
    } finally {
      setLoading(false)
    }
  }

  function handleDownload() {
    if (!audioUrl) return
    const a = document.createElement('a')
    a.href = audioUrl
    a.download = `tts-output.${format}`
    a.click()
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">文本转语音</h1>

      <Card className="metal-shine">
        <CardHeader>
          <CardTitle>生成设置</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 文本输入 */}
          <div className="space-y-1">
            <Label htmlFor="text">输入文字</Label>
            <Textarea
              id="text"
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="在此输入要转换的文字..."
              rows={5}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* 声音选择 */}
            <div className="space-y-1">
              <Label>选择声音</Label>
              <Select value={voiceId} onValueChange={(v) => setVoiceId(v ?? '')}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择声音" />
                </SelectTrigger>
                <SelectContent>
                  {clonedVoices.length > 0 && (
                    <>
                      <div className="px-2 py-1 text-xs text-muted-foreground font-medium">我的克隆声音</div>
                      {clonedVoices.map(v => (
                        <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                      ))}
                      <div className="px-2 py-1 text-xs text-muted-foreground font-medium mt-1">预设声音</div>
                    </>
                  )}
                  {clonedVoices.length === 0 && (
                    <div className="px-2 py-1 text-xs text-muted-foreground font-medium">预设声音</div>
                  )}
                  {PRESET_VOICES.map(v => (
                    <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* 格式选择 */}
            <div className="space-y-1">
              <Label>输出格式</Label>
              <Select value={format} onValueChange={v => setFormat(v as 'mp3' | 'wav' | 'mp4')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mp3">MP3</SelectItem>
                  <SelectItem value="wav">WAV</SelectItem>
                  <SelectItem value="mp4">MP4</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <Button onClick={handleGenerate} disabled={loading} className="w-full">
            {loading ? '生成中...' : '生成语音'}
          </Button>
        </CardContent>
      </Card>

      {/* 播放区域 */}
      {audioUrl && (
        <Card className="metal-shine">
          <CardHeader>
            <CardTitle>生成结果</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <audio controls src={audioUrl} className="w-full" />
            <Button variant="outline" onClick={handleDownload} className="w-full">
              下载 {format.toUpperCase()}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
