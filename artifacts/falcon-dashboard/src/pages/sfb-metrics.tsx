import { Link } from "wouter";
import { useGetDashboardData } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, PageHeader, DataTable } from "@/components/ui";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, Cell
} from "recharts";
import { Lightbulb } from "lucide-react";

const bankSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export default function SFBMetrics() {
  const { data } = useGetDashboardData();

  if (!data) return null;

  const customTooltipStyle = {
    backgroundColor: 'hsl(var(--card))',
    border: '1px solid hsl(var(--border))',
    borderRadius: '8px',
    color: 'hsl(var(--foreground))',
    boxShadow: 'var(--shadow-md)'
  };

  // Add CD Ratio to data
  const tableData = data.sfb_banking.map(row => ({
    ...row,
    cdRatio: (row.loans / row.deposits) * 100
  }));

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Small Finance Banks (SFBs)" 
        description="Scale, profitability, and asset quality metrics across the SFB cohort."
      />

      <div className="bg-insight text-insight-fg p-5 rounded-2xl border border-insight-fg/20 flex items-start gap-4 shadow-lg">
        <div className="p-2 bg-insight-fg/10 rounded-full mt-0.5">
          <Lightbulb className="w-5 h-5 text-insight-fg" />
        </div>
        <div>
          <h4 className="font-display font-semibold text-lg mb-1">Key Insight</h4>
          <p className="text-insight-fg/80 leading-relaxed">
            AU SFB is the only SFB with a real CC book (~950K cards). Others are microfinance-first.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scale: Loans vs Deposits */}
        <Card>
          <CardHeader>
            <CardTitle>Loan Book vs Deposits</CardTitle>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.sfb_banking} margin={{ top: 20, right: 10, left: 10, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" vertical={false} />
                <XAxis dataKey="name" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} angle={-45} textAnchor="end" height={60} />
                <YAxis stroke="#999" tick={{ fill: '#555', fontSize: 12 }} tickFormatter={(v) => `${v/1000}k`} />
                <Tooltip contentStyle={customTooltipStyle} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="loans" name="Loan Book (Cr)" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="deposits" name="Deposits (Cr)" fill="hsl(var(--teal))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Quality: NIM vs GNPA vs ROA */}
        <Card>
          <CardHeader>
            <CardTitle>Profitability & Asset Quality</CardTitle>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.sfb_banking} margin={{ top: 20, right: 10, left: 10, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" vertical={false} />
                <XAxis dataKey="name" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} angle={-45} textAnchor="end" height={60} />
                <YAxis stroke="#999" tick={{ fill: '#555', fontSize: 12 }} />
                <Tooltip contentStyle={customTooltipStyle} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="nim" name="NIM %" fill="hsl(var(--success))" radius={[2, 2, 0, 0]} />
                <Bar dataKey="roa" name="ROA %" fill="hsl(var(--warning))" radius={[2, 2, 0, 0]} />
                <Bar dataKey="gnpa" name="GNPA %" fill="hsl(var(--danger))" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>SFB Key Metrics Table</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable 
            filename="SFB_Metrics"
            data={tableData} 
            columns={[
              { header: "Bank", accessorKey: "name", cell: row => (
                <Link href={`/bank/${bankSlug(row.name)}`} className="font-bold text-foreground hover:text-primary hover:underline underline-offset-2 transition-colors">{row.name}</Link>
              ) },
              { header: "Loans (Cr)", tooltip: { scope: "Whole bank | Per SFB | ₹ Crore", definition: "Total net advances across ALL loan types — microfinance, vehicle loans, MSME, housing, agriculture. NOT credit card specific. SFBs (except AU) have no CC book.", fintech_note: "SFBs primarily lend to underserved segments. AU is unique in having a universal bank licence since Apr 2024." }, cell: row => formatCurrency(row.loans, 'none') },
              { header: "Deposits (Cr)", tooltip: { scope: "Whole bank | Per SFB | ₹ Crore", definition: "Total customer deposits including savings, current, and fixed deposits. SFBs can take deposits unlike MFIs." }, cell: row => formatCurrency(row.deposits, 'none') },
              { header: "CD Ratio", tooltip: { scope: "Whole bank | Per SFB | %", definition: "Credit-to-Deposit Ratio = Loans ÷ Deposits. Above 100% means the bank is lending more than it takes in deposits — relies on borrowed funds. RBI monitors this for liquidity risk.", fintech_note: "AU at 97.5% is high — near-fully deployed. Leaves little room for rapid loan growth without raising more deposits." }, cell: row => formatPercent(row.cdRatio) },
              { header: "CASA %", tooltip: { scope: "Whole bank | Per SFB | %", definition: "Current Account + Savings Account deposits as % of total deposits. CASA = zero or low-cost deposits. Higher CASA → lower cost of funds → better NIM.", fintech_note: "Low CASA is a structural cost disadvantage for SFBs. Building CASA is their #1 franchise challenge." }, cell: row => formatPercent(row.casa) },
              { header: "GNPA %", tooltip: { scope: "Whole bank | Per SFB | ALL loan types | %", definition: "Gross NPA as % of total gross advances across ALL loan segments — not CC-specific. Includes microfinance, vehicle, MSME, housing.", fintech_note: "MFI stress post-COVID and over-leveraging of borrowers drove GNPA up across SFBs in FY25–26." }, cell: row => <span className={row.gnpa > 2 ? "text-warning" : "text-success"}>{formatPercent(row.gnpa)}</span> },
              { header: "NIM %", tooltip: { scope: "Whole bank | Per SFB | %", definition: "Net Interest Margin. SFBs have 6–10% NIM vs 3–4% for large banks because they lend at higher rates to higher-risk MFI segments.", fintech_note: "High NIM compensates for high credit costs. ROA is the true profitability metric after provisions." }, cell: row => formatPercent(row.nim) },
              { header: "ROA %", tooltip: { scope: "Whole bank | Per SFB | %", definition: "Return on Assets = PAT ÷ Average Total Assets (annualised). RBI benchmark: healthy banks should be >1%.", fintech_note: "ESAF at 0.5% is distressed. AU at 1.8% is best-in-class for SFBs." }, cell: row => formatPercent(row.roa) },
              { header: "Branches", tooltip: { scope: "Whole bank | Physical network", definition: "Number of physical bank branches. For SFBs, branches + business correspondents (BC) determine reach into underserved markets.", fintech_note: "Fintech co-lending partners use SFB branch networks for last-mile loan sourcing and collections." }, cell: row => row.branches.toLocaleString() },
              { header: "Primary Focus", accessorKey: "focus" }
            ]} 
          />
        </CardContent>
      </Card>
    </div>
  );
}
