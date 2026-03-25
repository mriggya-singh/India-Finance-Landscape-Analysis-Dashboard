import { useGetDashboardData } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, PageHeader, DataTable, SourceBadge } from "@/components/ui";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { 
  ResponsiveContainer, ComposedChart, Line, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, PieChart, Pie, Cell
} from "recharts";

export default function UPIPayments() {
  const { data } = useGetDashboardData();

  if (!data) return null;

  const customTooltipStyle = {
    backgroundColor: 'hsl(var(--card))',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    color: '#fff',
    boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)'
  };

  const marketShareData = [
    { name: 'PhonePe', value: 48, color: '#5f259f' },
    { name: 'GPay', value: 34, color: '#4285F4' },
    { name: 'Paytm', value: 8, color: '#00BAF2' },
    { name: 'BHIM', value: 3, color: '#F26522' },
    { name: 'Others', value: 7, color: '#666666' },
  ];

  // Calculate YoY for table
  const tableData = data.upi_monthly.map((row, i, arr) => {
    let yoy = null;
    if (i >= 12) {
      yoy = (row.vol / arr[i-12].vol) - 1;
    }
    return { ...row, yoy: yoy !== null ? yoy * 100 : null };
  });

  return (
    <div className="space-y-6">
      <PageHeader 
        title="UPI & Retail Payments" 
        description="Systemic volumes, values, and market share distribution."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Dual Axis Line Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg font-display font-semibold text-[#213359]">UPI Trajectory: Volume vs Value</CardTitle>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data.upi_monthly} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="m" stroke="#666" tick={{ fill: '#888', fontSize: 11 }} angle={-45} textAnchor="end" />
                <YAxis yAxisId="left" stroke="hsl(var(--success))" tick={{ fill: 'hsl(var(--success))', fontSize: 12 }} />
                <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--primary))" tick={{ fill: 'hsl(var(--primary))', fontSize: 12 }} />
                <Tooltip contentStyle={customTooltipStyle} />
                <Legend verticalAlign="top" height={36} />
                <Bar yAxisId="left" dataKey="vol" name="Volume (Bn)" fill="hsl(var(--success))" radius={[2, 2, 0, 0]} opacity={0.3} />
                <Line yAxisId="right" type="monotone" dataKey="value" name="Value (L Cr)" stroke="hsl(var(--primary))" strokeWidth={3} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Doughnut Chart */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Player Market Share</CardTitle>
          </CardHeader>
          <CardContent className="h-[350px] flex flex-col items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={marketShareData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  {marketShareData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={customTooltipStyle} formatter={(val) => `${val}%`} />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-display font-bold text-white">NPCI</span>
              <span className="text-xs text-muted-foreground">Vol Share</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>UPI Monthly Statistics (24M)</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable 
            filename="UPI_Monthly_Data"
            data={tableData} 
            columns={[
              { header: "Month", cell: row => <div className="font-medium">{row.m}</div> },
              { header: "Volume (Bn)", cell: row => formatCurrency(row.vol, 'bn') },
              { header: "Value (L Cr)", cell: row => formatCurrency(row.value, 'lcr') },
              { header: "YoY Growth", cell: row => (
                row.yoy !== null 
                  ? <span className={row.yoy > 0 ? "text-success" : "text-danger"}>{formatPercent(row.yoy)}</span> 
                  : <span className="text-muted-foreground">N/A</span>
              )},
              { header: "Source", cell: row => <SourceBadge src={row.src} /> }
            ]} 
          />
        </CardContent>
      </Card>
    </div>
  );
}
