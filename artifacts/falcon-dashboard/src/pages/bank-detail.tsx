import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardHeader, CardTitle, CardContent, MetricTooltip } from "@/components/ui";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid,
  PieChart, Pie, Cell
} from "recharts";
import { ArrowLeft, Building2, CreditCard, TrendingUp, ShieldCheck, Smartphone, Store, Zap, Users } from "lucide-react";

const customTooltipStyle = {
  backgroundColor: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: '8px',
  color: 'hsl(var(--foreground))',
  boxShadow: '0 4px 24px rgba(0,0,0,0.1)',
};

const LOAN_COLORS = ["#1F3864", "#26A69A", "#5C6BC0", "#FF9800", "#EF5350", "#8D6E63", "#78909C"];

function fmt(n: number, suffix = '') {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)} L Cr${suffix}`;
  return `₹${n.toLocaleString('en-IN')} Cr${suffix}`;
}

function KpiTile({
  label, value, sub, color = "#1F3864", tooltip
}: {
  label: string; value: string; sub?: string; color?: string; tooltip?: { scope?: string; definition: string; fintech_note?: string };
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
    <h2 className="text-base font-semibold text-foreground uppercase tracking-wider border-b border-border pb-2 mb-4">{children}</h2>
  );
}

export default function BankDetail({ params }: { params?: { slug?: string } }) {
  const slug = params?.slug || '';
  const baseUrl = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

  const { data: bank, isLoading, error } = useQuery({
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
              Detailed landing page for <strong>{slug}</strong> is being built. HDFC Bank is currently available.
            </p>
          </div>
        </Card>
      </div>
    );
  }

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
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs bg-navy/10 text-navy px-2 py-0.5 rounded-full font-medium">Est. {bank.founded}</span>
                  <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">Last updated: {bank.last_updated}</span>
                </div>
              </div>
            </div>
          </div>
          <Link href="/banks" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors border border-border rounded-lg px-3 py-2">
            <ArrowLeft className="w-4 h-4" /> All Banks
          </Link>
        </div>
      </div>

      {/* S1: At a Glance */}
      <div>
        <SectionTitle>At a Glance — Q3FY26</SectionTitle>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <KpiTile label="Gross Advances" value={`₹${ag.gross_advances_lcr} L Cr`} sub={`+${ag.gross_advances_yoy}% YoY`} color="#1F3864"
            tooltip={{ scope: "Whole Bank | ALL loan types", definition: "Total gross loans and advances across ALL categories — home, auto, personal, CC, corporate, MSME, agriculture. Not CC-specific." }} />
          <KpiTile label="Total Deposits" value={`₹${ag.total_deposits_lcr} L Cr`} sub={`CASA: ${ag.casa_pct}%`} color="#26A69A"
            tooltip={{ scope: "Whole Bank", definition: "Total customer deposits including savings, current (CASA), and term deposits. CASA ratio of 35.5% reflects a mid-range cost of deposits." }} />
          <KpiTile label="PAT (Q3FY26)" value={`₹${ag.pat_q3_cr.toLocaleString('en-IN')} Cr`} sub={`ROA: ${ag.roa_pct}%`} color="#5C6BC0"
            tooltip={{ scope: "Whole Bank | Quarterly", definition: "Profit After Tax for Q3FY26 (Oct–Dec 2025). Annualised PAT ≈ ₹67,000 Cr. ROA of 1.94% is best-in-class among large private banks." }} />
          <KpiTile label="GNPA" value={`${ag.gnpa_pct}%`} sub={`NNPA: ${ag.nnpa_pct}%`} color={ag.gnpa_pct < 2 ? "#26A69A" : "#FF9800"}
            tooltip={{ scope: "Whole Bank | ALL loan types", definition: "Gross Non-Performing Assets across all loan types. GNPA <2% is green (healthy). HDFC's low NPA reflects disciplined underwriting and a predominantly salaried borrower base." }} />
          <KpiTile label="CRAR" value={`${ag.crar_pct}%`} sub={`CET1: ${ag.cet1_pct}%`} color="#FF9800"
            tooltip={{ scope: "Whole Bank | Regulatory", definition: "Capital to Risk-weighted Assets Ratio. RBI minimum is 9%. HDFC at 19.6% has 2× the regulatory minimum — strong buffer against losses and headroom for loan growth." }} />
          <KpiTile label="CC Cards" value={`${(ag.cc_cards_mn / 10).toFixed(2)} Cr`} sub={`#${ag.cc_rank} Issuer`} color="#EF5350"
            tooltip={{ scope: "CC-specific | Per Bank", definition: "Number of live credit cards issued by HDFC Bank. India's #1 issuer by cards and by spend. 2.15 Cr = 21.5 million active CC accounts.", fintech_note: "HDFC's CC spend share (28.4%) is far above its card share (19.5%) — reflecting premium cardholders spending 2–3× the industry average." }} />
        </div>
      </div>

      {/* S2 + S3: Balance Sheet + Asset Quality */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Balance Sheet (Q3FY26)</CardTitle>
          </CardHeader>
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
            <CardHeader>
              <CardTitle>Asset Quality (Q3FY26)</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <tbody>
                  {[
                    { label: "Gross NPA (₹ Cr)", value: aq.gnpa_cr.toLocaleString('en-IN'), tooltip: { definition: "Loans overdue >90 days across ALL loan types as ₹ Crore." } },
                    { label: "GNPA %", value: `${aq.gnpa_pct}%`, color: gnpaColor, tooltip: { definition: "GNPA as % of gross advances. <2% = green, 2–3.5% = amber, >3.5% = red. HDFC at 1.42% is very healthy.", fintech_note: "Low GNPA sustained post-merger with HDFC Ltd. (Apr 2023) — the merged entity's home loan book has near-zero NPAs." } },
                    { label: "Net NPA (₹ Cr)", value: aq.nnpa_cr.toLocaleString('en-IN'), tooltip: { definition: "GNPA minus provisions already set aside. Truer measure of actual loss exposure." } },
                    { label: "NNPA %", value: `${aq.nnpa_pct}%`, tooltip: { definition: "Net NPA as % of net advances. 0.46% = extremely healthy. System average is ~1.0%." } },
                    { label: "Provision Coverage Ratio", value: `${aq.pcr_pct}%`, tooltip: { definition: "% of bad loans already provisioned. 68.7% means ₹68.7 of every ₹100 NPA is already covered. Higher = more conservative.", fintech_note: "PCR >65% is considered strong. HDFC maintains conservative provisioning buffers." } },
                    { label: "Slippage Ratio", value: `${aq.slippage_ratio_pct}%`, tooltip: { definition: "% of standard loans that turned NPA in the quarter. Lower = better underwriting quality." } },
                    { label: "Restructured Book", value: `${aq.restructured_book_pct}%`, tooltip: { definition: "% of total advances under restructuring. Near zero means almost no legacy COVID restructuring overhang." } },
                    { label: "Credit Cost", value: `${aq.credit_cost_pct}%`, tooltip: { definition: "Annual loan loss provisions as % of advances. HDFC at 0.52% = very low. Industry average ~1.2%. Best-in-class for its loan book size." } },
                  ].map((r, i) => (
                    <tr key={i} className={`border-b border-border/50 ${i % 2 === 0 ? 'bg-muted/20' : ''}`}>
                      <td className="px-6 py-2.5 text-muted-foreground">
                        <div className="flex items-center gap-1">
                          {r.label}
                          {r.tooltip && <MetricTooltip label={r.label} definition={r.tooltip.definition} fintech_note={r.tooltip.fintech_note} />}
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
            <CardHeader>
              <CardTitle>Capital Adequacy</CardTitle>
            </CardHeader>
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
                <div className="mt-3 p-3 bg-primary/5 rounded-xl text-xs text-muted-foreground">
                  💡 HDFC at 19.6% CRAR = 2.2× regulatory minimum. No equity raise needed for loan growth through FY27.
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* S4: Profitability */}
      <Card>
        <CardHeader>
          <CardTitle>Profitability Trend (Last 4Q) & P&L Summary</CardTitle>
        </CardHeader>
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
            <div>
              <table className="w-full text-sm">
                <tbody>
                  {[
                    { label: "NII", value: `₹${pr.nii_cr.toLocaleString('en-IN')} Cr`, tooltip: { definition: "Net Interest Income = interest earned on loans minus interest paid on deposits/borrowings. Core banking revenue across all loan types.", fintech_note: "NII declining slightly vs prior year due to deposit repricing — HDFC absorbed higher term deposit rates post-merger." } },
                    { label: "NIM %", value: `${pr.nim_pct}%`, tooltip: { definition: "NII ÷ Average Earning Assets. HDFC at 3.43% is at the lower end for private banks, reflecting a large home loan book with lower yields vs unsecured lending." } },
                    { label: "Other Income", value: `₹${pr.other_income_cr.toLocaleString('en-IN')} Cr`, tooltip: { definition: "Fees (processing, forex, distribution), trading gains, recoveries from written-off accounts. HDFC's fee income growing as CC business matures." } },
                    { label: "Operating Expenses", value: `₹${pr.operating_expenses_cr.toLocaleString('en-IN')} Cr` },
                    { label: "Cost-to-Income", value: `${pr.cost_to_income_ratio_pct}%`, tooltip: { definition: "Operating expenses ÷ Total income. HDFC at 41.5% = lean vs PSU banks at 50–55% and most private banks at 44–47%.", fintech_note: "Low C/I ratio = higher operating leverage. Each ₹1 of revenue growth drops more to bottom line." } },
                    { label: "PPOP", value: `₹${pr.ppop_cr.toLocaleString('en-IN')} Cr`, tooltip: { definition: "Pre-Provisioning Operating Profit — earning power before deducting loan loss provisions. Key indicator of core bank health independent of credit cycle." } },
                    { label: "Provisions", value: `₹${pr.provisions_cr.toLocaleString('en-IN')} Cr` },
                    { label: "PAT", value: `₹${pr.pat_cr.toLocaleString('en-IN')} Cr`, bold: true },
                    { label: "ROA %", value: `${pr.roa_pct}%` },
                    { label: "ROE %", value: `${pr.roe_pct}%` },
                    { label: "EPS (₹)", value: `₹${pr.eps_rs}` },
                    { label: "Yield on Advances", value: `${pr.yield_on_advances_pct}%`, tooltip: { definition: "Average interest rate earned on all loans. 9.48% blended across retail + wholesale.", fintech_note: "Declining as rate cuts transmit into lower floating-rate loan yields." } },
                    { label: "Cost of Deposits", value: `${pr.cost_of_deposits_pct}%`, tooltip: { definition: "Average interest paid on deposits. 4.21% — elevated due to term deposit repricing post-rate hikes. Will decline as term deposits mature and re-price lower." } },
                  ].map((r, i) => (
                    <tr key={i} className={`border-b border-border/50 ${i % 2 === 0 ? 'bg-muted/20' : ''}`}>
                      <td className="px-4 py-1.5 text-muted-foreground text-xs">
                        <div className="flex items-center gap-1">
                          {r.label}
                          {(r as any).tooltip && <MetricTooltip label={r.label} definition={(r as any).tooltip.definition} fintech_note={(r as any).tooltip.fintech_note} />}
                        </div>
                      </td>
                      <td className={`px-4 py-1.5 text-right text-xs ${(r as any).bold ? 'font-bold text-foreground' : 'font-medium'}`}>{r.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* S6: CC Deep-Dive */}
      <Card>
        <CardHeader>
          <CardTitle>Credit Card Deep-Dive</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-primary/5 rounded-xl p-4 mb-5 text-sm text-muted-foreground">
            💡 HDFC's CC spend market share (<strong>{cc.market_share_spends_pct}%</strong>) is significantly higher than its card share (<strong>{cc.market_share_cards_pct}%</strong>), reflecting a premium card base with high spend per card.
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
              <p className="text-sm font-semibold text-foreground mb-2 mt-4">Co-brand Partners</p>
              <div className="flex flex-wrap gap-2">
                {cc.co_brand_partners.map((p: string) => (
                  <span key={p} className="px-3 py-1 bg-muted text-muted-foreground text-xs rounded-full">{p}</span>
                ))}
              </div>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-muted-foreground flex items-center gap-1">EMI share of spends <MetricTooltip label="EMI share" definition="% of CC spends that are converted to EMI. Higher = more captive revolving income for the issuer." /></span>
                <span className="font-semibold">{cc.emi_share_of_spends_pct}%</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-muted-foreground flex items-center gap-1">Revolver rate <MetricTooltip label="Revolver Rate" definition="% of CC customers who don't pay their full bill and carry a balance — they pay interest at ~40–45% annualised. Where CC companies earn most of their interest income." fintech_note="Each 1% increase in revolver rate adds ~₹750 Cr annually to HDFC's CC interest income at current book size." /></span>
                <span className="font-semibold">{cc.revolver_rate_pct}%</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-muted-foreground">CC as % of total book</span>
                <span className="font-semibold">{cc.cc_as_pct_of_total_book}%</span>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <span className="text-muted-foreground">Card YoY growth</span>
                <span className="font-semibold text-success">+{cc.cards_yoy_growth_pct}%</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* S7: Loan Book */}
      <Card>
        <CardHeader>
          <CardTitle>Loan Book Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-[300px] flex flex-col items-center justify-center">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={loanDonutData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2}>
                    {loanDonutData.map((_, i) => <Cell key={i} fill={LOAN_COLORS[i % LOAN_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={customTooltipStyle} formatter={(v: any) => [fmt(v), undefined]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 mt-1">
                {loanDonutData.map((d, i) => (
                  <span key={i} className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: LOAN_COLORS[i] }} />
                    {d.name}
                  </span>
                ))}
              </div>
            </div>
            <table className="w-full text-sm self-start">
              <tbody>
                <tr className="bg-navy/10">
                  <td className="px-4 py-2 font-bold text-navy">Retail (55%)</td>
                  <td className="px-4 py-2 text-right font-bold text-navy">₹{(lb.retail_pct * bs.gross_advances_cr / 100 / 100000).toFixed(1)} L Cr</td>
                </tr>
                {[
                  ["Home Loans", lb.retail_breakup.home_loans_cr],
                  ["Personal Loans + CC", lb.retail_breakup.personal_loans_cc_cr],
                  ["Auto Loans", lb.retail_breakup.auto_loans_cr],
                  ["Business Banking", lb.retail_breakup.business_banking_cr],
                  ["Gold Loans", lb.retail_breakup.gold_loans_cr],
                  ["Education Loans", lb.retail_breakup.education_loans_cr],
                  ["Other Retail", lb.retail_breakup.other_retail_cr],
                ].map(([label, val]: any, i: number) => (
                  <tr key={i} className={`border-b border-border/40 ${i % 2 === 0 ? 'bg-muted/10' : ''}`}>
                    <td className="px-6 py-1.5 text-muted-foreground text-xs">  → {label}</td>
                    <td className="px-4 py-1.5 text-right text-xs font-medium">{fmt(val)}</td>
                  </tr>
                ))}
                <tr className="bg-teal/10 mt-2">
                  <td className="px-4 py-2 font-bold text-teal">Wholesale (45%)</td>
                  <td className="px-4 py-2 text-right font-bold text-teal">₹{(lb.wholesale_pct * bs.gross_advances_cr / 100 / 100000).toFixed(1)} L Cr</td>
                </tr>
                {[
                  ["Large Corporate", lb.wholesale_breakup.large_corporate_cr],
                  ["Commercial Banking", lb.wholesale_breakup.commercial_banking_cr],
                  ["Agriculture", lb.agriculture_cr],
                ].map(([label, val]: any, i: number) => (
                  <tr key={i} className={`border-b border-border/40 ${i % 2 === 0 ? 'bg-muted/10' : ''}`}>
                    <td className="px-6 py-1.5 text-muted-foreground text-xs">  → {label}</td>
                    <td className="px-4 py-1.5 text-right text-xs font-medium">{fmt(val)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground mt-4">*Personal Loans + CC (₹3.5 L Cr) is a combined figure — CC book alone is ~₹75,600 Cr (~3% of total).</p>
        </CardContent>
      </Card>

      {/* S8: Digital & Payments */}
      <Card>
        <CardHeader>
          <CardTitle>Digital & Payments — Fintech-Relevant Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {digitalItems.map((item, i) => (
              <div key={i} className="p-4 bg-muted/40 rounded-xl border border-border space-y-2">
                <div className="flex items-center gap-2">
                  <item.icon className="w-4 h-4 text-primary flex-shrink-0" />
                  <div className="flex items-center gap-1">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider leading-tight">{item.label}</p>
                    {item.tooltip && <MetricTooltip label={item.label} definition={item.tooltip.definition} fintech_note={(item.tooltip as any).fintech_note} />}
                  </div>
                </div>
                <p className="text-lg font-bold text-foreground">{item.value}</p>
              </div>
            ))}
          </div>
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
            <p className="text-sm font-semibold text-foreground mb-2">Fintech Partnership Relevance</p>
            <div className="text-xs text-muted-foreground space-y-1">
              <p>• <strong>Co-lending:</strong> HDFC co-originates loans with fintech NBFCs — fintech sources the customer, HDFC provides capital at a pre-agreed split. Best-in-class programme with 20+ active partners.</p>
              <p>• <strong>Account Aggregator:</strong> FIP + FIU active. Fintech partners can request HDFC customer data (with consent) for underwriting via the AA framework — eliminating manual bank statement parsing.</p>
              <p>• <strong>API Banking:</strong> {dig.api_banking_platform} offers 200+ APIs for payment initiation, account lookup, and loan processing — enabling embedded finance.</p>
              <p>• <strong>Salary Accounts:</strong> {dig.salary_accounts_mn}mn salary accounts = ready pool for instant personal loans, CC upgrades, and SIP/insurance cross-sell through B2B2C fintech partners.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* S9: Peer Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Key Ratios — HDFC Bank vs Peers</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-border">
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Metric</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-navy uppercase tracking-wider">HDFC Bank</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">Private Bank Avg</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">System Avg</th>
              </tr>
            </thead>
            <tbody>
              {bank.peer_comparison.map((row: any, i: number) => {
                const isGnpa = row.metric.includes('GNPA') || row.metric.includes('Cost');
                const beatsPrivate = isGnpa ? row.hdfc < row.private_avg : row.hdfc > row.private_avg;
                const beatsSystem = isGnpa ? row.hdfc < row.system_avg : row.hdfc > row.system_avg;
                return (
                  <tr key={i} className={`border-b border-border/50 ${i % 2 === 0 ? 'bg-muted/20' : ''}`}>
                    <td className="px-4 py-3 font-medium text-foreground">{row.metric}</td>
                    <td className={`px-4 py-3 text-right font-bold ${beatsPrivate ? 'text-success' : 'text-foreground'}`}>
                      {row.hdfc}
                      {beatsPrivate && <span className="ml-1 text-[10px]">✓</span>}
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">{row.private_avg}</td>
                    <td className="px-4 py-3 text-right text-muted-foreground">{row.system_avg}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="text-xs text-muted-foreground mt-3">✓ = HDFC outperforms private bank group average. Source: RBI Quarterly BSR, Bank Filings, Q3FY26.</p>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground text-right">
        Source: HDFC Bank Q3FY26 Quarterly Results (Jan 2026), HDFC Bank FY25 Annual Report, RBI. All figures in ₹ Crore unless stated.
      </p>
    </div>
  );
}
