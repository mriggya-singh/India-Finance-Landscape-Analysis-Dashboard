import { useState } from "react";
import { useGetDashboardData } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, PageHeader, FilterPills, DataTable } from "@/components/ui";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { 
  ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, CartesianGrid, Cell
} from "recharts";

export default function Banks() {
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

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div style={customTooltipStyle} className="p-3">
          <p className="font-bold text-foreground border-b border-border pb-1 mb-2">{data.name}</p>
          <p className="text-sm text-muted-foreground">Cards: <span className="text-foreground font-medium">{formatCurrency(data.cards, 'cr_mn')}</span></p>
          <p className="text-sm text-muted-foreground">GNPA: <span className={data.npa > 5.5 ? 'text-danger' : data.npa > 3.5 ? 'text-warning' : 'text-success'}>{formatPercent(data.npa)}</span></p>
          <p className="text-sm text-muted-foreground">Spend Share: <span className="text-foreground font-medium">{formatPercent(data.spendShare)}</span></p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Bank Scorecards" 
        description="Risk vs Scale matrix across banking tiers."
      />

      <Card>
        <CardHeader className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <CardTitle>Risk-Scale Matrix</CardTitle>
          <FilterPills options={tiers} value={tierFilter} onChange={setTierFilter} />
        </CardHeader>
        <CardContent className="h-[500px]">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" />
              <XAxis type="number" dataKey="cards" name="Cards in Force (Cr)" stroke="#666" tick={{ fill: '#888', fontSize: 12 }} tickFormatter={(v) => `${(v/10).toFixed(0)}`}>
                <text x="50%" y="15" textAnchor="middle" fill="#888" fontSize={12} dy={20}>Cards in Force (Cr)</text>
              </XAxis>
              <YAxis type="number" dataKey="npa" name="GNPA %" stroke="#666" tick={{ fill: '#888', fontSize: 12 }}>
                <text x="-250" y="-30" transform="rotate(-90)" textAnchor="middle" fill="#888" fontSize={12}>GNPA %</text>
              </YAxis>
              <ZAxis type="number" dataKey="spendShare" range={[50, 800]} name="Spend Share %" />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
              <Scatter data={filteredBanks} fill="#8884d8" animationDuration={1000}>
                {filteredBanks.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color || 'hsl(var(--primary))'} opacity={0.8} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Detailed Bank Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable 
            filename={`Bank_Scorecards_${tierFilter}`}
            data={filteredBanks}
            headerActions={<FilterPills options={tiers} value={tierFilter} onChange={setTierFilter} />}
            columns={[
              { header: "Bank", accessorKey: "name", cell: row => (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: row.color }} />
                  <span className="font-medium text-foreground">{row.name}</span>
                </div>
              ) },
              { header: "Tier", accessorKey: "tier" },
              { header: "Cards (Cr)", cell: row => formatCurrency(row.cards, 'cr_mn') },
              { header: "Cards YoY", cell: row => {
                const g = row.cardsGrowthYoy;
                return <span className={`font-semibold ${g > 0 ? 'text-success' : 'text-danger'}`}>{g > 0 ? '+' : ''}{g?.toFixed(1)}%</span>;
              } },
              { header: "Outstanding (₹ Cr)", cell: row => row.outstanding ? <span className="font-medium">{row.outstanding.toLocaleString('en-IN')}</span> : '-' },
              { header: "Spend Share", cell: row => formatPercent(row.spendShare) },
              { header: "Spend/Card (₹)", cell: row => formatCurrency(row.spendCard, 'none') },
              { header: "GNPA %", cell: row => {
                  let colorClass = "text-success";
                  if (row.npa >= 3.5 && row.npa <= 5.5) colorClass = "text-warning";
                  if (row.npa > 5.5) colorClass = "text-danger";
                  return <span className={colorClass + " font-bold"}>{formatPercent(row.npa)}</span>;
              } },
              { header: "Trend", cell: row => (
                  <span className={row.trend === 'up' ? 'text-success font-bold text-lg' : row.trend === 'down' ? 'text-danger font-bold text-lg' : 'text-muted-foreground font-bold text-lg'}>
                    {row.trend === 'up' ? '↑' : row.trend === 'down' ? '↓' : '→'}
                  </span>
              ) }
            ]} 
          />
        </CardContent>
      </Card>
    </div>
  );
}
