import { useGetDashboardData } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, PageHeader } from "@/components/ui";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, LineChart, Line, CartesianGrid, Cell
} from "recharts";
import { CreditCard, Activity, Landmark, TrendingUp, DollarSign, BarChart2 } from "lucide-react";

export default function Overview() {
  const { data } = useGetDashboardData();

  if (!data) return null;

  const meta = data.meta as any;
  const kpisData = meta?.kpis || {};

  const latestCC = data.cc_monthly[data.cc_monthly.length - 1];
  const latestUPI = data.upi_monthly[data.upi_monthly.length - 1];
  const latestMacro = data.macro[data.macro.length - 1];
  
  // Aggregate SCB Total Credit
  const totalCredit = data.scb_aggregate.reduce((acc, row) => acc + row.credit, 0);
  const systemGnpa = kpisData.system_gnpa || 2.8;
  
  // Derived Top 10 Banks
  const top10Banks = [...data.banks]
    .sort((a, b) => b.cards - a.cards)
    .slice(0, 10);

  const kpis = [
    { 
      title: "CC Cards in Force", 
      value: formatCurrency(kpisData.cc_cards_mn || latestCC?.cards, 'cr_mn'), 
      icon: CreditCard, 
      trend: `${kpisData.cc_yoy > 0 ? '+' : ''}${kpisData.cc_yoy || 7.7}% YoY`, 
      positive: (kpisData.cc_yoy || 7.7) > 0,
      color: "border-l-navy"
    },
    { 
      title: "CC Monthly Spends", 
      value: formatCurrency(kpisData.cc_spends_cr || latestCC?.spends, 'cr'), 
      icon: CreditCard, 
      trend: `${kpisData.cc_spends_mom > 0 ? '+' : ''}${kpisData.cc_spends_mom || -11.5}% MoM`, 
      positive: (kpisData.cc_spends_mom || -11.5) > 0,
      color: "border-l-midblue"
    },
    { 
      title: "CC Outstanding Balance", 
      value: formatCurrency(kpisData.cc_outstanding_cr || latestCC?.outstanding, 'cr'), 
      icon: CreditCard, 
      trend: "+17.5% YoY",
      positive: true,
      color: "border-l-teal"
    },
    { 
      title: "UPI Vol (Feb-26)", 
      value: formatCurrency(kpisData.upi_vol_bn || latestUPI?.vol, 'cr_bn'), 
      icon: Activity, 
      trend: `+${kpisData.upi_vol_yoy || 27}% YoY`, 
      positive: true,
      color: "border-l-success"
    },
    { 
      title: "UPI Value (Feb-26)", 
      value: formatCurrency(kpisData.upi_val_lcr || latestUPI?.value, 'lcr'), 
      icon: Activity, 
      trend: `+${kpisData.upi_val_yoy || 22}% YoY`, 
      positive: true,
      color: "border-l-navy"
    },
    { 
      title: "Repo Rate", 
      value: kpisData.repo_rate != null ? `${kpisData.repo_rate}%` : formatPercent(latestMacro?.repo), 
      icon: Landmark, 
      trend: "-125bps since Feb-25",
      positive: null,
      color: "border-l-midblue"
    },
    { 
      title: "10Y G-Sec Yield", 
      value: formatPercent(kpisData.gsec10y || latestMacro?.gsec10y), 
      icon: BarChart2, 
      trend: `INR/USD: ₹${kpisData.inr_usd || latestMacro?.inrUsd || 87.3}`, 
      positive: null,
      color: "border-l-teal"
    },
    { 
      title: "System Credit Growth", 
      value: formatPercent(kpisData.credit_growth_yoy || latestMacro?.creditGrowth), 
      icon: TrendingUp, 
      trend: "GNPA: " + formatPercent(systemGnpa),
      positive: true,
      color: "border-l-success"
    },
  ];

  const last6CC = data.cc_monthly.slice(-6);
  const last6UPI = data.upi_monthly.slice(-6);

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
        title="Executive Overview" 
        description="High-level pulse of India's payments and banking landscape."
      />

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <Card key={i} className={`border-l-[3px] ${kpi.color} shadow-sm`}>
            <CardContent className="p-5 flex flex-col gap-3">
              <div className="flex justify-between items-start">
                <p className="text-sm font-medium text-muted-foreground">{kpi.title}</p>
                <div className="p-2 bg-secondary rounded-full text-muted-foreground">
                  <kpi.icon className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline justify-between mt-1">
                <h3 className="text-2xl font-display font-bold text-navy">{kpi.value}</h3>
                <span className={`text-xs font-semibold ${kpi.positive === true ? 'text-success' : kpi.positive === false ? 'text-danger' : 'text-muted-foreground'}`}>
                  {kpi.trend}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-xs text-muted-foreground text-right">
        Source: RBI, NPCI, Bank Filings | Feb 2026 (A), Jan 2026 (A)
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CC Spends 6M */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>CC Spends (Last 6M)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last6CC} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="m" stroke="hsl(var(--muted-foreground))" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <YAxis stroke="hsl(var(--muted-foreground))" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickFormatter={(v) => `${v/1000}k`} />
                <Tooltip contentStyle={customTooltipStyle} cursor={{ fill: 'hsl(var(--muted))' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="pos" name="PoS (Cr)" stackId="a" fill="hsl(var(--navy))" radius={[0, 0, 4, 4]} />
                <Bar dataKey="ecom" name="E-com (Cr)" stackId="a" fill="hsl(var(--midblue))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* UPI Vol 6M */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>UPI Volume (Last 6M)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={last6UPI} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="m" stroke="hsl(var(--muted-foreground))" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <YAxis stroke="hsl(var(--muted-foreground))" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickFormatter={(v) => `${(v*100).toFixed(0)}`} />
                <Tooltip contentStyle={customTooltipStyle} formatter={(v: any) => [`${(Number(v)*100).toFixed(0)} Cr`, 'Volume']} />
                <Line type="monotone" dataKey="vol" name="Volume (Cr txn)" stroke="hsl(var(--success))" strokeWidth={3} dot={{ r: 4, fill: 'hsl(var(--success))', strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 10 Banks by Cards */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Top 10 Banks by Cards in Force</CardTitle>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={top10Banks} margin={{ top: 0, right: 20, left: 40, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={true} vertical={false} />
                <XAxis type="number" stroke="hsl(var(--muted-foreground))" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickFormatter={(v) => `${(v/10).toFixed(0)}`} />
                <YAxis type="category" dataKey="name" stroke="hsl(var(--muted-foreground))" tick={{ fill: 'hsl(var(--foreground))', fontSize: 12, fontWeight: 500 }} width={80} />
                <Tooltip contentStyle={customTooltipStyle} cursor={{ fill: 'hsl(var(--muted))' }} />
                <Bar dataKey="cards" name="Cards (Cr)" radius={[0, 4, 4, 0]}>
                  {top10Banks.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || 'hsl(var(--navy))'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* SCB Credit vs Deposits */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>SCB Group Credit vs Deposits</CardTitle>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.scb_aggregate} margin={{ top: 20, right: 10, left: 10, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="group" stroke="hsl(var(--muted-foreground))" tick={{ fill: 'hsl(var(--foreground))', fontSize: 11, fontWeight: 500 }} angle={-45} textAnchor="end" height={60} />
                <YAxis stroke="hsl(var(--muted-foreground))" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <Tooltip contentStyle={customTooltipStyle} cursor={{ fill: 'hsl(var(--muted))' }} />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="credit" name="Credit (L Cr)" fill="hsl(var(--navy))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="deposits" name="Deposits (L Cr)" fill="hsl(var(--teal))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
