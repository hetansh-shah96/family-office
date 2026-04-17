"use client";
import { useState } from "react";
import Link from "next/link";

const ENTITIES = [
  { id: "all", name: "All Entities (Consolidated)", type: "Consolidated" },
  { id: "individual", name: "Rajesh Shah (Individual)", type: "Individual" },
  { id: "huf", name: "Shah HUF", type: "HUF" },
  { id: "pvtltd", name: "Shah Holdings Pvt Ltd", type: "Pvt Ltd" },
  { id: "trust", name: "Shah Family Trust", type: "Trust" },
  { id: "llp", name: "Shah Real Estate LLP", type: "LLP" },
];

const MONTHS = ["Apr 24", "May 24", "Jun 24", "Jul 24", "Aug 24", "Sep 24",
  "Oct 24", "Nov 24", "Dec 24", "Jan 25", "Feb 25", "Mar 25", "Apr 25"];

const NET_WORTH_HISTORY = [142000000, 145000000, 143000000, 148000000, 151000000,
  149000000, 153000000, 156000000, 154000000, 158000000, 161000000, 159000000, 163500000];

const PORTFOLIO_DATA = {
  totalNetWorth: 163500000,
  assets: {
    equities: 22500000,
    fixedIncome: 48200000,
    realEstate: 65000000,
    alternatives: 15800000,
    retirement: 6000000,
    cash: 6000000,
  },
  liabilities: {
    homeLoan: 8500000,
    las: 2000000,
  },
  income: {
    dividends: 1200000,
    interest: 3850000,
    rental: 2400000,
    capitalGains: 950000,
    business: 0,
  },
  expenses: {
    household: 540000,
    staff: 480000,
    professional: 195000,
    insurance: 130000,
    travel: 350000,
    taxes: 250000,
    other: 208500,
  },
};

const BENCHMARK_DATA = {
  portfolioReturn: 14.8,
  nifty50Return: 12.3,
  sensexReturn: 11.9,
  fixedDepositReturn: 7.1,
  inflationRate: 5.2,
};

const ENTITY_BREAKDOWN = [
  { entity: "Rajesh Shah (Individual)", netWorth: 52000000, assets: 58500000, liabilities: 10500000, pct: 31.8 },
  { entity: "Shah Real Estate LLP", netWorth: 63000000, assets: 65000000, liabilities: 2000000, pct: 38.5 },
  { entity: "Shah Holdings Pvt Ltd", netWorth: 28500000, assets: 28500000, liabilities: 0, pct: 17.4 },
  { entity: "Shah HUF", netWorth: 12000000, assets: 12000000, liabilities: 0, pct: 7.3 },
  { entity: "Shah Family Trust", netWorth: 8000000, assets: 8000000, liabilities: 0, pct: 4.9 },
];

type ReportPeriod = "monthly" | "quarterly" | "annual";
type ActiveTab = "networth" | "pnl" | "cashflow" | "allocation" | "performance";

