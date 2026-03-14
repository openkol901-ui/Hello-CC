import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import Link from 'next/link'
import { ThemeToggle } from '@/components/theme-toggle'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: '声音克隆工具',
  description: '基于 Fish Audio 的声音克隆和文本转语音工具',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme:dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})()` }} />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}>
        {/* Metallic header with glass effect */}
        <header className="sticky top-0 z-50 border-b border-metal glass bg-background/80">
          <nav className="max-w-4xl mx-auto px-4 h-14 flex items-center gap-6">
            <span className="font-semibold text-sm tracking-wide bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
              声音克隆工具
            </span>
            <Link href="/tts" className="text-sm hover:text-foreground text-muted-foreground transition-colors">
              文本转语音
            </Link>
            <Link href="/voices" className="text-sm hover:text-foreground text-muted-foreground transition-colors">
              声音管理
            </Link>
            <ThemeToggle />
          </nav>
        </header>
        <main className="max-w-4xl mx-auto px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  )
}
