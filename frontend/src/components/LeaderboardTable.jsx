import { useState } from 'react'
import { ArrowDown, ArrowUp, Download } from 'lucide-react'

const COLS = [['rank', 'Rank'], ['file', 'File'], ['match_percent', 'Match %'], ['status', 'Status'], ['matched_terms', 'Matched Terms']]

function downloadCsv(rows) {
  const cell = (v) => {
    let s = String(v)
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}` // block spreadsheet formula injection
    return `"${s.replace(/"/g, '""')}"`
  }
  const lines = [COLS.map(([, label]) => label), ...rows.map((r) => COLS.map(([k]) => (Array.isArray(r[k]) ? r[k].join('; ') : r[k])))]
  const url = URL.createObjectURL(new Blob(['\ufeff' + lines.map((l) => l.map(cell).join(',')).join('\n')], { type: 'text/csv' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: 'leaderboard.csv' })
  a.click()
  URL.revokeObjectURL(url)
}

export default function LeaderboardTable({ rows }) {
  const [sort, setSort] = useState({ key: 'rank', dir: 1 })
  const value = (r) => (sort.key === 'matched_terms' ? r.matched_terms.join(' ') : r[sort.key])
  const sorted = [...rows].sort((a, b) => sort.dir * String(value(a)).localeCompare(String(value(b)), undefined, { numeric: true }))
  const Arrow = sort.dir === 1 ? ArrowUp : ArrowDown
  return (
    <section className="card">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold">Ranked leaderboard</h2>
        <button onClick={() => downloadCsv(rows)} className="flex items-center gap-1 text-sm font-medium text-indigo-600"><Download className="h-4 w-4" />Download CSV</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-slate-500">
            <tr>{COLS.map(([k, label]) => (
              <th key={k} className="p-2" aria-sort={sort.key === k ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
                <button className="flex items-center gap-1 whitespace-nowrap" onClick={() => setSort({ key: k, dir: sort.key === k ? -sort.dir : 1 })}>
                  {label}{sort.key === k && <Arrow className="h-3 w-3" />}
                </button>
              </th>
            ))}</tr>
          </thead>
          <tbody>
            {sorted.map((r) => (
              <tr key={r.rank} className="border-b border-slate-100">
                <td className="p-2">{r.rank}</td>
                <td className="break-all p-2 font-medium">{r.file}</td>
                <td className="w-36 p-2">
                  {r.match_percent.toFixed(2)}%
                  <div className="mt-1 h-1.5 rounded bg-slate-100"><div className="h-full rounded bg-indigo-500" style={{ width: `${Math.min(r.match_percent, 100)}%` }} /></div>
                </td>
                <td className="p-2"><span className={`whitespace-nowrap rounded-full px-2 py-1 text-xs font-medium ${r.status === 'Shortlisted' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>{r.status}</span></td>
                <td className="p-2"><div className="flex min-w-48 flex-wrap gap-1">{r.matched_terms.map((t) => <span key={t} className="rounded bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">{t}</span>)}</div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
