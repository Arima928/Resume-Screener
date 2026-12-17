import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import Header from './components/Header'
import UploadPanel from './components/UploadPanel'
import JobDescriptionPanel from './components/JobDescriptionPanel'
import AlertsBanner from './components/AlertsBanner'
import LeaderboardTable from './components/LeaderboardTable'
import ScoreChart from './components/ScoreChart'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function App() {
  const [files, setFiles] = useState([])
  const [jd, setJd] = useState('')
  const [size, setSize] = useState(3)
  const [result, setResult] = useState(null)
  const [errors, setErrors] = useState([])
  const [loading, setLoading] = useState(false)

  // Changing any input clears old results so they never look current.
  const change = (setter) => (value) => { setter(value); setResult(null); setErrors([]) }

  async function rank() {
    const problems = []
    if (!files.length) problems.push('Add at least one PDF or DOCX resume.')
    if (!jd.trim()) problems.push('Enter a job description.')
    if (!(Number.isInteger(+size) && size >= 1 && size <= 50)) problems.push('Shortlist size must be a whole number from 1 to 50.')
    setErrors(problems)
    if (problems.length) return

    const body = new FormData()
    files.forEach((f) => body.append('files', f))
    body.append('job_description', jd)
    body.append('shortlist_size', size)
    setLoading(true)
    setResult(null)
    try {
      const res = await fetch(`${API}/api/rank`, { method: 'POST', body })
      const data = await res.json()
      if (!res.ok) throw new Error(typeof data.detail === 'string' ? data.detail : 'The request was invalid.')
      setResult(data)
    } catch (e) {
      setErrors([e instanceof TypeError ? `Can't reach the server at ${API}. Check that the backend is running.` : e.message])
    } finally {
      setLoading(false)
    }
  }

  const s = result?.summary
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <fieldset disabled={loading} className="grid gap-6 lg:grid-cols-2">
          <UploadPanel files={files} setFiles={change(setFiles)} size={size} setSize={change(setSize)} disabled={loading} />
          <JobDescriptionPanel value={jd} onChange={change(setJd)} />
        </fieldset>
        {errors.length > 0 && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {errors.map((e) => <p key={e}>{e}</p>)}
          </div>
        )}
        <button onClick={rank} disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-70">
          {loading && <Loader2 className="h-5 w-5 animate-spin" />}
          {loading ? 'Reading and scoring resumes...' : 'Rank Candidates'}
        </button>
        {result && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              {[['Total Uploaded', s.total_uploaded], ['Successfully Scored', s.total_scored], ['Shortlisted', s.shortlisted_count]].map(([label, n]) => (
                <div key={label} className="card"><p className="text-sm text-slate-500">{label}</p><p className="text-3xl font-bold">{n}</p></div>
              ))}
            </div>
            <AlertsBanner warnings={result.warnings} />
            {result.leaderboard.length ? (
              <>
                <LeaderboardTable rows={result.leaderboard} />
                <ScoreChart rows={result.leaderboard} />
              </>
            ) : <p className="card text-slate-600">No resumes could be scored. Upload text-based PDF or DOCX files.</p>}
          </>
        )}
      </main>
      <footer className="px-4 py-8 text-center text-sm text-slate-500">
        Match % measures shared vocabulary with the job description, not suitability for the role.
      </footer>
    </div>
  )
}
