"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

const PORTFOLIO_STATS = {
  totalValue: 163500000,
  equities: 22500000,
  fixedIncome: 48200000,
  realEstate: 65000000,
  alternatives: 15800000,
  assetCount: 10,
  yoyGrowth: 15.1,
};

const COMPLIANCE_STATS = {
  pending: 4,
  overdue: 1,
  completed: 1,
  nextDue: "Advance Tax Q1 — 2025-06-15",
  lrsUtilisation: 72,
};

const FAMILY_STATS = {
  memberCount: 3,
  trustees: 1,
  beneficiaries: 1,
  nextCouncil: "2025-06-15",
};

const LEDGER_STATS = {
  totalIncome: 8400000,
  totalExpenses: 2153500,
  netSurplus: 6246500,
  isBalanced: true,
};

const TAX_STATS = {
  unrealisedGains: 28750000,
  estimatedTax: 3250000,
  realisedSTCG: 15000,
  realisedLTCG: 80000,
};

const EXPENSES_STATS = {
  billsPending: 365000,
  overdueBills: 120000,
  monthlyExpenses: 653500,
  payroll: 40000,
};

const RISK_STATS = {
  critical: 1,
  high: 2,
  medium: 4,
  overallScore: 6.4,
  topRisk: "Succession docs not updated",
};

const DEAL_STATS = {
  activePipeline: 52500000,
  activeDeals: 4,
  avgReturn: 29.3,
  nextClose: "2025-05-15",
};

const REPORT_STATS = {
  netWorth: 149500000,
  totalAssets: 163500000,
  totalLiabilities: 14000000,
  debtRatio: 6.4,
};

const XIRR_STATS = {
  portfolioXIRR: 18.4,
  bestPerformer: "Mumbai Commercial Property",
  bestXIRR: 24.3,
};

const NET_WORTH_HISTORY = [
  142000000, 145000000, 143000000, 148000000, 151000000,
  149000000, 153000000, 156000000, 154000000, 158000000,
  161000000, 159000000, 163500000,
];

const MONTHS_SHORT = ["A", "M", "J", "J", "A", "S", "O", "N", "D", "J", "F", "M", "A"];

const ALERTS = [
  { id: 1, type: "critical", icon: "🔴", message: "Succession documents not updated — 2 new beneficiaries missing", module: "Risk", link: "/risk" },
  { id: 2, type: "overdue", icon: "🟠", message: "CA Firm Annual Retainer — OVERDUE ₹1,20,000", module: "Expenses", link: "/expenses" },
  { id: 3, type: "warning", icon: "🟡", message: "LRS utilisation at 72% — 3 planned transactions pending", module: "Compliance", link: "/compliance" },
  { id: 4, type: "warning", icon: "🟡", message: "Real estate at 41.3% — exceeds 30% policy limit", module: "Risk", link: "/risk" },
  { id: 5, type: "info", icon: "🔵", message: "Pre-IPO PayEase term sheet — target close 2025-05-15", module: "Deals", link: "/deals" },
  { id: 6, type: "info", icon: "🔵", message: "Passport expiry — Rajesh Shah — 2025-06-15", module: "Documents", link: "/documents" },
];

