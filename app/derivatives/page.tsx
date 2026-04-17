"use client";
import { useState } from "react";
import Link from "next/link";

const ENTITIES = [
  { id: "individual", name: "Rajesh Shah (Individual)" },
  { id: "huf", name: "Shah HUF" },
  { id: "pvtltd", name: "Shah Holdings Pvt Ltd" },
  { id: "trust", name: "Shah Family Trust" },
  { id: "llp", name: "Shah Real Estate LLP" },
];

type DerivativeType = "equity_future" | "equity_option" | "commodity_future" | "commodity_option" | "currency_future" | "currency_option" | "interest_rate";
type OptionType = "call" | "put";
type PositionType = "long" | "short";
type ExpiryMonth = string;

interface DerivativePosition {
  id: number;
  name: string;
  underlying: string;
  type: DerivativeType;
  entity: string;
  exchange: string;
  positionType: PositionType;
  // Common fields
  expiryDate: string;
  lotSize: number;
  lots: number;
  // Futures specific
  futurePrice?: number;
  currentFuturePrice?: number;
  // Options specific
  optionType?: OptionType;
  strikePrice?: number;
  premium?: number;
  currentPremium?: number;
  impliedVolatility?: number;
  // Greeks
  delta?: number;
  gamma?: number;
  theta?: number;
  vega?: number;
  // Margins
  initialMargin: number;
  maintainanceMargin: number;
  currentMargin: number;
  // P&L
  unrealisedPnL: number;
  realisedPnL: number;
  // Commodity specific
  commodity?: string;
  deliveryUnit?: string;
  // Currency specific
  currencyPair?: string;
  // Notes
  strategy?: string;
  notes?: string;
}

const EQUITY_UNDERLYINGS = [
  "NIFTY 50", "BANKNIFTY", "FINNIFTY", "MIDCPNIFTY",
  "RELIANCE", "HDFCBANK", "INFY", "TCS", "ICICIBANK",
  "BHARTIARTL", "SBIN", "BAJFINANCE", "WIPRO", "TATAMOTORS",
  "ADANIENT", "ONGC", "MARUTI", "NTPC", "TITAN", "ITC",
];

const COMMODITIES = [
  "Gold (MCX)", "Silver (MCX)", "Crude Oil (MCX)", "Natural Gas (MCX)",
  "Copper (MCX)", "Aluminium (MCX)", "Zinc (MCX)", "Lead (MCX)",
  "Nickel (MCX)", "Cotton (NCDEX)", "Soybean (NCDEX)",
  "Wheat (NCDEX)", "Chana (NCDEX)", "Turmeric (NCDEX)",
];

const CURRENCY_PAIRS = [
  "USD/INR", "EUR/INR", "GBP/INR", "JPY/INR",
  "USD/INR (NSE)", "EUR/USD (NSE)",
];

const STRATEGIES = [
  "Directional Bet", "Hedging Portfolio", "Covered Call",
  "Protective Put", "Bull Call Spread", "Bear Put Spread",
  "Iron Condor", "Straddle", "Strangle", "Calendar Spread",
  "Arbitrage", "Pairs Trade", "Delta Neutral", "Other",
];

