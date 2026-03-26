import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Card, CardHeader, CardTitle, CardContent, MetricTooltip } from "@/components/ui";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid,
  PieChart, Pie, Cell
} from "recharts";
import {
  ArrowLeft, Building2, CreditCard, TrendingUp, ShieldCheck,
  Smartphone, Store, Zap, Users, AlertTriangle
} from "lucide-react";
import { BankNewsSection } from "@/pages/news";

const customTooltipStyle = {
  backgroundColor: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: '8px',
  color: 'hsl(var(--foreground))',
  boxShadow: '0 4px 24px rgba(0,0,0,0.1)',
};

const LOAN_COLORS = ["#1F3864", "#26A69A", "#5C6BC0", "#FF9800", "#EF5350", "#8D6E63", "#78909C"];

function fmt(n: number | undefined, suffix = '') {
  if (n === undefined || n === null) return '—';
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)} L Cr${suffix}`;
  return `₹${n.toLocaleString('en-IN')} Cr${suffix}`;
}

function pct(n: number | undefined, suffix = '%') {
  if (n === undefined || n === null) return '—';
  return `${n}${suffix}`;
}

function KpiTile({ label, value, sub, color = "#1F3864", tooltip }: {
  label: string; value: string; sub?: string; color?: string;
  tooltip?: { scope?: string; definition: string; fintech_note?: string };
}) {
  return (
    <Card className="border-l-[3px]" style={{ borderLeftColor: color }}>
      <div className="p-5">
        <div className="flex items-center gap-1 mb-1">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{label}</p>
          {tooltip && <MetricTooltip label={label} scope={tooltip.scope} definition={tooltip.definition} fintech_note={tooltip.fintech_note} />}
        </div>
        <p className="text-2xl font-display font-bold text-foreground">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
    </Card>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-base font-semibold text-foreground uppercase tracking-wider border-b border-border pb-2 mb-4">
      {children}
    </h2>
  );
}

function TableRow({ label, value, bold, highlight, tooltip }: {
  label: string; value: string; bold?: boolean; highlight?: boolean;
  tooltip?: { definition: string; fintech_note?: string };
}) {
  return (
    <tr className="border-b border-border/50 even:bg-muted/20">
      <td className={`px-6 py-2.5 text-muted-foreground text-sm ${bold ? 'font-bold text-foreground' : ''}`}>
        <div className="flex items-center gap-1">
          {label}
          {tooltip && <MetricTooltip label={label} definition={tooltip.definition} fintech_note={tooltip.fintech_note} />}
        </div>
      </td>
      <td className={`px-6 py-2.5 text-right text-sm font-medium ${bold ? 'font-bold text-foreground' : ''} ${highlight ? 'text-warning font-semibold' : ''}`}>
        {value}
      </td>
    </tr>
  );
}

// ─── HDFC-specific renderer (unchanged, highly detailed) ──────────────────────
function HDFCDetailPage({ bank }: { bank: any }) {
  const ag = bank.at_a_glance;
  const bs = bank.balance_sheet;
  const aq = bank.asset_quality;
  const pr = bank.profitability;
  const cap = bank.capital;
  const cc = bank.credit_card;
  const lb = bank.loan_book;
  const dig = bank.digital;

  const loanDonutData = [
    { name: 'Home Loans', value: lb.retail_breakup.home_loans_cr },
    { name: 'Personal + CC', value: lb.retail_breakup.personal_loans_cc_cr },
    { name: 'Auto Loans', value: lb.retail_breakup.auto_loans_cr },
    { name: 'Business Banking', value: lb.retail_breakup.business_banking_cr },
    { name: 'Gold Loans', value: lb.retail_breakup.gold_loans_cr },
    { name: 'Large Corporate', value: lb.wholesale_breakup.large_corporate_cr },
    { name: 'Commercial Banking', value: lb.wholesale_breakup.commercial_banking_cr },
  ];

  const gnpaColor = aq.gnpa_pct < 2 ? 'text-success' : aq.gnpa_pct < 3.5 ? 'text-warning' : 'text-danger';

  const digitalItems = [
    { icon: Smartphone, label: "Mobile Banking Active Users", value: `${dig.mobile_banking_active_users_mn}mn`, tooltip: { definition: "Monthly active users on HDFC MobileBanking app. Includes PayZapp." } },
    { icon: Users, label: "Internet Banking Registered", value: `${dig.internet_banking_registered_mn}mn`, tooltip: { definition: "Customers registered for net banking across retail and corporate." } },
    { icon: Store, label: "POS Terminals Deployed", value: `${dig.pos_terminals_deployed_mn}mn`, tooltip: { definition: "Number of point-of-sale machines deployed to merchants for card acceptance. HDFC is the largest acquirer.", fintech_note: "Being the largest acquirer gives HDFC unmatched merchant data for credit decisioning." } },
    { icon: TrendingUp, label: "Merchant Acquiring Share", value: `${dig.merchant_acquiring_market_share_pct}%`, tooltip: { definition: "HDFC's share of all card-swipe transactions by value at merchant terminals." } },
    { icon: Zap, label: "Digital Loan Disbursal", value: `${dig.digital_loan_disbursal_pct}%`, tooltip: { definition: "% of retail loans where the entire journey (application to disbursement) happens digitally without branch visit." } },
    { icon: Users, label: "Salary Accounts", value: `${dig.salary_accounts_mn}mn`, tooltip: { definition: "Monthly salary accounts act as a low-cost deposit base and a natural top-of-funnel for cross-sell of CC, loans and investments." } },
    { icon: ShieldCheck, label: "AA – FIP & FIU", value: "Both Active", tooltip: { definition: "HDFC Bank shares customer financial data (FIP = Financial Information Provider) and consumes AA data for credit decisions (FIU = Financial Information User).", fintech_note: "Fintech partners using AA for underwriting can source consent-based HDFC data, reducing KYC and verification costs." } },
    { icon: CreditCard, label: "Credit Line on UPI", value: dig.credit_line_on_upi ? "Enabled" : "No", tooltip: { definition: "HDFC Bank customers can access pre-approved credit lines directly via UPI apps — no separate card needed.", fintech_note: "Positions HDFC to capture BNPL-style purchases at UPI checkout without a card issuance cost." } },
  ];

  return (
    <div className="space-y-7">
      {/* S1: At a Glance */}
      <div>
        <SectionTitle>At a Glance — Q3FY26</SectionTitle>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <KpiTile label="Gross Advances" value={`₹${ag.gross_advances_lcr} L Cr`} sub={`+${ag.gross_advances_yoy}% YoY`} color="#1F3864"
            tooltip={{ scope: "Whole Bank | ALL loan types", definition: "Total gross loans and advances across ALL categories. Not CC-specific." }} />
          <KpiTile label="Total Deposits" value={`₹${ag.total_deposits_lcr} L Cr`} sub={`CASA: ${ag.casa_pct}%`} color="#26A69A"
            tooltip={{ scope: "Whole Bank", definition: "Total customer deposits including savings, current (CASA), and term deposits." }} />
          <KpiTile label="PAT (Q3FY26)" value={`₹${ag.pat_q3_cr.toLocaleString('en-IN')} Cr`} sub={`ROA: ${ag.roa_pct}%`} color="#5C6BC0"
            tooltip={{ scope: "Whole Bank | Quarterly", definition: "Profit After Tax for Q3FY26 (Oct–Dec 2025). ROA of 1.94% is best-in-class among large private banks." }} />
          <KpiTile label="GNPA" value={`${ag.gnpa_pct}%`} sub={`NNPA: ${ag.nnpa_pct}%`} color={ag.gnpa_pct < 2 ? "#26A69A" : "#FF9800"}
            tooltip={{ scope: "Whole Bank | ALL loan types", definition: "Gross Non-Performing Assets across all loan types. GNPA <2% is green." }} />
          <KpiTile label="CRAR" value={`${ag.crar_pct}%`} sub={`CET1: ${ag.cet1_pct}%`} color="#FF9800"
            tooltip={{ scope: "Whole Bank | Regulatory", definition: "Capital to Risk-weighted Assets Ratio. RBI minimum is 9%." }} />
          <KpiTile label="CC Cards" value={`${(ag.cc_cards_mn / 10).toFixed(2)} Cr`} sub={`#${ag.cc_rank} Issuer`} color="#EF5350"
            tooltip={{ scope: "CC-specific | Per Bank", definition: "Number of live credit cards issued by HDFC Bank. India's #1 issuer by cards and by spend.", fintech_note: "HDFC's CC spend share (28.4%) is far above its card share — reflecting premium cardholders spending 2–3× the industry average." }} />
        </div>
      </div>

      {/* S2 + S3: Balance Sheet + Asset Quality */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Balance Sheet (Q3FY26)</CardTitle></CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <tbody>
                {[
                  { label: "Total Assets", value: fmt(bs.total_assets_cr), bold: true },
                  { label: "Gross Advances", value: fmt(bs.gross_advances_cr) },
                  { label: "Net Advances", value: fmt(bs.net_advances_cr) },
                  { label: "Total Deposits", value: fmt(bs.total_deposits_cr), bold: true },
                  { label: "  → CASA Deposits", value: fmt(bs.casa_deposits_cr) },
                  { label: "  → Savings", value: fmt(bs.savings_deposits_cr) },
                  { label: "  → Current", value: fmt(bs.current_deposits_cr) },
                  { label: "  → Term Deposits", value: fmt(bs.term_deposits_cr) },
                  { label: "CASA Ratio", value: `${bs.casa_ratio_pct}%` },
                  { label: "Net Worth", value: fmt(bs.net_worth_cr) },
                  { label: "Borrowings", value: fmt(bs.borrowings_cr) },
                  { label: "Credit-Deposit Ratio", value: `${bs.credit_deposit_ratio_pct}%`, highlight: bs.credit_deposit_ratio_pct > 95 },
                ].map((r, i) => (
                  <tr key={i} className={`border-b border-border/50 ${i % 2 === 0 ? 'bg-muted/20' : ''}`}>
                    <td className={`px-6 py-2.5 text-muted-foreground ${r.bold ? 'font-bold text-foreground' : ''}`}>{r.label}</td>
                    <td className={`px-6 py-2.5 text-right font-medium ${r.bold ? 'font-bold text-foreground' : ''} ${r.highlight ? 'text-warning font-semibold' : ''}`}>{r.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="px-6 py-3 bg-amber-50 border-t border-amber-200">
              <p className="text-xs text-amber-800">⚠ CD Ratio at 99.2% — HDFC is near fully deployed, relying partly on borrowings to fund loan growth.</p>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Asset Quality (Q3FY26)</CardTitle></CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <tbody>
                  {[
                    { label: "Gross NPA (₹ Cr)", value: aq.gnpa_cr.toLocaleString('en-IN'), tooltip: { definition: "Loans overdue >90 days across ALL loan types as ₹ Crore." } },
                    { label: "GNPA %", value: `${aq.gnpa_pct}%`, color: gnpaColor, tooltip: { definition: "GNPA as % of gross advances. <2% = green, 2–3.5% = amber, >3.5% = red." } },
                    { label: "Net NPA (₹ Cr)", value: aq.nnpa_cr.toLocaleString('en-IN') },
                    { label: "NNPA %", value: `${aq.nnpa_pct}%` },
                    { label: "Provision Coverage Ratio", value: `${aq.pcr_pct}%`, tooltip: { definition: "% of bad loans already provisioned. Higher = more conservative." } },
                    { label: "Slippage Ratio", value: `${aq.slippage_ratio_pct}%` },
                    { label: "Restructured Book", value: `${aq.restructured_book_pct}%` },
                    { label: "Credit Cost", value: `${aq.credit_cost_pct}%` },
                  ].map((r, i) => (
                    <tr key={i} className={`border-b border-border/50 ${i % 2 === 0 ? 'bg-muted/20' : ''}`}>
                      <td className="px-6 py-2.5 text-muted-foreground">
                        <div className="flex items-center gap-1">
                          {r.label}
                          {r.tooltip && <MetricTooltip label={r.label} definition={r.tooltip.definition} />}
                        </div>
                      </td>
                      <td className={`px-6 py-2.5 text-right font-semibold ${(r as any).color || ''}`}>{r.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Capital Adequacy</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { label: "CRAR", value: cap.crar_pct, min: cap.rbi_minimum_crar_pct, color: "#1F3864" },
                  { label: "Tier 1 / CET1", value: cap.cet1_pct, min: cap.rbi_minimum_cet1_pct, color: "#26A69A" },
                  { label: "Tier 2", value: cap.tier2_pct, min: 0, color: "#5C6BC0" },
                ].map((row, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted-foreground font-medium">{row.label}</span>
                      <span className="font-bold text-foreground">{row.value}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="h-2 rounded-full transition-all" style={{ width: `${(row.value / 25) * 100}%`, backgroundColor: row.color }} />
                    </div>
                    {row.min > 0 && <p className="text-[10px] text-muted-foreground mt-0.5">RBI Min: {row.min}% | Buffer: +{(row.value - row.min).toFixed(1)}pp</p>}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* S4: Profitability */}
      <Card>
        <CardHeader><CardTitle>Profitability Trend (Last 4Q) & P&L Summary</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bank.profitability_trend} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.07)" vertical={false} />
                  <XAxis dataKey="quarter" stroke="#999" tick={{ fill: '#555', fontSize: 11 }} />
                  <YAxis stroke="#999" tick={{ fill: '#555', fontSize: 10 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={customTooltipStyle} formatter={(v: any) => [`₹${Number(v).toLocaleString('en-IN')} Cr`, undefined]} />
                  <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="nii" name="NII" fill="#1F3864" opacity={0.9} radius={[2,2,0,0]} />
                  <Bar dataKey="ppop" name="PPOP" fill="#26A69A" opacity={0.85} radius={[2,2,0,0]} />
                  <Bar dataKey="pat" name="PAT" fill="#5C6BC0" opacity={0.85} radius={[2,2,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <table className="w-full text-sm">
              <tbody>
                {[
                  { label: "NII", value: `₹${pr.nii_cr.toLocaleString('en-IN')} Cr` },
                  { label: "NIM %", value: `${pr.nim_pct}%` },
                  { label: "Other Income", value: `₹${pr.other_income_cr.toLocaleString('en-IN')} Cr` },
                  { label: "Operating Expenses", value: `₹${pr.operating_expenses_cr.toLocaleString('en-IN')} Cr` },
                  { label: "Cost-to-Income", value: `${pr.cost_to_income_ratio_pct}%` },
                  { label: "PPOP", value: `₹${pr.ppop_cr.toLocaleString('en-IN')} Cr` },
                  { label: "Provisions", value: `₹${pr.provisions_cr.toLocaleString('en-IN')} Cr` },
                  { label: "PAT", value: `₹${pr.pat_cr.toLocaleString('en-IN')} Cr`, bold: true },
                  { label: "ROA %", value: `${pr.roa_pct}%` },
                  { label: "ROE %", value: `${pr.roe_pct}%` },
                  { label: "Yield on Advances", value: `${pr.yield_on_advances_pct}%` },
                  { label: "Cost of Deposits", value: `${pr.cost_of_deposits_pct}%` },
                ].map((r, i) => (
                  <tr key={i} className={`border-b border-border/50 ${i % 2 === 0 ? 'bg-muted/20' : ''}`}>
                    <td className="px-4 py-1.5 text-muted-foreground text-xs">{r.label}</td>
                    <td className={`px-4 py-1.5 text-right text-xs ${(r as any).bold ? 'font-bold text-foreground' : 'font-medium'}`}>{r.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* S6: CC Deep-Dive */}
      <Card>
        <CardHeader><CardTitle>Credit Card Deep-Dive</CardTitle></CardHeader>
        <CardContent>
          <div className="bg-primary/5 rounded-xl p-4 mb-5 text-sm text-muted-foreground">
            💡 HDFC's CC spend market share (<strong>{cc.market_share_spends_pct}%</strong>) is significantly higher than its card share (<strong>{cc.market_share_cards_pct}%</strong>).
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: "Cards in Force", value: `${(cc.cards_in_force_mn / 10).toFixed(2)} Cr`, sub: `#${cc.market_rank} Issuer`, color: "#1F3864" },
              { label: "Monthly Spends", value: `₹${(cc.monthly_spends_cr / 1000).toFixed(0)}k Cr`, sub: `${cc.market_share_spends_pct}% market`, color: "#26A69A" },
              { label: "CC Outstanding", value: fmt(cc.cc_outstanding_cr), sub: `CC GNPA: ${cc.cc_gnpa_pct}%`, color: "#5C6BC0" },
              { label: "Spend/Card/Month", value: `₹${cc.spend_per_card_rs.toLocaleString('en-IN')}`, sub: `Revolver rate: ${cc.revolver_rate_pct}%`, color: "#EF5350" },
            ].map((k, i) => (
              <Card key={i} className="border-l-[3px]" style={{ borderLeftColor: k.color }}>
                <div className="p-4">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">{k.label}</p>
                  <p className="text-xl font-bold text-foreground mt-0.5">{k.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{k.sub}</p>
                </div>
              </Card>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm font-semibold text-foreground mb-2">Key Products</p>
              <div className="flex flex-wrap gap-2">
                {cc.key_products.map((p: string) => (
                  <span key={p} className="px-3 py-1 bg-navy/10 text-navy text-xs rounded-full font-medium">{p}</span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground mb-2">Co-Brand Partners</p>
              <div className="flex flex-wrap gap-2">
                {cc.co_brand_partners.map((p: string) => (
                  <span key={p} className="px-3 py-1 bg-teal/10 text-teal text-xs rounded-full font-medium">{p}</span>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* S7: Loan Book */}
      <Card>
        <CardHeader><CardTitle>Loan Book Breakdown</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={loanDonutData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={110} paddingAngle={2}>
                    {loanDonutData.map((_, index) => <Cell key={index} fill={LOAN_COLORS[index % LOAN_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={customTooltipStyle} formatter={(v: any) => [fmt(v), undefined]} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm font-semibold py-2 border-b border-border">
                <span>Retail %</span><span className="text-primary">{lb.retail_wholesale_split.retail_pct}%</span>
              </div>
              <div className="flex justify-between text-sm font-semibold py-2 border-b border-border">
                <span>Wholesale %</span><span className="text-teal">{lb.retail_wholesale_split.wholesale_pct}%</span>
              </div>
              {Object.entries(lb.retail_breakup).map(([k, v]: any) => (
                <div key={k} className="flex justify-between text-sm py-1">
                  <span className="text-muted-foreground capitalize">{k.replace(/_cr$/, '').replace(/_/g, ' ')}</span>
                  <span className="font-medium">{fmt(v)}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* S8: Digital */}
      <Card>
        <CardHeader><CardTitle>Digital & Payments Intelligence</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {digitalItems.map((item, i) => (
              <div key={i} className="flex flex-col gap-2 p-4 rounded-xl bg-muted/30 border border-border/50">
                <div className="flex items-center gap-2">
                  <item.icon className="w-4 h-4 text-primary" />
                  <p className="text-xs text-muted-foreground font-medium leading-tight">
                    <span>{item.label}</span>
                    {item.tooltip && <span className="inline ml-1"><MetricTooltip label={item.label} definition={item.tooltip.definition} fintech_note={item.tooltip.fintech_note} /></span>}
                  </p>
                </div>
                <p className="text-lg font-bold text-foreground">{item.value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* S9: Peer Comparison */}
      {bank.peer_comparison_table && (
        <Card>
          <CardHeader><CardTitle>Key Ratios — HDFC vs Peer Group vs System</CardTitle></CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 hover:bg-navy">
                  {["Metric", "HDFC Bank", "Peer Group Avg", "Banking System"].map(h => (
                    <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-foreground uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bank.peer_comparison_table.map((row: any, i: number) => (
                  <tr key={i} className={`border-b border-border/50 ${i % 2 === 0 ? 'bg-muted/20' : ''}`}>
                    <td className="px-6 py-2.5 text-muted-foreground">{row.metric}</td>
                    <td className="px-6 py-2.5 font-bold text-foreground">{row.hdfc}</td>
                    <td className="px-6 py-2.5 font-medium">{row.peer_avg}</td>
                    <td className="px-6 py-2.5 text-muted-foreground">{row.system_avg}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─── Generic bank profile renderer (bank_profiles.json format) ────────────────
function GenericBankPage({ bank }: { bank: any }) {
  const isNBFC = bank.type?.includes("NBFC");
  const isCCCompany = bank.type === "CC Company";
  const hasCCBook = !isCCCompany && bank.cc_book === true;
  const hasBalance = bank.balance_sheet;
  const hasAssetQuality = bank.asset_quality;
  const hasProfitability = bank.profitability;
  const hasCapital = bank.capital;
  const hasDigital = bank.digital;
  const hasLoanMix = bank.loan_mix;
  const hasPeerComparison = bank.peer_comparison;

  const k = bank.kpis || {};
  const bs = bank.balance_sheet || {};
  const aq = bank.asset_quality || {};
  const pr = bank.profitability || {};
  const cap = bank.capital || {};
  const cc = bank.credit_cards || bank.cc_book || {};
  const dig = bank.digital || {};

  // KPI tiles — adapt for NBFC vs Bank vs CC Company
  const kpiTiles = isCCCompany ? [
    { label: "Cards in Force", value: `${k.cards_in_force_mn ?? '—'} Mn`, color: "#1F3864" },
    { label: "CC Outstanding", value: fmt(k.cc_outstanding_cr), color: "#26A69A" },
    { label: "PAT (Q3FY26)", value: fmt(k.pat_cr), sub: `ROA: ${pct(k.roa_pct)}`, color: "#5C6BC0" },
    { label: "GNPA %", value: pct(k.gnpa_pct), color: (k.gnpa_pct ?? 5) < 3 ? "#26A69A" : "#FF9800" },
    { label: "Capital Adequacy", value: pct(k.capital_adequacy_pct), color: "#FF9800" },
    { label: "Market Share", value: pct((bank.cc_book as any)?.market_share_pct ?? '—'), sub: "by spends", color: "#EF5350" },
  ] : isNBFC ? [
    { label: "AUM", value: fmt(k.aum_cr), color: "#1F3864" },
    { label: "PAT (Q3FY26)", value: fmt(k.pat_cr), sub: `ROA: ${pct(k.roa_pct)}`, color: "#26A69A" },
    { label: "GNPA %", value: pct(k.gnpa_pct), color: (k.gnpa_pct ?? 5) < 2 ? "#26A69A" : (k.gnpa_pct ?? 5) < 4 ? "#FF9800" : "#EF5350" },
    { label: "NIM %", value: pct(k.nim_pct), color: "#5C6BC0" },
    { label: "ROA %", value: pct(k.roa_pct), color: "#FF9800" },
    { label: "ROE %", value: pct(k.roe_pct), color: "#EF5350" },
  ] : [
    { label: "Gross Advances", value: fmt(k.gross_advances_cr), color: "#1F3864" },
    { label: "Total Deposits", value: fmt(k.deposits_cr), sub: bs.casa_ratio_pct ? `CASA: ${bs.casa_ratio_pct}%` : undefined, color: "#26A69A" },
    { label: "PAT (Q3FY26)", value: fmt(k.pat_cr), sub: `ROA: ${pct(k.roa_pct)}`, color: "#5C6BC0" },
    { label: "GNPA %", value: pct(k.gnpa_pct), sub: aq.nnpa_pct ? `NNPA: ${aq.nnpa_pct}%` : undefined, color: (k.gnpa_pct ?? 5) < 2 ? "#26A69A" : (k.gnpa_pct ?? 5) < 3.5 ? "#FF9800" : "#EF5350" },
    { label: "CRAR", value: pct(k.crar_pct), sub: cap.cet1_pct ? `CET1: ${cap.cet1_pct}%` : undefined, color: "#FF9800" },
    { label: "NIM %", value: pct(k.nim_pct), color: "#EF5350" },
  ];

  // Donut data for loan mix
  const loanDonutData = hasLoanMix ? Object.entries(bank.loan_mix)
    .filter(([k, v]) => k.endsWith('_cr') && typeof v === 'number')
    .map(([k, v]) => ({ name: k.replace(/_cr$/, '').replace(/_/g, ' '), value: v as number }))
    .filter(d => d.value > 0) : [];

  const ccData = (typeof cc === 'object' && !Array.isArray(cc)) ? cc : {};

  return (
    <div className="space-y-7">
      {/* S1: At a Glance */}
      <div>
        <SectionTitle>At a Glance — {bank.as_of || "Q3FY26"}</SectionTitle>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {kpiTiles.map((tile, i) => (
            <KpiTile key={i} label={tile.label} value={tile.value} sub={tile.sub} color={tile.color} />
          ))}
        </div>
      </div>

      {/* S2: Balance Sheet */}
      {hasBalance && !isCCCompany && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle>{isNBFC ? "Balance Sheet (AUM-based)" : "Balance Sheet"}</CardTitle></CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <tbody>
                  {isNBFC ? [
                    { label: "AUM (₹ Cr)", value: fmt(bs.aum_cr), bold: true },
                    { label: "Borrowings", value: fmt(bs.borrowings_cr) },
                    { label: "Net Worth", value: fmt(bs.net_worth_cr) },
                    bs.fixed_deposits_cr ? { label: "Fixed Deposits", value: fmt(bs.fixed_deposits_cr) } : null,
                    { label: "Capital Adequacy %", value: pct(bs.capital_adequacy_pct ?? cap.crar_pct) },
                    bs.tier1_pct ? { label: "Tier 1 %", value: pct(bs.tier1_pct) } : null,
                  ].filter(Boolean).map((r: any, i) => (
                    <tr key={i} className={`border-b border-border/50 ${i % 2 === 0 ? 'bg-muted/20' : ''}`}>
                      <td className={`px-6 py-2.5 text-muted-foreground ${r.bold ? 'font-bold text-foreground' : ''}`}>{r.label}</td>
                      <td className={`px-6 py-2.5 text-right font-medium ${r.bold ? 'font-bold text-foreground' : ''}`}>{r.value}</td>
                    </tr>
                  )) : [
                    bs.total_assets_cr ? { label: "Total Assets", value: fmt(bs.total_assets_cr), bold: true } : null,
                    { label: "Gross Advances", value: fmt(bs.gross_advances_cr) },
                    bs.net_advances_cr ? { label: "Net Advances", value: fmt(bs.net_advances_cr) } : null,
                    { label: "Total Deposits", value: fmt(bs.deposits_cr), bold: true },
                    bs.casa_deposits_cr ? { label: "  → CASA Deposits", value: fmt(bs.casa_deposits_cr) } : null,
                    bs.savings_cr ? { label: "  → Savings", value: fmt(bs.savings_cr) } : null,
                    bs.current_cr ? { label: "  → Current", value: fmt(bs.current_cr) } : null,
                    bs.term_deposits_cr ? { label: "  → Term Deposits", value: fmt(bs.term_deposits_cr) } : null,
                    bs.casa_ratio_pct ? { label: "CASA Ratio", value: pct(bs.casa_ratio_pct) } : null,
                    bs.net_worth_cr ? { label: "Net Worth", value: fmt(bs.net_worth_cr) } : null,
                    bs.borrowings_cr ? { label: "Borrowings", value: fmt(bs.borrowings_cr) } : null,
                    bs.credit_deposit_ratio_pct ? { label: "Credit-Deposit Ratio", value: pct(bs.credit_deposit_ratio_pct), highlight: bs.credit_deposit_ratio_pct > 100 } : null,
                    bs.branches ? { label: "Branch Network", value: bs.branches.toLocaleString('en-IN') } : null,
                  ].filter(Boolean).map((r: any, i) => (
                    <tr key={i} className={`border-b border-border/50 ${i % 2 === 0 ? 'bg-muted/20' : ''}`}>
                      <td className={`px-6 py-2.5 text-muted-foreground ${r.bold ? 'font-bold text-foreground' : ''}`}>{r.label}</td>
                      <td className={`px-6 py-2.5 text-right font-medium ${r.bold ? 'font-bold text-foreground' : ''} ${r.highlight ? 'text-warning' : ''}`}>{r.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* Asset Quality + Capital side-by-side */}
          <div className="space-y-6">
            {hasAssetQuality && (
              <Card>
                <CardHeader><CardTitle>Asset Quality</CardTitle></CardHeader>
                <CardContent className="p-0">
                  <table className="w-full text-sm">
                    <tbody>
                      {[
                        aq.gnpa_cr ? { label: "Gross NPA (₹ Cr)", value: fmt(aq.gnpa_cr) } : null,
                        { label: "GNPA %", value: pct(aq.gnpa_pct), highlight: (aq.gnpa_pct ?? 0) > 4, warn: (aq.gnpa_pct ?? 0) > 2 },
                        aq.nnpa_cr ? { label: "Net NPA (₹ Cr)", value: fmt(aq.nnpa_cr) } : null,
                        aq.nnpa_pct !== undefined ? { label: "NNPA %", value: pct(aq.nnpa_pct) } : null,
                        aq.pcr_pct ? { label: "Provision Coverage", value: pct(aq.pcr_pct) } : null,
                        aq.slippage_ratio_pct ? { label: "Slippage Ratio", value: pct(aq.slippage_ratio_pct) } : null,
                        aq.credit_cost_pct ? { label: "Credit Cost", value: pct(aq.credit_cost_pct) } : null,
                        aq.mfi_gnpa_pct ? { label: "MFI GNPA %", value: pct(aq.mfi_gnpa_pct) } : null,
                        aq.cc_gnpa_pct ? { label: "CC GNPA %", value: pct(aq.cc_gnpa_pct) } : null,
                      ].filter(Boolean).map((r: any, i) => (
                        <tr key={i} className={`border-b border-border/50 ${i % 2 === 0 ? 'bg-muted/20' : ''}`}>
                          <td className="px-6 py-2.5 text-muted-foreground">{r.label}</td>
                          <td className={`px-6 py-2.5 text-right font-semibold ${r.highlight ? 'text-danger' : r.warn ? 'text-warning' : ''}`}>{r.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            )}

            {hasCapital && !isNBFC && (
              <Card>
                <CardHeader><CardTitle>Capital Adequacy</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { label: "CRAR", value: cap.crar_pct, color: "#1F3864" },
                      cap.tier1_pct || cap.cet1_pct ? { label: "Tier 1 / CET1", value: cap.tier1_pct || cap.cet1_pct, color: "#26A69A" } : null,
                      cap.tier2_pct ? { label: "Tier 2", value: cap.tier2_pct, color: "#5C6BC0" } : null,
                    ].filter(Boolean).map((row: any, i) => (
                      <div key={i}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-muted-foreground font-medium">{row.label}</span>
                          <span className="font-bold text-foreground">{row.value}%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div className="h-2 rounded-full transition-all" style={{ width: `${Math.min((row.value / 25) * 100, 100)}%`, backgroundColor: row.color }} />
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-0.5">RBI Min: 9% | Buffer: +{(row.value - 9).toFixed(1)}pp</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* SBI Cards: CC-specific balance sheet */}
      {isCCCompany && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle>CC Book — Financial Summary</CardTitle></CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <tbody>
                  {[
                    { label: "Cards in Force", value: `${ccData.cards_mn ?? k.cards_in_force_mn ?? '—'} Mn` },
                    { label: "CC Outstanding", value: fmt(ccData.outstanding_cr ?? k.cc_outstanding_cr) },
                    { label: "Monthly Spends", value: fmt(ccData.monthly_spends_cr) },
                    { label: "Market Share (Cards)", value: pct(ccData.market_share_pct) },
                    { label: "Market Share (Spends)", value: pct(ccData.spend_share_pct) },
                    { label: "Spend per Card/Month", value: ccData.spend_per_card_rs ? `₹${ccData.spend_per_card_rs.toLocaleString('en-IN')}` : '—' },
                    { label: "GNPA %", value: pct(ccData.gnpa_pct ?? k.gnpa_pct), highlight: (ccData.gnpa_pct ?? k.gnpa_pct ?? 0) > 3 },
                    ccData.nnpa_pct !== undefined ? { label: "NNPA %", value: pct(ccData.nnpa_pct) } : null,
                    ccData.pcr_pct ? { label: "Provision Coverage", value: pct(ccData.pcr_pct) } : null,
                    ccData.revolver_rate_pct ? { label: "Revolver Rate", value: pct(ccData.revolver_rate_pct) } : null,
                    { label: "Capital Adequacy", value: pct(k.capital_adequacy_pct), bold: true },
                  ].filter(Boolean).map((r: any, i) => (
                    <tr key={i} className={`border-b border-border/50 ${i % 2 === 0 ? 'bg-muted/20' : ''}`}>
                      <td className={`px-6 py-2.5 text-muted-foreground ${r.bold ? 'font-bold text-foreground' : ''}`}>{r.label}</td>
                      <td className={`px-6 py-2.5 text-right font-medium ${r.highlight ? 'text-warning' : ''} ${r.bold ? 'font-bold text-foreground' : ''}`}>{r.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
          {hasProfitability && (
            <Card>
              <CardHeader><CardTitle>Profitability (Q3FY26)</CardTitle></CardHeader>
              <CardContent className="p-0">
                <table className="w-full text-sm">
                  <tbody>
                    {[
                      pr.total_revenue_cr ? { label: "Total Revenue", value: fmt(pr.total_revenue_cr), bold: true } : null,
                      pr.nim_implied_pct ? { label: "Implied NIM", value: pct(pr.nim_implied_pct) } : null,
                      pr.credit_cost_pct ? { label: "Credit Cost", value: pct(pr.credit_cost_pct) } : null,
                      pr.cost_to_income_pct ? { label: "Cost-to-Income", value: pct(pr.cost_to_income_pct) } : null,
                      { label: "PAT", value: fmt(pr.pat_cr), bold: true },
                      { label: "ROA %", value: pct(pr.roa_pct) },
                      { label: "ROE %", value: pct(pr.roe_pct) },
                    ].filter(Boolean).map((r: any, i) => (
                      <tr key={i} className={`border-b border-border/50 ${i % 2 === 0 ? 'bg-muted/20' : ''}`}>
                        <td className={`px-6 py-2.5 text-muted-foreground ${r.bold ? 'font-bold text-foreground' : ''}`}>{r.label}</td>
                        <td className={`px-6 py-2.5 text-right font-medium ${r.bold ? 'font-bold text-foreground' : ''}`}>{r.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* S4: Profitability (non CC-company) */}
      {hasProfitability && !isCCCompany && (
        <Card>
          <CardHeader><CardTitle>Profitability (Q3FY26)</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <table className="w-full text-sm">
                <tbody>
                  {[
                    pr.nii_cr ? { label: "NII", value: fmt(pr.nii_cr), bold: true } : null,
                    pr.nim_pct !== undefined ? { label: "NIM %", value: pct(pr.nim_pct) } : null,
                    pr.other_income_cr ? { label: "Other Income", value: fmt(pr.other_income_cr) } : null,
                    pr.fee_income_cr ? { label: "Fee Income", value: fmt(pr.fee_income_cr) } : null,
                    pr.operating_expenses_cr ? { label: "OpEx", value: fmt(pr.operating_expenses_cr) } : null,
                    pr.cost_to_income_pct ? { label: "Cost-to-Income", value: pct(pr.cost_to_income_pct) } : null,
                    pr.ppop_cr ? { label: "PPOP", value: fmt(pr.ppop_cr) } : null,
                    pr.provisions_cr ? { label: "Provisions", value: fmt(pr.provisions_cr) } : null,
                    { label: "PAT", value: fmt(pr.pat_cr), bold: true },
                  ].filter(Boolean).map((r: any, i) => (
                    <tr key={i} className={`border-b border-border/50 ${i % 2 === 0 ? 'bg-muted/20' : ''}`}>
                      <td className={`px-4 py-2 text-muted-foreground text-xs ${r.bold ? 'font-bold text-foreground' : ''}`}>{r.label}</td>
                      <td className={`px-4 py-2 text-right text-xs font-medium ${r.bold ? 'font-bold text-foreground' : ''}`}>{r.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <table className="w-full text-sm">
                <tbody>
                  {[
                    pr.roa_pct !== undefined ? { label: "ROA %", value: pct(pr.roa_pct) } : null,
                    pr.roe_pct !== undefined ? { label: "ROE %", value: pct(pr.roe_pct) } : null,
                    pr.yield_on_advances_pct ? { label: "Yield on Advances", value: pct(pr.yield_on_advances_pct) } : null,
                    pr.cost_of_deposits_pct ? { label: "Cost of Deposits", value: pct(pr.cost_of_deposits_pct) } : null,
                    pr.cost_of_funds_pct ? { label: "Cost of Funds", value: pct(pr.cost_of_funds_pct) } : null,
                    pr.credit_cost_pct ? { label: "Credit Cost", value: pct(pr.credit_cost_pct) } : null,
                    pr.credit_growth_yoy_pct ? { label: "Credit Growth YoY", value: pct(pr.credit_growth_yoy_pct) } : null,
                  ].filter(Boolean).map((r: any, i) => (
                    <tr key={i} className={`border-b border-border/50 ${i % 2 === 0 ? 'bg-muted/20' : ''}`}>
                      <td className="px-4 py-2 text-muted-foreground text-xs">{r.label}</td>
                      <td className="px-4 py-2 text-right text-xs font-medium">{r.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* S6: Credit Cards */}
      {hasCCBook && (typeof cc === 'object') && Object.keys(ccData).length > 0 && (
        <Card>
          <CardHeader><CardTitle>Credit Card Portfolio</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
              {[
                ccData.cards_mn ? { label: "Cards in Force", value: `${ccData.cards_mn} Mn`, color: "#1F3864" } : null,
                ccData.monthly_spends_cr ? { label: "Monthly Spends", value: fmt(ccData.monthly_spends_cr), color: "#26A69A" } : null,
                ccData.outstanding_cr ? { label: "CC Outstanding", value: fmt(ccData.outstanding_cr), sub: ccData.cc_gnpa_pct ? `CC GNPA: ${ccData.cc_gnpa_pct}%` : undefined, color: "#5C6BC0" } : null,
                ccData.spend_per_card_rs ? { label: "Spend/Card/Month", value: `₹${ccData.spend_per_card_rs.toLocaleString('en-IN')}`, color: "#EF5350" } : null,
              ].filter(Boolean).map((k: any, i) => (
                <Card key={i} className="border-l-[3px]" style={{ borderLeftColor: k.color }}>
                  <div className="p-4">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">{k.label}</p>
                    <p className="text-xl font-bold text-foreground mt-0.5">{k.value}</p>
                    {k.sub && <p className="text-xs text-muted-foreground mt-0.5">{k.sub}</p>}
                  </div>
                </Card>
              ))}
            </div>
            {ccData.market_share_pct !== undefined && (
              <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
                <div className="text-center p-3 bg-muted/30 rounded-lg">
                  <p className="text-muted-foreground text-xs">Market Share (Cards)</p>
                  <p className="font-bold text-foreground text-lg">{ccData.market_share_pct}%</p>
                </div>
                <div className="text-center p-3 bg-muted/30 rounded-lg">
                  <p className="text-muted-foreground text-xs">Market Share (Spends)</p>
                  <p className="font-bold text-foreground text-lg">{ccData.spend_share_pct ?? '—'}%</p>
                </div>
                <div className="text-center p-3 bg-muted/30 rounded-lg">
                  <p className="text-muted-foreground text-xs">YoY Card Growth</p>
                  <p className={`font-bold text-lg ${(ccData.cards_yoy_growth_pct ?? 0) < 0 ? 'text-danger' : 'text-success'}`}>
                    {(ccData.cards_yoy_growth_pct ?? 0) >= 0 ? '+' : ''}{ccData.cards_yoy_growth_pct ?? '—'}%
                  </p>
                </div>
              </div>
            )}
            {ccData.key_products?.length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-semibold text-foreground mb-2">Key Products</p>
                <div className="flex flex-wrap gap-2">
                  {ccData.key_products.map((p: string) => (
                    <span key={p} className="px-3 py-1 bg-navy/10 text-navy text-xs rounded-full font-medium">{p}</span>
                  ))}
                </div>
              </div>
            )}
            {ccData.co_brand_partners?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-foreground mb-2">Co-Brand Partners</p>
                <div className="flex flex-wrap gap-2">
                  {ccData.co_brand_partners.map((p: string) => (
                    <span key={p} className="px-3 py-1 bg-teal/10 text-teal text-xs rounded-full font-medium">{p}</span>
                  ))}
                </div>
              </div>
            )}
            {ccData.note && (
              <div className="mt-4 p-3 bg-primary/5 rounded-xl text-xs text-muted-foreground">{ccData.note}</div>
            )}
          </CardContent>
        </Card>
      )}

      {/* S7: Loan Mix */}
      {hasLoanMix && loanDonutData.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Loan Book Breakdown</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={loanDonutData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={100} paddingAngle={2}>
                      {loanDonutData.map((_, i) => <Cell key={i} fill={LOAN_COLORS[i % LOAN_COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={customTooltipStyle} formatter={(v: any) => [fmt(v), undefined]} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {bank.loan_mix.retail_pct !== undefined && (
                  <div className="flex justify-between text-sm py-2 border-b border-border">
                    <span className="font-semibold">Retail</span><span className="text-primary">{bank.loan_mix.retail_pct}%</span>
                  </div>
                )}
                {bank.loan_mix.wholesale_pct !== undefined && (
                  <div className="flex justify-between text-sm py-2 border-b border-border">
                    <span className="font-semibold">Wholesale</span><span className="text-teal">{bank.loan_mix.wholesale_pct}%</span>
                  </div>
                )}
                {loanDonutData.map((d, i) => (
                  <div key={i} className="flex justify-between text-sm py-1">
                    <span className="text-muted-foreground capitalize">{d.name}</span>
                    <span className="font-medium">{fmt(d.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {bank.loan_mix_focus && (
        <Card>
          <CardHeader><CardTitle>Loan Portfolio Focus</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-foreground">{bank.loan_mix_focus}</p>
          </CardContent>
        </Card>
      )}

      {/* S8: Digital */}
      {hasDigital && (
        <Card>
          <CardHeader><CardTitle>Digital & Payments</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[
                dig.mobile_banking_mau_mn ? { label: "Mobile Banking MAU", value: `${dig.mobile_banking_mau_mn} Mn` } : null,
                dig.yono_users_mn ? { label: "YONO Users", value: `${dig.yono_users_mn} Mn` } : null,
                dig.imobile_pay_users_mn ? { label: "iMobile Pay Users", value: `${dig.imobile_pay_users_mn} Mn` } : null,
                dig.internet_banking_mn ? { label: "Internet Banking", value: `${dig.internet_banking_mn} Mn` } : null,
                dig.pos_terminals_mn ? { label: "POS Terminals", value: `${dig.pos_terminals_mn} Mn` } : null,
                dig.merchant_acquiring_share_pct ? { label: "Merchant Acquiring Share", value: `${dig.merchant_acquiring_share_pct}%` } : null,
                dig.digital_loan_pct ? { label: "Digital Loan Disbursal", value: `${dig.digital_loan_pct}%` } : null,
                dig.digital_sourcing_pct ? { label: "Digital Sourcing", value: `${dig.digital_sourcing_pct}%` } : null,
                dig.upi_rank_issuer ? { label: "UPI Rank (Issuer)", value: dig.upi_rank_issuer } : null,
                dig.app_customers_mn ? { label: "App Customers", value: `${dig.app_customers_mn} Mn` } : null,
                dig.emi_card_customers_mn ? { label: "EMI Card Customers", value: `${dig.emi_card_customers_mn} Mn` } : null,
                dig.mobile_app_users_mn ? { label: "Mobile App Users", value: `${dig.mobile_app_users_mn} Mn` } : null,
                dig.emi_share_of_spends_pct ? { label: "EMI Share of Spends", value: `${dig.emi_share_of_spends_pct}%` } : null,
                dig.co_brand_cards_pct ? { label: "Co-brand Cards %", value: `${dig.co_brand_cards_pct}%` } : null,
                dig.account_aggregator_fip !== undefined ? { label: "Account Aggregator", value: dig.account_aggregator_fip ? "FIP Active" : "Not Active" } : null,
                dig.credit_line_on_upi !== undefined ? { label: "Credit Line on UPI", value: dig.credit_line_on_upi ? "Enabled" : "No" } : null,
                dig.co_lending_active !== undefined ? { label: "Co-Lending", value: dig.co_lending_active ? "Active" : "No" } : null,
                dig.zero_fee_banking !== undefined ? { label: "Zero-Fee Banking", value: dig.zero_fee_banking ? "Yes" : "No" } : null,
              ].filter(Boolean).map((item: any, i) => (
                <div key={i} className="p-3 rounded-xl bg-muted/30 border border-border/50">
                  <p className="text-xs text-muted-foreground font-medium mb-1">{item.label}</p>
                  <p className="text-lg font-bold text-foreground">{item.value}</p>
                </div>
              ))}
            </div>
            {dig.key_digital_products?.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-semibold text-foreground mb-2">Key Digital Products</p>
                <div className="flex flex-wrap gap-2">
                  {dig.key_digital_products.map((p: string) => (
                    <span key={p} className="px-3 py-1 bg-primary/10 text-primary text-xs rounded-full font-medium">{p}</span>
                  ))}
                </div>
              </div>
            )}
            {dig.note && (
              <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">{dig.note}</div>
            )}
          </CardContent>
        </Card>
      )}

      {/* S9: Peer Comparison */}
      {hasPeerComparison && (
        <Card>
          <CardHeader><CardTitle>Key Ratios — Bank vs Peer Group</CardTitle></CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 hover:bg-navy">
                  {["Metric", `${bank.name}`, "Peer Avg"].map(h => (
                    <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-foreground uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  hasPeerComparison && bank.peer_comparison.nim_peer_avg ? { metric: "NIM %", bank: pct(k.nim_pct), peer: pct(bank.peer_comparison.nim_peer_avg) } : null,
                  hasPeerComparison && bank.peer_comparison.gnpa_peer_avg ? { metric: "GNPA %", bank: pct(k.gnpa_pct), peer: pct(bank.peer_comparison.gnpa_peer_avg) } : null,
                  hasPeerComparison && bank.peer_comparison.roa_peer_avg ? { metric: "ROA %", bank: pct(pr.roa_pct), peer: pct(bank.peer_comparison.roa_peer_avg) } : null,
                  hasPeerComparison && bank.peer_comparison.crar_peer_avg ? { metric: "CRAR %", bank: pct(k.crar_pct), peer: pct(bank.peer_comparison.crar_peer_avg) } : null,
                  hasPeerComparison && bank.peer_comparison.casa_peer_avg ? { metric: "CASA %", bank: pct(bs.casa_ratio_pct), peer: pct(bank.peer_comparison.casa_peer_avg) } : null,
                ].filter(Boolean).map((row: any, i) => (
                  <tr key={i} className={`border-b border-border/50 ${i % 2 === 0 ? 'bg-muted/20' : ''}`}>
                    <td className="px-6 py-2.5 text-muted-foreground">{row.metric}</td>
                    <td className="px-6 py-2.5 font-bold text-foreground">{row.bank}</td>
                    <td className="px-6 py-2.5 font-medium text-muted-foreground">{row.peer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────
export default function BankDetail({ params }: { params?: { slug?: string } }) {
  const slug = params?.slug || '';
  const baseUrl = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  const [, navigate] = useLocation();

  const { data: bank, isLoading } = useQuery({
    queryKey: ['bank', slug],
    queryFn: async () => {
      const resp = await fetch(`${baseUrl}/api/bank/${slug}`);
      if (!resp.ok) return null;
      return resp.json();
    },
    enabled: !!slug,
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        Loading bank profile…
      </div>
    );
  }

  if (!bank) {
    return (
      <div className="space-y-6">
        <Link href="/banks" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft className="w-4 h-4" /> Banks
        </Link>
        <Card>
          <div className="p-12 text-center">
            <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-semibold text-foreground mb-2">Bank Profile Coming Soon</p>
            <p className="text-muted-foreground text-sm">
              Detailed landing page for <strong>{slug}</strong> is being built.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  const isHDFCFormat = !!bank.at_a_glance;

  return (
    <div className="space-y-7">
      {/* Breadcrumb + Header */}
      <div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
          <Link href="/" className="hover:text-primary transition-colors">Dashboard</Link>
          <span>›</span>
          <Link href="/banks" className="hover:text-primary transition-colors">Banks</Link>
          <span>›</span>
          <span className="text-foreground font-medium">{bank.name}</span>
        </div>
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-navy flex items-center justify-center flex-shrink-0">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-display font-bold text-navy">{bank.name}</h1>
                <div className="flex flex-wrap items-center gap-2 mt-0.5">
                  {bank.type && <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">{bank.type}</span>}
                  {bank.hq && <span className="text-xs text-muted-foreground">{bank.hq}</span>}
                  {bank.founded && <span className="text-xs bg-navy/10 text-navy px-2 py-0.5 rounded-full font-medium">Est. {bank.founded}</span>}
                  {(bank.as_of || bank.last_updated) && <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">As of {bank.as_of || bank.last_updated}</span>}
                </div>
              </div>
            </div>
          </div>
          <button
            onClick={() => navigate(-1 as any)}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded-lg px-3 py-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
        </div>
      </div>

      {/* Alert banner */}
      {bank.alert && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm font-medium">{bank.alert}</p>
        </div>
      )}

      {/* Note banner */}
      {bank.note && (
        <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 text-sm text-muted-foreground">
          📌 {bank.note}
        </div>
      )}

      {/* Render the appropriate page template */}
      {isHDFCFormat ? <HDFCDetailPage bank={bank} /> : <GenericBankPage bank={bank} />}

      {/* S10: Latest News (all bank pages) */}
      <div className="border-t border-border pt-6">
        <BankNewsSection slug={slug} bankName={bank.name} />
      </div>
    </div>
  );
}
