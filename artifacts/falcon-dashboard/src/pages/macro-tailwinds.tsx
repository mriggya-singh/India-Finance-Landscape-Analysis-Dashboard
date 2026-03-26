import { useGetDashboardData } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, PageHeader, DataTable } from "@/components/ui";
import { formatPercent } from "@/lib/utils";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend,
  CartesianGrid, ComposedChart, Bar
} from "recharts";
import { Wifi, Smartphone, Briefcase, TrendingUp, ShoppingCart, CreditCard, BarChart3, ShieldCheck } from "lucide-react";

const ICON_MAP: Record<string, any> = {
  wifi: Wifi, smartphone: Smartphone, briefcase: Briefcase, "trending-up": TrendingUp,
  "shopping-cart": ShoppingCart, "credit-card": CreditCard, "bar-chart": BarChart3, shield: ShieldCheck,
};

const customTooltipStyle = {
  backgroundColor: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: '8px',
  color: 'hsl(var(--foreground))',
  boxShadow: '0 4px 24px rgba(0,0,0,0.1)',
};

export default function MacroTailwinds() {
  const { data } = useGetDashboardData();
  if (!data) return null;

  const mt = (data as any).macro_tailwinds as {
    quarterly: any[];
    structural_tailwinds: any[];
    regulatory: any[];
  } | undefined;

  if (!mt) return <div className="p-8 text-muted-foreground">Macro Tailwinds data not available.</div>;

  const latest = mt.quarterly[mt.quarterly.length - 1];

  const sortedRegulatory = [...mt.regulatory].sort((a, b) => {
    const toDate = (s: string) => {
      const [mon, yr] = s.split(' ');
      const months: Record<string, number> = { Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11 };
      return new Date(parseInt(yr), months[mon] ?? 0);
    };
    return toDate(a.date).getTime() - toDate(b.date).getTime();
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="India Macro Tailwinds"
        description="Structural growth drivers, digital adoption metrics, and regulatory milestones shaping India's payments landscape."
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Internet Users", value: `${latest.internet_mn}mn`, sub: `Q3FY26 | +${latest.internet_mn - mt.quarterly[0].internet_mn}mn since FY24`, color: "#1F3864" },
          { label: "Smartphone Base", value: `${latest.smartphones_mn}mn`, sub: `Q3FY26 | ~62% penetration`, color: "#26A69A" },
          { label: "UPI Active Users", value: `${latest.upi_active_mn}mn`, sub: `Q3FY26 | +60% since Q1FY24`, color: "#5C6BC0" },
          { label: "GDP Growth (Q3FY26)", value: `${latest.gdp}%`, sub: `Repo: ${latest.repo}% | CPI: ${latest.cpi}%`, color: "#FF9800" },
        ].map((kpi, i) => (
          <Card key={i} className="border-l-[3px]" style={{ borderLeftColor: kpi.color }}>
            <div className="p-5">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{kpi.label}</p>
              <p className="text-2xl font-display font-bold text-foreground mt-0.5">{kpi.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{kpi.sub}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Digital Adoption Trend (Quarterly)</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mt.quarterly} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" vertical={false} />
                <XAxis dataKey="qtr" stroke="#999" tick={{ fill: '#555', fontSize: 9 }} angle={-35} textAnchor="end" />
                <YAxis stroke="#999" tick={{ fill: '#555', fontSize: 11 }} tickFormatter={v => `${v}mn`} domain={[250, 1050]} />
                <Tooltip contentStyle={customTooltipStyle} formatter={(v: any, name: string) => [`${v}mn`, name]} />
                <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="internet_mn" name="Internet Users" stroke="hsl(var(--navy))" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="smartphones_mn" name="Smartphones" stroke="hsl(var(--teal))" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="upi_active_mn" name="UPI Active Users" stroke="#5C6BC0" strokeWidth={2.5} dot={false} strokeDasharray="5 3" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>GDP Growth, CPI &amp; Repo Rate (Quarterly)</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={mt.quarterly} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" vertical={false} />
                <XAxis dataKey="qtr" stroke="#999" tick={{ fill: '#555', fontSize: 9 }} angle={-35} textAnchor="end" />
                <YAxis yAxisId="left" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} tickFormatter={v => `${v}%`} domain={[0, 10]} />
                <YAxis yAxisId="right" orientation="right" stroke="#EF5350" tick={{ fill: '#EF5350', fontSize: 11 }} tickFormatter={v => `${v}%`} domain={[4, 8]} />
                <Tooltip contentStyle={customTooltipStyle} formatter={(v: any, name: string) => [`${v}%`, name]} />
                <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: 11 }} />
                <Bar yAxisId="left" dataKey="gdp" name="GDP YoY %" fill="hsl(var(--primary))" opacity={0.6} radius={[2,2,0,0]} />
                <Line yAxisId="left" type="monotone" dataKey="cpi" name="CPI %" stroke="hsl(var(--warning))" strokeWidth={2} dot={false} />
                <Line yAxisId="right" type="monotone" dataKey="repo" name="Repo Rate %" stroke="#EF5350" strokeWidth={2} strokeDasharray="5 3" dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div>
        <h3 className="text-base font-semibold text-foreground mb-4 tracking-tight">Structural Tailwinds — India Digital Payments (FY21 → FY25E)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {mt.structural_tailwinds.map((item: any, i: number) => {
            const Icon = ICON_MAP[item.icon] ?? TrendingUp;
            return (
              <Card key={i} className="hover:shadow-md transition-shadow">
                <div className="p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-primary/10 rounded-lg">
                      <Icon className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-xs font-bold text-foreground uppercase tracking-wide">{item.driver}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 bg-muted text-muted-foreground rounded-full font-medium">{item.start}</span>
                    <span className="text-muted-foreground">→</span>
                    <span className="px-2 py-0.5 bg-primary/10 text-primary rounded-full font-bold">{item.current}</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.why}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <Card>
        <CardHeader className="sticky top-0 bg-card/95 backdrop-blur z-10 border-b border-border">
          <CardTitle>Regulatory &amp; Policy Milestones (2022–2026)</CardTitle>
        </CardHeader>
        <CardContent className="p-6 relative">
          <div className="absolute left-[39px] top-6 bottom-6 w-0.5 bg-border" />
          <div className="space-y-4">
            {sortedRegulatory.map((event: any, i: number) => (
              <div key={i} className="flex gap-4 items-start relative">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold z-10 flex-shrink-0 shadow-sm ${event.authority === 'RBI' ? 'bg-navy' : 'bg-teal'}`}>
                  {event.authority}
                </div>
                <div className="flex-1 pb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-foreground">{event.event}</span>
                    <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{event.date}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{event.impact}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Quarterly Macro Indicators</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            filename="Macro_Tailwinds_Quarterly"
            data={mt.quarterly}
            columns={[
              { header: "Quarter", accessorKey: "qtr", cell: row => <span className="font-bold text-foreground">{row.qtr}</span> },
              { header: "GDP YoY %", cell: row => <span className="font-semibold text-primary">{row.gdp}%</span> },
              { header: "CPI %", cell: row => <span className={row.cpi > 5 ? 'text-warning font-semibold' : 'text-success font-semibold'}>{row.cpi}%</span> },
              { header: "Repo %", cell: row => <span className="font-medium">{row.repo}%</span> },
              { header: "Internet Users (mn)", cell: row => <span className="font-medium">{row.internet_mn}</span> },
              { header: "Smartphones (mn)", cell: row => <span className="font-medium">{row.smartphones_mn}</span> },
              { header: "UPI Active (mn)", cell: row => <span className="font-semibold text-primary">{row.upi_active_mn}</span> },
            ]}
          />
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground text-right">
        Source: MOSPI (GDP), RBI MPC Minutes (CPI, Repo), TRAI Quarterly Reports (Internet/Mobile), NPCI (UPI Active). E = Estimate / Expected.
      </p>
    </div>
  );
}