const INITIAL_POSITIONS: DerivativePosition[] = [
  // Equity Futures
  {
    id: 1, name: "NIFTY 50 Jun Futures", underlying: "NIFTY 50",
    type: "equity_future", entity: "individual", exchange: "NSE",
    positionType: "long", expiryDate: "2025-06-26",
    lotSize: 75, lots: 2,
    futurePrice: 22450, currentFuturePrice: 22680,
    initialMargin: 120000, maintainanceMargin: 96000, currentMargin: 125000,
    unrealisedPnL: 34500, realisedPnL: 0,
    strategy: "Directional Bet",
    notes: "Bullish on NIFTY for June expiry. Target 23,200.",
    delta: 1, gamma: 0, theta: 0, vega: 0,
  },
  {
    id: 2, name: "RELIANCE May Futures", underlying: "RELIANCE",
    type: "equity_future", entity: "pvtltd", exchange: "NSE",
    positionType: "short", expiryDate: "2025-05-29",
    lotSize: 250, lots: 1,
    futurePrice: 5050, currentFuturePrice: 4980,
    initialMargin: 85000, maintainanceMargin: 68000, currentMargin: 88000,
    unrealisedPnL: 17500, realisedPnL: 0,
    strategy: "Hedging Portfolio",
    notes: "Short futures to hedge long equity position in Reliance.",
    delta: -1, gamma: 0, theta: 0, vega: 0,
  },
  // Equity Options
  {
    id: 3, name: "NIFTY 22500 CE Jun", underlying: "NIFTY 50",
    type: "equity_option", entity: "individual", exchange: "NSE",
    positionType: "long", expiryDate: "2025-06-26",
    lotSize: 75, lots: 3,
    optionType: "call", strikePrice: 22500,
    premium: 285, currentPremium: 412,
    impliedVolatility: 14.2,
    initialMargin: 64125, maintainanceMargin: 51300, currentMargin: 64125,
    unrealisedPnL: 28575, realisedPnL: 0,
    strategy: "Bull Call Spread",
    notes: "Long call, expecting NIFTY to move above 22,800 before June expiry.",
    delta: 0.58, gamma: 0.0008, theta: -12.4, vega: 18.6,
  },
  {
    id: 4, name: "HDFCBANK 1700 PE May", underlying: "HDFCBANK",
    type: "equity_option", entity: "individual", exchange: "NSE",
    positionType: "long", expiryDate: "2025-05-29",
    lotSize: 550, lots: 1,
    optionType: "put", strikePrice: 1700,
    premium: 28, currentPremium: 18,
    impliedVolatility: 18.5,
    initialMargin: 15400, maintainanceMargin: 12320, currentMargin: 15400,
    unrealisedPnL: -5500, realisedPnL: 0,
    strategy: "Protective Put",
    notes: "Put protection on HDFC Bank holding. Downside hedge.",
    delta: -0.32, gamma: 0.0012, theta: -8.2, vega: 12.1,
  },
  // Commodity Futures
  {
    id: 5, name: "Gold MCX Jun Futures", underlying: "Gold (MCX)",
    type: "commodity_future", entity: "huf", exchange: "MCX",
    positionType: "long", expiryDate: "2025-06-05",
    lotSize: 100, lots: 1, // 100 grams per lot
    futurePrice: 72500, currentFuturePrice: 73800,
    initialMargin: 50000, maintainanceMargin: 40000, currentMargin: 53000,
    unrealisedPnL: 13000, realisedPnL: 0,
    commodity: "Gold", deliveryUnit: "100 grams per lot",
    strategy: "Directional Bet",
    notes: "Bullish on gold. FII buying and geopolitical tensions supportive.",
  },
  {
    id: 6, name: "Crude Oil MCX May Futures", underlying: "Crude Oil (MCX)",
    type: "commodity_future", entity: "pvtltd", exchange: "MCX",
    positionType: "short", expiryDate: "2025-05-19",
    lotSize: 100, lots: 2, // 100 barrels
    futurePrice: 6800, currentFuturePrice: 6650,
    initialMargin: 90000, maintainanceMargin: 72000, currentMargin: 95000,
    unrealisedPnL: 30000, realisedPnL: 0,
    commodity: "Crude Oil", deliveryUnit: "100 barrels per lot",
    strategy: "Directional Bet",
    notes: "Short crude on OPEC supply increase expectations.",
  },
  // Currency Futures
  {
    id: 7, name: "USD/INR Jun Futures", underlying: "USD/INR",
    type: "currency_future", entity: "individual", exchange: "NSE",
    positionType: "long", expiryDate: "2025-06-27",
    lotSize: 1000, lots: 5, // $1,000 per lot
    futurePrice: 83.45, currentFuturePrice: 83.72,
    initialMargin: 25000, maintainanceMargin: 20000, currentMargin: 26000,
    unrealisedPnL: 13500, realisedPnL: 0,
    currencyPair: "USD/INR",
    strategy: "Hedging Portfolio",
    notes: "Hedging USD LRS exposure. Long USD/INR as INR depreciation hedge.",
  },
  {
    id: 8, name: "EUR/INR May Futures", underlying: "EUR/INR",
    type: "currency_future", entity: "individual", exchange: "NSE",
    positionType: "short", expiryDate: "2025-05-27",
    lotSize: 1000, lots: 2,
    futurePrice: 90.25, currentFuturePrice: 89.80,
    initialMargin: 15000, maintainanceMargin: 12000, currentMargin: 15500,
    unrealisedPnL: 9000, realisedPnL: 0,
    currencyPair: "EUR/INR",
    strategy: "Directional Bet",
    notes: "Short EUR/INR — bearish on Euro vs INR near term.",
  },
];

function getTypeLabel(type: DerivativeType): string {
  const labels: Record<DerivativeType, string> = {
    equity_future: "Equity Future",
    equity_option: "Equity Option",
    commodity_future: "Commodity Future",
    commodity_option: "Commodity Option",
    currency_future: "Currency Future",
    currency_option: "Currency Option",
    interest_rate: "Interest Rate",
  };
  return labels[type];
}

function getTypeIcon(type: DerivativeType): string {
  if (type.includes("equity")) return "📈";
  if (type.includes("commodity")) return "🥇";
  if (type.includes("currency")) return "💱";
  return "📊";
}

function getTypeColor(type: DerivativeType): string {
  if (type.includes("equity")) return "text-blue-400 bg-blue-400/10";
  if (type.includes("commodity")) return "text-yellow-400 bg-yellow-400/10";
  if (type.includes("currency")) return "text-green-400 bg-green-400/10";
  return "text-purple-400 bg-purple-400/10";
}

