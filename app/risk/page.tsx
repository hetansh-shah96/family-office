"use client";
import { useState } from "react";
import Link from "next/link";

const ENTITIES = [
  { id: "all", name: "All Entities (Consolidated)" },
  { id: "individual", name: "Rajesh Shah (Individual)" },
  { id: "huf", name: "Shah HUF" },
  { id: "pvtltd", name: "Shah Holdings Pvt Ltd" },
  { id: "trust", name: "Shah Family Trust" },
  { id: "llp", name: "Shah Real Estate LLP" },
];

interface RiskItem {
  id: number;
  title: string;
  category: string;
  severity: "low" | "medium" | "high" | "critical";
  description: string;
  recommendation: string;
  entity: string;
}

interface StressScenario {
  id: number;
  name: string;
  description: string;
  equityImpact: number;
  bondImpact: number;
  realEstateImpact: number;
  altImpact: number;
}

interface Insurance {
  id: number;
  type: string;
  provider: string;
  entity: string;
  coverAmount: number;
  premium: number;
  expiryDate: string;
  status: "active" | "expiring" | "expired";
}

interface Counterparty {
  id: number;
  name: string;
  type: string;
  exposure: number;
  rating: string;
  riskLevel: "low" | "medium" | "high";
}

const PORTFOLIO = {
  totalValue: 157500000,
  equities: 22500000,
  fixedIncome: 48200000,
  realEstate: 65000000,
  alternatives: 15800000,
  retirement: 6000000,
};

const RISK_ITEMS: RiskItem[] = [
  {
    id: 1, title: "High Real Estate Concentration",
    category: "Concentration Risk", severity: "high", entity: "all",
    description: "Real estate represents 41.3% of total portfolio, exceeding the 30% policy limit set in 2024.",
    recommendation: "Consider diversifying by selling 1-2 commercial properties and redeploying into listed equities or bonds.",
  },
  {
    id: 2, title: "LRS Limit — 72% Utilised",
    category: "Regulatory Risk", severity: "medium", entity: "individual",
    description: "Principal member has utilised $180,000 of the $250,000 annual LRS limit. 3 planned overseas transactions remain.",
    recommendation: "Route remaining overseas investments via GIFT City FIF structure to avoid FEMA breach.",
  },
  {
    id: 3, title: "Single Stock Concentration — Reliance",
    category: "Concentration Risk", severity: "medium", entity: "individual",
    description: "Reliance Industries represents 14.3% of liquid portfolio, above the 10% single-stock limit.",
    recommendation: "Trim 30-40 units of Reliance to bring below 10% threshold. Consider tax-efficient exit timing.",
  },
  {
    id: 4, title: "Debt Maturity Mismatch",
    category: "Liquidity Risk", severity: "low", entity: "pvtltd",
    description: "₹2Cr G-Sec matures in 2033 but operating cash needs are expected in 2026-27.",
    recommendation: "Ladder bond maturities to ensure liquidity alignment with operational requirements.",
  },
  {
    id: 5, title: "AIF Capital Uncalled — ₹50L",
    category: "Liquidity Risk", severity: "medium", entity: "pvtltd",
    description: "Tata Nexarc AIF Cat II has ₹50L in uncalled capital commitment due within 6 months.",
    recommendation: "Maintain liquid reserves of at least ₹60L in short-term FDs or liquid funds to meet capital calls.",
  },
  {
    id: 6, title: "No Cyber Insurance",
    category: "Insurance Gap", severity: "high", entity: "all",
    description: "Family office operations have no cyber liability coverage despite digital asset holdings and online banking exposure.",
    recommendation: "Procure cyber insurance policy with minimum ₹2Cr coverage immediately.",
  },
  {
    id: 7, title: "USD/INR Currency Exposure",
    category: "Currency Risk", severity: "medium", entity: "individual",
    description: "28% of portfolio is in USD-denominated assets (US equities + Dubai property). Unhedged INR depreciation risk.",
    recommendation: "Consider partial hedging via USD/INR forwards or reduce USD exposure to 20% of total portfolio.",
  },
  {
    id: 8, title: "Succession Documents Not Updated",
    category: "Governance Risk", severity: "critical", entity: "trust",
    description: "Family trust deed was last amended in 2023. Two new beneficiaries added in 2024 are not reflected in succession documents.",
    recommendation: "Engage legal counsel immediately to update trust deed and will to include new beneficiaries.",
  },
];

