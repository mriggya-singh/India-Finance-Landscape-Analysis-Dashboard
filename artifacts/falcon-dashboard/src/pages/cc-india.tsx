import { useState } from "react";
import { useGetDashboardData } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, PageHeader, FilterPills, DataTable, SourceBadge } from "@/components/ui";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ComposedChart, Line, Bar
} from "recharts";

export default function CCIndia() {
  const { data } = useGetDashboardData();
  const [tierFilter, setTierFilter] = useState("All");

  if (!data) return null;

  const tiers = ["All", ...Array.from(new Set(data.banks.map(b => b.tier)))];
  const filteredBanks = tierFilter === "All" ? data.banks : data.banks.filter(b => b.tier === tierFilter);

  const customTooltipStyle = {
    backgroundColor: 'hsl(var(--card))',
    border: '1px solid hsl(var(--border))',
    borderRadius: '8px',
    color: 'hsl(var(--foreground))',
    boxShadow: 'var(--shadow-md)'
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Credit Cards in India" 
        description="24-month issuance and spend trajectory."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Dual Axis Line Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Cards in Force vs Volume</CardTitle>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data.cc_monthly} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" vertical={false} />
                <XAxis dataKey="m" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} angle={-45} textAnchor="end" />
                <YAxis yAxisId="left" stroke="hsl(var(--primary))" tick={{ fill: 'hsl(var(--primary))', fontSize: 12 }} tickFormatter={(v) => `${(v/10).toFixed(0)}`} />
                <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--warning))" tick={{ fill: 'hsl(var(--warning))', fontSize: 12 }} tickFormatter={(v) => `${(v/10).toFixed(0)}`} />
                <Tooltip contentStyle={customTooltipStyle} />
                <Legend verticalAlign="top" height={36} />
                <Bar yAxisId="left" dataKey="cards" name="Cards (Cr)" fill="hsl(var(--primary))" radius={[2, 2, 0, 0]} opacity={0.3} />
                <Line yAxisId="right" type="monotone" dataKey="vol" name="Volume (Cr txn)" stroke="hsl(var(--warning))" strokeWidth={3} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Stacked Area PoS vs E-com */}
        <Card>
          <CardHeader>
            <CardTitle>Spend Mix: PoS vs E-com</CardTitle>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.cc_monthly} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                <defs>
                  <linearGradient id="colorPos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="colorEcom" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--teal))" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="hsl(var(--teal))" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" vertical={false} />
                <XAxis dataKey="m" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} angle={-45} textAnchor="end" />
                <YAxis stroke="#999" tick={{ fill: '#555', fontSize: 12 }} tickFormatter={(v) => `${v/1000}k`} />
                <Tooltip contentStyle={customTooltipStyle} />
                <Legend verticalAlign="top" height={36} />
                <Area type="monotone" dataKey="pos" name="PoS Spends (Cr)" stackId="1" stroke="hsl(var(--primary))" fill="url(#colorPos)" />
                <Area type="monotone" dataKey="ecom" name="E-com Spends (Cr)" stackId="1" stroke="hsl(var(--teal))" fill="url(#colorEcom)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Outstanding Balance + Avg Ticket Size */}
      <Card>
        <CardHeader>
          <CardTitle>CC Outstanding Balance &amp; Avg Ticket Size</CardTitle>
        </CardHeader>
        <CardContent className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data.cc_monthly} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" vertical={false} />
              <XAxis dataKey="m" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} angle={-45} textAnchor="end" />
              <YAxis yAxisId="left" stroke="#999" tick={{ fill: '#555', fontSize: 12 }} tickFormatter={(v) => `${v/1000}k`} label={{ value: '₹ Cr', angle: -90, position: 'insideLeft', style: { fill: '#888', fontSize: 11 } }} />
              <YAxis yAxisId="right" orientation="right" stroke="#999" tick={{ fill: '#555', fontSize: 12 }} domain={[3000, 4500]} label={{ value: '₹/txn', angle: 90, position: 'insideRight', style: { fill: '#888', fontSize: 11 } }} />
              <Tooltip contentStyle={customTooltipStyle} formatter={(val: any, name: string) => name.includes('Outstanding') ? `₹${Number(val).toLocaleString('en-IN')} Cr` : `₹${Number(val).toLocaleString('en-IN')}`} />
              <Legend verticalAlign="top" height={36} />
              <Area yAxisId="left" type="monotone" dataKey="outstanding" name="Outstanding (₹ Cr)" fill="hsl(var(--navy))" stroke="hsl(var(--navy))" fillOpacity={0.15} strokeWidth={2} dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="ats" name="Avg Ticket Size (₹)" stroke="hsl(var(--warning))" strokeWidth={2.5} dot={{ r: 3 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Monthly Statistics (24M)</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable 
            filename="CC_Monthly_Data"
            data={data.cc_monthly} 
            columns={[
              { header: "Month", accessorKey: "m", cell: row => <div className="font-medium">{row.m}</div> },
              { header: "Cards (Cr)", tooltip: { scope: "CC-specific | System-wide", definition: "Total live credit cards across all banks in India. Source: RBI monthly ATM/Card statistics.", fintech_note: "Growth slowed post-Nov 2023 RBI risk-weight hike raising capital requirements for unsecured CC lending." }, cell: row => formatCurrency(row.cards, 'cr_mn') },
              { header: "Total Spends (₹ Cr)", tooltip: { scope: "CC-specific | System-wide | ₹ Crore", definition: "Total CC purchases in India — PoS + e-commerce. Excludes ATM cash advances and EMI conversions.", fintech_note: "Seasonal dips in Feb (fewer calendar days) and summer. YoY comparison is more reliable than MoM." }, cell: row => formatCurrency(row.spends, 'cr') },
              { header: "Outstanding (₹ Cr)", tooltip: { scope: "CC-specific | System-wide | ₹ Crore", definition: "Total amount owed by all CC holders — the industry's collective CC loan book. Includes revolving balances and EMI on-book amounts.", fintech_note: "Revolver rate (~35–40% of spenders) drives NIM for CC issuers. Outstanding growing 17–18% YoY." }, cell: row => row.outstanding ? <span className="font-medium">{row.outstanding.toLocaleString('en-IN')}</span> : '-' },
              { header: "Avg Ticket (₹)", tooltip: { scope: "CC-specific | System-wide | ₹ per transaction", definition: "Average value per CC transaction = Total Spends ÷ Number of Transactions. Declining slowly as small-ticket e-com grows.", fintech_note: "Avg ticket ~₹3,800–4,200. Rising e-com micro-transactions compress ATS; offline/luxury purchases inflate it." }, cell: row => row.ats ? <span>{row.ats.toLocaleString('en-IN')}</span> : '-' },
              { header: "PoS (₹ Cr)", tooltip: { scope: "CC-specific | In-store | ₹ Crore", definition: "CC spends made at physical point-of-sale terminals (in-store swipes/taps). Excludes online." }, cell: row => formatCurrency(row.pos, 'cr') },
              { header: "E-com (₹ Cr)", tooltip: { scope: "CC-specific | Online | ₹ Crore", definition: "CC spends made on e-commerce and online platforms. Now ~52% of total CC spends — structural shift from physical to digital." }, cell: row => formatCurrency(row.ecom, 'cr') },
              { header: "Volume (Cr txn)", tooltip: { scope: "CC-specific | System-wide | Crore transactions", definition: "Total number of CC transactions in the month (PoS + e-com). Used to compute Average Ticket Size." }, cell: row => formatCurrency(row.vol, 'cr_mn') },
              { header: "Src", tooltip: { definition: "A = Actual data published by RBI. E = Estimate based on trend extrapolation or partial data." }, cell: row => <SourceBadge src={row.src} /> }
            ]} 
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Bank Scorecards</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable 
            filename="Bank_Scorecards"
            data={filteredBanks}
            headerActions={<FilterPills options={tiers} value={tierFilter} onChange={setTierFilter} />}
            columns={[
              { header: "Bank", accessorKey: "name", cell: row => (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: row.color }} />
                  <span className="font-medium text-foreground">{row.name}</span>
                </div>
              ) },
              { header: "Tier", accessorKey: "tier" },
              { header: "Cards (Mn)", cell: row => formatCurrency(row.cards, 'mn') },
              { header: "Spend Share", cell: row => formatPercent(row.spendShare) },
              { header: "Spend/Card", cell: row => formatCurrency(row.spendCard, 'none') },
              { header: "GNPA %", cell: row => {
                  let colorClass = "text-success";
                  if (row.npa >= 3.5 && row.npa <= 5.5) colorClass = "text-warning";
                  if (row.npa > 5.5) colorClass = "text-danger";
                  return <span className={colorClass + " font-bold"}>{formatPercent(row.npa)}</span>;
              } },
              { header: "Trend", cell: row => (
                  <span className={row.trend === 'up' ? 'text-success font-bold text-lg' : 'text-danger font-bold text-lg'}>
                    {row.trend === 'up' ? '↑' : '↓'}
                  </span>
              ) }
            ]} 
          />
        </CardContent>
      </Card>
    </div>
  );
}
