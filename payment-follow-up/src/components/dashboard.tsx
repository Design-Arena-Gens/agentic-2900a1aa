"use client";

import { useMemo, useState } from "react";
import { FollowUpAction, Invoice } from "@/lib/data";
import { calculateMetrics, differenceInDays, formatCurrency } from "@/lib/utils";
import { MetricsGrid } from "@/components/metrics-grid";
import { InvoiceTable } from "@/components/invoice-table";
import { FollowUpDetail } from "@/components/follow-up-detail";
import { FollowUpPlaybook } from "@/components/follow-up-playbook";
import { OutreachPlanner } from "@/components/outreach-planner";

type DashboardProps = {
  initialInvoices: Invoice[];
  initialHistory: FollowUpAction[];
};

type StatusFilter = Invoice["status"] | "all";
type PriorityFilter = Invoice["priority"] | "all";

export function Dashboard({ initialInvoices, initialHistory }: DashboardProps) {
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [history, setHistory] = useState<FollowUpAction[]>(initialHistory);
  const [selectedId, setSelectedId] = useState<string | undefined>(initialInvoices[0]?.id);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");
  const [ownerFilter, setOwnerFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [flash, setFlash] = useState<string | null>(null);

  const owners = useMemo(
    () => Array.from(new Set(initialInvoices.map((invoice) => invoice.owner))),
    [initialInvoices]
  );

  const filteredInvoices = useMemo(() => {
    return invoices.filter((invoice) => {
      const matchesStatus = statusFilter === "all" || invoice.status === statusFilter;
      const matchesPriority = priorityFilter === "all" || invoice.priority === priorityFilter;
      const matchesOwner = ownerFilter === "all" || invoice.owner === ownerFilter;
      const query = searchTerm.trim().toLowerCase();
      const matchesQuery =
        query.length === 0 ||
        invoice.clientName.toLowerCase().includes(query) ||
        invoice.company.toLowerCase().includes(query) ||
        invoice.id.toLowerCase().includes(query);
      return matchesStatus && matchesPriority && matchesOwner && matchesQuery;
    });
  }, [invoices, statusFilter, priorityFilter, ownerFilter, searchTerm]);

  const metrics = useMemo(() => calculateMetrics(invoices), [invoices]);
  const selectedInvoice = invoices.find((invoice) => invoice.id === selectedId);
  const selectedDaysDelta = selectedInvoice ? differenceInDays(selectedInvoice.dueDate) : 0;
  const selectedDaysPastDue =
    selectedInvoice && selectedDaysDelta > 0 ? selectedDaysDelta : undefined;

  const overdueRecovery = invoices
    .filter((invoice) => invoice.status === "overdue")
    .reduce((acc, invoice) => acc + invoice.amountDue, 0);

  const dueSoonWindow = invoices
    .filter((invoice) => invoice.status === "dueSoon")
    .reduce((acc, invoice) => acc + invoice.amountDue, 0);

  const handleStageChange = (invoiceId: string, stage: Invoice["followUpStage"]) => {
    setInvoices((current) =>
      current.map((invoice) =>
        invoice.id === invoiceId
          ? {
              ...invoice,
              followUpStage: stage
            }
          : invoice
      )
    );
  };

  const handleStatusChange = (invoiceId: string, status: Invoice["status"]) => {
    setInvoices((current) =>
      current.map((invoice) =>
        invoice.id === invoiceId
          ? {
              ...invoice,
              status
            }
          : invoice
      )
    );
  };

  const handleOwnerChange = (invoiceId: string, owner: string) => {
    setInvoices((current) =>
      current.map((invoice) =>
        invoice.id === invoiceId
          ? {
              ...invoice,
              owner
            }
          : invoice
      )
    );
  };

  const handleSchedule = (payload: {
    invoiceId: string;
    channel: "email" | "call" | "reminder" | "note";
    dueDate: string;
    summary: string;
  }) => {
    const identifier = `ACT-${Math.floor(Math.random() * 9000 + 1000)}`;
    const timestamp = new Date().toISOString();
    const targetDate = new Date(payload.dueDate).toLocaleString();
    setHistory((current) => [
      {
        id: identifier,
        invoiceId: payload.invoiceId,
        type: payload.channel,
        performedBy: selectedInvoice?.owner ?? "You",
        timestamp,
        summary: `${payload.summary} · Target: ${targetDate}`,
        outcome: "pending"
      },
      ...current
    ]);

    setInvoices((current) =>
      current.map((invoice) =>
        invoice.id === payload.invoiceId
          ? {
              ...invoice,
              lastContacted: new Date().toISOString().slice(0, 10)
            }
          : invoice
      )
    );

    setFlash(
      `Follow-up ${payload.channel} scheduled for ${selectedInvoice?.clientName ?? "client"} on ${new Date(
        payload.dueDate
      ).toLocaleString()}`
    );

    setTimeout(() => setFlash(null), 4000);
  };

  return (
    <div className="flex flex-col gap-6">
      {flash ? (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 shadow-sm">
          <span>{flash}</span>
          <button
            type="button"
            onClick={() => setFlash(null)}
            className="rounded-full border border-emerald-300 bg-white px-2 py-0.5 text-xs font-semibold text-emerald-600"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      <div className="rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-500/10 via-indigo-500/10 to-transparent p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
              Collections focus
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">
              Payment follow-up workspace
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Prioritize outreach, track touchpoints, and coordinate next actions across your open receivables.
            </p>
          </div>
          <div className="rounded-xl border border-white/60 bg-white/70 px-4 py-3 text-right text-sm text-slate-600 backdrop-blur">
            <p className="font-medium text-slate-700">Overdue Exposure</p>
            <p className="text-lg font-semibold text-rose-600">
              {formatCurrency(overdueRecovery, "USD")}
            </p>
            <p className="mt-2 text-xs uppercase tracking-wider text-slate-400">Due within 14 days</p>
            <p className="text-sm font-medium text-amber-600">
              {formatCurrency(dueSoonWindow, "USD")}
            </p>
          </div>
        </div>
      </div>

      <MetricsGrid {...metrics} />

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
              Pipeline
            </p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900">
              Active invoices
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Filter by status, owner, or priority to focus your outreach.
            </p>
          </div>
          <div className="flex w-full flex-wrap gap-3 lg:w-auto lg:justify-end">
            <div className="flex w-full items-center rounded-full border border-slate-200 bg-slate-50 pl-3 focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-100 lg:w-60">
              <span className="text-slate-400">🔍</span>
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search client or invoice"
                className="w-full bg-transparent px-3 py-2 text-sm text-slate-700 outline-none"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
              className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-600 outline-none transition hover:border-indigo-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="all">All statuses</option>
              <option value="current">Current</option>
              <option value="dueSoon">Due soon</option>
              <option value="overdue">Overdue</option>
              <option value="paid">Paid</option>
            </select>
            <select
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value as PriorityFilter)}
              className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-600 outline-none transition hover:border-indigo-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="all">All priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <select
              value={ownerFilter}
              onChange={(event) => setOwnerFilter(event.target.value)}
              className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-600 outline-none transition hover:border-indigo-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="all">All owners</option>
              {owners.map((owner) => (
                <option key={owner} value={owner}>
                  {owner}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("all");
                setPriorityFilter("all");
                setOwnerFilter("all");
                setSearchTerm("");
              }}
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="mt-6">
          <InvoiceTable
            invoices={filteredInvoices}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onStageChange={handleStageChange}
            onStatusChange={handleStatusChange}
            onOwnerChange={handleOwnerChange}
            ownerOptions={owners}
          />
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <FollowUpDetail invoice={selectedInvoice} actions={history} />
        <div className="flex flex-col gap-6">
          <FollowUpPlaybook
            stage={selectedInvoice?.followUpStage ?? "Initial"}
            clientName={selectedInvoice?.clientName}
            invoiceId={selectedInvoice?.id}
            amount={
              selectedInvoice
                ? formatCurrency(selectedInvoice.amountDue, selectedInvoice.currency)
                : undefined
            }
            dueDate={selectedInvoice?.dueDate}
            daysPastDue={selectedDaysPastDue}
          />
          <OutreachPlanner
            key={selectedInvoice?.id ?? "unassigned"}
            invoice={selectedInvoice}
            onSchedule={handleSchedule}
          />
        </div>
      </div>
    </div>
  );
}
