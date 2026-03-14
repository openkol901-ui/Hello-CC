'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface Voice {
  id: string
  name: string
  referenceAudioPath: string
  referenceText: string
  createdAt: string
}

export default function VoicesPage() {
  const [voices, setVoices] = useState<Voice[]>([])
  const [name, setName] = useState('')
  const [referenceText, setReferenceText] = useState('')
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function fetchVoices() {
    const res = await fetch('/api/voices')
    if (res.ok) {
      const data = await res.json()
      setVoices(data)
    }
  }

  useEffect(() => {
    fetchVoices()
  }, [])

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null
    if (!file) {
      setAudioFile(null)
      return
    }
    const url = URL.createObjectURL(file)
    const audio = new Audio(url)
    audio.addEventListener('loadedmetadata', () => {
      URL.revokeObjectURL(url)
      const duration = audio.duration
      if (duration < 30 || duration > 90) {
        setMessage(`音频时长为 ${Math.round(duration)} 秒，需在 30~90 秒之间`)
        setAudioFile(null)
        if (fileInputRef.current) fileInputRef.current.value = ''
      } else {
        setMessage('')
        setAudioFile(file)
      }
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name || !referenceText || !audioFile) {
      setMessage('请填写所有字段并选择音频文件')
      return
    }

    setLoading(true)
    setMessage('')

    const formData = new FormData()
    formData.append('name', name)
    formData.append('referenceText', referenceText)
    formData.append('audio', audioFile)

    try {
      const res = await fetch('/api/voices', { method: 'POST', body: formData })
      if (res.ok) {
        setMessage('声音保存成功')
        setName('')
        setReferenceText('')
        setAudioFile(null)
        if (fileInputRef.current) fileInputRef.current.value = ''
        await fetchVoices()
      } else {
        const err = await res.json()
        setMessage(`保存失败：${err.error}`)
      }
    } catch {
      setMessage('网络错误，请重试')
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('确认删除此声音？')) return
    const res = await fetch(`/api/voices/${id}`, { method: 'DELETE' })
    if (res.ok) {
      await fetchVoices()
    }
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold tracking-tight">声音管理</h1>

      {/* 添加声音表单 */}
      <Card className="metal-shine">
        <CardHeader>
          <CardTitle>添加克隆声音</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="name">人声名称</Label>
              <Input
                id="name"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="例：我的声音"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="audio">参考音频</Label>
              <Input
                id="audio"
                ref={fileInputRef}
                type="file"
                accept=".mp3,.wav,.mp4"
                onChange={handleFileChange}
              />
              <p className="text-xs text-muted-foreground">仅支持 MP3 / WAV / MP4，时长 30~90 秒</p>
            </div>
            <div className="space-y-1">
              <Label htmlFor="referenceText">文字内容</Label>
              <Textarea
                id="referenceText"
                className="placeholder:text-red-500"
                value={referenceText}
                onChange={e => setReferenceText(e.target.value)}
                placeholder="输入音频中说话的文字内容"
                rows={3}
              />
            </div>
            {message && (
              <p className={`text-sm ${message.includes('成功') ? 'text-green-600' : 'text-red-500'}`}>
                {message}
              </p>
            )}
            <Button type="submit" disabled={loading}>
              {loading ? '保存中...' : '保存声音'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* 声音列表 */}
      <div>
        <h2 className="text-lg font-semibold mb-4">已保存声音（{voices.length}）</h2>
        {voices.length === 0 ? (
          <p className="text-muted-foreground text-sm">暂无声音，请先添加</p>
        ) : (
          <div className="space-y-2">
            {voices.map(voice => (
              <Card key={voice.id} className="metal-shine">
                <CardContent className="flex items-center justify-between py-4">
                  <div>
                    <p className="font-medium">{voice.name}</p>
                    <p className="text-sm text-muted-foreground line-clamp-1">{voice.referenceText}</p>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(voice.id)}
                  >
                    删除
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
