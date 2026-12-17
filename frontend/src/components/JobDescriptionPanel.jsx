const SAMPLE = `We are hiring a Machine Learning Engineer with strong Python skills. You will build NLP and text classification models using scikit-learn, preprocess data with pandas and numpy, evaluate model performance, and deploy REST APIs. Experience with SQL and Git is a plus.`

export default function JobDescriptionPanel({ value, onChange }) {
  const words = value.trim() ? value.trim().split(/\s+/).length : 0
  return (
    <section className="card flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <label htmlFor="jd" className="font-semibold">Job description</label>
        <button onClick={() => onChange(SAMPLE)} className="text-sm font-medium text-indigo-600 hover:underline">Load Sample JD</button>
      </div>
      <textarea id="jd" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Paste the target job description" className="min-h-64 flex-1 rounded-lg border border-slate-300 p-3 text-sm focus:outline-indigo-500" />
      <p className="text-right text-xs text-slate-500">{words} words, {value.length} characters</p>
    </section>
  )
}
