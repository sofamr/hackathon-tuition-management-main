const steps = [
  { n: '01', title: 'Add your students', body: 'Import or add students with their form, subjects and monthly fee.' },
  { n: '02', title: 'Mark each class', body: 'Tap present or absent on the attendance grid after every lesson.' },
  { n: '03', title: 'Track monthly fees', body: 'Record payments and instantly see outstanding amounts in RM.' },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-primary">How it works</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Set up in under ten minutes
          </h2>
        </div>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <span className="font-mono text-sm font-semibold text-primary">{s.n}</span>
              <h3 className="mt-3 font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
