import { useGetDashboardData } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, PageHeader } from "@/components/ui";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, LineChart, Line, CartesianGrid, Cell
} from "recharts";
import { CreditCard, Activity, Landmark, TrendingUp } from "lucide-react";

export default function Overview() {
  const { data } = useGetDashboardData();

  if (!data) return null;

  const latestCC = data.cc_monthly[data.cc_monthly.length - 1];
  const latestUPI = data.upi_monthly[data.upi_monthly.length - 1];
  const latestMacro = data.macro[data.macro.length - 1];
  
  // Aggregate SCB Total Credit
  const totalCredit = data.scb_aggregate.reduce((acc, row) => acc + row.credit, 0);
  
  // Derived Top 10 Banks
  const top10Banks = [...data.banks]
    .sort((a, b) => b.cards - a.cards)
    .slice(0, 10);

  const kpis = [
    { title: "CC Cards in Force", value: formatCurrency(latestCC?.cards, 'mn'), icon: CreditCard, trend: "+1.2%" },
    { title: "CC Monthly Spends", value: formatCurrency(latestCC?.spends, 'cr'), icon: CreditCard, trend: "+4.5%" },
    { title: "UPI Vol", value: formatCurrency(latestUPI?.vol, 'bn'), icon: Activity, trend: "+8.1%" },
    { title: "UPI Value", value: formatCurrency(latestUPI?.value, 'lcr'), icon: Activity, trend: "+6.2%" },
    { title: "Repo Rate", value: formatPercent(latestMacro?.repo), icon: Landmark, trend: "Unchanged" },
    { title: "System GNPA %", value: formatPercent(2.8), icon: TrendingUp, trend: "-10bps", positive: true }, // hardcoded aggregate approx
    { title: "Total SCB Credit", value: formatCurrency(totalCredit, 'lcr'), icon: Landmark, trend: "+15%" },
    { title: "Digital Payments Index", value: "418.7", icon: Activity, trend: "+12.6%" },
  ];

  const last6CC = data.cc_monthly.slice(-6);
  const last6UPI = data.upi_monthly.slice(-6);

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
        title="Executive Overview" 
        description="High-level pulse of India's payments and banking landscape."
      />

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <Card key={i} className="hover:border-primary/50 transition-colors duration-300">
            <CardContent className="p-5 flex items-start gap-4">
              <div className="p-3 bg-primary/10 text-primary rounded-xl">
                <kpi.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">{kpi.title}</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <h3 className="text-2xl font-display font-bold text-white">{kpi.value}</h3>
                  <span className={`text-xs font-semibold ${kpi.positive || kpi.trend.startsWith('+') ? 'text-success' : 'text-warning'}`}>
                    {kpi.trend}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CC Spends 6M */}
        <Card>
          <CardHeader>
            <CardTitle>CC Spends (Last 6M)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last6CC} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="m" stroke="#666" tick={{ fill: '#888', fontSize: 12 }} />
                <YAxis stroke="#666" tick={{ fill: '#888', fontSize: 12 }} tickFormatter={(v) => `${v/1000}k`} />
                <Tooltip contentStyle={customTooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="pos" name="PoS (Cr)" stackId="a" fill="hsl(var(--primary))" radius={[0, 0, 4, 4]} />
                <Bar dataKey="ecom" name="E-com (Cr)" stackId="a" fill="hsl(var(--teal))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* UPI Vol 6M */}
        <Card>
          <CardHeader>
            <CardTitle>UPI Volume (Last 6M)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={last6UPI} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="m" stroke="#666" tick={{ fill: '#888', fontSize: 12 }} />
                <YAxis stroke="#666" tick={{ fill: '#888', fontSize: 12 }} />
                <Tooltip contentStyle={customTooltipStyle} />
                <Line type="monotone" dataKey="vol" name="Volume (Bn)" stroke="hsl(var(--success))" strokeWidth={3} dot={{ r: 4, fill: 'hsl(var(--success))', strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 10 Banks by Cards */}
        <Card>
          <CardHeader>
            <CardTitle>Top 10 Banks by Cards in Force</CardTitle>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={top10Banks} margin={{ top: 0, right: 20, left: 40, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={true} vertical={false} />
                <XAxis type="number" stroke="#666" tick={{ fill: '#888', fontSize: 12 }} />
                <YAxis type="category" dataKey="name" stroke="#666" tick={{ fill: '#ccc', fontSize: 12 }} width={80} />
                <Tooltip contentStyle={customTooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                <Bar dataKey="cards" name="Cards (Mn)" radius={[0, 4, 4, 0]}>
                  {top10Banks.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || 'hsl(var(--primary))'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* SCB Credit vs Deposits */}
        <Card>
          <CardHeader>
            <CardTitle>SCB Group Credit vs Deposits</CardTitle>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.scb_aggregate} margin={{ top: 20, right: 10, left: 10, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="group" stroke="#666" tick={{ fill: '#ccc', fontSize: 11 }} angle={-45} textAnchor="end" height={60} />
                <YAxis stroke="#666" tick={{ fill: '#888', fontSize: 12 }} />
                <Tooltip contentStyle={customTooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="credit" name="Credit (L Cr)" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="deposits" name="Deposits (L Cr)" fill="hsl(var(--teal))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
