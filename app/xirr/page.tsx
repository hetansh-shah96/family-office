"use client";
import { useState } from "react";
import Link from "next/link";

// ── XIRR Algorithm ──────────────────────────────────────────────────────────
// XIRR finds the rate r such that NPV of all cash flows = 0
// Uses Newton-Raphson iteration
function xirr(cashflows: { date: Date; amount: number }[], guess = 0.1): number | null {
  const MAX_ITER = 1000;
  const TOLERANCE = 1e-7;
  const DAYS_IN_YEAR = 365;

  const d0 = cashflows[0].date;

  let rate = guess;

  for (let i = 0; i < MAX_ITER; i++) {
    let fVal = 0;
    let fDeriv = 0;

    for (const cf of cashflows) {
      const t = (cf.date.getTime() - d0.getTime()) / (1000 * 60 * 60 * 24 * DAYS_IN_YEAR);
      const denom = Math.pow(1 + rate, t);
      fVal += cf.amount / denom;
      fDeriv -= (t * cf.amount) / (denom * (1 + rate));
    }

    if (Math.abs(fDeriv) < 1e-10) return null;

    const newRate = rate - fVal / fDeriv;

    if (Math.abs(newRate - rate) < TOLERANCE) {
      return newRate;
    }

    rate = newRate;
  }

  return null;
}

// ── CAGR ────────────────────────────────────────────────────────────────────
function cagr(startValue: number, endValue: number, years: number): number {
  if (years <= 0 || startValue <= 0) return 0;
  return (Math.pow(endValue / startValue, 1 / years) - 1) * 100;
}

// ── Absolute Return ──────────────────────────────────────────────────────────
function absoluteReturn(invested: number, current: number): number {
  if (invested <= 0) return 0;
  return ((current - invested) / invested) * 100;
}

