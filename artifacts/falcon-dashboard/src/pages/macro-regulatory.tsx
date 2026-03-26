import { useGetDashboardData } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, PageHeader, DataTable } from "@/components/ui";
import { formatPercent } from "@/lib/utils";
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid 
} from "recharts";
import { ShieldCheck, Landmark } from "lucide-react";

export default function MacroRegulatory() {
  const { data } = useGetDashboardData();

  if (!data) return null;

  const customTooltipStyle = {
    backgroundColor: 'hsl(var(--card))',
    border: '1px solid hsl(var(--border))',
    borderRadius: '8px',
    color: 'hsl(var(--foreground))',
    boxShadow: 'var(--shadow-md)'
  };

  const timelineEvents = [
    { date: "Jan 2022", entity: "RBI", label: "Tokenisation mandate", type: "rbi" },
    { date: "Apr 2022", entity: "NPCI", label: "UPI lite launched", type: "npci" },
    { date: "Jun 2022", entity: "RBI", label: "Digital Lending Guidelines", type: "rbi" },
    { date: "Oct 2022", entity: "RBI", label: "Card-on-file tokenisation deadline", type: "rbi" },
    { date: "Jan 2023", entity: "RBI", label: "Prepaid wallet interoperability", type: "rbi" },
    { date: "Apr 2023", entity: "NPCI", label: "UPI 123Pay expansion", type: "npci" },
    { date: "Jul 2023", entity: "RBI", label: "Credit card on UPI enabled", type: "rbi" },
    { date: "Oct 2023", entity: "NPCI", label: "UPI One World (inbound tourists)", type: "npci" },
    { date: "Jan 2024", entity: "RBI", label: "FLDG cap for co-lending", type: "rbi" },
    { date: "Apr 2024", entity: "RBI", label: "Guidelines on penal charges", type: "rbi" },
    { date: "Jul 2024", entity: "NPCI", label: "UPI Circle (delegated payments)", type: "npci" },
    { date: "Oct 2024", entity: "RBI", label: "CC interchange fee cap review", type: "rbi" },
    { date: "Jan 2025", entity: "RBI", label: "Repo rate cut cycle begins", type: "rbi" },
    { date: "Mar 2026", entity: "NPCI", label: "UPI market share cap enforcement delayed", type: "npci" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Macro & Regulatory Environment" 
        description="Economic indicators and timeline of pivotal regulatory actions."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>GDP, CPI &amp; Repo Rate (Quarterly)</CardTitle>
            </CardHeader>
            <CardContent className="h-[340px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.macro} margin={{ top: 20, right: 20, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" vertical={false} />
                  <XAxis dataKey="qtr" stroke="#666" tick={{ fill: '#888', fontSize: 11 }} />
                  <YAxis stroke="#666" tick={{ fill: '#888', fontSize: 12 }} />
                  <Tooltip contentStyle={customTooltipStyle} />
                  <Legend verticalAlign="top" height={36} />
                  <Line type="monotone" dataKey="gdp" name="GDP YoY %" stroke="hsl(var(--success))" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="cpi" name="CPI %" stroke="hsl(var(--danger))" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="step" dataKey="repo" name="Repo Rate %" stroke="hsl(var(--primary))" strokeWidth={3} strokeDasharray="5 5" dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Credit Growth, G-Sec 10Y &amp; INR/USD</CardTitle>
            </CardHeader>
            <CardContent className="h-[340px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.macro} margin={{ top: 20, right: 50, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" vertical={false} />
                  <XAxis dataKey="qtr" stroke="#666" tick={{ fill: '#888', fontSize: 11 }} />
                  <YAxis yAxisId="left" stroke="#666" tick={{ fill: '#888', fontSize: 12 }} />
                  <YAxis yAxisId="right" orientation="right" stroke="#888" tick={{ fill: '#888', fontSize: 12 }} domain={[80, 92]} />
                  <Tooltip contentStyle={customTooltipStyle} />
                  <Legend verticalAlign="top" height={36} />
                  <Line yAxisId="left" type="monotone" dataKey="creditGrowth" name="Credit Growth %" stroke="hsl(var(--navy))" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line yAxisId="left" type="monotone" dataKey="gsec10y" name="G-Sec 10Y %" stroke="hsl(var(--midblue))" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 4 }} />
                  <Line yAxisId="right" type="monotone" dataKey="inrUsd" name="INR/USD (RHS)" stroke="hsl(var(--warning))" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quarterly Macro Data (Full)</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable 
                filename="Macro_Data"
                data={data.macro} 
                columns={[
                  { header: "Quarter", accessorKey: "qtr", cell: row => <span className="font-bold">{row.qtr}</span> },
                  { header: "GDP YoY %", tooltip: { scope: "Macro | India economy | %", definition: "Real GDP growth year-on-year at constant prices, per NSO (National Statistical Office). Q1FY26 = Apr–Jun 2025, Q2FY26 = Jul–Sep 2025, Q3FY26 = Oct–Dec 2025.", fintech_note: "GDP growth directly drives credit demand. 6.5–7% growth → strong retail lending environment." }, cell: row => formatPercent(row.gdp) },
                  { header: "CPI %", tooltip: { scope: "Macro | Retail inflation | %", definition: "Consumer Price Index inflation — year-on-year % change in a basket of retail goods and services. RBI's inflation target is 4% (+/–2%). CPI above 6% = RBI unlikely to cut rates.", fintech_note: "CPI at 4.0% in Q3FY26 = within target, enabled RBI to cut repo rates through FY26." }, cell: row => formatPercent(row.cpi) },
                  { header: "Repo %", tooltip: { scope: "Macro | RBI policy rate | %", definition: "RBI repo rate for that quarter. Cuts → cheaper bank borrowing from RBI → potential reduction in lending rates → higher credit offtake. Current: 5.25% after 5 cuts of 25bps each since Feb 2025.", fintech_note: "Each 25bps cut reduces EMI burden. Positive for retail lending and fintech BNPL products." }, cell: row => formatPercent(row.repo) },
                  { header: "Credit Growth %", tooltip: { scope: "Macro | System-wide bank credit | % YoY", definition: "Year-on-year growth in total outstanding bank credit (loans) across all SCBs in India. Published monthly by RBI. Slowed from 20% in FY24 to 13–15% in FY26 due to RBI tightening on unsecured lending.", fintech_note: "15.5% in Q3FY26 reflects recovery from FY25 slowdown as rate cuts kick in." }, cell: row => row.creditGrowth ? <span className="font-medium text-navy">{row.creditGrowth.toFixed(1)}%</span> : '-' },
                  { header: "G-Sec 10Y %", tooltip: { scope: "Macro | Risk-free rate | %", definition: "Annual yield on 10-year Indian Government Securities (bonds). Benchmark risk-free rate. Used to price all loans, bonds, and valuation models. Lower yield = cheaper long-term capital.", fintech_note: "NBFC borrowing costs and fintech valuations are anchored to G-Sec yields." }, cell: row => row.gsec10y ? <span>{row.gsec10y.toFixed(2)}%</span> : '-' },
                  { header: "INR/USD", tooltip: { scope: "Macro | Currency | ₹ per $1", definition: "Indian Rupee exchange rate against the US Dollar. Higher number = weaker rupee. Depreciation increases import costs and impacts foreign investor returns on Indian assets.", fintech_note: "Relevant for fintechs with dollar-denominated funding rounds or cross-border payment flows." }, cell: row => row.inrUsd ? <span>₹{row.inrUsd.toFixed(1)}</span> : '-' },
                ]} 
              />
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card className="h-full">
            <CardHeader className="sticky top-0 bg-card/95 backdrop-blur z-10 border-b border-border">
              <CardTitle>Regulatory Timeline</CardTitle>
            </CardHeader>
            <CardContent className="p-6 relative">
              <div className="absolute left-[39px] top-6 bottom-6 w-0.5 bg-border" />
              <div className="space-y-8 relative">
                {timelineEvents.map((event, i) => (
                  <div key={i} className="flex gap-4 items-start group">
                    <div className="flex-shrink-0 z-10">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 border-background shadow-lg transition-transform duration-300 group-hover:scale-110 ${
                        event.type === 'rbi' ? 'bg-danger text-white' : 'bg-success text-white'
                      }`}>
                        {event.type === 'rbi' ? <Landmark className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                      </div>
                    </div>
                    <div className="pt-1.5 pb-2 border-b border-border w-full">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                          event.type === 'rbi' ? 'bg-danger/20 text-red-400' : 'bg-success/20 text-green-400'
                        }`}>
                          {event.entity}
                        </span>
                        <span className="text-xs text-muted-foreground font-mono">{event.date}</span>
                      </div>
                      <p className="text-sm font-medium text-foreground leading-snug">{event.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
