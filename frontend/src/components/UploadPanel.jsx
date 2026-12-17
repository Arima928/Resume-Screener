import { useState } from 'react'
import { Upload, X } from 'lucide-react'

const fmt = (b) => (b < 1048576 ? `${Math.ceil(b / 1024)} KB` : `${(b / 1048576).toFixed(1)} MB`)
const key = (f) => `${f.name}-${f.size}-${f.lastModified}`

export default function UploadPanel({ files, setFiles, size, setSize, disabled }) {
  const [over, setOver] = useState(false)
  const [skipped, setSkipped] = useState([])

  function add(list) {
    if (disabled) return
    const incoming = [...list]
    const valid = incoming.filter((f) => /\.(pdf|docx)$/i.test(f.name))
    setSkipped(incoming.filter((f) => !valid.includes(f)).map((f) => f.name))
    const have = new Set(files.map(key))
    setFiles([...files, ...valid.filter((f) => !have.has(key(f)))])
  }

  return (
    <section className="card space-y-4">
      <h2 className="font-semibold">Candidate files</h2>
      <label
        onDragOver={(e) => { e.preventDefault(); setOver(true) }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files) }}
        className={`flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed p-8 text-center text-sm focus-within:ring-2 focus-within:ring-indigo-500 ${over ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300'}`}>
        <Upload className="h-6 w-6 text-indigo-600" />
        Drop PDF or DOCX resumes here, or click to browse
        <input type="file" multiple accept=".pdf,.docx" className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = '' }} />
      </label>
      {skipped.length > 0 && <p className="text-sm text-amber-700">Not added (PDF or DOCX only): {skipped.join(', ')}</p>}
      <ul className="flex flex-wrap gap-2">
        {files.map((f) => (
          <li key={key(f)} className="flex max-w-full items-center gap-2 rounded-full bg-slate-100 py-1 pl-3 pr-2 text-sm">
            <span className="truncate">{f.name}</span>
            <span className="shrink-0 text-slate-500">{fmt(f.size)}</span>
            <button aria-label={`Remove ${f.name}`} onClick={() => setFiles(files.filter((x) => x !== f))}><X className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
      <label className="flex items-center gap-3 text-sm">
        Shortlist size
        <input type="number" min="1" max="50" value={size} onChange={(e) => setSize(e.target.value)} className="w-20 rounded-md border border-slate-300 px-2 py-1" />
      </label>
    </section>
  )
}