const MODULES = [
  {
    href: "/portfolio", icon: "📈", label: "Portfolio", sub: "Multi-asset · Multi-currency",
    color: "green", stat: "₹16.35Cr", statLabel: "total value", badge: "+15.1% YoY",
  },
  {
    href: "/compliance", icon: "📋", label: "Compliance", sub: "SEBI · RBI · FEMA · LRS",
    color: "yellow", stat: "4", statLabel: "pending items", badge: "1 overdue",
  },
  {
    href: "/family", icon: "👨‍👩‍👧‍👦", label: "Family", sub: "Members & governance",
    color: "blue", stat: "3", statLabel: "members", badge: "Council: 2025-06-15",
  },
  {
    href: "/documents", icon: "🗂️", label: "Documents", sub: "Secure document vault",
    color: "purple", stat: "6", statLabel: "documents", badge: "1 expiring soon",
  },
  {
    href: "/ledger", icon: "📒", label: "General Ledger", sub: "Double-entry · P&L · BS",
    color: "blue", stat: "✓ Balanced", statLabel: "books status", badge: "Surplus: ₹62L",
  },
  {
    href: "/tax", icon: "🧾", label: "Tax & Capital Gains", sub: "STCG/LTCG · Harvesting",
    color: "orange", stat: "₹33L", statLabel: "est. tax liability", badge: "Unrealised: ₹2.9Cr",
  },
  {
    href: "/expenses", icon: "💳", label: "Expenses & Bill Pay", sub: "Bills · Payroll · Analytics",
    color: "yellow", stat: "₹4L", statLabel: "bills pending", badge: "1 overdue",
  },
  {
    href: "/risk", icon: "⚠️", label: "Risk Dashboard", sub: "Concentration · Stress Test",
    color: "red", stat: "6.4/10", statLabel: "risk score", badge: "1 critical",
  },
  {
    href: "/deals", icon: "🚀", label: "Deal Pipeline", sub: "Private deals · Kanban",
    color: "indigo", stat: "₹5.25Cr", statLabel: "active pipeline", badge: "4 deals",
  },
  {
    href: "/reports", icon: "📊", label: "Reports & Net Worth", sub: "P&L · Cash Flow · Performance",
    color: "teal", stat: "₹14.95Cr", statLabel: "net worth", badge: "Debt ratio: 6.4%",
  },
  {
    href: "/xirr", icon: "📐", label: "XIRR Calculator", sub: "Gold standard returns · SIP · PE",
    color: "teal", stat: `${XIRR_STATS.portfolioXIRR}%`, statLabel: "portfolio XIRR", badge: "Excellent",
  },

  {
  href: "/corporate-actions", icon: "🏦", label: "Corporate Actions",
  sub: "Dividends · Bonus · Splits · Rights",
  color: "green", stat: "₹4,770", statLabel: "net dividend received", badge: "3 upcoming",
},

{
  href: "/stock-register", icon: "📒", label: "Stock Register",
  sub: "Transaction history · Avg cost · P&L",
  color: "blue", stat: "7 stocks", statLabel: "in register", badge: "CAGR tracked",
},

{
  href: "/derivatives", icon: "📉", label: "Derivatives",
  sub: "Futures · Options · Greeks · Margin",
  color: "purple", stat: "8 positions", statLabel: "open contracts", badge: "F&O + Commodity",
},
];

const colorMap: Record<string, { border: string; text: string; bg: string; badge: string }> = {
  green:  { border: "hover:border-green-500",  text: "group-hover:text-green-400",  bg: "bg-green-500/10",  badge: "bg-green-500/20 text-green-400" },
  yellow: { border: "hover:border-yellow-500", text: "group-hover:text-yellow-400", bg: "bg-yellow-500/10", badge: "bg-yellow-500/20 text-yellow-400" },
  blue:   { border: "hover:border-blue-500",   text: "group-hover:text-blue-400",   bg: "bg-blue-500/10",   badge: "bg-blue-500/20 text-blue-400" },
  purple: { border: "hover:border-purple-500", text: "group-hover:text-purple-400", bg: "bg-purple-500/10", badge: "bg-purple-500/20 text-purple-400" },
  orange: { border: "hover:border-orange-500", text: "group-hover:text-orange-400", bg: "bg-orange-500/10", badge: "bg-orange-500/20 text-orange-400" },
  red:    { border: "hover:border-red-500",    text: "group-hover:text-red-400",    bg: "bg-red-500/10",    badge: "bg-red-500/20 text-red-400" },
  indigo: { border: "hover:border-indigo-500", text: "group-hover:text-indigo-400", bg: "bg-indigo-500/10", badge: "bg-indigo-500/20 text-indigo-400" },
  teal:   { border: "hover:border-teal-500",   text: "group-hover:text-teal-400",   bg: "bg-teal-500/10",   badge: "bg-teal-500/20 text-teal-400" },
};

