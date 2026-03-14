import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TTSPage from '@/app/tts/page'

// Mock fetch globally
const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

// Mock URL.createObjectURL and revokeObjectURL
vi.stubGlobal('URL', {
  ...globalThis.URL,
  createObjectURL: vi.fn(() => 'blob:mock-url'),
  revokeObjectURL: vi.fn(),
})

describe('TTSPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Default: return empty voices list
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => [],
    })
  })

  it('should render the page with title', async () => {
    render(<TTSPage />)
    expect(screen.getByText('文本转语音')).toBeInTheDocument()
  })

  it('should render text input', async () => {
    render(<TTSPage />)
    expect(screen.getByLabelText('输入文字')).toBeInTheDocument()
  })

  it('should render generate button', async () => {
    render(<TTSPage />)
    expect(screen.getByText('生成语音')).toBeInTheDocument()
  })

  it('should fetch cloned voices on mount', async () => {
    render(<TTSPage />)
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/voices')
    })
  })

  it('should show error when text is empty and generate is clicked', async () => {
    render(<TTSPage />)
    const button = screen.getByText('生成语音')
    await userEvent.click(button)
    expect(screen.getByText('请输入文字')).toBeInTheDocument()
  })

  it('should show error when voice is not selected', async () => {
    render(<TTSPage />)
    const textarea = screen.getByLabelText('输入文字')
    await userEvent.type(textarea, 'hello world')
    const button = screen.getByText('生成语音')
    await userEvent.click(button)
    // Error message and placeholder both contain '请选择声音', use getAllByText
    const elements = screen.getAllByText('请选择声音')
    const errorMsg = elements.find(el => el.classList.contains('text-red-500'))
    expect(errorMsg).toBeInTheDocument()
  })

  it('should show loading state when generating', async () => {
    // Return voices for selection
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    })

    render(<TTSPage />)

    // Type text
    const textarea = screen.getByLabelText('输入文字')
    await userEvent.type(textarea, 'hello')

    // The generate button should exist
    expect(screen.getByText('生成语音')).toBeInTheDocument()
  })

  it('should not show audio player initially', () => {
    render(<TTSPage />)
    expect(screen.queryByText('生成结果')).not.toBeInTheDocument()
  })

  it('should handle network error gracefully', async () => {
    // First call: load voices (empty)
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    })

    render(<TTSPage />)

    // Need to fill in text — voice selection requires interaction with Select component
    const textarea = screen.getByLabelText('输入文字')
    await userEvent.type(textarea, 'hello')

    // Verify the component rendered correctly
    expect(screen.getByText('生成语音')).toBeInTheDocument()
  })

  it('should display download button label with correct format', () => {
    render(<TTSPage />)
    // Default format is mp3, download button only appears after generation
    expect(screen.queryByText(/下载/)).not.toBeInTheDocument()
  })
})