const STRESS_SCENARIOS: StressScenario[] = [
  { id: 1, name: "2008 Global Financial Crisis", description: "Severe market crash, credit freeze", equityImpact: -55, bondImpact: -5, realEstateImpact: -30, altImpact: -40 },
  { id: 2, name: "2020 COVID Crash", description: "Pandemic-driven market collapse", equityImpact: -38, bondImpact: 5, realEstateImpact: -15, altImpact: -25 },
  { id: 3, name: "India Credit Event", description: "NBFC crisis / RBI rate shock", equityImpact: -25, bondImpact: -12, realEstateImpact: -20, altImpact: -30 },
  { id: 4, name: "INR Depreciation 20%", description: "Sharp currency devaluation", equityImpact: -10, bondImpact: -8, realEstateImpact: -5, altImpact: -5 },
  { id: 5, name: "Interest Rate +300bps", description: "RBI aggressive rate hike cycle", equityImpact: -20, bondImpact: -18, realEstateImpact: -12, altImpact: -10 },
];

const INSURANCE: Insurance[] = [
  { id: 1, type: "Term Life Insurance", provider: "LIC of India", entity: "individual", coverAmount: 50000000, premium: 45000, expiryDate: "2045-03-31", status: "active" },
  { id: 2, type: "Health Insurance", provider: "Star Health", entity: "individual", coverAmount: 10000000, premium: 85000, expiryDate: "2025-06-30", status: "expiring" },
  { id: 3, type: "Property Insurance", provider: "New India Assurance", entity: "llp", coverAmount: 20000000, premium: 32000, expiryDate: "2025-12-31", status: "active" },
  { id: 4, type: "D&O Insurance", provider: "HDFC ERGO", entity: "pvtltd", coverAmount: 5000000, premium: 55000, expiryDate: "2025-03-31", status: "expired" },
  { id: 5, type: "Cyber Insurance", provider: "Not Procured", entity: "all", coverAmount: 0, premium: 0, expiryDate: "-", status: "expired" },
];

const COUNTERPARTIES: Counterparty[] = [
  { id: 1, name: "HDFC Bank", type: "Bank", exposure: 18500000, rating: "AAA", riskLevel: "low" },
  { id: 2, name: "ICICI Bank", type: "Bank", exposure: 12000000, rating: "AAA", riskLevel: "low" },
  { id: 3, name: "Zerodha (Broker)", type: "Broker", exposure: 7500000, rating: "Unrated", riskLevel: "medium" },
  { id: 4, name: "Tata Nexarc (AIF Manager)", type: "Fund Manager", exposure: 5000000, rating: "Unrated", riskLevel: "medium" },
  { id: 5, name: "Dubai Property Developer", type: "Real Estate", exposure: 18160000, rating: "Unrated", riskLevel: "high" },
];

