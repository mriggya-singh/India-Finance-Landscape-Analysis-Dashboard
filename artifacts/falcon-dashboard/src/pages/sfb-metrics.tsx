import { useGetDashboardData } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, PageHeader, DataTable } from "@/components/ui";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, Cell
} from "recharts";
import { Lightbulb } from "lucide-react";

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
              { header: "Bank", accessorKey: "name", cell: row => <span className="font-bold text-foreground">{row.name}</span> },
              { header: "Loans (Cr)", cell: row => formatCurrency(row.loans, 'none') },
              { header: "Deposits (Cr)", cell: row => formatCurrency(row.deposits, 'none') },
              { header: "CD Ratio", cell: row => formatPercent(row.cdRatio) },
              { header: "CASA %", cell: row => formatPercent(row.casa) },
              { header: "GNPA %", cell: row => <span className={row.gnpa > 2 ? "text-warning" : "text-success"}>{formatPercent(row.gnpa)}</span> },
              { header: "NIM %", cell: row => formatPercent(row.nim) },
              { header: "ROA %", cell: row => formatPercent(row.roa) },
              { header: "Branches", cell: row => row.branches.toLocaleString() },
              { header: "Primary Focus", accessorKey: "focus" }
            ]} 
          />
        </CardContent>
      </Card>
    </div>
  );
}
