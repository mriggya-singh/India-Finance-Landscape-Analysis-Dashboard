import { useGetDashboardData } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, PageHeader, DataTable } from "@/components/ui";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid 
} from "recharts";

export default function SCBAggregate() {
  const { data } = useGetDashboardData();

  if (!data) return null;

  const customTooltipStyle = {
    backgroundColor: 'hsl(var(--card))',
    border: '1px solid hsl(var(--border))',
    borderRadius: '8px',
    color: 'hsl(var(--foreground))',
    boxShadow: 'var(--shadow-md)'
  };

  // Calculate totals
  const totalRow = data.scb_aggregate.reduce((acc, row) => ({
    group: "Total SCB",
    banks: acc.banks + row.banks,
    credit: acc.credit + row.credit,
    deposits: acc.deposits + row.deposits,
    // Weighted averages for these would be complex without absolute numbers, 
    // assuming simple average or null for demo purposes
    creditGrowth: null,
    depositGrowth: null,
    gnpa: null,
    crar: null,
    nim: null,
    roa: null,
  }), { banks: 0, credit: 0, deposits: 0 } as any);

  const tableData = [...data.scb_aggregate, totalRow];

  // System Credit Growth mock data based on prompt requirements (FY20-FY25E)
  const growthTrend = [
    { fy: 'FY20', credit: 103, deposit: 137, cagr: '-' },
    { fy: 'FY21', credit: 109, deposit: 151, cagr: '5.8%' },
    { fy: 'FY22', credit: 119, deposit: 164, cagr: '9.1%' },
    { fy: 'FY23', credit: 136, deposit: 180, cagr: '14.2%' },
    { fy: 'FY24', credit: 161, deposit: 204, cagr: '18.3%' },
    { fy: 'FY25E', credit: 185, deposit: 231, cagr: '14.9%' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="SCB Aggregate Analysis" 
        description="RBI level aggregate data across bank groups."
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Horizontal Bar: Credit vs Deposits */}
        <Card>
          <CardHeader>
            <CardTitle>Credit vs Deposits by Group</CardTitle>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={data.scb_aggregate} margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" horizontal={true} vertical={false} />
                <XAxis type="number" stroke="#999" tick={{ fill: '#555', fontSize: 12 }} />
                <YAxis type="category" dataKey="group" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} width={100} />
                <Tooltip contentStyle={customTooltipStyle} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="credit" name="Credit (L Cr)" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                <Bar dataKey="deposits" name="Deposits (L Cr)" fill="hsl(var(--teal))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Grouped Bar: NIM vs ROA */}
        <Card>
          <CardHeader>
            <CardTitle>Profitability (NIM vs ROA)</CardTitle>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.scb_aggregate} margin={{ top: 20, right: 10, left: 10, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" vertical={false} />
                <XAxis dataKey="group" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} angle={-45} textAnchor="end" height={60} />
                <YAxis stroke="#999" tick={{ fill: '#555', fontSize: 12 }} />
                <Tooltip contentStyle={customTooltipStyle} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="nim" name="NIM %" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="roa" name="ROA %" fill="hsl(var(--warning))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>SCB Group Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable 
            filename="SCB_Aggregate_Summary"
            data={tableData} 
            columns={[
              { header: "Bank Group", accessorKey: "group", cell: row => <span className={row.group === 'Total SCB' ? 'font-bold text-primary' : 'font-medium'}>{row.group}</span> },
              { header: "No. Banks", accessorKey: "banks" },
              { header: "Credit (L Cr)", tooltip: { scope: "Whole bank group | ALL loan types | ₹ Lakh Crore", definition: "Total gross loans and advances by ALL banks in this group, across every loan category — home, auto, personal, CC, corporate, agriculture, MSME. NOT CC-specific.", fintech_note: "Private Sector Banks with 18.5% growth = fastest growing bank group." }, cell: row => formatCurrency(row.credit, 'none') },
              { header: "Deposits (L Cr)", tooltip: { scope: "Whole bank group | ₹ Lakh Crore", definition: "Total customer deposits held by all banks in this group." }, cell: row => formatCurrency(row.deposits, 'none') },
              { header: "Credit Gr.", tooltip: { scope: "Whole bank group | % YoY", definition: "Year-on-year growth in total loans for this bank group." }, cell: row => row.creditGrowth ? formatPercent(row.creditGrowth) : '-' },
              { header: "Deposit Gr.", cell: row => row.depositGrowth ? formatPercent(row.depositGrowth) : '-' },
              { header: "GNPA %", tooltip: { scope: "Whole bank group | ALL loan types | %", definition: "Gross NPA as % of gross advances for the entire bank group across ALL loan types. System GNPA has fallen to multi-year lows (~2.8%) due to clean-up of legacy NPAs and write-offs.", fintech_note: "Nationalised banks still carry higher GNPA (4.5%) due to legacy corporate loan stress." }, cell: row => row.gnpa ? formatPercent(row.gnpa) : '-' },
              { header: "CRAR %", tooltip: { scope: "Whole bank group | Capital adequacy | %", definition: "Capital to Risk-weighted Assets Ratio. Regulatory minimum is 9% for commercial banks (11.5% for SFBs). Formula: (Tier 1 + Tier 2 Capital) ÷ Risk-Weighted Assets.", fintech_note: "Private banks at 17.5% CRAR = well capitalised, room to grow lending without raising equity." }, cell: row => row.crar ? formatPercent(row.crar) : '-' },
              { header: "NIM %", tooltip: { scope: "Whole bank group | ALL interest income | %", definition: "Net Interest Margin across all loan types for the group. NIM = (interest income − interest expense) ÷ average earning assets.", fintech_note: "Private banks at 4.1% NIM vs nationalised banks at 2.9% = private banks have more profitable loan mixes." }, cell: row => row.nim ? formatPercent(row.nim) : '-' },
              { header: "ROA %", tooltip: { scope: "Whole bank group | %", definition: "Return on Assets — PAT as % of average assets, annualised. Benchmark: >1% is healthy, <0.5% is distressed." }, cell: row => row.roa ? formatPercent(row.roa) : '-' }
            ]} 
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>System Credit Growth Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable 
            filename="Credit_Growth_Trend"
            data={growthTrend} 
            columns={[
              { header: "Financial Year", accessorKey: "fy", cell: row => <span className="font-bold text-foreground">{row.fy}</span> },
              { header: "System Credit (L Cr)", cell: row => formatCurrency(row.credit, 'none') },
              { header: "System Deposits (L Cr)", cell: row => formatCurrency(row.deposit, 'none') },
              { header: "YoY/CAGR", cell: row => <span className="text-primary font-medium">{row.cagr}</span> }
            ]} 
          />
        </CardContent>
      </Card>
    </div>
  );
}
