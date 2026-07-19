import LeadsManager from "@/components/admin/LeadsManager";
import { getLeads } from "@/lib/content";

export default function LeadsPage() {
  const leads = getLeads();
  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-slate-900">Lead Manager</h1>
      <p className="mt-1 text-sm text-slate-500">Every form submission across the website lands here.</p>
      <div className="mt-8">
        <LeadsManager initialLeads={leads} />
      </div>
    </div>
  );
}