export default function Dashboard() {
  const [time, setTime] = useState(new Date());
  const [dismissedAlerts, setDismissedAlerts] = useState<number[]>([]);
  const [hideNumbers, setHideNumbers] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const activeAlerts = ALERTS.filter(a => !dismissedAlerts.includes(a.id));
  const fmtCr = (n: number) => `₹${(n / 10000000).toFixed(2)}Cr`;
  const masked = (val: string) => hideNumbers ? "••••••" : val;

  const maxNW = Math.max(...NET_WORTH_HISTORY);
  const minNW = Math.min(...NET_WORTH_HISTORY);

  return (
    <div className="min-h-screen bg-gray-950 text-white">

      {/* ── Top Nav ─────────────────────────────────────────────────────── */}
      <div className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-teal-500 w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold">FO</div>
            <div>
              <p className="font-bold text-white leading-tight">Family Office</p>
              <p className="text-gray-500 text-xs">Shah Family · Private</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {activeAlerts.filter(a => a.type === "critical" || a.type === "overdue").length > 0 && (
              <div className="flex items-center gap-1.5 bg-red-500/20 text-red-400 px-3 py-1.5 rounded-lg text-xs font-medium">
                🔴 {activeAlerts.filter(a => a.type === "critical" || a.type === "overdue").length} urgent alerts
              </div>
            )}
            {/* Privacy Eye Toggle */}
            <button
              onClick={() => setHideNumbers(!hideNumbers)}
              className="text-gray-400 hover:text-white transition-colors text-lg"
              title={hideNumbers ? "Show numbers" : "Hide numbers"}>
              {hideNumbers ? "🙈" : "👁️"}
            </button>
            <div className="text-right">
              <p className="text-white text-sm font-medium">
                {time.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
              </p>
              <p className="text-gray-500 text-xs">
                {time.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              </p>
            </div>
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-sm font-bold">R</div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">

        {/* ── Hero Net Worth ───────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="md:col-span-2 bg-gradient-to-r from-teal-900/40 to-gray-900 rounded-2xl p-6 border border-teal-800/40">
            <p className="text-gray-400 text-sm mb-1">
              Good {time.getHours() < 12 ? "morning" : time.getHours() < 17 ? "afternoon" : "evening"}, Rajesh 👋
            </p>
            <p className="text-gray-400 text-sm mb-3">Consolidated Family Net Worth</p>
            <p className="text-5xl font-bold text-teal-400">
              {masked(fmtCr(REPORT_STATS.netWorth))}
            </p>
            <div className="flex gap-6 mt-3">
              <div>
                <p className="text-gray-500 text-xs">Total Assets</p>
                <p className="text-blue-400 font-semibold text-sm">{masked(fmtCr(REPORT_STATS.totalAssets))}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs">Liabilities</p>
                <p className="text-red-400 font-semibold text-sm">{masked(fmtCr(REPORT_STATS.totalLiabilities))}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs">YoY Growth</p>
                <p className="text-green-400 font-semibold text-sm">▲ {PORTFOLIO_STATS.yoyGrowth}%</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs">Portfolio XIRR</p>
                <p className="text-teal-400 font-semibold text-sm">{XIRR_STATS.portfolioXIRR}% p.a.</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs">vs NIFTY 50</p>
                <p className="text-green-400 font-semibold text-sm">+4.9% alpha</p>
              </div>
            </div>
          </div>

          {/* Sparkline */}
          <div className="bg-gray-900 rounded-2xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-2">Net Worth Trend (13 months)</p>
            <div className="relative h-24 mb-2">
              <svg viewBox="0 0 300 80" className="w-full h-full">
                <defs>
                  <linearGradient id="dashGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#14b8a6" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {(() => {
                  const pts = NET_WORTH_HISTORY.map((v, i) => {
                    const x = (i / (NET_WORTH_HISTORY.length - 1)) * 280 + 10;
                    const y = 70 - ((v - minNW) / (maxNW - minNW + 1)) * 60;
                    return { x, y };
                  });
                  const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x},${p.y}`).join(" ");
                  const areaD = `${pathD} L ${pts[pts.length - 1].x},75 L ${pts[0].x},75 Z`;
                  return (
                    <>
                      <path d={areaD} fill="url(#dashGrad)" />
                      <path d={pathD} fill="none" stroke="#14b8a6" strokeWidth="2" strokeLinejoin="round" />
                      <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r="3" fill="#14b8a6" />
                    </>
                  );
                })()}
              </svg>
            </div>
            <div className="flex justify-between">
              {MONTHS_SHORT.map((m, i) => (
                <span key={i} className="text-gray-700 text-xs">{m}</span>
              ))}
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-gray-600 text-xs">{masked(fmtCr(NET_WORTH_HISTORY[0]))}</span>
              <span className="text-teal-400 text-xs font-medium">{masked(fmtCr(NET_WORTH_HISTORY[NET_WORTH_HISTORY.length - 1]))}</span>
            </div>
          </div>
        </div>

        {/* ── Quick Stats Row ──────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Portfolio</p>
            <p className="text-lg font-bold text-green-400">{masked(fmtCr(PORTFOLIO_STATS.totalValue))}</p>
            <p className="text-gray-500 text-xs">{PORTFOLIO_STATS.assetCount} assets</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Monthly Surplus</p>
            <p className="text-lg font-bold text-teal-400">{masked(`₹${(LEDGER_STATS.netSurplus / 100000).toFixed(0)}L`)}</p>
            <p className="text-gray-500 text-xs">Income − Expenses</p>
          </div>
          <div className={`rounded-xl p-4 border ${COMPLIANCE_STATS.overdue > 0 ? "bg-red-900/20 border-red-800/50" : "bg-gray-900 border-gray-800"}`}>
            <p className="text-gray-400 text-xs mb-1">Compliance</p>
            <p className={`text-lg font-bold ${COMPLIANCE_STATS.overdue > 0 ? "text-red-400" : "text-yellow-400"}`}>
              {COMPLIANCE_STATS.pending} pending
            </p>
            <p className="text-gray-500 text-xs">{COMPLIANCE_STATS.overdue} overdue</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Deal Pipeline</p>
            <p className="text-lg font-bold text-indigo-400">{masked(fmtCr(DEAL_STATS.activePipeline))}</p>
            <p className="text-gray-500 text-xs">{DEAL_STATS.activeDeals} active deals</p>
          </div>
          <div className={`rounded-xl p-4 border ${RISK_STATS.critical > 0 ? "bg-red-900/20 border-red-800/50" : "bg-gray-900 border-gray-800"}`}>
            <p className="text-gray-400 text-xs mb-1">Risk Score</p>
            <p className="text-lg font-bold text-orange-400">{RISK_STATS.overallScore}/10</p>
            <p className="text-gray-500 text-xs">{RISK_STATS.critical} critical item</p>
          </div>
        </div>

        {/* ── Live Alerts ──────────────────────────────────────────────────── */}
        {activeAlerts.length > 0 && (
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 mb-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-sm">🔔 Live Alerts ({activeAlerts.length})</h2>
              <button
                onClick={() => setDismissedAlerts(ALERTS.map(a => a.id))}
                className="text-gray-500 hover:text-gray-400 text-xs">
                Dismiss all
              </button>
            </div>
            <div className="space-y-2">
              {activeAlerts.map(alert => (
                <div key={alert.id} className="flex items-center justify-between bg-gray-800/50 rounded-lg px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{alert.icon}</span>
                    <p className="text-gray-300 text-sm">{alert.message}</p>
                    <span className="text-xs bg-gray-700 text-gray-400 px-1.5 py-0.5 rounded">{alert.module}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={alert.link} className="text-xs text-blue-400 hover:text-blue-300">View →</Link>
                    <button
                      onClick={() => setDismissedAlerts([...dismissedAlerts, alert.id])}
                      className="text-gray-600 hover:text-gray-400 text-xs">✕</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Asset Allocation Bar ─────────────────────────────────────────── */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-sm">Asset Allocation</h2>
            <Link href="/reports" className="text-gray-500 text-xs hover:text-white">Full report →</Link>
          </div>
          <div className="flex h-4 rounded-full overflow-hidden gap-0.5">
            {[
              { label: "Real Estate", value: PORTFOLIO_STATS.realEstate, color: "bg-orange-500" },
              { label: "Fixed Income", value: PORTFOLIO_STATS.fixedIncome, color: "bg-green-500" },
              { label: "Equities", value: PORTFOLIO_STATS.equities, color: "bg-blue-500" },
              { label: "Alternatives", value: PORTFOLIO_STATS.alternatives, color: "bg-purple-500" },
              { label: "Other", value: 6000000, color: "bg-gray-500" },
            ].map(item => (
              <div
                key={item.label}
                className={`${item.color} h-full`}
                style={{ width: `${(item.value / PORTFOLIO_STATS.totalValue) * 100}%` }}
                title={`${item.label}: ${((item.value / PORTFOLIO_STATS.totalValue) * 100).toFixed(1)}%`}
              />
            ))}
          </div>
          <div className="flex gap-4 mt-2 flex-wrap">
            {[
              { label: "Real Estate", color: "bg-orange-500", pct: 41.3 },
              { label: "Fixed Income", color: "bg-green-500", pct: 30.6 },
              { label: "Equities", color: "bg-blue-500", pct: 14.3 },
              { label: "Alternatives", color: "bg-purple-500", pct: 10.0 },
              { label: "Other", color: "bg-gray-500", pct: 3.8 },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${item.color}`} />
                <span className="text-gray-400 text-xs">{item.label} {item.pct}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Module Grid ──────────────────────────────────────────────────── */}
        <h2 className="text-gray-400 text-sm font-medium mb-3">All Modules</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {MODULES.map(mod => {
            const c = colorMap[mod.color];
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className={`bg-gray-900 rounded-2xl p-5 border border-gray-800 ${c.border} transition-all group`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`${c.bg} p-2.5 rounded-xl text-xl`}>{mod.icon}</div>
                    <div>
                      <h3 className={`font-semibold text-sm ${c.text} transition-colors`}>{mod.label}</h3>
                      <p className="text-gray-500 text-xs">{mod.sub}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${c.badge}`}>
                    {mod.badge}
                  </span>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-800">
                  <p className="text-white font-bold text-lg leading-tight">{masked(mod.stat)}</p>
                  <p className="text-gray-500 text-xs">{mod.statLabel}</p>
                </div>
              </Link>
            );
          })}
        </div>

        <p className="text-center text-gray-700 text-xs mt-8">
          Family Office Platform · Local Development · v1.0 · {time.toLocaleDateString("en-IN")}
        </p>

      </div>
    </div>
  );
}