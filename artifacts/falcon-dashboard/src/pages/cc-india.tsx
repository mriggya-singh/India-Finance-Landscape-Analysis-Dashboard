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
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    color: '#fff',
    boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)'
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
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="m" stroke="#666" tick={{ fill: '#888', fontSize: 11 }} angle={-45} textAnchor="end" />
                <YAxis yAxisId="left" stroke="hsl(var(--primary))" tick={{ fill: 'hsl(var(--primary))', fontSize: 12 }} />
                <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--warning))" tick={{ fill: 'hsl(var(--warning))', fontSize: 12 }} />
                <Tooltip contentStyle={customTooltipStyle} />
                <Legend verticalAlign="top" height={36} />
                <Bar yAxisId="left" dataKey="cards" name="Cards (Mn)" fill="hsl(var(--primary))" radius={[2, 2, 0, 0]} opacity={0.3} />
                <Line yAxisId="right" type="monotone" dataKey="vol" name="Volume (Mn)" stroke="hsl(var(--warning))" strokeWidth={3} dot={false} />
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
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="m" stroke="#666" tick={{ fill: '#888', fontSize: 11 }} angle={-45} textAnchor="end" />
                <YAxis stroke="#666" tick={{ fill: '#888', fontSize: 12 }} tickFormatter={(v) => `${v/1000}k`} />
                <Tooltip contentStyle={customTooltipStyle} />
                <Legend verticalAlign="top" height={36} />
                <Area type="monotone" dataKey="pos" name="PoS Spends (Cr)" stackId="1" stroke="hsl(var(--primary))" fill="url(#colorPos)" />
                <Area type="monotone" dataKey="ecom" name="E-com Spends (Cr)" stackId="1" stroke="hsl(var(--teal))" fill="url(#colorEcom)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Monthly Statistics (24M)</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable 
            filename="CC_Monthly_Data"
            data={data.cc_monthly} 
            columns={[
              { header: "Month", cell: row => <div className="font-medium">{row.m}</div> },
              { header: "Cards (Mn)", cell: row => formatCurrency(row.cards, 'mn') },
              { header: "Total Spends (Cr)", cell: row => formatCurrency(row.spends, 'cr') },
              { header: "PoS (Cr)", cell: row => formatCurrency(row.pos, 'cr') },
              { header: "E-com (Cr)", cell: row => formatCurrency(row.ecom, 'cr') },
              { header: "Volume (Mn)", cell: row => formatCurrency(row.vol, 'mn') },
              { header: "Source", cell: row => <SourceBadge src={row.src} /> }
            ]} 
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <CardTitle>Bank Scorecards</CardTitle>
          <FilterPills options={tiers} value={tierFilter} onChange={setTierFilter} />
        </CardHeader>
        <CardContent>
          <DataTable 
            filename="Bank_Scorecards"
            data={filteredBanks} 
            columns={[
              { header: "Bank", cell: row => (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: row.color }} />
                  <span className="font-medium text-white">{row.name}</span>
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
