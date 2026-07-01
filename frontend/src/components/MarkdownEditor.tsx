import { useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { BASE } from '../api/client'

interface Props {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  rows?: number
  symbol?: string
}

function wrapSelection(el: HTMLTextAreaElement, before: string, after: string) {
  const start = el.selectionStart
  const end = el.selectionEnd
  const selected = el.value.slice(start, end)
  const next = el.value.slice(0, start) + before + selected + after + el.value.slice(end)
  const cursor = start + before.length + selected.length + after.length
  return { next, cursor }
}

function prefixLine(el: HTMLTextAreaElement, prefix: string) {
  const start = el.selectionStart
  const lineStart = el.value.lastIndexOf('\n', start - 1) + 1
  const next = el.value.slice(0, lineStart) + prefix + el.value.slice(lineStart)
  return { next, cursor: start + prefix.length }
}

function insertAt(el: HTMLTextAreaElement, text: string) {
  const start = el.selectionStart
  const next = el.value.slice(0, start) + text + el.value.slice(start)
  return { next, cursor: start + text.length }
}

const ImageIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
)

const mdComponents = {
  h1: ({ children }: any) => <h1 className="text-base font-semibold text-white mb-2 mt-1">{children}</h1>,
  h2: ({ children }: any) => <h2 className="text-sm font-semibold text-white mb-1.5 mt-1">{children}</h2>,
  h3: ({ children }: any) => <h3 className="text-sm font-medium text-gray-200 mb-1">{children}</h3>,
  p:  ({ children }: any) => <p className="text-sm text-gray-300 mb-2 leading-relaxed">{children}</p>,
  strong: ({ children }: any) => <strong className="text-white font-semibold">{children}</strong>,
  em:     ({ children }: any) => <em className="text-gray-300 italic">{children}</em>,
  ul: ({ children }: any) => <ul className="list-disc list-inside text-sm text-gray-300 mb-2 space-y-0.5">{children}</ul>,
  ol: ({ children }: any) => <ol className="list-decimal list-inside text-sm text-gray-300 mb-2 space-y-0.5">{children}</ol>,
  li: ({ children }: any) => <li className="text-gray-300">{children}</li>,
  blockquote: ({ children }: any) => <blockquote className="border-l-2 border-white/15 pl-3 text-gray-500 italic mb-2">{children}</blockquote>,
  hr: () => <hr className="border-white/10 my-3" />,
  img: ({ src, alt }: any) => (
    <img
      src={src}
      alt={alt}
      className="max-w-full rounded-lg my-2"
      style={{ border: '1px solid rgba(255,255,255,0.08)' }}
    />
  ),
}

export default function MarkdownEditor({ value, onChange, placeholder, rows = 6 }: Props) {
  const [preview, setPreview] = useState(false)
  const [uploading, setUploading] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  function apply(fn: (el: HTMLTextAreaElement) => { next: string; cursor: number }) {
    const el = textareaRef.current
    if (!el) return
    const { next, cursor } = fn(el)
    onChange(next)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(cursor, cursor)
    })
  }

  async function handleImageFile(file: File) {
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch(`${BASE}/api/uploads`, { method: 'POST', body: fd })
      const { url } = await res.json()
      // Supabase returns an absolute URL; local dev returns a /uploads/... path
      const imageUrl = url.startsWith('http') ? url : `${BASE}${url}`
      apply((el) => insertAt(el, `![](${imageUrl})`))
    } finally {
      setUploading(false)
    }
  }

  const tools = [
    { label: 'H1', title: 'Heading 1',      fn: (el: HTMLTextAreaElement) => prefixLine(el, '# '),   cls: 'font-semibold text-[11px]' },
    { label: 'H2', title: 'Heading 2',      fn: (el: HTMLTextAreaElement) => prefixLine(el, '## '),  cls: 'font-semibold text-[11px]' },
    { label: 'H3', title: 'Heading 3',      fn: (el: HTMLTextAreaElement) => prefixLine(el, '### '), cls: 'font-semibold text-[11px]' },
    { label: 'B',  title: 'Bold',           fn: (el: HTMLTextAreaElement) => wrapSelection(el, '**', '**'), cls: 'font-bold text-[11px]' },
    { label: 'I',  title: 'Italic',         fn: (el: HTMLTextAreaElement) => wrapSelection(el, '*', '*'),   cls: 'italic text-[11px]' },
    { label: '•',  title: 'Unordered list', fn: (el: HTMLTextAreaElement) => prefixLine(el, '- '),   cls: 'text-[13px]' },
    { label: '1.', title: 'Ordered list',   fn: (el: HTMLTextAreaElement) => prefixLine(el, '1. '),  cls: 'text-[10px] font-mono' },
  ]

  const borderStyle = { border: '1px solid rgba(255,255,255,0.1)' }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-0.5">
          {!preview && tools.map(({ label, title, fn, cls }) => (
            <button
              key={title}
              type="button"
              title={title}
              onClick={() => apply(fn)}
              className={`px-1.5 h-7 flex items-center justify-center text-gray-500 hover:text-white rounded transition-colors hover:bg-white/5 ${cls}`}
            >
              {label}
            </button>
          ))}

          {!preview && <span className="w-px h-4 mx-1" style={{ background: 'rgba(255,255,255,0.08)' }} />}

          {!preview && (
            <>
              <button
                type="button"
                title="Insert image"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="px-1.5 h-7 flex items-center justify-center text-gray-500 hover:text-white rounded transition-colors hover:bg-white/5 disabled:opacity-40"
              >
                {uploading ? (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin">
                    <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                    <path d="M12 2a10 10 0 0 1 10 10" />
                  </svg>
                ) : <ImageIcon />}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) handleImageFile(file)
                  e.target.value = ''
                }}
              />
            </>
          )}
        </div>

        <div className="flex rounded-lg overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
          {(['Write', 'Preview'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setPreview(m === 'Preview')}
              className="px-3 py-1 text-xs transition-colors"
              style={{
                background: (m === 'Preview') === preview ? 'rgba(255,255,255,0.08)' : 'transparent',
                color: (m === 'Preview') === preview ? '#fff' : 'rgba(255,255,255,0.3)',
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {!preview && (
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          className="w-full bg-transparent rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-white/20 transition-colors resize-none font-mono"
          style={borderStyle}
        />
      )}

      {preview && (
        <div className="min-h-[120px] rounded-lg px-3 py-2.5" style={borderStyle}>
          {value
            ? <ReactMarkdown components={mdComponents}>{value}</ReactMarkdown>
            : <span className="text-sm text-gray-600">{placeholder}</span>
          }
        </div>
      )}
    </div>
  )
}
