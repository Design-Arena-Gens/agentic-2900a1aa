type MetricsGridProps = {
  outstanding: number;
  overdueTotal: number;
  dueSoonTotal: number;
  overdueCount: number;
  averageDaysOutstanding: number;
  collectionVelocity: number;
};

const metricStyles: Record<string, string> = {
  outstanding: "from-indigo-500/10 via-indigo-500/5 to-transparent border-indigo-500/20",
  overdue: "from-rose-500/10 via-rose-500/5 to-transparent border-rose-500/20",
  dueSoon: "from-amber-500/10 via-amber-500/5 to-transparent border-amber-500/20",
  average: "from-emerald-500/10 via-emerald-500/5 to-transparent border-emerald-500/20"
};

export function MetricsGrid({
  outstanding,
  overdueTotal,
  dueSoonTotal,
  overdueCount,
  averageDaysOutstanding,
  collectionVelocity
}: MetricsGridProps) {
  const summaryCards = [
    {
      key: "outstanding",
      label: "Outstanding Balance",
      value: outstanding.toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
      })
    },
    {
      key: "overdue",
      label: "Overdue Balance",
      value: overdueTotal.toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
      }),
      helper: `${overdueCount} overdue invoices`
    },
    {
      key: "dueSoon",
      label: "Due in 14 Days",
      value: dueSoonTotal.toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
      })
    },
    {
      key: "average",
      label: "Avg Days Outstanding",
      value: `${averageDaysOutstanding} days`,
      helper:
        collectionVelocity > 0
          ? `Collection spread: ${collectionVelocity} days`
          : undefined
    }
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {summaryCards.map(({ key, label, value, helper }) => (
        <article
          key={key}
          className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br p-6 shadow-sm transition hover:shadow-md ${metricStyles[key] ?? metricStyles.outstanding}`}
        >
          <div className="flex items-center justify-between text-sm font-medium text-slate-500">
            <span>{label}</span>
            <span className="rounded-full border border-white/40 bg-white/30 px-2 py-0.5 text-xs text-slate-600 backdrop-blur">
              Live
            </span>
          </div>
          <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">
            {value}
          </p>
          {helper ? (
            <p className="mt-3 text-sm text-slate-600">{helper}</p>
          ) : null}
        </article>
      ))}
    </section>
  );
}