export default function DerivativesPage() {
  const [positions, setPositions] = useState<DerivativePosition[]>(INITIAL_POSITIONS);
  const [selectedEntity, setSelectedEntity] = useState("all");
  const [activeTab, setActiveTab] = useState<"positions" | "add" | "analytics" | "education">("positions");
  const [filterType, setFilterType] = useState<DerivativeType | "all">("all");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: "", underlying: "NIFTY 50", type: "equity_future" as DerivativeType,
    entity: "individual", exchange: "NSE", positionType: "long" as PositionType,
    expiryDate: "", lotSize: "", lots: "",
    futurePrice: "", currentFuturePrice: "",
    optionType: "call" as OptionType, strikePrice: "", premium: "", currentPremium: "",
    impliedVolatility: "",
    initialMargin: "", currentMargin: "",
    strategy: "Directional Bet", notes: "",
    commodity: "", currencyPair: "USD/INR",
  });

  const filtered = positions.filter(p => {
    const entityMatch = selectedEntity === "all" || p.entity === selectedEntity;
    const typeMatch = filterType === "all" || p.type === filterType;
    return entityMatch && typeMatch;
  });

  // Portfolio level stats
  const totalUnrealisedPnL = filtered.reduce((s, p) => s + p.unrealisedPnL, 0);
  const totalRealisedPnL = filtered.reduce((s, p) => s + p.realisedPnL, 0);
  const totalMarginUsed = filtered.reduce((s, p) => s + p.currentMargin, 0);
  const totalInitialMargin = filtered.reduce((s, p) => s + p.initialMargin, 0);

  // Greeks aggregation (for options)
  const optionPositions = filtered.filter(p => p.type === "equity_option" || p.type === "commodity_option" || p.type === "currency_option");
  const portfolioDelta = filtered.reduce((s, p) => s + (p.delta || 0) * p.lots * p.lotSize, 0);
  const portfolioTheta = optionPositions.reduce((s, p) => s + (p.theta || 0) * p.lots, 0);
  const portfolioVega = optionPositions.reduce((s, p) => s + (p.vega || 0) * p.lots, 0);

  // Expiry calendar
  const today = new Date();
  const expiringWithin7 = filtered.filter(p => {
    const exp = new Date(p.expiryDate);
    const diff = (exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 7;
  });
  const expiringWithin30 = filtered.filter(p => {
    const exp = new Date(p.expiryDate);
    const diff = (exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 30;
  });

  const handleAdd = () => {
    if (!form.name || !form.expiryDate || !form.lots) return;
    const lots = parseFloat(form.lots);
    const lotSize = parseFloat(form.lotSize);
    const futurePrice = parseFloat(form.futurePrice) || 0;
    const currentFuturePrice = parseFloat(form.currentFuturePrice) || futurePrice;
    const premium = parseFloat(form.premium) || 0;
    const currentPremium = parseFloat(form.currentPremium) || premium;
    const isOption = form.type.includes("option");
    const pnlMultiplier = form.positionType === "long" ? 1 : -1;
    const unrealisedPnL = isOption
      ? (currentPremium - premium) * lots * lotSize * pnlMultiplier
      : (currentFuturePrice - futurePrice) * lots * lotSize * pnlMultiplier;

    setPositions([...positions, {
      id: Date.now(),
      name: form.name, underlying: form.underlying,
      type: form.type, entity: form.entity, exchange: form.exchange,
      positionType: form.positionType, expiryDate: form.expiryDate,
      lotSize, lots,
      futurePrice: futurePrice || undefined,
      currentFuturePrice: currentFuturePrice || undefined,
      optionType: isOption ? form.optionType : undefined,
      strikePrice: parseFloat(form.strikePrice) || undefined,
      premium: premium || undefined,
      currentPremium: currentPremium || undefined,
      impliedVolatility: parseFloat(form.impliedVolatility) || undefined,
      initialMargin: parseFloat(form.initialMargin) || 0,
      maintainanceMargin: parseFloat(form.initialMargin) * 0.8 || 0,
      currentMargin: parseFloat(form.currentMargin) || parseFloat(form.initialMargin) || 0,
      unrealisedPnL, realisedPnL: 0,
      commodity: form.commodity || undefined,
      currencyPair: form.type.includes("currency") ? form.currencyPair : undefined,
      strategy: form.strategy, notes: form.notes,
    }]);
    setShowForm(false);
  };

  const closePosition = (id: number) => {
    setPositions(positions.map(p => p.id === id
      ? { ...p, realisedPnL: p.realisedPnL + p.unrealisedPnL, unrealisedPnL: 0 }
      : p
    ));
  };

  const fmt = (n: number) => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0,
  }).format(n);

  const daysToExpiry = (date: string) => {
    const diff = (new Date(date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
    return Math.max(0, Math.ceil(diff));
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/" className="text-gray-500 text-sm hover:text-white mb-1 block">← Dashboard</Link>
            <h1 className="text-3xl font-bold">Derivatives</h1>
            <p className="text-gray-400 text-sm">Equity · Commodity · Currency · Futures & Options · Greeks</p>
          </div>
          <button onClick={() => setShowForm(!showForm)}
            className="bg-purple-500 hover:bg-purple-600 text-white px-5 py-2.5 rounded-xl font-medium transition-colors">
            + Add Position
          </button>
        </div>

        {/* Important disclaimer */}
        <div className="bg-yellow-900/20 border border-yellow-800/40 rounded-xl p-3 mb-6 flex items-start gap-2">
          <span className="text-yellow-400 text-sm flex-shrink-0">⚠️</span>
          <p className="text-yellow-300 text-xs">
            <span className="font-semibold">Important:</span> Derivatives involve leverage and can result in losses exceeding initial investment.
            This module is for tracking and reporting purposes only — no trading recommendations are made.
            Indian regulations restrict currency derivatives to USD/INR, EUR/INR, GBP/INR, JPY/INR.
            International derivatives trading requires GIFT City IFSC registration.
          </p>
        </div>

        {/* Entity + Filter */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Entity:</span>
            <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-purple-500"
              value={selectedEntity} onChange={e => setSelectedEntity(e.target.value)}>
              <option value="all">All Entities</option>
              {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Type:</span>
            <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-purple-500"
              value={filterType} onChange={e => setFilterType(e.target.value as typeof filterType)}>
              <option value="all">All Types</option>
              <option value="equity_future">Equity Futures</option>
              <option value="equity_option">Equity Options</option>
              <option value="commodity_future">Commodity Futures</option>
              <option value="commodity_option">Commodity Options</option>
              <option value="currency_future">Currency Futures</option>
              <option value="currency_option">Currency Options</option>
            </select>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className={`rounded-xl p-4 border ${totalUnrealisedPnL >= 0 ? "bg-green-900/20 border-green-800/50" : "bg-red-900/20 border-red-800/50"}`}>
            <p className="text-gray-400 text-xs mb-1">Unrealised P&L</p>
            <p className={`text-xl font-bold ${totalUnrealisedPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
              {totalUnrealisedPnL >= 0 ? "+" : ""}{fmt(totalUnrealisedPnL)}
            </p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Realised P&L</p>
            <p className={`text-xl font-bold ${totalRealisedPnL >= 0 ? "text-teal-400" : "text-red-400"}`}>
              {totalRealisedPnL >= 0 ? "+" : ""}{fmt(totalRealisedPnL)}
            </p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-orange-800/50">
            <p className="text-gray-400 text-xs mb-1">Margin Used</p>
            <p className="text-xl font-bold text-orange-400">{fmt(totalMarginUsed)}</p>
            <p className="text-gray-500 text-xs">{((totalMarginUsed / totalInitialMargin) * 100).toFixed(0)}% of initial</p>
          </div>
          <div className={`rounded-xl p-4 border ${expiringWithin7.length > 0 ? "bg-red-900/20 border-red-800/50" : "bg-gray-900 border-gray-800"}`}>
            <p className="text-gray-400 text-xs mb-1">Expiring &lt;7 Days</p>
            <p className={`text-xl font-bold ${expiringWithin7.length > 0 ? "text-red-400" : "text-gray-400"}`}>
              {expiringWithin7.length}
            </p>
            <p className="text-gray-500 text-xs">positions</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Portfolio Delta</p>
            <p className="text-xl font-bold text-blue-400">{portfolioDelta.toFixed(0)}</p>
            <p className="text-gray-500 text-xs">Net delta units</p>
          </div>
        </div>

        {/* Greeks Summary */}
        {optionPositions.length > 0 && (
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 mb-6">
            <p className="text-gray-400 text-sm font-medium mb-3">📐 Portfolio Greeks (Options Only)</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Portfolio Delta (Δ)", value: portfolioDelta.toFixed(0), desc: "Net directional exposure", color: "text-blue-400" },
                { label: "Portfolio Theta (Θ)", value: `${portfolioTheta.toFixed(0)}/day`, desc: "Time decay per day", color: "text-red-400" },
                { label: "Portfolio Vega (ν)", value: portfolioVega.toFixed(0), desc: "Sensitivity to volatility", color: "text-purple-400" },
                { label: "Positions", value: `${optionPositions.length} options`, desc: "Active option contracts", color: "text-gray-400" },
              ].map(g => (
                <div key={g.label} className="bg-gray-800 rounded-xl p-3">
                  <p className="text-gray-400 text-xs mb-1">{g.label}</p>
                  <p className={`text-lg font-bold ${g.color}`}>{g.value}</p>
                  <p className="text-gray-600 text-xs">{g.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Expiry Alert */}
        {expiringWithin30.length > 0 && (
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 mb-6">
            <p className="text-gray-400 text-sm font-medium mb-3">📅 Expiry Calendar</p>
            <div className="space-y-2">
              {expiringWithin30.sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime()).map(p => {
                const dte = daysToExpiry(p.expiryDate);
                return (
                  <div key={p.id} className="flex items-center justify-between bg-gray-800/50 rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span>{getTypeIcon(p.type)}</span>
                      <p className="text-gray-300 text-sm">{p.name}</p>
                      <span className="text-gray-500 text-xs">{ENTITIES.find(e => e.id === p.entity)?.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className={`text-sm font-bold ${p.unrealisedPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
                        {p.unrealisedPnL >= 0 ? "+" : ""}{fmt(p.unrealisedPnL)}
                      </p>
                      <span className={`text-xs px-2 py-1 rounded-full font-bold ${
                        dte <= 3 ? "bg-red-500/30 text-red-400" :
                        dte <= 7 ? "bg-orange-500/30 text-orange-400" :
                        "bg-yellow-500/30 text-yellow-400"
                      }`}>
                        {dte === 0 ? "Expires TODAY" : `${dte} days`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {[
            { key: "positions", label: "📋 Open Positions" },
            { key: "analytics", label: "📊 Analytics" },
            { key: "education", label: "📖 Derivatives 101" },
          ].map(tab => (
            <button key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.key
                  ? "bg-purple-500 text-white"
                  : "bg-gray-900 text-gray-400 hover:text-white border border-gray-800"
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Add Position Form */}
        {showForm && (
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-700 mb-6">
            <h2 className="text-lg font-semibold mb-4">Add Derivative Position</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-gray-400 text-xs block mb-1">Position Name *</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  placeholder="e.g. NIFTY 22500 CE Jun"
                  value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Derivative Type *</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  value={form.type} onChange={e => setForm({ ...form, type: e.target.value as DerivativeType })}>
                  <option value="equity_future">Equity Future</option>
                  <option value="equity_option">Equity Option</option>
                  <option value="commodity_future">Commodity Future</option>
                  <option value="commodity_option">Commodity Option</option>
                  <option value="currency_future">Currency Future</option>
                  <option value="currency_option">Currency Option</option>
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">
                  Underlying *
                </label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  value={form.underlying} onChange={e => setForm({ ...form, underlying: e.target.value })}>
                  {form.type.includes("equity") && EQUITY_UNDERLYINGS.map(u => <option key={u}>{u}</option>)}
                  {form.type.includes("commodity") && COMMODITIES.map(c => <option key={c}>{c}</option>)}
                  {form.type.includes("currency") && CURRENCY_PAIRS.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Entity</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  value={form.entity} onChange={e => setForm({ ...form, entity: e.target.value })}>
                  {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Position</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  value={form.positionType} onChange={e => setForm({ ...form, positionType: e.target.value as PositionType })}>
                  <option value="long">Long (Buy)</option>
                  <option value="short">Short (Sell)</option>
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Expiry Date *</label>
                <input type="date" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  value={form.expiryDate} onChange={e => setForm({ ...form, expiryDate: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Lot Size</label>
                <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  placeholder="75" value={form.lotSize} onChange={e => setForm({ ...form, lotSize: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Number of Lots *</label>
                <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  placeholder="1" value={form.lots} onChange={e => setForm({ ...form, lots: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Exchange</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  value={form.exchange} onChange={e => setForm({ ...form, exchange: e.target.value })}>
                  {["NSE", "BSE", "MCX", "NCDEX", "NSE (Currency)"].map(ex => <option key={ex}>{ex}</option>)}
                </select>
              </div>

              {/* Futures fields */}
              {(form.type === "equity_future" || form.type === "commodity_future" || form.type === "currency_future") && (<>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Entry Price</label>
                  <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                    placeholder="22450" value={form.futurePrice} onChange={e => setForm({ ...form, futurePrice: e.target.value })} />
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Current Price</label>
                  <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                    placeholder="22680" value={form.currentFuturePrice} onChange={e => setForm({ ...form, currentFuturePrice: e.target.value })} />
                </div>
              </>)}

              {/* Options fields */}
              {(form.type === "equity_option" || form.type === "commodity_option" || form.type === "currency_option") && (<>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Option Type</label>
                  <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                    value={form.optionType} onChange={e => setForm({ ...form, optionType: e.target.value as OptionType })}>
                    <option value="call">Call (CE)</option>
                    <option value="put">Put (PE)</option>
                  </select>
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Strike Price</label>
                  <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                    placeholder="22500" value={form.strikePrice} onChange={e => setForm({ ...form, strikePrice: e.target.value })} />
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Premium Paid (₹)</label>
                  <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                    placeholder="285" value={form.premium} onChange={e => setForm({ ...form, premium: e.target.value })} />
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Current Premium (₹)</label>
                  <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                    placeholder="412" value={form.currentPremium} onChange={e => setForm({ ...form, currentPremium: e.target.value })} />
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">IV (%)</label>
                  <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                    placeholder="14.2" value={form.impliedVolatility} onChange={e => setForm({ ...form, impliedVolatility: e.target.value })} />
                </div>
              </>)}

              <div>
                <label className="text-gray-400 text-xs block mb-1">Initial Margin (₹)</label>
                <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  placeholder="120000" value={form.initialMargin} onChange={e => setForm({ ...form, initialMargin: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Strategy</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  value={form.strategy} onChange={e => setForm({ ...form, strategy: e.target.value })}>
                  {STRATEGIES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="md:col-span-3">
                <label className="text-gray-400 text-xs block mb-1">Notes</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  placeholder="Trade rationale, target, stop loss..."
                  value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleAdd} className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-2 rounded-lg text-sm font-medium">Add Position</button>
              <button onClick={() => setShowForm(false)} className="bg-gray-700 text-white px-6 py-2 rounded-lg text-sm font-medium">Cancel</button>
            </div>
          </div>
        )}

        {/* ── POSITIONS TAB ────────────────────────────────────────────────── */}
        {activeTab === "positions" && (
          <div className="space-y-3">
            {/* Group by type */}
            {(["equity_future", "equity_option", "commodity_future", "commodity_option", "currency_future", "currency_option"] as DerivativeType[]).map(type => {
              const typePositions = filtered.filter(p => p.type === type);
              if (typePositions.length === 0) return null;
              const typePnL = typePositions.reduce((s, p) => s + p.unrealisedPnL, 0);
              return (
                <div key={type}>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-lg">{getTypeIcon(type)}</span>
                    <h3 className="font-semibold text-gray-300">{getTypeLabel(type)}</h3>
                    <span className="text-gray-600 text-xs">{typePositions.length} positions</span>
                    <span className={`text-sm font-bold ml-auto ${typePnL >= 0 ? "text-green-400" : "text-red-400"}`}>
                      {typePnL >= 0 ? "+" : ""}{fmt(typePnL)}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {typePositions.map(pos => (
                      <div key={pos.id} className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
                        <div className="p-4 cursor-pointer hover:bg-gray-800/30 transition-colors"
                          onClick={() => setExpandedId(expandedId === pos.id ? null : pos.id)}>
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-semibold">{pos.name}</p>
                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getTypeColor(pos.type)}`}>
                                  {getTypeLabel(pos.type)}
                                </span>
                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                  pos.positionType === "long" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                                }`}>
                                  {pos.positionType === "long" ? "↑ Long" : "↓ Short"}
                                </span>
                                {pos.optionType && (
                                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                                    pos.optionType === "call" ? "bg-blue-500/20 text-blue-400" : "bg-orange-500/20 text-orange-400"
                                  }`}>
                                    {pos.optionType === "call" ? "CE" : "PE"}
                                  </span>
                                )}
                                <span className={`text-xs px-2 py-0.5 rounded-full ${
                                  daysToExpiry(pos.expiryDate) <= 7 ? "bg-red-500/20 text-red-400" :
                                  daysToExpiry(pos.expiryDate) <= 14 ? "bg-yellow-500/20 text-yellow-400" :
                                  "bg-gray-700 text-gray-400"
                                }`}>
                                  {daysToExpiry(pos.expiryDate)}d to expiry
                                </span>
                              </div>
                              <p className="text-gray-400 text-xs mt-1">
                                {pos.underlying} · {pos.exchange} · {pos.lots} lots × {pos.lotSize} = {(pos.lots * pos.lotSize).toLocaleString()} units
                                {pos.strikePrice ? ` · Strike: ₹${pos.strikePrice}` : ""}
                                {pos.impliedVolatility ? ` · IV: ${pos.impliedVolatility}%` : ""}
                              </p>
                              {pos.strategy && (
                                <p className="text-purple-400 text-xs mt-0.5">Strategy: {pos.strategy}</p>
                              )}
                            </div>
                            <div className="text-right ml-4">
                              <p className={`text-xl font-bold ${pos.unrealisedPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
                                {pos.unrealisedPnL >= 0 ? "+" : ""}{fmt(pos.unrealisedPnL)}
                              </p>
                              <p className="text-gray-500 text-xs">Margin: {fmt(pos.currentMargin)}</p>
                              {pos.futurePrice && (
                                <p className="text-gray-400 text-xs">
                                  {fmt(pos.futurePrice)} → {fmt(pos.currentFuturePrice || 0)}
                                </p>
                              )}
                              {pos.premium && (
                                <p className="text-gray-400 text-xs">
                                  Prem: {fmt(pos.premium)} → {fmt(pos.currentPremium || 0)}
                                </p>
                              )}
                              <button onClick={e => { e.stopPropagation(); closePosition(pos.id); }}
                                className="mt-1 text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 px-2 py-1 rounded transition-colors">
                                Close Position
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Expanded detail */}
                        {expandedId === pos.id && (
                          <div className="border-t border-gray-800 p-4 bg-gray-800/10">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div className="bg-gray-900 rounded-xl p-4">
                                <p className="text-gray-400 text-xs font-medium mb-2">Position Details</p>
                                <div className="space-y-1.5 text-xs">
                                  <div className="flex justify-between">
                                    <span className="text-gray-500">Underlying</span>
                                    <span className="text-white">{pos.underlying}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-500">Expiry</span>
                                    <span className="text-white">{pos.expiryDate}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-500">Lots × Lot Size</span>
                                    <span className="text-white">{pos.lots} × {pos.lotSize}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-500">Total Units</span>
                                    <span className="text-white">{(pos.lots * pos.lotSize).toLocaleString()}</span>
                                  </div>
                                  {pos.futurePrice && <>
                                    <div className="flex justify-between">
                                      <span className="text-gray-500">Entry Price</span>
                                      <span className="text-white">{fmt(pos.futurePrice)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-gray-500">Current Price</span>
                                      <span className="text-blue-400 font-bold">{fmt(pos.currentFuturePrice || 0)}</span>
                                    </div>
                                  </>}
                                  {pos.strikePrice && <>
                                    <div className="flex justify-between">
                                      <span className="text-gray-500">Strike</span>
                                      <span className="text-white">{fmt(pos.strikePrice)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-gray-500">Premium Paid</span>
                                      <span className="text-white">{fmt(pos.premium || 0)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-gray-500">Current Premium</span>
                                      <span className="text-blue-400 font-bold">{fmt(pos.currentPremium || 0)}</span>
                                    </div>
                                  </>}
                                </div>
                              </div>

                              {/* Greeks panel for options */}
                              {(pos.delta !== undefined) && (
                                <div className="bg-gray-900 rounded-xl p-4">
                                  <p className="text-gray-400 text-xs font-medium mb-2">Greeks</p>
                                  <div className="space-y-2">
                                    {[
                                      { label: "Delta (Δ)", value: pos.delta?.toFixed(3), desc: "Price sensitivity", color: "text-blue-400" },
                                      { label: "Gamma (Γ)", value: pos.gamma?.toFixed(5), desc: "Delta rate of change", color: "text-green-400" },
                                      { label: "Theta (Θ)", value: `${pos.theta?.toFixed(2)}/day`, desc: "Time decay", color: "text-red-400" },
                                      { label: "Vega (ν)", value: pos.vega?.toFixed(2), desc: "IV sensitivity", color: "text-purple-400" },
                                    ].map(g => (
                                      <div key={g.label} className="flex justify-between items-center">
                                        <div>
                                          <p className="text-gray-300 text-xs">{g.label}</p>
                                          <p className="text-gray-600 text-xs">{g.desc}</p>
                                        </div>
                                        <p className={`font-bold text-sm ${g.color}`}>{g.value ?? "—"}</p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              <div className="bg-gray-900 rounded-xl p-4">
                                <p className="text-gray-400 text-xs font-medium mb-2">P&L & Margin</p>
                                <div className="space-y-1.5 text-xs">
                                  <div className="flex justify-between">
                                    <span className="text-gray-500">Unrealised P&L</span>
                                    <span className={`font-bold ${pos.unrealisedPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
                                      {pos.unrealisedPnL >= 0 ? "+" : ""}{fmt(pos.unrealisedPnL)}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-500">Realised P&L</span>
                                    <span className={pos.realisedPnL >= 0 ? "text-teal-400" : "text-red-400"}>
                                      {fmt(pos.realisedPnL)}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-500">Initial Margin</span>
                                    <span className="text-white">{fmt(pos.initialMargin)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-500">Maintenance Margin</span>
                                    <span className="text-orange-400">{fmt(pos.maintainanceMargin)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-500">Current Margin</span>
                                    <span className="text-white">{fmt(pos.currentMargin)}</span>
                                  </div>
                                  {pos.impliedVolatility && (
                                    <div className="flex justify-between">
                                      <span className="text-gray-500">Implied Volatility</span>
                                      <span className="text-purple-400">{pos.impliedVolatility}%</span>
                                    </div>
                                  )}
                                </div>
                                {pos.notes && (
                                  <div className="mt-3 pt-3 border-t border-gray-800">
                                    <p className="text-gray-500 text-xs font-medium mb-1">Notes</p>
                                    <p className="text-gray-400 text-xs">{pos.notes}</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── ANALYTICS TAB ─────────────────────────────────────────────────── */}
        {activeTab === "analytics" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* P&L by type */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
                <h2 className="font-semibold mb-4">P&L by Derivative Type</h2>
                <div className="space-y-3">
                  {(["equity_future", "equity_option", "commodity_future", "currency_future"] as DerivativeType[]).map(type => {
                    const typePos = filtered.filter(p => p.type === type);
                    if (typePos.length === 0) return null;
                    const pnl = typePos.reduce((s, p) => s + p.unrealisedPnL + p.realisedPnL, 0);
                    const margin = typePos.reduce((s, p) => s + p.currentMargin, 0);
                    return (
                      <div key={type}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-300">{getTypeIcon(type)} {getTypeLabel(type)}</span>
                          <div className="flex gap-4 text-xs">
                            <span className="text-gray-500">Margin: {fmt(margin)}</span>
                            <span className={`font-bold ${pnl >= 0 ? "text-green-400" : "text-red-400"}`}>
                              {pnl >= 0 ? "+" : ""}{fmt(pnl)}
                            </span>
                          </div>
                        </div>
                        <div className="w-full bg-gray-800 rounded-full h-2">
                          <div className={`h-2 rounded-full ${pnl >= 0 ? "bg-green-500" : "bg-red-500"}`}
                            style={{ width: `${Math.min(Math.abs(pnl) / Math.max(Math.abs(totalUnrealisedPnL), 1) * 100, 100)}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Margin utilisation */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
                <h2 className="font-semibold mb-4">Margin Utilisation</h2>
                <div className="space-y-3">
                  {filtered.map(pos => (
                    <div key={pos.id}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-300">{pos.name}</span>
                        <span className="text-orange-400">{fmt(pos.currentMargin)}</span>
                      </div>
                      <div className="relative w-full bg-gray-800 rounded-full h-2">
                        <div className="h-2 rounded-full bg-orange-500"
                          style={{ width: `${(pos.currentMargin / totalMarginUsed) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-gray-800 flex justify-between font-bold">
                    <span className="text-white">Total Margin</span>
                    <span className="text-orange-400">{fmt(totalMarginUsed)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Strategy breakdown */}
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">Positions by Strategy</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {Array.from(new Set(filtered.map(p => p.strategy))).filter(Boolean).map(strategy => {
                  const stratPos = filtered.filter(p => p.strategy === strategy);
                  const stratPnL = stratPos.reduce((s, p) => s + p.unrealisedPnL, 0);
                  return (
                    <div key={strategy} className="bg-gray-800 rounded-xl p-4">
                      <p className="text-white text-sm font-medium">{strategy}</p>
                      <p className="text-gray-500 text-xs mt-1">{stratPos.length} positions</p>
                      <p className={`text-lg font-bold mt-2 ${stratPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
                        {stratPnL >= 0 ? "+" : ""}{fmt(stratPnL)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── EDUCATION TAB ─────────────────────────────────────────────────── */}
        {activeTab === "education" && (
          <div className="space-y-4">
            <div className="bg-blue-900/20 border border-blue-800/40 rounded-2xl p-5">
              <h2 className="font-semibold mb-2 text-blue-400">📖 Derivatives 101 — India Context</h2>
              <p className="text-gray-300 text-sm">
                Derivatives derive their value from an underlying asset. In India, derivatives are available on equity indices,
                individual stocks, commodities (MCX/NCDEX), and limited currency pairs. GIFT City allows international derivatives.
              </p>
            </div>

            {[
              {
                title: "Futures vs Forwards",
                icon: "⚡",
                content: [
                  { label: "Futures", desc: "Standardised, exchange-traded contracts with fixed lot sizes and monthly/quarterly expiry (last Thursday of month in India). Marked to market daily. Leverage of 5-10x typical." },
                  { label: "Forwards", desc: "OTC (over-the-counter) contracts, customisable terms, no daily MTM. Used by corporates for currency hedging. Higher counterparty risk." },
                  { label: "India specifics", desc: "NSE/BSE offer equity futures. MCX for commodity futures. Currency futures only for USD/INR, EUR/INR, GBP/INR, JPY/INR on NSE. No commodity options on NCDEX currently." },
                ],
              },
              {
                title: "Call vs Put Options",
                icon: "📞",
                content: [
                  { label: "Call Option (CE)", desc: "Right to BUY the underlying at the strike price. Buyer profits if price rises above strike + premium. Loss is limited to premium paid." },
                  { label: "Put Option (PE)", desc: "Right to SELL the underlying at the strike price. Buyer profits if price falls below strike - premium. Used as portfolio insurance / protective put." },
                  { label: "Key insight", desc: "Option buyers have LIMITED LOSS (premium paid) and UNLIMITED PROFIT. Option sellers have unlimited loss — this is the key asymmetry. In India, most retail traders lose money selling options without understanding this." },
                ],
              },
              {
                title: "Understanding Greeks",
                icon: "🇬🇷",
                content: [
                  { label: "Delta (Δ)", desc: "How much the option price changes for a ₹1 move in the underlying. Call delta: 0 to +1. Put delta: 0 to -1. Delta of 0.5 means ₹1 move in stock = ₹0.50 move in option." },
                  { label: "Theta (Θ)", desc: "Time decay — how much value the option loses each day. Always negative for option buyers. An option worth ₹100 with Theta -₹5 will be worth ₹95 tomorrow (all else equal). Accelerates near expiry." },
                  { label: "Vega (ν)", desc: "Sensitivity to implied volatility. High Vega options are expensive when volatility spikes (e.g., budget day, elections). Selling options when IV is high and buying when IV is low is a common strategy." },
                  { label: "Gamma (Γ)", desc: "Rate of change of delta. High gamma near expiry and near-the-money. Dangerous for option sellers — the position can move very quickly against you." },
                ],
              },
              {
                title: "Leverage & Margin",
                icon: "⚖️",
                content: [
                  { label: "Initial Margin", desc: "Deposit required to open a futures position. Typically 5-15% of contract value — providing 7-20x leverage. SEBI mandates SPAN + Exposure margin." },
                  { label: "Maintenance Margin", desc: "Minimum margin balance to keep position open. Usually 75-80% of initial margin. If balance falls below this, a margin call is issued." },
                  { label: "Mark to Market (MTM)", desc: "Daily settlement of gains/losses in futures. Unlike stocks, gains/losses are credited/debited to your account every day. This is unique to futures." },
                  { label: "Risk warning", desc: "A 10% adverse move on a position with 10x leverage results in 100% loss of margin. Family offices should use derivatives primarily for HEDGING, not speculation." },
                ],
              },
              {
                title: "Indian Regulatory Framework",
                icon: "⚖️",
                content: [
                  { label: "SEBI oversight", desc: "All exchange-traded derivatives in India are regulated by SEBI. Position limits are set per entity. FPIs have specific limits in index derivatives." },
                  { label: "Currency restrictions", desc: "Indian residents can only trade INR-based currency pairs (USD/INR, EUR/INR, GBP/INR, JPY/INR) on NSE/BSE. Cross-currency pairs are not allowed." },
                  { label: "GIFT City exception", desc: "IFSC at GIFT City, Gujarat, allows trading in international derivatives including USD pairs, global index futures, and commodity derivatives. Requires separate IFSCA registration." },
                  { label: "Tax treatment", desc: "Derivatives P&L is treated as BUSINESS INCOME (not capital gains) under IT Act. Losses can be carried forward for 8 years. Tax audit mandatory if turnover exceeds ₹1Cr." },
                ],
              },
            ].map(section => (
              <div key={section.title} className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
                <h2 className="font-semibold mb-4">{section.icon} {section.title}</h2>
                <div className="space-y-3">
                  {section.content.map(item => (
                    <div key={item.label} className="bg-gray-800 rounded-xl p-4">
                      <p className="text-white font-medium text-sm mb-1">{item.label}</p>
                      <p className="text-gray-400 text-sm">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}