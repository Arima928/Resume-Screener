import { AlertTriangle } from 'lucide-react'
export default function AlertsBanner({ warnings }) {
  if (!warnings.length) return null
  return (
    <div role="alert" className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
      <p className="mb-2 flex items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4" />Excluded from ranking: {warnings.length}</p>
      <ul className="space-y-1">
        {warnings.map((w, i) => (
          <li key={i} className={w.type === 'error' ? 'text-red-800' : ''}><strong>{w.file}</strong>: {w.message}</li>
        ))}
      </ul>
    </div>
  )
}
