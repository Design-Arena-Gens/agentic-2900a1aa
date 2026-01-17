"use client";

import { FollowUpAction, Invoice } from "@/lib/data";
import { formatCurrency, formatDate, getFollowUpRecommendation, getInvoiceStatusLabel } from "@/lib/utils";

type FollowUpDetailProps = {
  invoice: Invoice | undefined;
  actions: FollowUpAction[];
};

const outcomeBadge: Record<FollowUpAction["outcome"], string> = {
  pending: "bg-slate-100 text-slate-700",
  successful: "bg-emerald-100 text-emerald-700",
  unsuccessful: "bg-rose-100 text-rose-700"
};

export function FollowUpDetail({ invoice, actions }: FollowUpDetailProps) {
  if (!invoice) {
    return (
      <div className="flex h-full min-h-[28rem] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-10 text-center">
        <h3 className="text-lg font-semibold text-slate-700">Select an invoice to view details</h3>
        <p className="max-w-sm text-sm text-slate-500">
          Choose an invoice on the left to review context, recent touchpoints, and recommended next steps.
        </p>
      </div>
    );
  }

  const recentActions = actions
    .filter((action) => action.invoiceId === invoice.id)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <section className="flex h-full min-h-[28rem] flex-col gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <header className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
          {invoice.id}
        </span>
        <h2 className="text-2xl font-semibold text-slate-900">{invoice.clientName}</h2>
        <p className="text-sm text-slate-500">{invoice.company}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 rounded-xl bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Invoice
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900">
              {formatCurrency(invoice.amountDue, invoice.currency)}
            </span>
            <span className="inline-flex rounded-full bg-slate-900/5 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              {getInvoiceStatusLabel(invoice.status)}
            </span>
            <span className="inline-flex rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
              {invoice.followUpStage}
            </span>
          </div>
          <p className="text-sm text-slate-500">
            Due {formatDate(invoice.dueDate)} · Last contacted {formatDate(invoice.lastContacted)}
          </p>
        </div>
        <div className="space-y-2 rounded-xl border border-indigo-100 bg-indigo-50/70 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
            Recommendation
          </p>
          <p className="text-sm text-slate-700">{getFollowUpRecommendation(invoice)}</p>
          <p className="text-xs text-slate-500">
            Owner: <span className="font-medium text-slate-700">{invoice.owner}</span>
          </p>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Engagement History
        </h3>
        <ol className="mt-3 space-y-3">
          {recentActions.length > 0 ? (
            recentActions.map((action) => (
              <li
                key={action.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/60"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-700 font-medium capitalize">{action.type}</span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-500">{formatDate(action.timestamp)}</span>
                  </div>
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${outcomeBadge[action.outcome]}`}>
                    {action.outcome}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{action.summary}</p>
                <p className="mt-2 text-xs text-slate-500">Logged by {action.performedBy}</p>
              </li>
            ))
          ) : (
            <li className="rounded-xl border border-dashed border-slate-200 bg-slate-50/40 p-4 text-sm text-slate-500">
              No previous touchpoints have been recorded for this invoice yet.
            </li>
          )}
        </ol>
      </div>

      <div className="mt-auto space-y-2 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
          Quick context
        </p>
        <dl className="grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-700">Email</span>
            <span className="truncate text-indigo-600">{invoice.contactEmail}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-700">Priority</span>
            <span className="capitalize">{invoice.priority}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-700">Owner</span>
            <span>{invoice.owner}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-700">Notes</span>
            <span className="flex-1 text-slate-600">{invoice.notes}</span>
          </div>
        </dl>
      </div>
    </section>
  );
}

