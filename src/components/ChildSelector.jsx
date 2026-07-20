import { useState } from 'react'

export default function ChildSelector({ childProfiles, currentChild, onSelect, onCreate }) {
  const [childName, setChildName] = useState('')
  const [age, setAge] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!childName.trim() || !age) {
      return
    }

    await onCreate(childName.trim(), Number(age))
    setChildName('')
    setAge('')
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="rounded-[2rem] bg-white p-6 shadow-soft">
        <h2 className="text-3xl font-black text-primary">Choose a learner</h2>
        <p className="mt-2 text-slate-600">Each child gets a separate AI path and mastery dashboard.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {childProfiles.length === 0 && (
            <div className="rounded-3xl border border-dashed border-secondary/40 bg-background p-6 text-center text-slate-500 sm:col-span-2">
              No children yet. Add your first learner to begin.
            </div>
          )}
          {childProfiles.map((child) => (
            <button
              key={child.id}
              type="button"
              onClick={() => onSelect(child)}
              className={`min-touch rounded-3xl border p-5 text-left transition ${currentChild?.id === child.id ? 'border-secondary bg-secondary text-white shadow-lg' : 'border-slate-100 bg-background text-slate-700'}`}
            >
              <p className="text-2xl font-black">{child.name}</p>
              <p className="mt-1 font-semibold">Age {child.age}</p>
              <div className="mt-4 flex items-center justify-between text-sm font-bold">
                <span>{child.masteryPercent || 0}% mastery</span>
                <span>{child.streak || 0} day streak</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="rounded-[2rem] bg-white p-6 shadow-soft">
        <h3 className="text-2xl font-black text-primary">Add child profile</h3>
        <div className="mt-5 space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-600">Child name</span>
            <input
              value={childName}
              onChange={(event) => setChildName(event.target.value)}
              className="min-touch w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none ring-secondary/20 transition focus:ring-4"
              placeholder="Fatima"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-600">Age</span>
            <input
              type="number"
              min="3"
              max="12"
              value={age}
              onChange={(event) => setAge(event.target.value)}
              className="min-touch w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none ring-secondary/20 transition focus:ring-4"
              placeholder="6"
            />
          </label>
          <button type="submit" className="min-touch w-full rounded-2xl bg-primary px-5 py-3 font-black text-white">
            Add learner
          </button>
        </div>
      </form>
    </div>
  )
}
