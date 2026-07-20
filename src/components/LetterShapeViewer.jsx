import { useMemo, useState } from 'react'

const labels = [
  { key: 'isolated', title: 'Isolated', urdu: 'اکیلا' },
  { key: 'initial', title: 'Beginning', urdu: 'ابتدائی' },
  { key: 'medial', title: 'Middle', urdu: 'درمیانی' },
  { key: 'final', title: 'End', urdu: 'آخری' },
]

export default function LetterShapeViewer({ letter, allLetters }) {
  const [compare, setCompare] = useState(false)
  const similarLetters = useMemo(
    () => allLetters.filter((item) => letter.similarLetters.includes(item.id)),
    [allLetters, letter.similarLetters],
  )

  return (
    <div className="space-y-4 rounded-[2rem] bg-white p-6 shadow-soft">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-2xl font-black text-primary">Letter shapes</h3>
          <p className="text-sm font-semibold text-slate-500">See how {letter.name} changes through a word.</p>
        </div>
        {similarLetters.length > 0 && (
          <button
            type="button"
            onClick={() => setCompare((current) => !current)}
            className="min-touch rounded-full border border-secondary px-4 py-2 font-bold text-secondary"
          >
            {compare ? 'Hide' : 'Compare'} Similar Letters
          </button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {labels.map((label) => (
          <div key={label.key} className="rounded-3xl bg-background p-4 text-center">
            <p className="text-sm font-black uppercase tracking-wide text-secondary">{label.title}</p>
            <p className="text-sm font-semibold text-slate-500">{label.urdu}</p>
            <p className="mt-4 font-arabic text-6xl text-primary">{letter.positions[label.key]}</p>
          </div>
        ))}
      </div>

      {compare && similarLetters.length > 0 && (
        <div className="grid gap-4 rounded-3xl border border-dashed border-secondary/40 bg-secondary/5 p-4 md:grid-cols-3">
          {[letter, ...similarLetters].map((item) => (
            <div key={item.id} className="rounded-3xl bg-white p-4 text-center shadow-sm">
              <p className="font-arabic text-6xl text-primary">{item.arabic}</p>
              <h4 className="mt-2 text-lg font-black text-primary">{item.name}</h4>
              <p className="text-sm font-semibold text-secondary">
                {item.dotCount === 0 ? 'No dots' : `${item.dotCount} dot${item.dotCount === 1 ? '' : 's'} ${item.dotPosition}`}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
