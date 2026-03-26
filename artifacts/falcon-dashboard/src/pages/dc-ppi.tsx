import { useGetDashboardData } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, PageHeader, DataTable } from "@/components/ui";
import { formatPercent } from "@/lib/utils";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
  CartesianGrid, PieChart, Pie, Cell, LineChart, Line
} from "recharts";
import { CreditCard, TrendingUp, Wallet, ShoppingCart } from "lucide-react";

const COLORS_PIE = ["#5C6BC0", "#EF5350", "#FF9800", "#8D6E63", "#26A69A", "#78909C", "#B0BEC5"];

const customTooltipStyle = {
  backgroundColor: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: '8px',
  color: 'hsl(var(--foreground))',
  boxShadow: '0 4px 24px rgba(0,0,0,0.1)',
};

function KpiCard({ label, value, sub, icon: Icon, color }: { label: string; value: string; sub?: string; icon: any; color: string }) {
  return (
    <Card className="border-l-[3px]" style={{ borderLeftColor: color }}>
      <div className="p-5 flex items-start gap-4">
        <div className="p-2 rounded-lg" style={{ backgroundColor: color + '18' }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        <div>
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{label}</p>
          <p className="text-2xl font-display font-bold text-foreground mt-0.5">{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
        </div>
      </div>
    </Card>
  );
}

function formatCr(v: number) {
  if (v >= 100000) return `₹${(v / 100000).toFixed(1)} L Cr`;
  return `₹${v.toLocaleString('en-IN')} Cr`;
}

export default function DCAndPPI() {
  const { data } = useGetDashboardData();
  if (!data) return null;

  const dc = (data as any).dc_ppi as {
    dc_annual: any[];
    ppi_annual: any[];
    ppi_issuers: any[];
  } | undefined;

  if (!dc) return <div className="p-8 text-muted-foreground">DC & PPI data not available.</div>;

  const latest = dc.dc_annual[dc.dc_annual.length - 1];
  const latestPpi = dc.ppi_annual[dc.ppi_annual.length - 1];

  const dcSpendChartData = dc.dc_annual.map(r => ({
    fy: r.fy,
    "ATM Withdrawals": Math.round(r.atm_cr / 1000),
    "PoS Spends": Math.round(r.pos_cr / 1000),
    "E-com Spends": Math.round(r.ecom_cr / 1000),
  }));

  const ppiChartData = dc.ppi_annual.map(r => ({
    fy: r.fy,
    "Wallet Value": Math.round(r.wallet_val_cr / 1000),
    "PPI Cards Value": Math.round(r.ppi_cards_val_cr / 1000),
  }));

  const customPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }: any) => {
    if (percent < 0.05) return null;
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return (
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Debit Cards & PPI Market"
        description="Annual debit card economics and prepaid payment instrument landscape — India (FY20–FY25E)."
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard label="DC Cards in Force" value={`${(latest.cards_mn / 1000).toFixed(2)} Bn`} sub="FY25E" icon={CreditCard} color="#1F3864" />
        <KpiCard label="DC Total Spends" value={`₹${(latest.spends_cr / 100000).toFixed(1)} L Cr`} sub={`+${latest.yoy_growth}% YoY`} icon={TrendingUp} color="#26A69A" />
        <KpiCard label="PPI Market Value" value={`₹${latestPpi.total_val_cr.toLocaleString('en-IN')} Cr`} sub="FY25E" icon={Wallet} color="#5C6BC0" />
        <KpiCard label="DC E-com Share" value={`${latest.ecom_share}%`} sub="of total DC spends" icon={ShoppingCart} color="#EF5350" />
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
        <span className="text-amber-500 text-lg">💡</span>
        <p className="text-sm text-amber-800">
          Debit card spends are rising but PoS share remains low (~12–13%) vs e-commerce (31%+). ATM withdrawals declining as digital rails mature.
          Avg spend/card/month (~₹77 FY25E) is ~20× lower than credit cards, highlighting massive headroom for PoS adoption.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>DC Spend Mix (₹ '000 Cr) — FY20–FY25E</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dcSpendChartData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" vertical={false} />
                <XAxis dataKey="fy" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} />
                <YAxis stroke="#999" tick={{ fill: '#555', fontSize: 11 }} tickFormatter={v => `${v}k`} />
                <Tooltip contentStyle={customTooltipStyle} formatter={(v: any) => [`₹${v},000 Cr`, undefined]} />
                <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="ATM Withdrawals" stackId="a" fill="hsl(var(--navy))" opacity={0.5} radius={[0,0,0,0]} />
                <Bar dataKey="PoS Spends" stackId="a" fill="hsl(var(--teal))" opacity={0.85} radius={[0,0,0,0]} />
                <Bar dataKey="E-com Spends" stackId="a" fill="hsl(var(--primary))" opacity={0.9} radius={[3,3,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>PPI Market Growth (₹ '000 Cr) — FY20–FY25E</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ppiChartData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" vertical={false} />
                <XAxis dataKey="fy" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} />
                <YAxis stroke="#999" tick={{ fill: '#555', fontSize: 11 }} tickFormatter={v => `${v}k`} />
                <Tooltip contentStyle={customTooltipStyle} formatter={(v: any) => [`₹${v},000 Cr`, undefined]} />
                <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Wallet Value" stackId="b" fill="#5C6BC0" opacity={0.85} radius={[0,0,0,0]} />
                <Bar dataKey="PPI Cards Value" stackId="b" fill="#8D6E63" opacity={0.85} radius={[3,3,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>PPI Issuer Share (FY25E)</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px] flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={dc.ppi_issuers}
                  dataKey="value_cr"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  labelLine={false}
                  label={customPieLabel}
                >
                  {dc.ppi_issuers.map((entry: any, i: number) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={customTooltipStyle} formatter={(v: any, name: any) => [`₹${Number(v).toLocaleString('en-IN')} Cr`, name]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 mt-1">
              {dc.ppi_issuers.map((entry: any, i: number) => (
                <span key={i} className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: entry.color }} />
                  {entry.name.replace(' Wallet', '').replace(' Payments', '')}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>DC Cards Volume vs E-com Share — Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dc.dc_annual} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" vertical={false} />
                <XAxis dataKey="fy" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} />
                <YAxis yAxisId="left" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} tickFormatter={v => `${v}mn`} />
                <YAxis yAxisId="right" orientation="right" stroke="#EF5350" tick={{ fill: '#EF5350', fontSize: 11 }} tickFormatter={v => `${v}%`} domain={[0, 40]} />
                <Tooltip contentStyle={customTooltipStyle} />
                <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: 11 }} />
                <Line yAxisId="left" type="monotone" dataKey="vol_mn" name="Txn Volume (mn)" stroke="hsl(var(--navy))" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line yAxisId="right" type="monotone" dataKey="ecom_share" name="E-com Share %" stroke="#EF5350" strokeWidth={2.5} dot={{ r: 4 }} strokeDasharray="5 3" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Debit Card Annual Metrics (FY20–FY25E)</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            filename="DC_Annual_Metrics"
            data={dc.dc_annual}
            columns={[
              { header: "FY", accessorKey: "fy", cell: row => <span className="font-bold text-foreground">{row.fy}</span> },
              { header: "Cards (mn)", cell: row => <span className="font-medium">{row.cards_mn.toLocaleString('en-IN')}</span> },
              { header: "Total Spends", cell: row => <span className="font-medium">{formatCr(row.spends_cr)}</span> },
              { header: "PoS Spends", cell: row => formatCr(row.pos_cr) },
              { header: "E-com Spends", cell: row => formatCr(row.ecom_cr) },
              { header: "ATM Withdrawals", cell: row => formatCr(row.atm_cr) },
              { header: "Txn Vol (mn)", cell: row => <span className="font-medium">{row.vol_mn.toLocaleString('en-IN')}</span> },
              { header: "Avg Spend/Card/Mo (₹)", cell: row => <span className="font-medium">{row.avg_spend_mo.toFixed(1)}</span> },
              { header: "YoY Growth", cell: row => row.yoy_growth !== null
                ? <span className={`font-semibold ${row.yoy_growth >= 0 ? 'text-success' : 'text-danger'}`}>{row.yoy_growth > 0 ? '+' : ''}{row.yoy_growth}%</span>
                : <span className="text-muted-foreground">—</span>
              },
              { header: "E-com Share", cell: row => <span className="text-danger font-medium">{row.ecom_share}%</span> },
            ]}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Top PPI Issuers — Market Share (FY25E)</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            filename="PPI_Issuers"
            data={dc.ppi_issuers}
            columns={[
              { header: "Issuer", accessorKey: "name", cell: row => (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: row.color }} />
                  <span className="font-bold text-foreground">{row.name}</span>
                </div>
              )},
              { header: "Type", accessorKey: "type" },
              { header: "Est. Value (₹ Cr)", cell: row => <span className="font-medium">{row.value_cr.toLocaleString('en-IN')}</span> },
              { header: "Share %", cell: row => <span className="font-bold text-primary">{row.share}%</span> },
              { header: "Commentary", cell: row => <span className="text-xs text-muted-foreground">{row.commentary}</span> },
            ]}
          />
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground text-right">
        Source: RBI Payment System Indicators (Annual), RBI ATM/POS/Card Statistics, company filings. E = Estimate. PPI market share figures are indicative.
      </p>
    </div>
  );
}
