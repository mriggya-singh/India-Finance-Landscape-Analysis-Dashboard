import { useState } from "react";
import { Link } from "wouter";
import { useGetDashboardData } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, PageHeader, FilterPills, DataTable } from "@/components/ui";

import { formatPercent } from "@/lib/utils";
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, Cell
} from "recharts";

const bankSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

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
        <CardHeader>
          <CardTitle>All Scheduled Commercial Banks ({filtered.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            filename={`SCB_Full_${sectorFilter}`}
            data={filtered}
            headerActions={<FilterPills options={sectors} value={sectorFilter} onChange={setSectorFilter} />}
            columns={[
              { header: "Bank", accessorKey: "name", cell: row => (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: row.color }} />
                  <Link href={`/bank/${bankSlug(row.name)}`} className="font-bold text-foreground hover:text-primary hover:underline underline-offset-2 transition-colors">{row.name}</Link>
                </div>
              )},
              { header: "Sector", cell: row => (
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${row.sector === 'Public' ? 'bg-navy/10 text-navy' : 'bg-teal/10 text-teal'}`}>
                  {row.sector}
                </span>
              )},
              { header: "Loans (₹ Cr)", tooltip: { scope: "Whole bank | ALL loan types | ₹ Crore", definition: "Gross advances across ALL loan categories — home, auto, personal, CC, corporate, agriculture, MSME. NOT credit card only.", fintech_note: "To convert to ₹ Lakh Crore: divide by 1,00,000." }, cell: row => <span className="font-medium">{Number(row.loans).toLocaleString('en-IN')}</span> },
              { header: "Deposits (₹ Cr)", tooltip: { scope: "Whole bank | ₹ Crore", definition: "Total deposits — savings, current, and fixed deposits combined." }, cell: row => <span className="font-medium">{Number(row.deposits).toLocaleString('en-IN')}</span> },
              { header: "Credit Growth", tooltip: { scope: "Whole bank | ALL loan types | % YoY", definition: "Year-on-year growth in this bank's total loan book, across all loan categories." }, cell: row => <span className={`font-semibold ${row.creditGrowthYoy >= 20 ? 'text-success' : row.creditGrowthYoy >= 12 ? 'text-foreground' : 'text-warning'}`}>{row.creditGrowthYoy > 0 ? '+' : ''}{row.creditGrowthYoy}%</span> },
              { header: "GNPA %", tooltip: { scope: "Whole bank | ALL loan types | %", definition: "Gross NPA as % of gross advances across ALL loan types. Includes home, personal, CC, auto, corporate, agriculture, MSME.", fintech_note: "System GNPA at multi-year lows (~2.8%) due to clean-up of legacy NPAs and write-offs." }, cell: row => (
                <span className={row.gnpa > 4 ? 'text-danger font-bold' : row.gnpa > 2.5 ? 'text-warning font-semibold' : 'text-success font-semibold'}>
                  {formatPercent(row.gnpa)}
                </span>
              )},
              { header: "NIM %", tooltip: { scope: "Whole bank | ALL interest income | %", definition: "Net Interest Margin = (interest income − interest expense) ÷ average earning assets. Across all loan types.", fintech_note: "Private banks at 4.1% NIM vs nationalised banks at 2.9% = private banks have more profitable loan mixes." }, cell: row => formatPercent(row.nim) },
              { header: "ROA %", tooltip: { scope: "Whole bank | %", definition: "Return on Assets — PAT as % of average assets, annualised. Benchmark: >1% is healthy, <0.5% is distressed." }, cell: row => <span className={row.roa >= 1.5 ? 'text-success font-semibold' : row.roa >= 1.0 ? 'text-foreground' : 'text-warning'}>{formatPercent(row.roa)}</span> },
              { header: "ROE %", tooltip: { scope: "Whole bank | % annualised", definition: "Return on Equity = PAT ÷ Average Net Worth. Measures how efficiently the bank generates profit on shareholder equity." }, cell: row => formatPercent(row.roe) },
              { header: "CRAR %", tooltip: { scope: "Whole bank | Capital adequacy | %", definition: "Capital to Risk-weighted Assets Ratio. Regulatory minimum is 9% for commercial banks. Higher = more cushion against losses.", fintech_note: "Private banks at 17.5% CRAR = well capitalised, room to grow lending without raising equity." }, cell: row => formatPercent(row.crar) },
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
