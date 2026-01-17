"use client";

import { Invoice } from "@/lib/data";
import { differenceInDays, formatCurrency, formatDate, getInvoiceStatusLabel } from "@/lib/utils";

type InvoiceTableProps = {
  invoices: Invoice[];
  selectedId?: string;
  onSelect: (invoiceId: string) => void;
  onStageChange: (invoiceId: string, stage: Invoice["followUpStage"]) => void;
  onStatusChange: (invoiceId: string, status: Invoice["status"]) => void;
  onOwnerChange: (invoiceId: string, owner: string) => void;
  ownerOptions: string[];
};

const statusColors: Record<Invoice["status"], string> = {
  current: "bg-slate-100 text-slate-600 border border-slate-200",
  dueSoon: "bg-amber-100 text-amber-800 border border-amber-200",
  overdue: "bg-rose-100 text-rose-700 border border-rose-200",
  paid: "bg-emerald-100 text-emerald-700 border border-emerald-200"
};

const stageOptions: Invoice["followUpStage"][] = ["Initial", "Reminder", "Escalation", "Payment Plan"];
const statusOptions: Invoice["status"][] = ["current", "dueSoon", "overdue", "paid"];

export function InvoiceTable({
  invoices,
  selectedId,
  onSelect,
  onStageChange,
  onStatusChange,
  onOwnerChange,
  ownerOptions
}: InvoiceTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            <th scope="col" className="px-4 py-3 sm:px-6">
              Invoice
            </th>
            <th scope="col" className="px-4 py-3 sm:px-6">
              Client
            </th>
            <th scope="col" className="px-4 py-3 sm:px-6">
              Owner
            </th>
            <th scope="col" className="px-4 py-3 sm:px-6">
              Due
            </th>
            <th scope="col" className="px-4 py-3 sm:px-6">
              Stage
            </th>
            <th scope="col" className="px-4 py-3 sm:px-6">
              Status
            </th>
            <th scope="col" className="px-4 py-3 sm:px-6 text-right">
              Amount
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
          {invoices.map((invoice) => {
            const isActive = invoice.id === selectedId;
            const dueDelta = differenceInDays(invoice.dueDate);
            const overdueLabel =
              invoice.status === "overdue"
                ? `${Math.abs(dueDelta)} days overdue`
                : invoice.status === "dueSoon"
                ? `Due in ${Math.abs(dueDelta)} days`
                : "On track";

            return (
              <tr
                key={invoice.id}
                className={`cursor-pointer transition hover:bg-indigo-50/40 ${
                  isActive ? "bg-indigo-50/60" : ""
                }`}
                onClick={() => onSelect(invoice.id)}
              >
                <td className="px-4 py-4 sm:px-6">
                  <div className="font-semibold text-slate-900">{invoice.id}</div>
                  <div className="text-xs text-slate-500">{invoice.notes}</div>
                </td>
                <td className="px-4 py-4 sm:px-6">
                  <div>{invoice.clientName}</div>
                  <div className="text-xs text-slate-500">{invoice.company}</div>
                </td>
                <td className="px-4 py-4 sm:px-6">
                  <select
                    value={invoice.owner}
                    onChange={(event) => onOwnerChange(invoice.id, event.target.value)}
                    className="w-full min-w-[8rem] rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                    onClick={(event) => event.stopPropagation()}
                  >
                    {ownerOptions.map((owner) => (
                      <option key={owner}>{owner}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-4 sm:px-6">
                  <div className="font-medium text-slate-700">{formatDate(invoice.dueDate)}</div>
                  <div className="text-xs text-slate-500">{overdueLabel}</div>
                </td>
                <td className="px-4 py-4 sm:px-6">
                  <select
                    value={invoice.followUpStage}
                    onChange={(event) =>
                      onStageChange(invoice.id, event.target.value as Invoice["followUpStage"])
                    }
                    className="w-full min-w-[8rem] rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                    onClick={(event) => event.stopPropagation()}
                  >
                    {stageOptions.map((stage) => (
                      <option key={stage}>{stage}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-4 sm:px-6">
                  <select
                    value={invoice.status}
                    onChange={(event) => onStatusChange(invoice.id, event.target.value as Invoice["status"])}
                    className="w-full min-w-[8rem] rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                    onClick={(event) => event.stopPropagation()}
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {getInvoiceStatusLabel(status)}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-4 text-right sm:px-6">
                  <div className="font-semibold text-slate-900">
                    {formatCurrency(invoice.amountDue, invoice.currency)}
                  </div>
                  <span
                    className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[invoice.status]}`}
                  >
                    {invoice.priority.toUpperCase()}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {invoices.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-600">No invoices match your filters.</p>
          <p className="text-sm text-slate-500">
            Adjust filters or clear search to discover more opportunities.
          </p>
        </div>
      ) : null}
    </div>
  );
}
