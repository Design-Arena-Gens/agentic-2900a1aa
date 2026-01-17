import { Dashboard } from "@/components/dashboard";
import { followUpHistory, invoices } from "@/lib/data";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-100 py-10 sm:py-14">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <Dashboard initialInvoices={invoices} initialHistory={followUpHistory} />
      </div>
    </div>
  );
}

