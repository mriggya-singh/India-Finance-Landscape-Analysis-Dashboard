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
    border: '1px solid hsl(var(--border))',
    borderRadius: '8px',
    color: 'hsl(var(--foreground))',
    boxShadow: 'var(--shadow-md)'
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
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" vertical={false} />
                <XAxis dataKey="m" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} angle={-45} textAnchor="end" />
                <YAxis yAxisId="left" stroke="hsl(var(--success))" tick={{ fill: 'hsl(var(--success))', fontSize: 12 }} tickFormatter={(v) => `${(v*100).toFixed(0)}`} />
                <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--primary))" tick={{ fill: 'hsl(var(--primary))', fontSize: 12 }} />
                <Tooltip contentStyle={customTooltipStyle} />
                <Legend verticalAlign="top" height={36} />
                <Bar yAxisId="left" dataKey="vol" name="Volume (Cr txn)" fill="hsl(var(--success))" radius={[2, 2, 0, 0]} opacity={0.3} />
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
              <span className="text-3xl font-display font-bold text-navy">NPCI</span>
              <span className="text-xs text-muted-foreground">Vol Share</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Value per Transaction Trend */}
      <Card>
        <CardHeader>
          <CardTitle>UPI Value per Transaction Trend (₹)</CardTitle>
        </CardHeader>
        <CardContent className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data.upi_monthly} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" vertical={false} />
              <XAxis dataKey="m" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} angle={-45} textAnchor="end" />
              <YAxis domain={[1100, 1600]} stroke="#999" tick={{ fill: '#555', fontSize: 12 }} tickFormatter={(v) => `₹${v}`} />
              <Tooltip contentStyle={customTooltipStyle} formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Value per Txn']} />
              <Bar dataKey="vpt" name="Value/Txn (₹)" fill="hsl(var(--teal))" opacity={0.2} radius={[2, 2, 0, 0]} />
              <Line type="monotone" dataKey="vpt" name="Value/Txn Trend" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 3, fill: 'hsl(var(--primary))' }} activeDot={{ r: 5 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>UPI Monthly Statistics (24M)</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable 
            filename="UPI_Monthly_Data"
            data={tableData} 
            columns={[
              { header: "Month", accessorKey: "m", cell: row => <div className="font-medium">{row.m}</div> },
              { header: "Volume (Cr txn)", cell: row => formatCurrency(row.vol, 'cr_bn') },
              { header: "Value (₹ L Cr)", cell: row => formatCurrency(row.value, 'lcr') },
              { header: "Value/Txn (₹)", cell: row => row.vpt ? <span className="font-medium">{row.vpt.toLocaleString('en-IN')}</span> : '-' },
              { header: "YoY Vol Growth", cell: row => (
                row.yoy !== null 
                  ? <span className={`font-semibold ${row.yoy > 0 ? "text-success" : "text-danger"}`}>{formatPercent(row.yoy)}</span> 
                  : <span className="text-muted-foreground">N/A</span>
              )},
              { header: "Src", cell: row => <SourceBadge src={row.src} /> }
            ]} 
          />
        </CardContent>
      </Card>
    </div>
  );
}
