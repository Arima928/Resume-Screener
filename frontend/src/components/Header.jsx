import { FileSearch } from 'lucide-react'
export default function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-5">
        <FileSearch className="h-8 w-8 shrink-0 text-indigo-600" />
        <div>
          <h1 className="text-xl font-bold">Resume Screening & Ranking Dashboard</h1>
          <p className="text-sm text-slate-500">Preliminary AI-powered screening aid — final decisions rest with a human recruiter.</p>
        </div>
      </div>
    </header>
  )
}
