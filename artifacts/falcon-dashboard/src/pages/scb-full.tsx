import { useState } from "react";
import { useGetDashboardData } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, PageHeader, FilterPills, DataTable } from "@/components/ui";
import { formatPercent } from "@/lib/utils";
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, Cell
} from "recharts";

export default function SCBFull() {
  const { data } = useGetDashboardData();
  const [sectorFilter, setSectorFilter] = useState("All");

  if (!data) return null;

  const scbFull = (data as any).scb_full as any[] ?? [];
  const sectors = ["All", "Public", "Private"];
  const filtered = sectorFilter === "All" ? scbFull : scbFull.filter(b => b.sector === sectorFilter);

  const top15ByLoans = [...scbFull].sort((a, b) => b.loans - a.loans).slice(0, 15);

  const customTooltipStyle = {
    backgroundColor: 'hsl(var(--card))',
    border: '1px solid hsl(var(--border))',
    borderRadius: '8px',
    color: 'hsl(var(--foreground))',
    boxShadow: 'var(--shadow-md)'
  };

  const summaryStats = {
    totalBanks: scbFull.length,
    publicCount: scbFull.filter(b => b.sector === 'Public').length,
    privateCount: scbFull.filter(b => b.sector === 'Private').length,
    avgGnpa: (scbFull.reduce((s, b) => s + b.gnpa, 0) / scbFull.length).toFixed(2),
    avgNim: (scbFull.reduce((s, b) => s + b.nim, 0) / scbFull.length).toFixed(2),
    avgCrar: (scbFull.reduce((s, b) => s + b.crar, 0) / scbFull.length).toFixed(1),
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="SCB Universe"
        description="Complete list of all Scheduled Commercial Banks — public and private sector — with key financial metrics."
      />

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Total SCBs", value: summaryStats.totalBanks.toString() },
          { label: "Public Sector", value: summaryStats.publicCount.toString() },
          { label: "Private Sector", value: summaryStats.privateCount.toString() },
          { label: "Avg GNPA", value: `${summaryStats.avgGnpa}%` },
          { label: "Avg NIM", value: `${summaryStats.avgNim}%` },
          { label: "Avg CRAR", value: `${summaryStats.avgCrar}%` },
        ].map((kpi, i) => (
          <Card key={i} className="border-l-[3px] border-l-navy shadow-sm">
            <div className="p-4">
              <p className="text-xs text-muted-foreground">{kpi.label}</p>
              <p className="text-xl font-display font-bold text-navy mt-1">{kpi.value}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Loan Book: Top 15 */}
        <Card>
          <CardHeader>
            <CardTitle>Top 15 Banks — Loan Book (₹ Cr)</CardTitle>
          </CardHeader>
          <CardContent className="h-[480px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={top15ByLoans} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" horizontal={false} />
                <XAxis type="number" stroke="#999" tick={{ fill: '#555', fontSize: 10 }} tickFormatter={(v) => `${(v/100000).toFixed(0)}L`} />
                <YAxis type="category" dataKey="name" width={140} stroke="#999" tick={{ fill: '#333', fontSize: 10, fontWeight: 500 }} />
                <Tooltip contentStyle={customTooltipStyle} formatter={(v: any) => [`₹${Number(v).toLocaleString('en-IN')} Cr`, 'Loans']} />
                <Bar dataKey="loans" name="Loan Book" radius={[0, 4, 4, 0]}>
                  {top15ByLoans.map((entry, i) => (
                    <Cell key={i} fill={entry.sector === 'Public' ? 'hsl(var(--navy))' : 'hsl(var(--teal))'} opacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Asset Quality vs Credit Growth */}
        <Card>
          <CardHeader>
            <CardTitle>GNPA % vs Credit Growth YoY</CardTitle>
          </CardHeader>
          <CardContent className="h-[480px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={[...scbFull].sort((a,b) => a.gnpa - b.gnpa).slice(0, 15)} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" horizontal={false} />
                <XAxis type="number" stroke="#999" tick={{ fill: '#555', fontSize: 10 }} />
                <YAxis type="category" dataKey="name" width={140} stroke="#999" tick={{ fill: '#333', fontSize: 10, fontWeight: 500 }} />
                <Tooltip contentStyle={customTooltipStyle} />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="gnpa" name="GNPA %" fill="hsl(var(--danger))" radius={[0, 2, 2, 0]} opacity={0.85} />
                <Bar dataKey="creditGrowthYoy" name="Credit Growth %" fill="hsl(var(--success))" radius={[0, 2, 2, 0]} opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Full Table */}
      <Card>
        <CardHeader className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <CardTitle>All Scheduled Commercial Banks ({filtered.length})</CardTitle>
          <FilterPills options={sectors} value={sectorFilter} onChange={setSectorFilter} />
        </CardHeader>
        <CardContent>
          <DataTable
            filename={`SCB_Full_${sectorFilter}`}
            data={filtered}
            columns={[
              { header: "Bank", accessorKey: "name", cell: row => (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: row.color }} />
                  <span className="font-bold text-foreground">{row.name}</span>
                </div>
              )},
              { header: "Sector", cell: row => (
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${row.sector === 'Public' ? 'bg-navy/10 text-navy' : 'bg-teal/10 text-teal'}`}>
                  {row.sector}
                </span>
              )},
              { header: "Loans (₹ Cr)", cell: row => <span className="font-medium">{Number(row.loans).toLocaleString('en-IN')}</span> },
              { header: "Deposits (₹ Cr)", cell: row => <span className="font-medium">{Number(row.deposits).toLocaleString('en-IN')}</span> },
              { header: "Credit Growth", cell: row => <span className={`font-semibold ${row.creditGrowthYoy >= 20 ? 'text-success' : row.creditGrowthYoy >= 12 ? 'text-foreground' : 'text-warning'}`}>{row.creditGrowthYoy > 0 ? '+' : ''}{row.creditGrowthYoy}%</span> },
              { header: "GNPA %", cell: row => (
                <span className={row.gnpa > 4 ? 'text-danger font-bold' : row.gnpa > 2.5 ? 'text-warning font-semibold' : 'text-success font-semibold'}>
                  {formatPercent(row.gnpa)}
                </span>
              )},
              { header: "NIM %", cell: row => formatPercent(row.nim) },
              { header: "ROA %", cell: row => <span className={row.roa >= 1.5 ? 'text-success font-semibold' : row.roa >= 1.0 ? 'text-foreground' : 'text-warning'}>{formatPercent(row.roa)}</span> },
              { header: "ROE %", cell: row => formatPercent(row.roe) },
              { header: "CRAR %", cell: row => formatPercent(row.crar) },
            ]}
          />
        </CardContent>
      </Card>

      <div className="text-xs text-muted-foreground text-right">
        Source: RBI, Bank Annual Reports | FY26 Q3 estimates | Public sector: 12 banks | Private sector: 19 banks
      </div>
    </div>
  );
}
