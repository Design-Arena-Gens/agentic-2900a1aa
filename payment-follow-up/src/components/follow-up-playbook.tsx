"use client";

import { Invoice } from "@/lib/data";
import { formatDate } from "@/lib/utils";
import { useState } from "react";

type FollowUpPlaybookProps = {
  stage: Invoice["followUpStage"];
  clientName?: string;
  invoiceId?: string;
  amount?: string;
  dueDate?: string;
  daysPastDue?: number;
};

const playbookContent: Record<
  Invoice["followUpStage"],
  { subject: string; body: string; talkingPoints: string[] }
> = {
  Initial: {
    subject: "Invoice reminder - thanks for your partnership",
    body: `Hi {client},

Hope you're doing well! I'm sharing a quick reminder that invoice {invoiceId} for {amount} is due on {dueDate}.

Please let me know if you need any additional documentation or updates to move this forward.

Thanks so much,
{owner}`,
    talkingPoints: [
      "Lead with appreciation and context.",
      "Include exact amount, due date, and any needed attachments.",
      "Invite them to share blockers early."
    ]
  },
  Reminder: {
    subject: "Second reminder: invoice {invoiceId}",
    body: `Hi {client},

Checking in regarding invoice {invoiceId} for {amount}, originally due on {dueDate}. We'd love a quick status update or confirmation of a payment date.

If there's anything we can do to help get this wrapped up, just say the word. Happy to jump on a call if that's useful.

Thanks,
{owner}`,
    talkingPoints: [
      "Stay collaborative and helpful.",
      "Ask for a specific next step or timeline.",
      "Provide a lightweight path to a call."
    ]
  },
  Escalation: {
    subject: "Urgent: Overdue invoice {invoiceId}",
    body: `Hi {client},

We're escalating invoice {invoiceId} totaling {amount}, which is now {daysPastDue} days past due. To avoid any service interruptions or late fees, please send a payment confirmation today.

If you're facing an internal blocker, let's resolve it together—I'm available for a call anytime today or tomorrow.

Regards,
{owner}`,
    talkingPoints: [
      "State urgency with clear consequences.",
      "Offer white-glove support to get it cleared.",
      "Document next escalation step if no response."
    ]
  },
  "Payment Plan": {
    subject: "Payment plan confirmation for invoice {invoiceId}",
    body: `Hi {client},

Thanks for partnering with us on a payment plan for invoice {invoiceId}. As confirmed, the balance of {amount} will be split into the milestones we discussed.

Please reply to confirm the first transfer date, or share adjustments if needed.

Appreciate the collaboration,
{owner}`,
    talkingPoints: [
      "Recap the agreed structure.",
      "Confirm exact dates and responsible parties.",
      "Outline how you'll follow up on each installment."
    ]
  }
};

export function FollowUpPlaybook({
  stage,
  clientName = "there",
  invoiceId = "invoice",
  amount = "the outstanding balance",
  dueDate,
  daysPastDue
}: FollowUpPlaybookProps) {
  const template = playbookContent[stage];
  const [copied, setCopied] = useState(false);

  const replacedBody = template.body
    .replaceAll("{client}", clientName)
    .replaceAll("{invoiceId}", invoiceId)
    .replaceAll("{amount}", amount)
    .replaceAll("{dueDate}", dueDate ? formatDate(dueDate) : "the due date")
    .replaceAll("{daysPastDue}", daysPastDue ? String(daysPastDue) : "several")
    .replaceAll("{owner}", "Your name");

  const replacedSubject = template.subject
    .replaceAll("{client}", clientName)
    .replaceAll("{invoiceId}", invoiceId)
    .replaceAll("{amount}", amount)
    .replaceAll("{dueDate}", dueDate ? formatDate(dueDate) : "the due date");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${replacedSubject}\n\n${replacedBody}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy", error);
    }
  };

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <header className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
            Guided outreach
          </p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900">
            {stage} follow-up template
          </h3>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center rounded-full border border-indigo-200 bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:ring-offset-2"
        >
          {copied ? "Copied!" : "Copy email"}
        </button>
      </header>
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm text-slate-700">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Subject</p>
        <p className="mt-1 font-medium text-slate-800">{replacedSubject}</p>

        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Body</p>
        <pre className="mt-1 whitespace-pre-wrap rounded-lg bg-white p-4 text-sm leading-relaxed text-slate-700 shadow-inner">
{replacedBody}
        </pre>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Talking points
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
          {template.talkingPoints.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
