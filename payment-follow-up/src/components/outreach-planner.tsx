"use client";

import { useState } from "react";
import { Invoice } from "@/lib/data";

type OutreachPlannerProps = {
  invoice: Invoice | undefined;
  onSchedule: (payload: {
    invoiceId: string;
    channel: "email" | "call" | "reminder" | "note";
    dueDate: string;
    summary: string;
  }) => void;
};

const channels: Array<{ value: "email" | "call" | "reminder" | "note"; label: string }> = [
  { value: "email", label: "Email" },
  { value: "call", label: "Call" },
  { value: "reminder", label: "Reminder" },
  { value: "note", label: "Internal note" }
];

export function OutreachPlanner({ invoice, onSchedule }: OutreachPlannerProps) {
  const formatLocal = (date: Date) => {
    const adjusted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return adjusted.toISOString().slice(0, 16);
  };

  const computeDefaultDueDate = () => {
    const target = new Date();
    const status = invoice?.status;
    const offset =
      status === "overdue" ? 1 : status === "dueSoon" ? 2 : status === "current" ? 5 : 3;
    target.setDate(target.getDate() + offset);
    target.setHours(10, 0, 0, 0);
    return formatLocal(target);
  };

  const [channel, setChannel] = useState<"email" | "call" | "reminder" | "note">("email");
  const [dueDate, setDueDate] = useState<string>(() => computeDefaultDueDate());
  const [summary, setSummary] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!invoice) {
      return;
    }

    setIsSubmitting(true);
    onSchedule({
      invoiceId: invoice.id,
      channel,
      dueDate,
      summary: summary.trim() || `Follow-up ${channel} for ${invoice.clientName}`
    });
    setSummary("");
    setChannel("email");
    setDueDate(computeDefaultDueDate());
    setIsSubmitting(false);
  };

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <header className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
            Next touchpoint
          </p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900">Schedule follow-up</h3>
        </div>
      </header>

      {!invoice ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-sm text-slate-500">
          Select an invoice to create a follow-up task.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Channel
            </label>
            <div className="flex flex-wrap gap-2">
              {channels.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setChannel(option.value)}
                  className={`rounded-full border px-3 py-1.5 text-sm transition ${
                    channel === option.value
                      ? "border-indigo-400 bg-indigo-500 text-white shadow-sm"
                      : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="next-touchpoint-date"
              className="text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              Target time
            </label>
            <input
              id="next-touchpoint-date"
              type="datetime-local"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="sm:col-span-2 space-y-2">
            <label
              htmlFor="touchpoint-notes"
              className="text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              Talking points / notes
            </label>
            <textarea
              id="touchpoint-notes"
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              placeholder={`Outline the goal for this ${channel} touchpoint...`}
              rows={4}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="sm:col-span-2 flex items-center justify-end gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-full bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-indigo-400"
            >
              {isSubmitting ? "Scheduling..." : "Add follow-up"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