export default function RiskPage() {
  const [selectedEntity, setSelectedEntity] = useState("all");
  const [activeTab, setActiveTab] = useState<"overview" | "stress" | "insurance" | "counterparty">("overview");
  const [selectedScenario, setSelectedScenario] = useState<StressScenario>(STRESS_SCENARIOS[0]);

  const filteredRisks = RISK_ITEMS.filter(r => selectedEntity === "all" || r.entity === "all" || r.entity === selectedEntity);

  const critical = filteredRisks.filter(r => r.severity === "critical").length;
  const high = filteredRisks.filter(r => r.severity === "high").length;
  const medium = filteredRisks.filter(r => r.severity === "medium").length;
  const low = filteredRisks.filter(r => r.severity === "low").length;

  const severityColor = (s: string) => {
    if (s === "critical") return "text-red-400 bg-red-400/10 border-red-800/50";
    if (s === "high") return "text-orange-400 bg-orange-400/10 border-orange-800/50";
    if (s === "medium") return "text-yellow-400 bg-yellow-400/10 border-yellow-800/50";
    return "text-green-400 bg-green-400/10 border-green-800/50";
  };

  const severityBadge = (s: string) => {
    if (s === "critical") return "bg-red-500/20 text-red-400";
    if (s === "high") return "bg-orange-500/20 text-orange-400";
    if (s === "medium") return "bg-yellow-500/20 text-yellow-400";
    return "bg-green-500/20 text-green-400";
  };

  const riskLevelColor = (r: string) => {
    if (r === "high") return "text-red-400";
    if (r === "medium") return "text-yellow-400";
    return "text-green-400";
  };

  // Stress test calculations
  const stressImpact = (scenario: StressScenario) => {
    const equityLoss = PORTFOLIO.equities * scenario.equityImpact / 100;
    const bondLoss = PORTFOLIO.fixedIncome * scenario.bondImpact / 100;
    const reLoss = PORTFOLIO.realEstate * scenario.realEstateImpact / 100;
    const altLoss = PORTFOLIO.alternatives * scenario.altImpact / 100;
    const totalLoss = equityLoss + bondLoss + reLoss + altLoss;
    const survivingValue = PORTFOLIO.totalValue + totalLoss;
    return { equityLoss, bondLoss, reLoss, altLoss, totalLoss, survivingValue };
  };

  const impact = stressImpact(selectedScenario);

  // Allocation percentages
  const alloc = {
    equities: (PORTFOLIO.equities / PORTFOLIO.totalValue * 100).toFixed(1),
    fixedIncome: (PORTFOLIO.fixedIncome / PORTFOLIO.totalValue * 100).toFixed(1),
    realEstate: (PORTFOLIO.realEstate / PORTFOLIO.totalValue * 100).toFixed(1),
    alternatives: (PORTFOLIO.alternatives / PORTFOLIO.totalValue * 100).toFixed(1),
    retirement: (PORTFOLIO.retirement / PORTFOLIO.totalValue * 100).toFixed(1),
  };

  const fmt = (n: number) => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0,
  }).format(Math.abs(n));

  const fmtCr = (n: number) => `₹${(Math.abs(n) / 10000000).toFixed(2)}Cr`;

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/" className="text-gray-500 text-sm hover:text-white mb-1 block">← Dashboard</Link>
            <h1 className="text-3xl font-bold">Risk Dashboard</h1>
            <p className="text-gray-400 text-sm">Concentration · Liquidity · Stress Testing · Insurance · Counterparty</p>
          </div>
        </div>

        {/* Entity Selector */}
        <div className="flex items-center gap-2 mb-6">
          <span className="text-gray-400 text-sm">Entity:</span>
          <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-red-500"
            value={selectedEntity} onChange={e => setSelectedEntity(e.target.value)}>
            {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>

        {/* Risk Score */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className="md:col-span-1 bg-red-900/20 border border-red-800/50 rounded-xl p-4">
            <p className="text-gray-400 text-xs mb-1">Critical</p>
            <p className="text-3xl font-bold text-red-400">{critical}</p>
            <p className="text-gray-500 text-xs">Immediate action</p>
          </div>
          <div className="bg-orange-900/20 border border-orange-800/50 rounded-xl p-4">
            <p className="text-gray-400 text-xs mb-1">High</p>
            <p className="text-3xl font-bold text-orange-400">{high}</p>
            <p className="text-gray-500 text-xs">Act within 30 days</p>
          </div>
          <div className="bg-yellow-900/20 border border-yellow-800/50 rounded-xl p-4">
            <p className="text-gray-400 text-xs mb-1">Medium</p>
            <p className="text-3xl font-bold text-yellow-400">{medium}</p>
            <p className="text-gray-500 text-xs">Monitor closely</p>
          </div>
          <div className="bg-green-900/20 border border-green-800/50 rounded-xl p-4">
            <p className="text-gray-400 text-xs mb-1">Low</p>
            <p className="text-3xl font-bold text-green-400">{low}</p>
            <p className="text-gray-500 text-xs">Under control</p>
          </div>
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-4">
            <p className="text-gray-400 text-xs mb-1">Overall Score</p>
            <p className="text-3xl font-bold text-orange-400">6.4/10</p>
            <p className="text-orange-400 text-xs">Moderate Risk</p>
          </div>
        </div>

        {/* Concentration Bars */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6 mb-6">
          <h2 className="font-semibold mb-4">📊 Portfolio Concentration</h2>
          <div className="space-y-3">
            {[
              { label: "Real Estate", pct: parseFloat(alloc.realEstate), limit: 30, color: "bg-orange-500" },
              { label: "Fixed Income", pct: parseFloat(alloc.fixedIncome), limit: 50, color: "bg-green-500" },
              { label: "Equities", pct: parseFloat(alloc.equities), limit: 40, color: "bg-blue-500" },
              { label: "Alternatives", pct: parseFloat(alloc.alternatives), limit: 20, color: "bg-purple-500" },
              { label: "Retirement", pct: parseFloat(alloc.retirement), limit: 15, color: "bg-cyan-500" },
            ].map(item => (
              <div key={item.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-300">{item.label}</span>
                  <div className="flex gap-4 text-xs">
                    <span className="text-gray-500">Limit: {item.limit}%</span>
                    <span className={item.pct > item.limit ? "text-red-400 font-bold" : "text-green-400 font-medium"}>
                      Actual: {item.pct}%
                    </span>
                  </div>
                </div>
                <div className="relative w-full bg-gray-800 rounded-full h-3">
                  <div className={`h-3 rounded-full ${item.pct > item.limit ? "bg-red-500" : item.color}`}
                    style={{ width: `${Math.min(item.pct, 100)}%` }} />
                  <div className="absolute top-0 h-3 w-0.5 bg-white/40"
                    style={{ left: `${item.limit}%` }} />
                </div>
                {item.pct > item.limit && (
                  <p className="text-red-400 text-xs mt-0.5">
                    ⚠️ Exceeds policy limit by {(item.pct - item.limit).toFixed(1)}%
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {[
            { key: "overview", label: "⚠️ Risk Items" },
            { key: "stress", label: "🧪 Stress Test" },
            { key: "insurance", label: "🛡️ Insurance" },
            { key: "counterparty", label: "🏦 Counterparty" },
          ].map(tab => (
            <button key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${activeTab === tab.key ? "bg-red-500 text-white" : "bg-gray-900 text-gray-400 hover:text-white border border-gray-800"}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* RISK ITEMS */}
        {activeTab === "overview" && (
          <div className="space-y-4">
            {["critical", "high", "medium", "low"].map(sev => {
              const items = filteredRisks.filter(r => r.severity === sev);
              if (items.length === 0) return null;
              return (
                <div key={sev}>
                  <h3 className={`text-sm font-semibold uppercase tracking-wide mb-3 ${sev === "critical" ? "text-red-400" : sev === "high" ? "text-orange-400" : sev === "medium" ? "text-yellow-400" : "text-green-400"}`}>
                    {sev} severity ({items.length})
                  </h3>
                  <div className="space-y-3">
                    {items.map(risk => (
                      <div key={risk.id} className={`rounded-xl p-4 border ${severityColor(risk.severity)}`}>
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-semibold">{risk.title}</p>
                              <span className={`text-xs px-2 py-0.5 rounded-full ${severityBadge(risk.severity)}`}>
                                {risk.severity}
                              </span>
                              <span className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full">
                                {risk.category}
                              </span>
                            </div>
                            <p className="text-gray-300 text-sm mt-1">{risk.description}</p>
                          </div>
                        </div>
                        <div className="bg-black/20 rounded-lg p-3 mt-2">
                          <p className="text-xs text-gray-400 font-medium mb-1">💡 Recommendation</p>
                          <p className="text-gray-300 text-sm">{risk.recommendation}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* STRESS TEST */}
        {activeTab === "stress" && (
          <div className="space-y-6">
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">🧪 Stress Test Scenario</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                {STRESS_SCENARIOS.map(s => (
                  <button key={s.id}
                    onClick={() => setSelectedScenario(s)}
                    className={`text-left p-4 rounded-xl border transition-colors ${selectedScenario.id === s.id ? "bg-red-900/20 border-red-700" : "bg-gray-800 border-gray-700 hover:border-gray-600"}`}>
                    <p className="font-medium text-sm">{s.name}</p>
                    <p className="text-gray-400 text-xs mt-0.5">{s.description}</p>
                    <p className="text-red-400 text-xs mt-1">Equity: {s.equityImpact}% · Bonds: {s.bondImpact}% · RE: {s.realEstateImpact}%</p>
                  </button>
                ))}
              </div>

              {/* Impact */}
              <div className="bg-red-900/10 border border-red-800/40 rounded-xl p-5">
                <h3 className="font-semibold text-red-400 mb-4">Impact: {selectedScenario.name}</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  {[
                    { label: "Equity Loss", value: impact.equityLoss, pct: selectedScenario.equityImpact },
                    { label: "Bond Impact", value: impact.bondLoss, pct: selectedScenario.bondImpact },
                    { label: "Real Estate Loss", value: impact.reLoss, pct: selectedScenario.realEstateImpact },
                    { label: "Alternatives Loss", value: impact.altLoss, pct: selectedScenario.altImpact },
                  ].map(item => (
                    <div key={item.label} className="bg-gray-900/50 rounded-lg p-3">
                      <p className="text-gray-400 text-xs mb-1">{item.label}</p>
                      <p className={`font-bold ${item.value < 0 ? "text-red-400" : "text-green-400"}`}>
                        {item.value < 0 ? "-" : "+"}{fmtCr(item.value)}
                      </p>
                      <p className="text-gray-500 text-xs">{item.pct}%</p>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-900/50 rounded-lg p-4">
                    <p className="text-gray-400 text-sm mb-1">Total Portfolio Loss</p>
                    <p className="text-red-400 text-2xl font-bold">-{fmtCr(impact.totalLoss)}</p>
                    <p className="text-gray-500 text-xs mt-1">
                      {((impact.totalLoss / PORTFOLIO.totalValue) * 100).toFixed(1)}% of total wealth
                    </p>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-4">
                    <p className="text-gray-400 text-sm mb-1">Surviving Portfolio Value</p>
                    <p className="text-white text-2xl font-bold">{fmtCr(impact.survivingValue)}</p>
                    <p className="text-gray-500 text-xs mt-1">
                      From {fmtCr(PORTFOLIO.totalValue)} current value
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* INSURANCE */}
        {activeTab === "insurance" && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4 mb-2">
              <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
                <p className="text-gray-400 text-xs mb-1">Active Policies</p>
                <p className="text-2xl font-bold text-green-400">{INSURANCE.filter(i => i.status === "active").length}</p>
              </div>
              <div className="bg-gray-900 rounded-xl p-4 border border-yellow-800/50">
                <p className="text-gray-400 text-xs mb-1">Expiring Soon</p>
                <p className="text-2xl font-bold text-yellow-400">{INSURANCE.filter(i => i.status === "expiring").length}</p>
              </div>
              <div className="bg-gray-900 rounded-xl p-4 border border-red-800/50">
                <p className="text-gray-400 text-xs mb-1">Gaps / Expired</p>
                <p className="text-2xl font-bold text-red-400">{INSURANCE.filter(i => i.status === "expired").length}</p>
              </div>
            </div>
            <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
              <div className="p-4 border-b border-gray-800">
                <h2 className="font-semibold">Insurance Coverage</h2>
              </div>
              <div className="divide-y divide-gray-800">
                {INSURANCE.map(ins => (
                  <div key={ins.id} className="p-4 flex items-center justify-between hover:bg-gray-800/30">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{ins.type}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${ins.status === "active" ? "bg-green-500/20 text-green-400" : ins.status === "expiring" ? "bg-yellow-500/20 text-yellow-400" : "bg-red-500/20 text-red-400"}`}>
                          {ins.status}
                        </span>
                      </div>
                      <p className="text-gray-400 text-xs mt-0.5">{ins.provider} · {ENTITIES.find(e => e.id === ins.entity)?.name}</p>
                      <p className="text-gray-500 text-xs">Expiry: {ins.expiryDate}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-white">{ins.coverAmount > 0 ? fmtCr(ins.coverAmount) : "❌ No Cover"}</p>
                      {ins.premium > 0 && <p className="text-gray-400 text-xs">Premium: {fmt(ins.premium)}/yr</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* COUNTERPARTY */}
        {activeTab === "counterparty" && (
          <div className="space-y-4">
            <div className="bg-yellow-900/20 border border-yellow-800/40 rounded-xl p-4 mb-2">
              <p className="text-yellow-400 text-sm font-medium">⚠️ Counterparty Risk</p>
              <p className="text-gray-300 text-sm mt-1">
                Total exposure across all counterparties: <span className="font-bold text-white">{fmtCr(COUNTERPARTIES.reduce((s, c) => s + c.exposure, 0))}</span>.
                Unrated counterparties represent significant concentration risk.
              </p>
            </div>
            <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
              <div className="p-4 border-b border-gray-800">
                <h2 className="font-semibold">Counterparty Exposure</h2>
              </div>
              <div className="divide-y divide-gray-800">
                {COUNTERPARTIES.sort((a, b) => b.exposure - a.exposure).map(cp => {
                  const totalExposure = COUNTERPARTIES.reduce((s, c) => s + c.exposure, 0);
                  const pct = ((cp.exposure / totalExposure) * 100).toFixed(1);
                  return (
                    <div key={cp.id} className="p-4 hover:bg-gray-800/30">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{cp.name}</p>
                            <span className="text-xs bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded">{cp.type}</span>
                            <span className={`text-xs font-medium ${riskLevelColor(cp.riskLevel)}`}>{cp.riskLevel} risk</span>
                          </div>
                          <p className="text-gray-500 text-xs">Rating: {cp.rating}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-white">{fmtCr(cp.exposure)}</p>
                          <p className="text-gray-400 text-xs">{pct}% of total</p>
                        </div>
                      </div>
                      <div className="w-full bg-gray-800 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full ${cp.riskLevel === "high" ? "bg-red-500" : cp.riskLevel === "medium" ? "bg-yellow-500" : "bg-green-500"}`}
                          style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}