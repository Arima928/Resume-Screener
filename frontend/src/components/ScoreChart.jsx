import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const short = (s) => (s.length > 18 ? `${s.slice(0, 17)}…` : s)

export default function ScoreChart({ rows }) {
  const data = rows.map((r) => ({ ...r, label: `${r.rank}. ${r.file}` }))
  return (
    <section className="card">
      <h2 className="font-semibold">Match % by candidate</h2>
      <p className="mb-3 text-sm text-slate-500"><span className="text-emerald-600">■</span> Shortlisted <span className="ml-3 text-slate-400">■</span> Not shortlisted</p>
      <ResponsiveContainer width="100%" height={data.length * 40 + 40}>
        <BarChart data={data} layout="vertical" margin={{ right: 16 }}>
          <XAxis type="number" unit="%" />
          <YAxis type="category" dataKey="label" width={130} tickFormatter={short} tick={{ fontSize: 12 }} />
          <Tooltip formatter={(v) => [`${v}%`, 'Match']} />
          <Bar dataKey="match_percent" radius={[0, 4, 4, 0]}>
            {data.map((r) => <Cell key={r.rank} fill={r.status === 'Shortlisted' ? '#059669' : '#94a3b8'} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </section>
  )
}
