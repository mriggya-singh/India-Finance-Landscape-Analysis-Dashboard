import { Link } from "wouter";
import { useGetDashboardData } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, PageHeader, DataTable } from "@/components/ui";
import { formatPercent } from "@/lib/utils";
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, Cell,
  ScatterChart, Scatter, ZAxis
} from "recharts";
import { Lightbulb } from "lucide-react";

const bankSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export default function NBFCWatch() {
  const { data } = useGetDashboardData();

  if (!data) return null;

  const nbfc = (data as any).nbfc as any[] ?? [];

  const customTooltipStyle = {
    backgroundColor: 'hsl(var(--card))',
    border: '1px solid hsl(var(--border))',
    borderRadius: '8px',
    color: 'hsl(var(--foreground))',
    boxShadow: 'var(--shadow-md)'
  };

  const CustomScatterTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (
        <div style={customTooltipStyle} className="p-3 min-w-[180px]">
          <p className="font-bold text-foreground border-b border-border pb-1 mb-2">{d.name}</p>
          <p className="text-sm text-muted-foreground">AUM: <span className="font-medium text-foreground">₹{(d.aum/1000).toFixed(0)}k Cr</span></p>
          <p className="text-sm text-muted-foreground">GNPA: <span className={d.gnpa > 4 ? 'text-danger' : d.gnpa > 2.5 ? 'text-warning' : 'text-success'}>{d.gnpa}%</span></p>
          <p className="text-sm text-muted-foreground">NIM: <span className="text-foreground font-medium">{d.nim}%</span></p>
          <p className="text-sm text-muted-foreground">ROA: <span className="text-foreground font-medium">{d.roa}%</span></p>
        </div>
      );
    }
    return null;
  };

  const sortedByAum = [...nbfc].sort((a, b) => b.aum - a.aum);

  return (
    <div className="space-y-6">
      <PageHeader 
        title="NBFC Watch" 
        description="Top 10 NBFCs by AUM — scale, profitability, asset quality, and credit growth."
      />

      <div className="bg-insight text-insight-fg p-5 rounded-2xl border border-insight-fg/20 flex items-start gap-4 shadow-lg">
        <div className="p-2 bg-insight-fg/10 rounded-full mt-0.5">
          <Lightbulb className="w-5 h-5 text-insight-fg" />
        </div>
        <div>
          <h4 className="font-display font-semibold text-lg mb-1">Key Insight</h4>
          <p className="text-insight-fg/80 leading-relaxed">
            Gold-focused NBFCs (Muthoot, Manappuram) lead on ROA & NIM. Bajaj Finance dominates AUM with 26% credit growth. 
            Poonawalla Fincorp shows fastest growth (+38%) from a smaller base, with strong fintech-led origination.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AUM Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>AUM by NBFC (₹ Cr)</CardTitle>
          </CardHeader>
          <CardContent className="h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={sortedByAum} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" horizontal={false} />
                <XAxis type="number" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} tickFormatter={(v) => `${v/1000}k`} />
                <YAxis type="category" dataKey="name" width={120} stroke="#999" tick={{ fill: '#333', fontSize: 11, fontWeight: 500 }} />
                <Tooltip contentStyle={customTooltipStyle} formatter={(v: any) => [`₹${Number(v).toLocaleString('en-IN')} Cr`, 'AUM']} />
                <Bar dataKey="aum" name="AUM (₹ Cr)" radius={[0, 4, 4, 0]}>
                  {sortedByAum.map((entry, i) => (
                    <Cell key={i} fill={entry.color || 'hsl(var(--navy))'} opacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Credit Growth Bar */}
        <Card>
          <CardHeader>
            <CardTitle>Credit Growth YoY (%)</CardTitle>
          </CardHeader>
          <CardContent className="h-[380px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={[...nbfc].sort((a,b) => b.creditGrowthYoy - a.creditGrowthYoy)} margin={{ top: 10, right: 30, left: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" horizontal={false} />
                <XAxis type="number" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
                <YAxis type="category" dataKey="name" width={120} stroke="#999" tick={{ fill: '#333', fontSize: 11, fontWeight: 500 }} />
                <Tooltip contentStyle={customTooltipStyle} formatter={(v: any) => [`${v}%`, 'Credit Growth YoY']} />
                <Bar dataKey="creditGrowthYoy" name="Credit Growth %" radius={[0, 4, 4, 0]}>
                  {[...nbfc].sort((a,b) => b.creditGrowthYoy - a.creditGrowthYoy).map((entry, i) => (
                    <Cell key={i} fill={entry.creditGrowthYoy >= 30 ? 'hsl(var(--success))' : entry.creditGrowthYoy >= 20 ? 'hsl(var(--teal))' : 'hsl(var(--midblue))'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Profitability & Asset Quality */}
      <Card>
        <CardHeader>
          <CardTitle>NIM, ROA &amp; GNPA Comparison (%)</CardTitle>
        </CardHeader>
        <CardContent className="h-[340px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sortedByAum} margin={{ top: 10, right: 10, left: 10, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" vertical={false} />
              <XAxis dataKey="name" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} angle={-40} textAnchor="end" height={70} />
              <YAxis stroke="#999" tick={{ fill: '#555', fontSize: 12 }} />
              <Tooltip contentStyle={customTooltipStyle} />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="nim" name="NIM %" fill="hsl(var(--success))" radius={[2, 2, 0, 0]} />
              <Bar dataKey="roa" name="ROA %" fill="hsl(var(--warning))" radius={[2, 2, 0, 0]} />
              <Bar dataKey="gnpa" name="GNPA %" fill="hsl(var(--danger))" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Risk vs Scale scatter */}
      <Card>
        <CardHeader>
          <CardTitle>Risk vs Scale Matrix (GNPA % vs AUM) — bubble size = ROE</CardTitle>
        </CardHeader>
        <CardContent className="h-[380px]">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" />
              <XAxis type="number" dataKey="aum" name="AUM (₹ Cr)" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} tickFormatter={(v) => `${v/1000}k`} label={{ value: 'AUM (₹ Cr)', position: 'insideBottom', offset: -15, style: { fill: '#888', fontSize: 12 } }} />
              <YAxis type="number" dataKey="gnpa" name="GNPA %" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} label={{ value: 'GNPA %', angle: -90, position: 'insideLeft', style: { fill: '#888', fontSize: 12 } }} />
              <ZAxis type="number" dataKey="roe" range={[80, 600]} name="ROE %" />
              <Tooltip content={<CustomScatterTooltip />} />
              <Scatter data={nbfc} fill="hsl(var(--primary))">
                {nbfc.map((entry, i) => (
                  <Cell key={i} fill={entry.color || 'hsl(var(--navy))'} opacity={0.8} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Full Table */}
      <Card>
        <CardHeader>
          <CardTitle>NBFC Key Metrics Table</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            filename="NBFC_Metrics"
            data={sortedByAum}
            columns={[
              { header: "NBFC", accessorKey: "name", cell: row => (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: row.color }} />
                  <Link href={`/bank/${bankSlug(row.name)}`} className="font-bold text-foreground hover:text-primary hover:underline underline-offset-2 transition-colors">{row.name}</Link>
                </div>
              )},
              { header: "AUM (₹ Cr)", tooltip: { scope: "Whole NBFC | ALL loan types | ₹ Crore", definition: "Assets Under Management — the total outstanding loan book of the NBFC across all products (auto, consumer, gold, SME, etc.). Equivalent to 'Loans' for a bank.", fintech_note: "NBFCs cannot take deposits — they fund their loan books through bank loans, NCDs, and securitisation." }, cell: row => <span className="font-medium">{Number(row.aum).toLocaleString('en-IN')}</span> },
              { header: "PAT (₹ Cr)", tooltip: { scope: "Whole NBFC | Quarterly | ₹ Crore", definition: "Profit After Tax for the most recent quarter (Q3FY26). Quarterly figure — annualise by multiplying by 4." }, cell: row => <span className="font-medium">{Number(row.pat).toLocaleString('en-IN')}</span> },
              { header: "Credit Growth", tooltip: { scope: "Whole NBFC | % YoY", definition: "Year-on-year AUM growth. NBFCs are growing faster than banks (22–38% vs 13–18%) as they serve underserved segments banks don't reach.", fintech_note: "Poonawalla at 38% and Chola at 32% are fastest growing — fintech-partnered origination models." }, cell: row => <span className={`font-semibold ${row.creditGrowthYoy >= 25 ? 'text-success' : row.creditGrowthYoy >= 15 ? 'text-teal' : 'text-foreground'}`}>+{row.creditGrowthYoy}%</span> },
              { header: "NIM %", tooltip: { scope: "Whole NBFC | %", definition: "Net Interest Margin. Higher for NBFCs (7–13%) than banks (3–4%) because they lend at higher rates to higher-risk or underserved segments. Gold NBFCs have 11–13% NIM.", fintech_note: "High NIM is offset by higher credit costs and higher cost of borrowing (no deposits)." }, cell: row => formatPercent(row.nim) },
              { header: "ROA %", tooltip: { scope: "Whole NBFC | %", definition: "Return on Assets = PAT ÷ Average Total Assets. Measures how efficiently an NBFC converts assets to profit." }, cell: row => <span className={row.roa >= 3 ? 'text-success font-semibold' : row.roa >= 2 ? 'text-foreground' : 'text-warning'}>{formatPercent(row.roa)}</span> },
              { header: "ROE %", tooltip: { scope: "Whole NBFC | % annualised", definition: "Return on Equity = PAT ÷ Average Net Worth. NBFCs are more leveraged than banks — higher ROE possible but higher risk. Bajaj Finance at 22% ROE = exceptional capital efficiency." }, cell: row => formatPercent(row.roe) },
              { header: "GNPA %", tooltip: { scope: "Whole NBFC | ALL loan types | %", definition: "Gross NPA as % of total gross advances across ALL products. NBFCs serving subprime segments typically have higher GNPA." }, cell: row => (
                <span className={row.gnpa > 4 ? 'text-danger font-bold' : row.gnpa > 2.5 ? 'text-warning font-semibold' : 'text-success font-semibold'}>
                  {formatPercent(row.gnpa)}
                </span>
              )},
              { header: "Focus", accessorKey: "focus" },
            ]}
          />
        </CardContent>
      </Card>

      <div className="text-xs text-muted-foreground text-right">
        Source: Company Filings, CRISIL, RBI | Q3 FY26 estimates
      </div>
    </div>
  );
}