// ── Days between dates ───────────────────────────────────────────────────────
function daysBetween(d1: Date, d2: Date): number {
  return Math.abs((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
}

// ── Types ────────────────────────────────────────────────────────────────────
interface CashFlow {
  id: number;
  date: string;
  amount: number;
  type: "investment" | "withdrawal" | "dividend" | "current_value";
  label: string;
}

interface Investment {
  id: number;
  name: string;
  type: string;
  entity: string;
  cashflows: CashFlow[];
}

const INVESTMENT_TYPES = [
  "Listed Equity", "Mutual Fund", "PMS", "AIF", "Private Equity",
  "Pre-IPO", "Real Estate", "Fixed Deposit", "Bond / NCD",
  "Startup / Angel", "Venture Capital", "Other",
];

const ENTITIES = [
  { id: "individual", name: "Rajesh Shah (Individual)" },
  { id: "huf", name: "Shah HUF" },
  { id: "pvtltd", name: "Shah Holdings Pvt Ltd" },
  { id: "trust", name: "Shah Family Trust" },
  { id: "llp", name: "Shah Real Estate LLP" },
];

// ── Sample investments with real cashflow patterns ───────────────────────────
const INITIAL_INVESTMENTS: Investment[] = [
  {
    id: 1,
    name: "Reliance Industries",
    type: "Listed Equity",
    entity: "individual",
    cashflows: [
      { id: 1, date: "2022-03-15", amount: -420000, type: "investment", label: "Buy 100 shares @ ₹4,200" },
      { id: 2, date: "2022-11-10", amount: -230000, type: "investment", label: "Buy 50 shares @ ₹4,600" },
      { id: 3, date: "2023-06-01", amount: 8500, type: "dividend", label: "Dividend FY23" },
      { id: 4, date: "2024-06-01", amount: 9000, type: "dividend", label: "Dividend FY24" },
      { id: 5, date: "2025-04-16", amount: 750000, type: "current_value", label: "Current value 150 shares @ ₹5,000" },
    ],
  },
  {
    id: 2,
    name: "HDFC Flexi Cap Fund",
    type: "Mutual Fund",
    entity: "individual",
    cashflows: [
      { id: 1, date: "2021-06-01", amount: -100000, type: "investment", label: "SIP start — ₹10,000/month" },
      { id: 2, date: "2021-07-01", amount: -10000, type: "investment", label: "SIP" },
      { id: 3, date: "2021-08-01", amount: -10000, type: "investment", label: "SIP" },
      { id: 4, date: "2021-09-01", amount: -10000, type: "investment", label: "SIP" },
      { id: 5, date: "2021-10-01", amount: -10000, type: "investment", label: "SIP" },
      { id: 6, date: "2021-11-01", amount: -10000, type: "investment", label: "SIP" },
      { id: 7, date: "2022-01-01", amount: -10000, type: "investment", label: "SIP" },
      { id: 8, date: "2022-06-01", amount: -50000, type: "investment", label: "Lumpsum top-up" },
      { id: 9, date: "2025-04-16", amount: 320000, type: "current_value", label: "Current NAV value" },
    ],
  },
  {
    id: 3,
    name: "Mumbai Commercial Property",
    type: "Real Estate",
    entity: "llp",
    cashflows: [
      { id: 1, date: "2018-04-20", amount: -8000000, type: "investment", label: "Property purchase" },
      { id: 2, date: "2018-10-01", amount: -500000, type: "investment", label: "Renovation & fit-out" },
      { id: 3, date: "2019-01-01", amount: 180000, type: "dividend", label: "Rental income Q1 FY19" },
      { id: 4, date: "2019-07-01", amount: 180000, type: "dividend", label: "Rental income Q1 FY20" },
      { id: 5, date: "2020-07-01", amount: 120000, type: "dividend", label: "Rental income FY21 (COVID impact)" },
      { id: 6, date: "2021-07-01", amount: 180000, type: "dividend", label: "Rental income FY22" },
      { id: 7, date: "2022-07-01", amount: 200000, type: "dividend", label: "Rental income FY23" },
      { id: 8, date: "2023-07-01", amount: 200000, type: "dividend", label: "Rental income FY24" },
      { id: 9, date: "2024-07-01", amount: 200000, type: "dividend", label: "Rental income FY25" },
      { id: 10, date: "2025-04-16", amount: 15000000, type: "current_value", label: "Current market value" },
    ],
  },
  {
    id: 4,
    name: "Tata Nexarc AIF Cat II",
    type: "AIF",
    entity: "pvtltd",
    cashflows: [
      { id: 1, date: "2022-07-01", amount: -2000000, type: "investment", label: "Capital call 1 (40%)" },
      { id: 2, date: "2023-01-15", amount: -1500000, type: "investment", label: "Capital call 2 (30%)" },
      { id: 3, date: "2023-08-01", amount: -1500000, type: "investment", label: "Capital call 3 (30%)" },
      { id: 4, date: "2024-03-01", amount: 800000, type: "withdrawal", label: "Partial distribution" },
      { id: 5, date: "2025-04-16", amount: 5200000, type: "current_value", label: "Current NAV" },
    ],
  },
  {
    id: 5,
    name: "HDFC Bank FD",
    type: "Fixed Deposit",
    entity: "individual",
    cashflows: [
      { id: 1, date: "2024-01-01", amount: -1000000, type: "investment", label: "FD opened @ 7.1% p.a." },
      { id: 2, date: "2025-04-16", amount: 1107500, type: "current_value", label: "Maturity value (15.5 months)" },
    ],
  },
  {
    id: 6,
    name: "MediSync HealthTech (Angel)",
    type: "Startup / Angel",
    entity: "pvtltd",
    cashflows: [
      { id: 1, date: "2023-06-01", amount: -2500000, type: "investment", label: "Seed round investment" },
      { id: 2, date: "2025-04-16", amount: 3750000, type: "current_value", label: "Current valuation (Series A mark-up)" },
    ],
  },
];

// ── Compute returns for an investment ────────────────────────────────────────
function computeReturns(inv: Investment) {
  const cfs = inv.cashflows.map(cf => ({
    date: new Date(cf.date),
    amount: cf.amount,
  }));

  if (cfs.length < 2) return null;

  const xirrVal = xirr(cfs);

  const totalInvested = inv.cashflows
    .filter(cf => cf.type === "investment")
    .reduce((s, cf) => s + Math.abs(cf.amount), 0);

  const totalWithdrawn = inv.cashflows
    .filter(cf => cf.type === "withdrawal" || cf.type === "dividend")
    .reduce((s, cf) => s + cf.amount, 0);

  const currentValue = inv.cashflows.find(cf => cf.type === "current_value")?.amount || 0;

  const totalReturn = currentValue + totalWithdrawn - totalInvested;
  const absReturn = absoluteReturn(totalInvested, currentValue + totalWithdrawn);

  const firstDate = new Date(inv.cashflows[0].date);
  const lastDate = new Date(inv.cashflows[inv.cashflows.length - 1].date);
  const years = daysBetween(firstDate, lastDate) / 365;

  const cagrVal = cagr(totalInvested, currentValue + totalWithdrawn, years);

  return {
    xirrVal,
    totalInvested,
    totalWithdrawn,
    currentValue,
    totalReturn,
    absReturn,
    cagrVal,
    years,
  };
}

export default function XIRRPage() {
  const [investments, setInvestments] = useState<Investment[]>(INITIAL_INVESTMENTS);
  const [selectedEntity, setSelectedEntity] = useState("all");
  const [activeTab, setActiveTab] = useState<"calculator" | "portfolio" | "compare" | "howto">("portfolio");
  const [selectedInvestment, setSelectedInvestment] = useState<Investment | null>(null);
  const [showAddInvestment, setShowAddInvestment] = useState(false);

  // Custom XIRR calculator state
  const [calcFlows, setCalcFlows] = useState<{ date: string; amount: string; label: string }[]>([
    { date: "2022-01-01", amount: "-500000", label: "Initial investment" },
    { date: "2023-06-01", amount: "-200000", label: "Additional investment" },
    { date: "2025-04-16", amount: "900000", label: "Current value" },
  ]);

  const [newInv, setNewInv] = useState({
    name: "", type: "Mutual Fund", entity: "individual",
  });

  const filteredInvestments = investments.filter(inv =>
    selectedEntity === "all" || inv.entity === selectedEntity
  );

  // Portfolio-level XIRR
  const allCashflows = filteredInvestments.flatMap(inv =>
    inv.cashflows.map(cf => ({
      date: new Date(cf.date),
      amount: cf.amount,
    }))
  ).sort((a, b) => a.date.getTime() - b.date.getTime());

  const portfolioXIRR = allCashflows.length >= 2 ? xirr(allCashflows) : null;

  const totalPortfolioInvested = filteredInvestments.reduce((s, inv) => {
    return s + inv.cashflows
      .filter(cf => cf.type === "investment")
      .reduce((ss, cf) => ss + Math.abs(cf.amount), 0);
  }, 0);

  const totalPortfolioValue = filteredInvestments.reduce((s, inv) => {
    const cv = inv.cashflows.find(cf => cf.type === "current_value")?.amount || 0;
    const divs = inv.cashflows
      .filter(cf => cf.type === "dividend" || cf.type === "withdrawal")
      .reduce((ss, cf) => ss + cf.amount, 0);
    return s + cv + divs;
  }, 0);

  const totalPortfolioGain = totalPortfolioValue - totalPortfolioInvested;

  // Custom calculator
  const calcCashflows = calcFlows
    .filter(f => f.date && f.amount)
    .map(f => ({ date: new Date(f.date), amount: parseFloat(f.amount) }));

  const calcXIRR = calcCashflows.length >= 2 ? xirr(calcCashflows) : null;
  const calcInvested = calcFlows.filter(f => parseFloat(f.amount) < 0).reduce((s, f) => s + Math.abs(parseFloat(f.amount) || 0), 0);
  const calcFinal = calcFlows.filter(f => parseFloat(f.amount) > 0).reduce((s, f) => s + (parseFloat(f.amount) || 0), 0);

  const fmt = (n: number) => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0,
  }).format(n);

  const fmtPct = (n: number | null) => n === null ? "N/A" : `${(n * 100).toFixed(2)}%`;

  const xirrColor = (val: number | null) => {
    if (val === null) return "text-gray-400";
    const pct = val * 100;
    if (pct >= 20) return "text-green-400";
    if (pct >= 12) return "text-teal-400";
    if (pct >= 7) return "text-yellow-400";
    return "text-red-400";
  };

  const xirrLabel = (val: number | null) => {
    if (val === null) return "—";
    const pct = val * 100;
    if (pct >= 25) return "Exceptional";
    if (pct >= 18) return "Excellent";
    if (pct >= 12) return "Good";
    if (pct >= 7) return "Average";
    return "Below Average";
  };

  const addCalcFlow = () => setCalcFlows([...calcFlows, { date: "", amount: "", label: "" }]);
  const removeCalcFlow = (idx: number) => setCalcFlows(calcFlows.filter((_, i) => i !== idx));
  const updateCalcFlow = (idx: number, field: string, value: string) => {
    const updated = [...calcFlows];
    updated[idx] = { ...updated[idx], [field]: value };
    setCalcFlows(updated);
  };

  const handleAddInvestment = () => {
    if (!newInv.name) return;
    setInvestments([...investments, {
      id: Date.now(),
      name: newInv.name,
      type: newInv.type,
      entity: newInv.entity,
      cashflows: [],
    }]);
    setShowAddInvestment(false);
  };

  const addCashflowToInvestment = (invId: number, cf: Omit<CashFlow, "id">) => {
    setInvestments(investments.map(inv =>
      inv.id === invId
        ? { ...inv, cashflows: [...inv.cashflows, { ...cf, id: Date.now() }] }
        : inv
    ));
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/" className="text-gray-500 text-sm hover:text-white mb-1 block">← Dashboard</Link>
            <h1 className="text-3xl font-bold">XIRR Calculator</h1>
            <p className="text-gray-400 text-sm">Extended Internal Rate of Return · The gold standard for investment returns</p>
          </div>
        </div>

        {/* Entity Selector */}
        <div className="flex items-center gap-2 mb-6">
          <span className="text-gray-400 text-sm">Entity:</span>
          <select
            className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-teal-500"
            value={selectedEntity}
            onChange={e => setSelectedEntity(e.target.value)}>
            <option value="all">All Entities</option>
            {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>

        {/* Portfolio XIRR Hero */}
        <div className="bg-gradient-to-r from-teal-900/40 to-gray-900 rounded-2xl p-6 border border-teal-800/40 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="md:col-span-1">
              <p className="text-gray-400 text-sm mb-1">Portfolio XIRR</p>
              <p className={`text-5xl font-bold ${xirrColor(portfolioXIRR)}`}>
                {fmtPct(portfolioXIRR)}
              </p>
              <p className={`text-sm mt-1 font-medium ${xirrColor(portfolioXIRR)}`}>
                {xirrLabel(portfolioXIRR)}
              </p>
              <p className="text-gray-500 text-xs mt-1">Annualised return across all cashflows</p>
            </div>
            <div className="bg-gray-800/50 rounded-xl p-4">
              <p className="text-gray-400 text-xs mb-1">Total Invested</p>
              <p className="text-2xl font-bold text-white">{fmt(totalPortfolioInvested)}</p>
              <p className="text-gray-500 text-xs mt-1">All capital deployed</p>
            </div>
            <div className="bg-gray-800/50 rounded-xl p-4">
              <p className="text-gray-400 text-xs mb-1">Current Value + Distributions</p>
              <p className="text-2xl font-bold text-green-400">{fmt(totalPortfolioValue)}</p>
              <p className="text-gray-500 text-xs mt-1">Mark-to-market + received</p>
            </div>
            <div className={`rounded-xl p-4 ${totalPortfolioGain >= 0 ? "bg-green-900/20" : "bg-red-900/20"}`}>
              <p className="text-gray-400 text-xs mb-1">Total Gain / (Loss)</p>
              <p className={`text-2xl font-bold ${totalPortfolioGain >= 0 ? "text-green-400" : "text-red-400"}`}>
                {totalPortfolioGain >= 0 ? "+" : ""}{fmt(totalPortfolioGain)}
              </p>
              <p className="text-gray-500 text-xs mt-1">
                {((totalPortfolioGain / totalPortfolioInvested) * 100).toFixed(1)}% absolute return
              </p>
            </div>
          </div>
        </div>

        {/* Benchmark comparison */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 mb-6">
          <p className="text-gray-400 text-sm font-medium mb-3">How does your XIRR compare?</p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { label: "Your Portfolio", val: portfolioXIRR ? portfolioXIRR * 100 : 0, highlight: true },
              { label: "NIFTY 50 (10yr avg)", val: 13.5, highlight: false },
              { label: "Fixed Deposit", val: 7.1, highlight: false },
              { label: "Inflation (CPI)", val: 5.2, highlight: false },
              { label: "Savings Account", val: 3.5, highlight: false },
            ].map(item => (
              <div key={item.label}
                className={`rounded-xl p-3 text-center ${item.highlight ? "bg-teal-900/30 border border-teal-700" : "bg-gray-800"}`}>
                <p className={`text-xl font-bold ${item.highlight ? xirrColor(portfolioXIRR) : item.val >= 12 ? "text-green-400" : item.val >= 7 ? "text-yellow-400" : "text-gray-300"}`}>
                  {item.val.toFixed(1)}%
                </p>
                <p className="text-gray-400 text-xs mt-1">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {[
            { key: "portfolio", label: "📊 Portfolio XIRR" },
            { key: "calculator", label: "🧮 Custom Calculator" },
            { key: "compare", label: "⚖️ Compare Investments" },
            { key: "howto", label: "📖 How XIRR Works" },
          ].map(tab => (
            <button key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.key
                  ? "bg-teal-500 text-white"
                  : "bg-gray-900 text-gray-400 hover:text-white border border-gray-800"
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── PORTFOLIO XIRR TAB ──────────────────────────────────────────── */}
        {activeTab === "portfolio" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-semibold">Investment-wise XIRR</h2>
              <button
                onClick={() => setShowAddInvestment(!showAddInvestment)}
                className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
                + Add Investment
              </button>
            </div>

            {showAddInvestment && (
              <div className="bg-gray-900 rounded-2xl border border-gray-700 p-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-gray-400 text-xs block mb-1">Investment Name *</label>
                    <input
                      className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-teal-500"
                      placeholder="e.g. Axis Bluechip Fund"
                      value={newInv.name}
                      onChange={e => setNewInv({ ...newInv, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-gray-400 text-xs block mb-1">Type</label>
                    <select
                      className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-teal-500"
                      value={newInv.type}
                      onChange={e => setNewInv({ ...newInv, type: e.target.value })}>
                      {INVESTMENT_TYPES.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-gray-400 text-xs block mb-1">Entity</label>
                    <select
                      className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-teal-500"
                      value={newInv.entity}
                      onChange={e => setNewInv({ ...newInv, entity: e.target.value })}>
                      {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="flex gap-3 mt-3">
                  <button onClick={handleAddInvestment}
                    className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-lg text-sm">Add</button>
                  <button onClick={() => setShowAddInvestment(false)}
                    className="bg-gray-700 text-white px-4 py-2 rounded-lg text-sm">Cancel</button>
                </div>
              </div>
            )}

            {filteredInvestments.map(inv => {
              const r = computeReturns(inv);
              const isSelected = selectedInvestment?.id === inv.id;
              return (
                <div key={inv.id}
                  className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
                  <div
                    className="p-5 cursor-pointer hover:bg-gray-800/30 transition-colors"
                    onClick={() => setSelectedInvestment(isSelected ? null : inv)}>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold">{inv.name}</p>
                          <span className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded">{inv.type}</span>
                          <span className="text-xs bg-gray-800 text-gray-500 px-2 py-0.5 rounded">
                            {ENTITIES.find(e => e.id === inv.entity)?.name}
                          </span>
                        </div>
                        <p className="text-gray-500 text-xs mt-1">{inv.cashflows.length} cashflows · Click to expand</p>
                      </div>
                      {r && (
                        <div className="text-right">
                          <div className="flex items-center gap-6">
                            <div className="text-center">
                              <p className="text-gray-500 text-xs">XIRR</p>
                              <p className={`text-2xl font-bold ${xirrColor(r.xirrVal)}`}>
                                {fmtPct(r.xirrVal)}
                              </p>
                              <p className={`text-xs ${xirrColor(r.xirrVal)}`}>{xirrLabel(r.xirrVal)}</p>
                            </div>
                            <div className="text-center">
                              <p className="text-gray-500 text-xs">CAGR</p>
                              <p className="text-lg font-bold text-blue-400">{r.cagrVal.toFixed(2)}%</p>
                            </div>
                            <div className="text-center">
                              <p className="text-gray-500 text-xs">Abs. Return</p>
                              <p className={`text-lg font-bold ${r.absReturn >= 0 ? "text-green-400" : "text-red-400"}`}>
                                {r.absReturn.toFixed(1)}%
                              </p>
                            </div>
                            <div className="text-center">
                              <p className="text-gray-500 text-xs">Gain/Loss</p>
                              <p className={`text-lg font-bold ${r.totalReturn >= 0 ? "text-green-400" : "text-red-400"}`}>
                                {r.totalReturn >= 0 ? "+" : ""}{fmt(r.totalReturn)}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {r && (
                      <div className="grid grid-cols-4 gap-3 mt-3">
                        <div className="bg-gray-800/50 rounded-lg p-2 text-center">
                          <p className="text-gray-500 text-xs">Invested</p>
                          <p className="text-white text-sm font-medium">{fmt(r.totalInvested)}</p>
                        </div>
                        <div className="bg-gray-800/50 rounded-lg p-2 text-center">
                          <p className="text-gray-500 text-xs">Current Value</p>
                          <p className="text-green-400 text-sm font-medium">{fmt(r.currentValue)}</p>
                        </div>
                        <div className="bg-gray-800/50 rounded-lg p-2 text-center">
                          <p className="text-gray-500 text-xs">Distributions</p>
                          <p className="text-blue-400 text-sm font-medium">{fmt(r.totalWithdrawn)}</p>
                        </div>
                        <div className="bg-gray-800/50 rounded-lg p-2 text-center">
                          <p className="text-gray-500 text-xs">Holding Period</p>
                          <p className="text-gray-300 text-sm font-medium">{r.years.toFixed(1)} years</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Expanded cashflow detail */}
                  {isSelected && (
                    <div className="border-t border-gray-800 p-5 bg-gray-800/20">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-medium text-sm">Cashflow Timeline</h3>
                        <button
                          onClick={() => {
                            const today = new Date().toISOString().split("T")[0];
                            addCashflowToInvestment(inv.id, {
                              date: today, amount: 0,
                              type: "investment", label: "New cashflow",
                            });
                          }}
                          className="text-xs text-teal-400 hover:text-teal-300">
                          + Add Cashflow
                        </button>
                      </div>
                      <div className="space-y-2">
                        {inv.cashflows.map((cf, idx) => {
                          const isOut = cf.amount < 0;
                          const isCurrent = cf.type === "current_value";
                          return (
                            <div key={cf.id} className="flex items-center gap-4">
                              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                                isCurrent ? "bg-teal-400" :
                                isOut ? "bg-red-400" : "bg-green-400"
                              }`} />
                              <span className="text-gray-500 text-xs w-24 flex-shrink-0">{cf.date}</span>
                              <span className="text-gray-300 text-sm flex-1">{cf.label}</span>
                              <span className={`text-sm font-medium flex-shrink-0 ${
                                isCurrent ? "text-teal-400" :
                                isOut ? "text-red-400" : "text-green-400"
                              }`}>
                                {isOut ? "" : "+"}{fmt(cf.amount)}
                              </span>
                              <span className={`text-xs px-2 py-0.5 rounded flex-shrink-0 ${
                                cf.type === "investment" ? "bg-red-900/30 text-red-400" :
                                cf.type === "current_value" ? "bg-teal-900/30 text-teal-400" :
                                cf.type === "dividend" ? "bg-blue-900/30 text-blue-400" :
                                "bg-green-900/30 text-green-400"
                              }`}>
                                {cf.type.replace("_", " ")}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {/* XIRR explanation for this investment */}
                      {computeReturns(inv) && (
                        <div className="mt-4 bg-gray-900 rounded-xl p-4">
                          <p className="text-gray-400 text-xs font-medium mb-2">Return Metrics Explained</p>
                          <div className="grid grid-cols-3 gap-4 text-sm">
                            <div>
                              <p className="text-gray-500 text-xs">XIRR</p>
                              <p className="text-gray-300 text-xs mt-0.5">Accounts for timing of each cashflow. Most accurate for SIPs and irregular investments.</p>
                            </div>
                            <div>
                              <p className="text-gray-500 text-xs">CAGR</p>
                              <p className="text-gray-300 text-xs mt-0.5">Compound Annual Growth Rate. Assumes one lumpsum investment at start — ignores timing.</p>
                            </div>
                            <div>
                              <p className="text-gray-500 text-xs">Absolute Return</p>
                              <p className="text-gray-300 text-xs mt-0.5">Total % gain without annualisation. Good for comparing magnitude, not rate.</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ── CUSTOM CALCULATOR TAB ───────────────────────────────────────── */}
        {activeTab === "calculator" && (
          <div className="space-y-6">
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-2">Custom XIRR Calculator</h2>
              <p className="text-gray-400 text-sm mb-4">
                Enter your own cashflows. Use <span className="text-red-400 font-medium">negative values for investments</span> (money going out)
                and <span className="text-green-400 font-medium">positive values for returns</span> (money coming in or current value).
              </p>

              <div className="bg-gray-800 rounded-xl p-4 mb-4">
                <div className="grid grid-cols-12 text-xs text-gray-500 font-medium mb-3">
                  <div className="col-span-3">Date</div>
                  <div className="col-span-4">Amount (₹)</div>
                  <div className="col-span-4">Label</div>
                  <div className="col-span-1"></div>
                </div>
                {calcFlows.map((flow, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 mb-2">
                    <div className="col-span-3">
                      <input
                        type="date"
                        className="w-full bg-gray-700 rounded px-2 py-1.5 text-white text-xs border border-gray-600 focus:outline-none focus:border-teal-500"
                        value={flow.date}
                        onChange={e => updateCalcFlow(idx, "date", e.target.value)} />
                    </div>
                    <div className="col-span-4">
                      <input
                        type="number"
                        className={`w-full bg-gray-700 rounded px-2 py-1.5 text-xs border border-gray-600 focus:outline-none focus:border-teal-500 ${
                          parseFloat(flow.amount) < 0 ? "text-red-400" : "text-green-400"
                        }`}
                        placeholder="-500000"
                        value={flow.amount}
                        onChange={e => updateCalcFlow(idx, "amount", e.target.value)} />
                    </div>
                    <div className="col-span-4">
                      <input
                        className="w-full bg-gray-700 rounded px-2 py-1.5 text-white text-xs border border-gray-600 focus:outline-none focus:border-teal-500"
                        placeholder="Label"
                        value={flow.label}
                        onChange={e => updateCalcFlow(idx, "label", e.target.value)} />
                    </div>
                    <div className="col-span-1 flex items-center">
                      <button onClick={() => removeCalcFlow(idx)}
                        className="text-gray-500 hover:text-red-400 text-xs">✕</button>
                    </div>
                  </div>
                ))}
                <button onClick={addCalcFlow}
                  className="text-teal-400 hover:text-teal-300 text-xs mt-2">+ Add Row</button>
              </div>

              {/* Result */}
              <div className={`rounded-2xl p-6 ${
                calcXIRR === null ? "bg-gray-800 border border-gray-700" :
                calcXIRR >= 0 ? "bg-teal-900/20 border border-teal-800/50" :
                "bg-red-900/20 border border-red-800/50"
              }`}>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div>
                    <p className="text-gray-400 text-sm mb-1">XIRR</p>
                    <p className={`text-4xl font-bold ${xirrColor(calcXIRR)}`}>
                      {calcXIRR !== null ? `${(calcXIRR * 100).toFixed(2)}%` : "—"}
                    </p>
                    <p className={`text-sm mt-1 ${xirrColor(calcXIRR)}`}>{xirrLabel(calcXIRR)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Total Invested</p>
                    <p className="text-2xl font-bold text-white">{fmt(calcInvested)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Total Returns</p>
                    <p className="text-2xl font-bold text-green-400">{fmt(calcFinal)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Net Gain</p>
                    <p className={`text-2xl font-bold ${calcFinal - calcInvested >= 0 ? "text-green-400" : "text-red-400"}`}>
                      {calcFinal - calcInvested >= 0 ? "+" : ""}{fmt(calcFinal - calcInvested)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick XIRR scenarios */}
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">Quick Scenario Examples</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    name: "SIP for 3 years",
                    desc: "₹10,000/month for 36 months, current value ₹4.8L",
                    flows: [
                      ...Array.from({ length: 36 }, (_, i) => ({
                        date: new Date(2022, i, 1).toISOString().split("T")[0],
                        amount: -10000,
                      })),
                      { date: "2025-01-01", amount: 480000 },
                    ],
                  },
                  {
                    name: "Lumpsum + top-up",
                    desc: "₹5L initial, ₹2L top-up after 1yr, current ₹9.5L after 3yr",
                    flows: [
                      { date: "2022-01-01", amount: -500000 },
                      { date: "2023-01-01", amount: -200000 },
                      { date: "2025-01-01", amount: 950000 },
                    ],
                  },
                  {
                    name: "PE with capital calls",
                    desc: "3 capital calls over 18 months, partial return, current NAV",
                    flows: [
                      { date: "2022-07-01", amount: -2000000 },
                      { date: "2023-01-01", amount: -1500000 },
                      { date: "2023-07-01", amount: -1500000 },
                      { date: "2024-03-01", amount: 800000 },
                      { date: "2025-04-16", amount: 5200000 },
                    ],
                  },
                ].map(scenario => {
                  const cfs = scenario.flows.map(f => ({ date: new Date(f.date), amount: f.amount }));
                  const result = xirr(cfs);
                  return (
                    <div key={scenario.name}
                      className="bg-gray-800 rounded-xl p-4 cursor-pointer hover:bg-gray-700/50 transition-colors"
                      onClick={() => setCalcFlows(scenario.flows.map((f, i) => ({
                        date: f.date,
                        amount: String(f.amount),
                        label: `Cashflow ${i + 1}`,
                      })))}>
                      <p className="font-medium text-sm">{scenario.name}</p>
                      <p className="text-gray-400 text-xs mt-1 mb-3">{scenario.desc}</p>
                      <p className={`text-2xl font-bold ${xirrColor(result)}`}>
                        {fmtPct(result)}
                      </p>
                      <p className="text-gray-500 text-xs mt-1">Click to load this scenario</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── COMPARE TAB ─────────────────────────────────────────────────── */}
        {activeTab === "compare" && (
          <div className="space-y-6">
            <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
              <div className="p-4 border-b border-gray-800">
                <h2 className="font-semibold">All Investments — Ranked by XIRR</h2>
              </div>
              <div className="p-4">
                {filteredInvestments
                  .map(inv => ({ inv, r: computeReturns(inv) }))
                  .filter(({ r }) => r !== null && r.xirrVal !== null)
                  .sort((a, b) => (b.r!.xirrVal! - a.r!.xirrVal!))
                  .map(({ inv, r }, rank) => (
                    <div key={inv.id} className="flex items-center gap-4 py-3 border-b border-gray-800 last:border-0">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                        rank === 0 ? "bg-yellow-500 text-black" :
                        rank === 1 ? "bg-gray-400 text-black" :
                        rank === 2 ? "bg-orange-700 text-white" :
                        "bg-gray-800 text-gray-400"
                      }`}>
                        {rank + 1}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{inv.name}</p>
                        <p className="text-gray-500 text-xs">{inv.type} · {r!.years.toFixed(1)}yr holding</p>
                      </div>
                      <div className="flex items-center gap-8 text-right">
                        <div>
                          <p className="text-gray-500 text-xs">Invested</p>
                          <p className="text-white text-sm">{fmt(r!.totalInvested)}</p>
                        </div>
                        <div>
                          <p className="text-gray-500 text-xs">Current</p>
                          <p className="text-green-400 text-sm">{fmt(r!.currentValue)}</p>
                        </div>
                        <div>
                          <p className="text-gray-500 text-xs">CAGR</p>
                          <p className="text-blue-400 text-sm font-medium">{r!.cagrVal.toFixed(1)}%</p>
                        </div>
                        <div className="w-20 text-right">
                          <p className="text-gray-500 text-xs">XIRR</p>
                          <p className={`text-xl font-bold ${xirrColor(r!.xirrVal)}`}>
                            {fmtPct(r!.xirrVal)}
                          </p>
                        </div>
                        <div className="w-24">
                          <div className="w-full bg-gray-800 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${r!.xirrVal! >= 0.2 ? "bg-green-500" : r!.xirrVal! >= 0.12 ? "bg-teal-500" : r!.xirrVal! >= 0.07 ? "bg-yellow-500" : "bg-red-500"}`}
                              style={{ width: `${Math.min(Math.max(r!.xirrVal! * 100 * 2, 0), 100)}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* XIRR vs CAGR vs Absolute comparison table */}
            <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
              <div className="p-4 border-b border-gray-800">
                <h2 className="font-semibold">XIRR vs CAGR vs Absolute Return — Why They Differ</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-800">
                      <th className="text-left p-3 text-gray-400 font-medium">Investment</th>
                      <th className="text-right p-3 text-gray-400 font-medium">XIRR</th>
                      <th className="text-right p-3 text-gray-400 font-medium">CAGR</th>
                      <th className="text-right p-3 text-gray-400 font-medium">Absolute</th>
                      <th className="text-right p-3 text-gray-400 font-medium">Difference</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInvestments.map(inv => {
                      const r = computeReturns(inv);
                      if (!r || r.xirrVal === null) return null;
                      const diff = r.xirrVal * 100 - r.cagrVal;
                      return (
                        <tr key={inv.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                          <td className="p-3 text-gray-300">{inv.name}</td>
                          <td className={`p-3 text-right font-bold ${xirrColor(r.xirrVal)}`}>
                            {fmtPct(r.xirrVal)}
                          </td>
                          <td className="p-3 text-right text-blue-400">{r.cagrVal.toFixed(2)}%</td>
                          <td className="p-3 text-right text-gray-300">{r.absReturn.toFixed(1)}%</td>
                          <td className={`p-3 text-right text-xs font-medium ${Math.abs(diff) > 2 ? "text-orange-400" : "text-gray-500"}`}>
                            {diff > 0 ? "+" : ""}{diff.toFixed(1)}%
                            {Math.abs(diff) > 2 && <span className="ml-1">⚠️</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="p-4 bg-gray-800/30">
                <p className="text-gray-400 text-xs">
                  ⚠️ Large XIRR vs CAGR difference indicates the timing of cashflows significantly impacts returns.
                  This is most common with SIPs, AIF capital calls, and irregular investments.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── HOW TO TAB ──────────────────────────────────────────────────── */}
        {activeTab === "howto" && (
          <div className="space-y-4">
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">What is XIRR and Why is it the Gold Standard?</h2>
              <div className="space-y-4 text-gray-300 text-sm leading-relaxed">
                <p>
                  <span className="text-white font-semibold">XIRR (Extended Internal Rate of Return)</span> is the annualised rate of return that accounts for the exact timing of every cashflow — investments made, dividends received, and the current value of your holding.
                </p>
                <div className="bg-gray-800 rounded-xl p-4">
                  <p className="text-white font-medium mb-2">Why CAGR and Absolute Return are misleading:</p>
                  <p className="text-gray-400 text-xs mb-2">
                    If you invest ₹10,000/month for 3 years via SIP and your portfolio is worth ₹4.8L, CAGR treats it as if you invested all ₹3.6L on day 1 — which is wrong. XIRR correctly accounts for the fact that later investments had less time to grow.
                  </p>
                  <p className="text-yellow-400 text-xs font-medium">
                    Result: SIP CAGR might show 15% but XIRR shows 22% — because early instalments compounded longer.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  {[
                    { metric: "XIRR", use: "SIPs, AIFs, PE, any irregular cashflow", pro: "Most accurate, accounts for timing", con: "Requires exact cashflow dates" },
                    { metric: "CAGR", use: "Single lumpsum investments", pro: "Simple, widely understood", con: "Misleading for multi-period investments" },
                    { metric: "Absolute Return", use: "Quick comparison of magnitude", pro: "Simplest calculation", con: "Not annualised, time-blind" },
                  ].map(m => (
                    <div key={m.metric} className="bg-gray-800 rounded-xl p-4">
                      <p className="text-white font-bold text-lg mb-2">{m.metric}</p>
                      <p className="text-gray-400 text-xs mb-1"><span className="text-gray-300">Best for:</span> {m.use}</p>
                      <p className="text-green-400 text-xs mb-1">✓ {m.pro}</p>
                      <p className="text-red-400 text-xs">✗ {m.con}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">XIRR Benchmarks for Indian Investors</h2>
              <div className="space-y-3">
                {[
                  { range: "Below 7%", label: "Below Inflation", desc: "You are losing real wealth. FD or liquid funds do better.", color: "text-red-400", bg: "bg-red-900/20" },
                  { range: "7% – 10%", label: "Inflation-level", desc: "Breaking even in real terms. FDs, debt funds, safe assets.", color: "text-orange-400", bg: "bg-orange-900/20" },
                  { range: "10% – 15%", label: "Average Equity", desc: "In line with NIFTY 50 long-term average. Decent performance.", color: "text-yellow-400", bg: "bg-yellow-900/20" },
                  { range: "15% – 20%", label: "Good Performance", desc: "Outperforming the index. Active management adding value.", color: "text-teal-400", bg: "bg-teal-900/20" },
                  { range: "20% – 30%", label: "Excellent", desc: "Top-quartile performance. PE, VC, or great stock selection.", color: "text-green-400", bg: "bg-green-900/20" },
                  { range: "Above 30%", label: "Exceptional", desc: "World-class returns. Sustainable only with concentrated bets.", color: "text-green-300", bg: "bg-green-900/30" },
                ].map(b => (
                  <div key={b.range} className={`flex items-start gap-4 rounded-xl p-3 ${b.bg}`}>
                    <div className="w-32 flex-shrink-0">
                      <p className={`font-bold ${b.color}`}>{b.range}</p>
                      <p className={`text-xs ${b.color}`}>{b.label}</p>
                    </div>
                    <p className="text-gray-300 text-sm">{b.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}