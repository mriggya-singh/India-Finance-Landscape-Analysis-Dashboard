import { useState } from "react";
import { Link } from "wouter";
import { useGetDashboardData } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, PageHeader, FilterPills, DataTable } from "@/components/ui";

import { formatCurrency, formatPercent } from "@/lib/utils";
import { 
  ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, CartesianGrid, Cell
} from "recharts";

const bankSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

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
                  <Link href={`/bank/${bankSlug(row.name)}`} className="font-medium text-foreground hover:text-primary hover:underline underline-offset-2 transition-colors">{row.name}</Link>
                </div>
              ) },
              { header: "Tier", accessorKey: "tier" },
              { header: "Cards (Cr)", tooltip: { scope: "CC-specific | Per bank", definition: "Number of live credit cards issued by this bank, shown in Crore. CC-only count — does not include debit cards or prepaid cards.", fintech_note: "Market share of issuance. HDFC is #1 with ~2.15 Cr cards." }, cell: row => formatCurrency(row.cards, 'cr_mn') },
              { header: "Cards YoY", tooltip: { scope: "CC-specific | Per bank | % YoY", definition: "Year-on-year % growth in cards in force. Negative means the bank is net cancelling cards (e.g. RBL, IndusInd pulling back from risky sourcing).", fintech_note: "Declining issuer card count = tightening credit standards, often precedes NPA stress." }, cell: row => {
                const g = row.cardsGrowthYoy;
                return <span className={`font-semibold ${g > 0 ? 'text-success' : 'text-danger'}`}>{g > 0 ? '+' : ''}{g?.toFixed(1)}%</span>;
              } },
              { header: "Outstanding (₹ Cr)", tooltip: { scope: "CC-specific | Per bank | ₹ Crore", definition: "Total credit card receivables — the amount owed to this bank by its CC customers. CC loan book only. Does NOT include the bank's total loan portfolio.", fintech_note: "For SBI Cards: this IS their entire book since they're a pure-play CC company." }, cell: row => row.outstanding ? <span className="font-medium">{row.outstanding.toLocaleString('en-IN')}</span> : '-' },
              { header: "Spend Share", tooltip: { scope: "CC-specific | Per bank | % of market", definition: "This issuer's share of total industry credit card spending. HDFC at 28.4% means ₹28.4 of every ₹100 spent on CCs in India goes through an HDFC credit card.", fintech_note: "Spend share > card share = premium positioning. ICICI has 20% spend share with 17% card share = higher spend per card." }, cell: row => formatPercent(row.spendShare) },
              { header: "Spend/Card (₹)", tooltip: { scope: "CC-specific | Per bank | ₹/month", definition: "Average monthly spending per active credit card for this issuer. High Spend/Card = premium or corporate card base. Low = mass-market or inactive card book.", fintech_note: "HDFC at ₹19,200/card vs PNB at ₹6,500/card = very different customer profiles." }, cell: row => formatCurrency(row.spendCard, 'none') },
              { header: "GNPA %", tooltip: { scope: "CC-specific | Per bank | % of CC book", definition: "Gross NPA as % of this bank's credit card portfolio — NOT the whole bank. A CC account is NPA when overdue >90 days. Higher GNPA = higher write-offs, lower profitability on CC book.", fintech_note: "For SBI Cards (pure CC company), this is their total GNPA. For HDFC Bank, this is CC portfolio GNPA only." }, cell: row => {
                  let colorClass = "text-success";
                  if (row.npa >= 3.5 && row.npa <= 5.5) colorClass = "text-warning";
                  if (row.npa > 5.5) colorClass = "text-danger";
                  return <span className={colorClass + " font-bold"}>{formatPercent(row.npa)}</span>;
              } },
              { header: "Trend", tooltip: { scope: "CC-specific | Per bank", definition: "Direction of cards-in-force growth over the last 4 quarters. ↑ = growing, → = stable, ↓ = declining card base." }, cell: row => (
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