export default function ReportsPage() {
  const [selectedEntity, setSelectedEntity] = useState("all");
  const [activeTab, setActiveTab] = useState<ActiveTab>("networth");
  const [period, setPeriod] = useState<ReportPeriod>("monthly");
  const [showPrintView, setShowPrintView] = useState(false);

  const totalAssets = Object.values(PORTFOLIO_DATA.assets).reduce((s, v) => s + v, 0);
  const totalLiabilities = Object.values(PORTFOLIO_DATA.liabilities).reduce((s, v) => s + v, 0);
  const netWorth = totalAssets - totalLiabilities;
  const totalIncome = Object.values(PORTFOLIO_DATA.income).reduce((s, v) => s + v, 0);
  const totalExpenses = Object.values(PORTFOLIO_DATA.expenses).reduce((s, v) => s + v, 0);
  const netSurplus = totalIncome - totalExpenses;

  const yoyGrowth = ((NET_WORTH_HISTORY[NET_WORTH_HISTORY.length - 1] - NET_WORTH_HISTORY[0]) / NET_WORTH_HISTORY[0] * 100).toFixed(1);

  const fmt = (n: number) => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0,
  }).format(n);

  const fmtCr = (n: number) => `₹${(n / 10000000).toFixed(2)}Cr`;
  const fmtL = (n: number) => `₹${(n / 100000).toFixed(1)}L`;

  const maxNW = Math.max(...NET_WORTH_HISTORY);
  const minNW = Math.min(...NET_WORTH_HISTORY);

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/" className="text-gray-500 text-sm hover:text-white mb-1 block">← Dashboard</Link>
            <h1 className="text-3xl font-bold">Reports & Net Worth</h1>
            <p className="text-gray-400 text-sm">Consolidated statements · Performance · Allocation</p>
          </div>
          <div className="flex gap-2">
            <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
              value={period} onChange={e => setPeriod(e.target.value as ReportPeriod)}>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="annual">Annual</option>
            </select>
            <button onClick={() => setShowPrintView(!showPrintView)}
              className="bg-teal-500 hover:bg-teal-600 text-white px-5 py-2 rounded-xl text-sm font-medium transition-colors">
              🖨️ Print Report
            </button>
          </div>
        </div>

        {/* Entity Selector */}
        <div className="flex items-center gap-2 mb-6">
          <span className="text-gray-400 text-sm">Entity:</span>
          <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-teal-500"
            value={selectedEntity} onChange={e => setSelectedEntity(e.target.value)}>
            {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>

        {/* Print View Banner */}
        {showPrintView && (
          <div className="bg-teal-900/20 border border-teal-800/50 rounded-xl p-4 mb-6 flex items-center justify-between">
            <div>
              <p className="text-teal-400 font-medium">Print / Export Mode</p>
              <p className="text-gray-400 text-sm">Use Ctrl+P or browser print to save as PDF. All modules will print cleanly.</p>
            </div>
            <button onClick={() => window.print()}
              className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
              Print Now
            </button>
          </div>
        )}

        {/* Hero Net Worth Card */}
        <div className="bg-gradient-to-r from-teal-900/40 to-gray-900 rounded-2xl p-6 border border-teal-800/40 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="md:col-span-2">
              <p className="text-gray-400 text-sm mb-1">
                {selectedEntity === "all" ? "Consolidated Family Net Worth" : ENTITIES.find(e => e.id === selectedEntity)?.name}
              </p>
              <p className="text-5xl font-bold text-teal-400">{fmtCr(netWorth)}</p>
              <p className="text-gray-400 text-sm mt-2">
                As of April 2025 · <span className="text-green-400">▲ {yoyGrowth}% YoY</span>
              </p>
              <div className="flex gap-4 mt-3">
                <div>
                  <p className="text-gray-500 text-xs">Total Assets</p>
                  <p className="text-blue-400 font-semibold">{fmtCr(totalAssets)}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs">Total Liabilities</p>
                  <p className="text-red-400 font-semibold">{fmtCr(totalLiabilities)}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs">Debt/Asset Ratio</p>
                  <p className="text-yellow-400 font-semibold">{((totalLiabilities / totalAssets) * 100).toFixed(1)}%</p>
                </div>
              </div>
            </div>
            <div className="md:col-span-2">
              {/* Sparkline Chart */}
              <p className="text-gray-400 text-xs mb-2">Net Worth Trend (12 months)</p>
              <div className="relative h-20">
                <svg viewBox="0 0 400 80" className="w-full h-full">
                  <defs>
                    <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#14b8a6" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {(() => {
                    const points = NET_WORTH_HISTORY.map((v, i) => {
                      const x = (i / (NET_WORTH_HISTORY.length - 1)) * 380 + 10;
                      const y = 70 - ((v - minNW) / (maxNW - minNW)) * 60;
                      return `${x},${y}`;
                    });
                    const pathD = `M ${points.join(" L ")}`;
                    const areaD = `M ${points[0]} L ${points.join(" L ")} L ${(NET_WORTH_HISTORY.length - 1) / (NET_WORTH_HISTORY.length - 1) * 380 + 10},75 L 10,75 Z`;
                    return (
                      <>
                        <path d={areaD} fill="url(#grad)" />
                        <path d={pathD} fill="none" stroke="#14b8a6" strokeWidth="2" />
                        {NET_WORTH_HISTORY.map((v, i) => {
                          const x = (i / (NET_WORTH_HISTORY.length - 1)) * 380 + 10;
                          const y = 70 - ((v - minNW) / (maxNW - minNW)) * 60;
                          return <circle key={i} cx={x} cy={y} r="2" fill="#14b8a6" />;
                        })}
                      </>
                    );
                  })()}
                </svg>
              </div>
              <div className="flex justify-between text-xs text-gray-600 mt-1">
                <span>Apr 24</span>
                <span>Apr 25</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {[
            { key: "networth", label: "🏛️ Net Worth" },
            { key: "pnl", label: "📊 P&L Statement" },
            { key: "cashflow", label: "💧 Cash Flow" },
            { key: "allocation", label: "🥧 Allocation" },
            { key: "performance", label: "📈 Performance" },
          ].map(tab => (
            <button key={tab.key}
              onClick={() => setActiveTab(tab.key as ActiveTab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${activeTab === tab.key ? "bg-teal-500 text-white" : "bg-gray-900 text-gray-400 hover:text-white border border-gray-800"}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* NET WORTH TAB */}
        {activeTab === "networth" && (
          <div className="space-y-6">
            {/* Consolidated Balance Sheet */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
                <div className="p-4 border-b border-gray-800 bg-blue-900/20">
                  <h2 className="font-semibold text-blue-400">Assets</h2>
                </div>
                <div className="p-4 space-y-2">
                  {[
                    { label: "Listed Equities & ETFs", value: PORTFOLIO_DATA.assets.equities, icon: "📈" },
                    { label: "Fixed Income & Bonds", value: PORTFOLIO_DATA.assets.fixedIncome, icon: "🏦" },
                    { label: "Real Estate", value: PORTFOLIO_DATA.assets.realEstate, icon: "🏠" },
                    { label: "Alternatives (PE/AIF)", value: PORTFOLIO_DATA.assets.alternatives, icon: "🔮" },
                    { label: "Retirement (NPS/PPF)", value: PORTFOLIO_DATA.assets.retirement, icon: "🎯" },
                    { label: "Cash & Bank Balances", value: PORTFOLIO_DATA.assets.cash, icon: "💵" },
                  ].map(item => (
                    <div key={item.label} className="flex justify-between items-center py-2 border-b border-gray-800">
                      <span className="text-gray-300 text-sm">{item.icon} {item.label}</span>
                      <div className="text-right">
                        <span className="text-blue-400 font-medium text-sm">{fmtCr(item.value)}</span>
                        <p className="text-gray-600 text-xs">{((item.value / totalAssets) * 100).toFixed(1)}%</p>
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between py-3 font-bold">
                    <span className="text-white">Total Assets</span>
                    <span className="text-blue-400 text-lg">{fmtCr(totalAssets)}</span>
                  </div>
                </div>
              </div>
              <div className="space-y-6">
                <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
                  <div className="p-4 border-b border-gray-800 bg-red-900/20">
                    <h2 className="font-semibold text-red-400">Liabilities</h2>
                  </div>
                  <div className="p-4 space-y-2">
                    {[
                      { label: "Home Loan — HDFC", value: PORTFOLIO_DATA.liabilities.homeLoan },
                      { label: "Loan Against Securities", value: PORTFOLIO_DATA.liabilities.las },
                    ].map(item => (
                      <div key={item.label} className="flex justify-between py-2 border-b border-gray-800">
                        <span className="text-gray-300 text-sm">{item.label}</span>
                        <span className="text-red-400 font-medium text-sm">{fmtCr(item.value)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between py-3 font-bold">
                      <span className="text-white">Total Liabilities</span>
                      <span className="text-red-400">{fmtCr(totalLiabilities)}</span>
                    </div>
                  </div>
                </div>
                <div className="bg-teal-900/20 border border-teal-800/50 rounded-2xl p-6">
                  <p className="text-gray-400 text-sm mb-1">Net Worth</p>
                  <p className="text-4xl font-bold text-teal-400">{fmtCr(netWorth)}</p>
                  <p className="text-gray-500 text-sm mt-2">Assets − Liabilities</p>
                  <div className="mt-3 pt-3 border-t border-teal-800/30">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">YoY Growth</span>
                      <span className="text-green-400 font-bold">▲ {yoyGrowth}%</span>
                    </div>
                    <div className="flex justify-between text-sm mt-1">
                      <span className="text-gray-400">vs NIFTY 50</span>
                      <span className="text-green-400 font-bold">+{(BENCHMARK_DATA.portfolioReturn - BENCHMARK_DATA.nifty50Return).toFixed(1)}% alpha</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Entity Breakdown */}
            <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
              <div className="p-4 border-b border-gray-800">
                <h2 className="font-semibold">Net Worth by Entity</h2>
              </div>
              <div className="p-4 space-y-3">
                {ENTITY_BREAKDOWN.map(e => (
                  <div key={e.entity}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-300">{e.entity}</span>
                      <div className="flex gap-6 text-xs">
                        <span className="text-blue-400">Assets: {fmtCr(e.assets)}</span>
                        <span className="text-red-400">Liab: {fmtCr(e.liabilities)}</span>
                        <span className="text-teal-400 font-bold">NW: {fmtCr(e.netWorth)}</span>
                        <span className="text-gray-500">{e.pct}%</span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-2">
                      <div className="h-2 rounded-full bg-teal-500"
                        style={{ width: `${e.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* P&L TAB */}
        {activeTab === "pnl" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
              <div className="p-4 border-b border-gray-800 bg-green-900/20">
                <h2 className="font-semibold text-green-400">Income — FY 2024-25</h2>
              </div>
              <div className="p-4 space-y-2">
                {[
                  { label: "Dividend Income", value: PORTFOLIO_DATA.income.dividends, icon: "📈" },
                  { label: "Interest Income (FD/Bonds)", value: PORTFOLIO_DATA.income.interest, icon: "🏦" },
                  { label: "Rental Income", value: PORTFOLIO_DATA.income.rental, icon: "🏠" },
                  { label: "Capital Gains (Net)", value: PORTFOLIO_DATA.income.capitalGains, icon: "💹" },
                  { label: "Business Income", value: PORTFOLIO_DATA.income.business, icon: "🏢" },
                ].map(item => (
                  <div key={item.label} className="flex justify-between py-2 border-b border-gray-800">
                    <span className="text-gray-300 text-sm">{item.icon} {item.label}</span>
                    <span className="text-green-400 font-medium text-sm">{fmtL(item.value)}</span>
                  </div>
                ))}
                <div className="flex justify-between py-3 font-bold">
                  <span className="text-white">Total Income</span>
                  <span className="text-green-400 text-lg">{fmtL(totalIncome)}</span>
                </div>
              </div>
            </div>
            <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
              <div className="p-4 border-b border-gray-800 bg-orange-900/20">
                <h2 className="font-semibold text-orange-400">Expenses — FY 2024-25</h2>
              </div>
              <div className="p-4 space-y-2">
                {[
                  { label: "Household Expenses", value: PORTFOLIO_DATA.expenses.household, icon: "🏠" },
                  { label: "Staff & Payroll", value: PORTFOLIO_DATA.expenses.staff, icon: "👥" },
                  { label: "Professional Fees", value: PORTFOLIO_DATA.expenses.professional, icon: "⚖️" },
                  { label: "Insurance Premiums", value: PORTFOLIO_DATA.expenses.insurance, icon: "🛡️" },
                  { label: "Travel & Lifestyle", value: PORTFOLIO_DATA.expenses.travel, icon: "✈️" },
                  { label: "Taxes Paid", value: PORTFOLIO_DATA.expenses.taxes, icon: "🧾" },
                  { label: "Other Expenses", value: PORTFOLIO_DATA.expenses.other, icon: "📦" },
                ].map(item => (
                  <div key={item.label} className="flex justify-between py-2 border-b border-gray-800">
                    <span className="text-gray-300 text-sm">{item.icon} {item.label}</span>
                    <span className="text-orange-400 font-medium text-sm">{fmtL(item.value)}</span>
                  </div>
                ))}
                <div className="flex justify-between py-3 font-bold">
                  <span className="text-white">Total Expenses</span>
                  <span className="text-orange-400 text-lg">{fmtL(totalExpenses)}</span>
                </div>
              </div>
            </div>
            <div className="md:col-span-2">
              <div className={`rounded-2xl p-6 border ${netSurplus >= 0 ? "bg-green-900/20 border-green-800/50" : "bg-red-900/20 border-red-800/50"}`}>
                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <p className="text-gray-400 text-sm">Total Income</p>
                    <p className="text-2xl font-bold text-green-400">{fmtL(totalIncome)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Total Expenses</p>
                    <p className="text-2xl font-bold text-orange-400">{fmtL(totalExpenses)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Net Surplus / (Deficit)</p>
                    <p className={`text-2xl font-bold ${netSurplus >= 0 ? "text-green-400" : "text-red-400"}`}>{fmtL(netSurplus)}</p>
                    <p className="text-gray-500 text-xs mt-1">
                      Savings Rate: {((netSurplus / totalIncome) * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CASH FLOW TAB */}
        {activeTab === "cashflow" && (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gray-900 rounded-xl p-4 border border-green-800/50">
                <p className="text-gray-400 text-xs mb-1">Operating Cash Inflow</p>
                <p className="text-2xl font-bold text-green-400">{fmtL(totalIncome)}</p>
                <p className="text-gray-500 text-xs">Dividends + Interest + Rent</p>
              </div>
              <div className="bg-gray-900 rounded-xl p-4 border border-orange-800/50">
                <p className="text-gray-400 text-xs mb-1">Operating Outflow</p>
                <p className="text-2xl font-bold text-orange-400">{fmtL(totalExpenses)}</p>
                <p className="text-gray-500 text-xs">Household + Staff + Fees</p>
              </div>
              <div className="bg-gray-900 rounded-xl p-4 border border-teal-800/50">
                <p className="text-gray-400 text-xs mb-1">Free Cash Flow</p>
                <p className="text-2xl font-bold text-teal-400">{fmtL(netSurplus)}</p>
                <p className="text-gray-500 text-xs">Available for reinvestment</p>
              </div>
            </div>

            {/* Monthly Cash Flow Table */}
            <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
              <div className="p-4 border-b border-gray-800">
                <h2 className="font-semibold">Monthly Cash Flow Statement</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-800">
                      <th className="text-left p-3 text-gray-400 font-medium">Month</th>
                      <th className="text-right p-3 text-gray-400 font-medium">Inflow</th>
                      <th className="text-right p-3 text-gray-400 font-medium">Outflow</th>
                      <th className="text-right p-3 text-gray-400 font-medium">Net</th>
                      <th className="text-right p-3 text-gray-400 font-medium">Cumulative</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MONTHS.slice(0, 12).map((month, i) => {
                      const inflow = 700000 + Math.random() * 200000;
                      const outflow = 480000 + Math.random() * 120000;
                      const net = inflow - outflow;
                      const cumulative = (i + 1) * 220000;
                      return (
                        <tr key={month} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                          <td className="p-3 text-gray-300">{month}</td>
                          <td className="p-3 text-right text-green-400">{fmtL(inflow)}</td>
                          <td className="p-3 text-right text-orange-400">{fmtL(outflow)}</td>
                          <td className={`p-3 text-right font-medium ${net >= 0 ? "text-green-400" : "text-red-400"}`}>{fmtL(net)}</td>
                          <td className="p-3 text-right text-teal-400">{fmtL(cumulative)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Upcoming Cash Events */}
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">📅 Upcoming Cash Events</h2>
              <div className="space-y-3">
                {[
                  { date: "2025-05-05", event: "HDFC Home Loan EMI", type: "outflow", amount: 185000 },
                  { date: "2025-05-15", event: "Pre-IPO PayEase — Capital Deployment", type: "outflow", amount: 15000000 },
                  { date: "2025-05-20", event: "Star Health Insurance Premium", type: "outflow", amount: 85000 },
                  { date: "2025-05-31", event: "Pune IT Park — Sale Proceeds", type: "inflow", amount: 30000000 },
                  { date: "2025-06-15", event: "G-Sec Interest — 7.26% GOI 2033", type: "inflow", amount: 72600 },
                  { date: "2025-06-30", event: "MediSync HealthTech — Capital Call", type: "outflow", amount: 5000000 },
                ].map((event, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-gray-800">
                    <div className="flex items-center gap-3">
                      <span className={`text-lg ${event.type === "inflow" ? "text-green-400" : "text-red-400"}`}>
                        {event.type === "inflow" ? "↓" : "↑"}
                      </span>
                      <div>
                        <p className="text-gray-300 text-sm">{event.event}</p>
                        <p className="text-gray-500 text-xs">{event.date}</p>
                      </div>
                    </div>
                    <span className={`font-bold text-sm ${event.type === "inflow" ? "text-green-400" : "text-red-400"}`}>
                      {event.type === "inflow" ? "+" : "-"}{fmtCr(event.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ALLOCATION TAB */}
        {/* ALLOCATION TAB */}
{activeTab === "allocation" && (
  <div className="space-y-6">

    {/* PIE CHART + BREAKDOWN */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

      {/* SVG Pie Chart */}
      <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
        <h2 className="font-semibold mb-4">Asset Allocation — Pie Chart</h2>
        {(() => {
          const slices = [
            { label: "Real Estate", value: PORTFOLIO_DATA.assets.realEstate, color: "#f97316" },
            { label: "Fixed Income", value: PORTFOLIO_DATA.assets.fixedIncome, color: "#22c55e" },
            { label: "Equities", value: PORTFOLIO_DATA.assets.equities, color: "#3b82f6" },
            { label: "Alternatives", value: PORTFOLIO_DATA.assets.alternatives, color: "#a855f7" },
            { label: "Retirement", value: PORTFOLIO_DATA.assets.retirement, color: "#06b6d4" },
            { label: "Cash", value: PORTFOLIO_DATA.assets.cash, color: "#6b7280" },
          ];
          const total = slices.reduce((s, sl) => s + sl.value, 0);
          let cumAngle = -Math.PI / 2;
          const cx = 120, cy = 120, r = 100, ri = 55;
          const paths = slices.map(sl => {
            const angle = (sl.value / total) * 2 * Math.PI;
            const x1 = cx + r * Math.cos(cumAngle);
            const y1 = cy + r * Math.sin(cumAngle);
            const x2 = cx + r * Math.cos(cumAngle + angle);
            const y2 = cy + r * Math.sin(cumAngle + angle);
            const xi1 = cx + ri * Math.cos(cumAngle);
            const yi1 = cy + ri * Math.sin(cumAngle);
            const xi2 = cx + ri * Math.cos(cumAngle + angle);
            const yi2 = cy + ri * Math.sin(cumAngle + angle);
            const large = angle > Math.PI ? 1 : 0;
            const d = `M ${xi1} ${yi1} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${xi2} ${yi2} A ${ri} ${ri} 0 ${large} 0 ${xi1} ${yi1} Z`;
            const midAngle = cumAngle + angle / 2;
            const lx = cx + (r + 14) * Math.cos(midAngle);
            const ly = cy + (r + 14) * Math.sin(midAngle);
            const pct = ((sl.value / total) * 100).toFixed(1);
            cumAngle += angle;
            return { d, color: sl.color, label: sl.label, pct, lx, ly, value: sl.value };
          });
          return (
            <div className="flex items-center gap-6">
              <svg viewBox="0 0 240 240" className="w-52 h-52 flex-shrink-0">
                {paths.map((p, i) => (
                  <path key={i} d={p.d} fill={p.color} stroke="#111827" strokeWidth="1.5" opacity="0.9" />
                ))}
                <text x="120" y="115" textAnchor="middle" fill="white" fontSize="11" fontWeight="bold">Net Worth</text>
                <text x="120" y="132" textAnchor="middle" fill="#9ca3af" fontSize="9">{fmtCr(totalAssets)}</text>
              </svg>
              <div className="space-y-2 flex-1">
                {paths.map((p, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ backgroundColor: p.color }} />
                    <span className="text-gray-300 text-xs flex-1">{p.label}</span>
                    <span className="text-gray-400 text-xs">{fmtCr(p.value)}</span>
                    <span className="text-white text-xs font-medium w-12 text-right">{p.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </div>

      {/* Target vs Actual */}
      <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
        <h2 className="font-semibold mb-4">Target vs Actual Allocation</h2>
        <div className="space-y-4">
          {[
            { label: "Real Estate", value: PORTFOLIO_DATA.assets.realEstate, color: "bg-orange-500", target: 30 },
            { label: "Fixed Income", value: PORTFOLIO_DATA.assets.fixedIncome, color: "bg-green-500", target: 35 },
            { label: "Equities", value: PORTFOLIO_DATA.assets.equities, color: "bg-blue-500", target: 25 },
            { label: "Alternatives", value: PORTFOLIO_DATA.assets.alternatives, color: "bg-purple-500", target: 10 },
            { label: "Cash", value: PORTFOLIO_DATA.assets.cash, color: "bg-gray-500", target: 5 },
            { label: "Retirement", value: PORTFOLIO_DATA.assets.retirement, color: "bg-cyan-500", target: 5 },
          ].map(item => {
            const actual = ((item.value / totalAssets) * 100);
            const drift = actual - item.target;
            return (
              <div key={item.label}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-gray-300 text-xs">{item.label}</span>
                  <div className="flex gap-4 text-xs">
                    <span className="text-gray-500">Target: {item.target}%</span>
                    <span className="text-white font-medium">Actual: {actual.toFixed(1)}%</span>
                    <span className={`font-bold ${Math.abs(drift) > 5 ? (drift > 0 ? "text-red-400" : "text-yellow-400") : "text-green-400"}`}>
                      {drift > 0 ? "+" : ""}{drift.toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="relative w-full bg-gray-800 rounded-full h-2.5">
                  <div className={`h-2.5 rounded-full ${item.color}`} style={{ width: `${Math.min(actual, 100)}%` }} />
                  <div className="absolute top-0 h-2.5 w-0.5 bg-white/50" style={{ left: `${item.target}%` }} />
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-gray-600 text-xs mt-3">White line = target · ⚠️ Red drift = over-allocated</p>
      </div>
    </div>

    {/* Geographic Pie */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
        <h2 className="font-semibold mb-4">Geographic Allocation</h2>
        {(() => {
          const geoSlices = [
            { label: "India (Domestic)", value: 111967500, color: "#f97316" },
            { label: "UAE / Middle East", value: 18148500, color: "#eab308" },
            { label: "USA / North America", value: 23707500, color: "#3b82f6" },
            { label: "Global / Multi-region", value: 9646500, color: "#a855f7" },
          ];
          const total = geoSlices.reduce((s, sl) => s + sl.value, 0);
          let cumAngle = -Math.PI / 2;
          const cx = 90, cy = 90, r = 75, ri = 40;
          const paths = geoSlices.map(sl => {
            const angle = (sl.value / total) * 2 * Math.PI;
            const x1 = cx + r * Math.cos(cumAngle);
            const y1 = cy + r * Math.sin(cumAngle);
            const x2 = cx + r * Math.cos(cumAngle + angle);
            const y2 = cy + r * Math.sin(cumAngle + angle);
            const xi1 = cx + ri * Math.cos(cumAngle);
            const yi1 = cy + ri * Math.sin(cumAngle);
            const xi2 = cx + ri * Math.cos(cumAngle + angle);
            const yi2 = cy + ri * Math.sin(cumAngle + angle);
            const large = angle > Math.PI ? 1 : 0;
            const d = `M ${xi1} ${yi1} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${xi2} ${yi2} A ${ri} ${ri} 0 ${large} 0 ${xi1} ${yi1} Z`;
            cumAngle += angle;
            return { d, color: sl.color, label: sl.label, pct: ((sl.value / total) * 100).toFixed(1), value: sl.value };
          });
          return (
            <div className="flex items-center gap-4">
              <svg viewBox="0 0 180 180" className="w-40 h-40 flex-shrink-0">
                {paths.map((p, i) => (
                  <path key={i} d={p.d} fill={p.color} stroke="#111827" strokeWidth="1.5" opacity="0.9" />
                ))}
              </svg>
              <div className="space-y-2">
                {paths.map((p, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: p.color }} />
                    <span className="text-gray-300 text-xs">{p.label}</span>
                    <span className="text-white text-xs font-medium">{p.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </div>

      {/* Currency Pie */}
      <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
        <h2 className="font-semibold mb-4">Currency Exposure</h2>
        {(() => {
          const curSlices = [
            { label: "INR", value: 68.5, color: "#f97316" },
            { label: "USD", value: 14.5, color: "#3b82f6" },
            { label: "AED", value: 11.1, color: "#eab308" },
            { label: "Other", value: 5.9, color: "#a855f7" },
          ];
          const total = 100;
          let cumAngle = -Math.PI / 2;
          const cx = 90, cy = 90, r = 75, ri = 40;
          const paths = curSlices.map(sl => {
            const angle = (sl.value / total) * 2 * Math.PI;
            const x1 = cx + r * Math.cos(cumAngle);
            const y1 = cy + r * Math.sin(cumAngle);
            const x2 = cx + r * Math.cos(cumAngle + angle);
            const y2 = cy + r * Math.sin(cumAngle + angle);
            const xi1 = cx + ri * Math.cos(cumAngle);
            const yi1 = cy + ri * Math.sin(cumAngle);
            const xi2 = cx + ri * Math.cos(cumAngle + angle);
            const yi2 = cy + ri * Math.sin(cumAngle + angle);
            const large = angle > Math.PI ? 1 : 0;
            const d = `M ${xi1} ${yi1} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${xi2} ${yi2} A ${ri} ${ri} 0 ${large} 0 ${xi1} ${yi1} Z`;
            cumAngle += angle;
            return { d, color: sl.color, label: sl.label, pct: sl.value };
          });
          return (
            <div className="flex items-center gap-4">
              <svg viewBox="0 0 180 180" className="w-40 h-40 flex-shrink-0">
                {paths.map((p, i) => (
                  <path key={i} d={p.d} fill={p.color} stroke="#111827" strokeWidth="1.5" opacity="0.9" />
                ))}
                <text x="90" y="86" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">Currency</text>
                <text x="90" y="100" textAnchor="middle" fill="#9ca3af" fontSize="9">Exposure</text>
              </svg>
              <div className="space-y-3">
                {paths.map((p, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: p.color }} />
                    <span className="text-white font-bold text-sm">{p.label}</span>
                    <span className="text-gray-300 text-sm">{p.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </div>
    </div>

  </div>
)}

        {/* PERFORMANCE TAB */}
        {activeTab === "performance" && (
          <div className="space-y-6">
            {/* Benchmark Comparison */}
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">Portfolio vs Benchmarks — FY 2024-25</h2>
              <div className="space-y-4">
                {[
                  { label: "Your Portfolio", return: BENCHMARK_DATA.portfolioReturn, color: "bg-teal-500", highlight: true },
                  { label: "NIFTY 50", return: BENCHMARK_DATA.nifty50Return, color: "bg-blue-500", highlight: false },
                  { label: "SENSEX", return: BENCHMARK_DATA.sensexReturn, color: "bg-indigo-500", highlight: false },
                  { label: "Fixed Deposit (avg)", return: BENCHMARK_DATA.fixedDepositReturn, color: "bg-gray-500", highlight: false },
                  { label: "Inflation (CPI)", return: BENCHMARK_DATA.inflationRate, color: "bg-red-500", highlight: false },
                ].map(item => (
                  <div key={item.label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className={item.highlight ? "text-white font-semibold" : "text-gray-300"}>{item.label}</span>
                      <div className="flex items-center gap-3">
                        {item.highlight && (
                          <span className="text-green-400 text-xs">
                            +{(item.return - BENCHMARK_DATA.nifty50Return).toFixed(1)}% vs NIFTY
                          </span>
                        )}
                        <span className={`font-bold text-sm ${item.highlight ? "text-teal-400" : "text-gray-300"}`}>
                          {item.return}%
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-3">
                      <div className={`h-3 rounded-full ${item.color} ${item.highlight ? "opacity-100" : "opacity-60"}`}
                        style={{ width: `${(item.return / 20) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Asset Class Performance */}
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">Performance by Asset Class</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { label: "Listed Equities", return: 18.5, value: PORTFOLIO_DATA.assets.equities, gain: 3510000 },
                  { label: "Fixed Income", return: 7.8, value: PORTFOLIO_DATA.assets.fixedIncome, gain: 3759600 },
                  { label: "Real Estate", return: 12.2, value: PORTFOLIO_DATA.assets.realEstate, gain: 7930000 },
                  { label: "Alternatives", return: 22.4, value: PORTFOLIO_DATA.assets.alternatives, gain: 3539200 },
                  { label: "Retirement", return: 8.1, value: PORTFOLIO_DATA.assets.retirement, gain: 486000 },
                  { label: "Cash", return: 6.5, value: PORTFOLIO_DATA.assets.cash, gain: 390000 },
                ].map(item => (
                  <div key={item.label} className="bg-gray-800 rounded-xl p-4">
                    <p className="text-gray-400 text-xs mb-1">{item.label}</p>
                    <p className={`text-2xl font-bold ${item.return > 10 ? "text-green-400" : item.return > 7 ? "text-yellow-400" : "text-gray-300"}`}>
                      {item.return}%
                    </p>
                    <p className="text-gray-500 text-xs mt-1">{fmtCr(item.value)} invested</p>
                    <p className="text-green-400 text-xs">+{fmtL(item.gain)} gain</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Monthly Performance Table */}
            <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
              <div className="p-4 border-b border-gray-800">
                <h2 className="font-semibold">Monthly Portfolio Returns</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-800">
                      <th className="text-left p-3 text-gray-400 font-medium">Month</th>
                      <th className="text-right p-3 text-gray-400 font-medium">Portfolio</th>
                      <th className="text-right p-3 text-gray-400 font-medium">NIFTY 50</th>
                      <th className="text-right p-3 text-gray-400 font-medium">Alpha</th>
                      <th className="text-right p-3 text-gray-400 font-medium">NW Change</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MONTHS.slice(0, 12).map((month, i) => {
                      const portReturn = (Math.random() * 4 - 1).toFixed(1);
                      const niftyReturn = (Math.random() * 3.5 - 0.8).toFixed(1);
                      const alpha = (parseFloat(portReturn) - parseFloat(niftyReturn)).toFixed(1);
                      const nwChange = NET_WORTH_HISTORY[i + 1] - NET_WORTH_HISTORY[i];
                      return (
                        <tr key={month} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                          <td className="p-3 text-gray-300">{month}</td>
                          <td className={`p-3 text-right font-medium ${parseFloat(portReturn) >= 0 ? "text-green-400" : "text-red-400"}`}>
                            {parseFloat(portReturn) >= 0 ? "+" : ""}{portReturn}%
                          </td>
                          <td className={`p-3 text-right ${parseFloat(niftyReturn) >= 0 ? "text-green-400" : "text-red-400"}`}>
                            {parseFloat(niftyReturn) >= 0 ? "+" : ""}{niftyReturn}%
                          </td>
                          <td className={`p-3 text-right font-medium ${parseFloat(alpha) >= 0 ? "text-teal-400" : "text-orange-400"}`}>
                            {parseFloat(alpha) >= 0 ? "+" : ""}{alpha}%
                          </td>
                          <td className={`p-3 text-right text-xs ${nwChange >= 0 ? "text-green-400" : "text-red-400"}`}>
                            {nwChange >= 0 ? "+" : ""}{fmtCr(nwChange)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}