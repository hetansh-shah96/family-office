"use client";
import { useState } from "react";
import Link from "next/link";
import StockSearch from "../lib/StockSearch";

const ENTITIES = [
  { id: "all", name: "All Entities", type: "Consolidated" },
  { id: "individual", name: "Rajesh Shah (Individual)", type: "Individual" },
  { id: "huf", name: "Shah HUF", type: "HUF" },
  { id: "pvtltd", name: "Shah Holdings Pvt Ltd", type: "Pvt Ltd" },
  { id: "trust", name: "Shah Family Trust", type: "Trust" },
  { id: "llp", name: "Shah Real Estate LLP", type: "LLP" },
];

const CURRENCIES = ["INR", "USD", "AED", "GBP", "SGD", "EUR"];

const FX_RATES: Record<string, number> = {
  INR: 1,
  USD: 83.5,
  AED: 22.7,
  GBP: 105.2,
  SGD: 61.8,
  EUR: 90.3,
};

const ASSET_TYPES = [
  // Equities
  "Listed Equities (NSE/BSE)",
  "US Equities (NYSE/NASDAQ)",
  "Global ETFs",
  // Mutual Funds & PMS
  "Mutual Funds — Equity",
  "Mutual Funds — Debt",
  "Mutual Funds — Hybrid",
  "Overnight Fund",
  "Liquid Fund (0-15 days)",
  "Ultra Short Term Fund (3-6 months)",
  "Low Duration Fund",
  "Short Term Fund",
  "Medium Duration Fund",
  "Long Duration Fund",
  "FMP (Fixed Maturity Plan)",
  "PMS",
  "AIF (Cat I)",
  "AIF (Cat II)",
  "AIF (Cat III)",
  // Fixed Income
  "Government Securities (G-Sec)",
  "Treasury Bills (T-Bills)",
  "Corporate Bonds / NCDs",
  "Tax-Free Bonds",
  "Sovereign Gold Bonds (SGB)",
  "RBI Floating Rate Bonds",
  "Fixed Deposits (FD)",
  "Corporate Fixed Deposits",
  "US Treasury Bonds",
  "Perpetual Bonds",
  // Real Estate
  "Real Estate - Residential",
  "Real Estate - Commercial",
  "REITs",
  "InvITs",
  "Fractional Real Estate",
  // Alternatives
  "Private Equity",
  "Pre-IPO / Startup",
  "Venture Capital Fund",
  "Hedge Fund",
  "Structured Credit / NCD",
  // Other
  "Crypto / Digital Assets",
  "Gold / Precious Metals",
  "Silver",
  "Commodities",
  "Passion Assets (Art/Cars/Watches)",
  "Lending (P2P / Business Loans)",
  "NPS",
  "PPF / EPF",
  "Other",
];

const ASSET_CATEGORIES: Record<string, string> = {
  "Listed Equities (NSE/BSE)": "Equities",
  "US Equities (NYSE/NASDAQ)": "Equities",
  "Global ETFs": "Equities",
  "Mutual Funds": "Funds",
  "PMS": "Funds",
  "AIF (Cat I)": "Funds",
  "AIF (Cat II)": "Funds",
  "AIF (Cat III)": "Funds",
  "Government Securities (G-Sec)": "Fixed Income",
  "Treasury Bills (T-Bills)": "Fixed Income",
  "Corporate Bonds / NCDs": "Fixed Income",
  "Tax-Free Bonds": "Fixed Income",
  "Sovereign Gold Bonds (SGB)": "Fixed Income",
  "RBI Floating Rate Bonds": "Fixed Income",
  "Fixed Deposits (FD)": "Fixed Income",
  "US Treasury Bonds": "Fixed Income",
  "Real Estate - Residential": "Real Estate",
  "Real Estate - Commercial": "Real Estate",
  "REITs": "Real Estate",
  "Fractional Real Estate": "Real Estate",
  "Private Equity": "Alternatives",
  "Pre-IPO / Startup": "Alternatives",
  "Venture Capital Fund": "Alternatives",
  "Hedge Fund": "Alternatives",
  "Crypto / Digital Assets": "Alternatives",
  "Gold / Precious Metals": "Alternatives",
  "Passion Assets (Art/Cars/Watches)": "Alternatives",
  "NPS": "Retirement",
  "PPF / EPF": "Retirement",
  "Other": "Other",
  "Mutual Funds — Equity": "Funds",
  "Mutual Funds — Debt": "Funds",
  "Mutual Funds — Hybrid": "Funds",
  "Overnight Fund": "Funds",
  "Liquid Fund (0-15 days)": "Funds",
  "Ultra Short Term Fund (3-6 months)": "Funds",
  "Low Duration Fund": "Funds",
  "Short Term Fund": "Funds",
  "Medium Duration Fund": "Funds",
  "Long Duration Fund": "Funds",
  "FMP (Fixed Maturity Plan)": "Fixed Income",
  "Corporate Fixed Deposits": "Fixed Income",
  "Perpetual Bonds": "Fixed Income",
  "InvITs": "Real Estate",
  "Structured Credit / NCD": "Alternatives",
  "Silver": "Alternatives",
  "Commodities": "Alternatives",
  "Lending (P2P / Business Loans)": "Alternatives",
};

interface TaxLot {
  date: string;
  quantity: number;
  costPrice: number;
  currency: string;
}

interface Asset {
  id: number;
  name: string;
  type: string;
  entity: string;
  currency: string;
  valueInOriginalCurrency: number;
  quantity?: number;
  currentPrice?: number;
  taxLots?: TaxLot[];
  // Fixed income specific
  couponRate?: number;
  maturityDate?: string;
  faceValue?: number;
  creditRating?: string;
  isTaxFree?: boolean;
  // PE/AIF specific
  irr?: number;
  moic?: number;
  capitalCalled?: number;
  totalCommitment?: number;
  notes?: string;
}

const INITIAL_ASSETS: Asset[] = [
  {
    id: 1, name: "Reliance Industries", type: "Listed Equities (NSE/BSE)", entity: "individual",
    currency: "INR", valueInOriginalCurrency: 500000, quantity: 100, currentPrice: 5000,
    taxLots: [{ date: "2022-03-15", quantity: 100, costPrice: 4200, currency: "INR" }],
  },
  {
    id: 2, name: "HDFC Flexi Cap Fund", type: "Mutual Funds", entity: "individual",
    currency: "INR", valueInOriginalCurrency: 250000,
  },
  {
    id: 3, name: "Mumbai Commercial Property", type: "Real Estate - Commercial", entity: "llp",
    currency: "INR", valueInOriginalCurrency: 15000000,
  },
  {
    id: 4, name: "7.26% GOI 2033", type: "Government Securities (G-Sec)", entity: "pvtltd",
    currency: "INR", valueInOriginalCurrency: 2000000,
    faceValue: 2000000, couponRate: 7.26, maturityDate: "2033-08-15", creditRating: "AAA (Sovereign)",
  },
  {
    id: 5, name: "NHAI Tax-Free Bond", type: "Tax-Free Bonds", entity: "huf",
    currency: "INR", valueInOriginalCurrency: 500000,
    faceValue: 500000, couponRate: 7.11, maturityDate: "2031-03-20", isTaxFree: true, creditRating: "AAA",
  },
  {
    id: 6, name: "Apple Inc (AAPL)", type: "US Equities (NYSE/NASDAQ)", entity: "individual",
    currency: "USD", valueInOriginalCurrency: 12000, quantity: 60, currentPrice: 200,
    taxLots: [{ date: "2023-01-10", quantity: 60, costPrice: 155, currency: "USD" }],
  },
  {
    id: 7, name: "Tata Nexarc AIF Cat II", type: "AIF (Cat II)", entity: "pvtltd",
    currency: "INR", valueInOriginalCurrency: 5000000,
    irr: 18.5, moic: 1.4, capitalCalled: 5000000, totalCommitment: 10000000,
  },
  {
    id: 8, name: "SGB Series XII", type: "Sovereign Gold Bonds (SGB)", entity: "huf",
    currency: "INR", valueInOriginalCurrency: 320000,
    couponRate: 2.5, maturityDate: "2031-11-30", isTaxFree: false,
  },
  {
    id: 9, name: "HDFC Bank FD", type: "Fixed Deposits (FD)", entity: "individual",
    currency: "INR", valueInOriginalCurrency: 1000000,
    couponRate: 7.1, maturityDate: "2025-12-31",
  },
  {
    id: 10, name: "Dubai Apartment", type: "Real Estate - Residential", entity: "individual",
    currency: "AED", valueInOriginalCurrency: 800000,
  },
  {
    id: 11, name: "Nippon Overnight Fund", type: "Overnight Fund", entity: "individual",
    currency: "INR", valueInOriginalCurrency: 5000000,
    notes: "Parked funds — 1-day maturity, near-zero risk",
  },
  {
    id: 12, name: "HDFC Liquid Fund", type: "Liquid Fund (0-15 days)", entity: "pvtltd",
    currency: "INR", valueInOriginalCurrency: 8000000,
    notes: "Operating reserve — 0-15 day maturity",
  },
  {
    id: 13, name: "SBI FMP Series 47", type: "FMP (Fixed Maturity Plan)", entity: "pvtltd",
    currency: "INR", valueInOriginalCurrency: 3000000,
    couponRate: 7.45, maturityDate: "2026-03-15", isTaxFree: false,
    notes: "1100-day FMP — indexation benefit on redemption",
  },
  {
    id: 14, name: "IndiGrid InvIT", type: "InvITs", entity: "individual",
    currency: "INR", valueInOriginalCurrency: 2500000,
    couponRate: 9.2, notes: "Infrastructure investment trust — power transmission",
  },
  {
    id: 15, name: "IIFL P2P Lending", type: "Lending (P2P / Business Loans)", entity: "pvtltd",
    currency: "INR", valueInOriginalCurrency: 1500000,
    couponRate: 14.5, notes: "P2P lending portfolio — diversified across 200+ borrowers",
  },
];

export default function Portfolio() {
  const [assets, setAssets] = useState<Asset[]>(INITIAL_ASSETS);
  const [selectedEntity, setSelectedEntity] = useState("all");
  const [displayCurrency, setDisplayCurrency] = useState("INR");
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "fixed-income" | "equities" | "real-estate" | "alternatives">("all");
  const [form, setForm] = useState({
    name: "", type: "Listed Equities (NSE/BSE)", entity: "individual",
    currency: "INR", value: "", quantity: "", currentPrice: "",
    couponRate: "", maturityDate: "", faceValue: "", creditRating: "",
    isTaxFree: false, totalCommitment: "", capitalCalled: "", irr: "", moic: "", notes: "",
  });

  const toDisplayCurrency = (value: number, fromCurrency: string) => {
    const inINR = value * FX_RATES[fromCurrency];
    return inINR / FX_RATES[displayCurrency];
  };

  const filteredAssets = assets.filter(a => {
    const entityMatch = selectedEntity === "all" || a.entity === selectedEntity;
    const tabMatch =
      activeTab === "all" ||
      (activeTab === "fixed-income" && ASSET_CATEGORIES[a.type] === "Fixed Income") ||
      (activeTab === "equities" && ASSET_CATEGORIES[a.type] === "Equities") ||
      (activeTab === "real-estate" && ASSET_CATEGORIES[a.type] === "Real Estate") ||
      (activeTab === "alternatives" && ASSET_CATEGORIES[a.type] === "Alternatives");
    return entityMatch && tabMatch;
  });

  const totalValue = filteredAssets.reduce((sum, a) =>
    sum + toDisplayCurrency(a.valueInOriginalCurrency, a.currency), 0);

  const categoryBreakdown = ["Equities", "Fixed Income", "Funds", "Real Estate", "Alternatives", "Retirement"].map(cat => {
    const catAssets = filteredAssets.filter(a => ASSET_CATEGORIES[a.type] === cat);
    const value = catAssets.reduce((sum, a) => sum + toDisplayCurrency(a.valueInOriginalCurrency, a.currency), 0);
    return { cat, value, count: catAssets.length };
  }).filter(c => c.count > 0);

  const currencyBreakdown = CURRENCIES.map(cur => {
    const value = filteredAssets.filter(a => a.currency === cur)
      .reduce((sum, a) => sum + toDisplayCurrency(a.valueInOriginalCurrency, a.currency), 0);
    return { cur, value };
  }).filter(c => c.value > 0);

  const handleAdd = () => {
    if (!form.name || !form.value) return;
    const newAsset: Asset = {
      id: Date.now(), name: form.name, type: form.type, entity: form.entity,
      currency: form.currency, valueInOriginalCurrency: parseFloat(form.value),
      quantity: form.quantity ? parseFloat(form.quantity) : undefined,
      currentPrice: form.currentPrice ? parseFloat(form.currentPrice) : undefined,
      couponRate: form.couponRate ? parseFloat(form.couponRate) : undefined,
      maturityDate: form.maturityDate || undefined,
      faceValue: form.faceValue ? parseFloat(form.faceValue) : undefined,
      creditRating: form.creditRating || undefined,
      isTaxFree: form.isTaxFree,
      totalCommitment: form.totalCommitment ? parseFloat(form.totalCommitment) : undefined,
      capitalCalled: form.capitalCalled ? parseFloat(form.capitalCalled) : undefined,
      irr: form.irr ? parseFloat(form.irr) : undefined,
      moic: form.moic ? parseFloat(form.moic) : undefined,
      notes: form.notes || undefined,
    };
    setAssets([...assets, newAsset]);
    setForm({
      name: "", type: "Listed Equities (NSE/BSE)", entity: "individual",
      currency: "INR", value: "", quantity: "", currentPrice: "",
      couponRate: "", maturityDate: "", faceValue: "", creditRating: "",
      isTaxFree: false, totalCommitment: "", capitalCalled: "", irr: "", moic: "", notes: "",
    });
    setShowForm(false);
  };

  const fmt = (value: number) => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: displayCurrency,
    maximumFractionDigits: 0,
  }).format(value);

  const fmtOrig = (value: number, currency: string) => new Intl.NumberFormat("en-IN", {
    style: "currency", currency,
    maximumFractionDigits: 0,
  }).format(value);

  const isFixedIncome = (type: string) => ASSET_CATEGORIES[type] === "Fixed Income";
  const isAlternative = (type: string) => ["AIF (Cat I)", "AIF (Cat II)", "AIF (Cat III)", "Private Equity", "Venture Capital Fund", "Hedge Fund"].includes(type);

  const catColors: Record<string, string> = {
    "Equities": "text-blue-400", "Fixed Income": "text-green-400",
    "Funds": "text-purple-400", "Real Estate": "text-orange-400",
    "Alternatives": "text-pink-400", "Retirement": "text-cyan-400",
  };

  const catIcons: Record<string, string> = {
    "Equities": "📈", "Fixed Income": "🏦", "Funds": "💰",
    "Real Estate": "🏠", "Alternatives": "🔮", "Retirement": "🎯",
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/" className="text-gray-500 text-sm hover:text-white mb-1 block">← Dashboard</Link>
            <h1 className="text-3xl font-bold">Portfolio</h1>
            <p className="text-gray-400 text-sm">Multi-entity · Multi-currency · All asset classes</p>
          </div>
          <button onClick={() => setShowForm(!showForm)}
            className="bg-green-500 hover:bg-green-600 text-white px-5 py-2.5 rounded-xl font-medium transition-colors">
            + Add Asset
          </button>
        </div>

        {/* Entity + Currency Selectors */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Entity:</span>
            <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-green-500"
              value={selectedEntity} onChange={e => setSelectedEntity(e.target.value)}>
              {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Display Currency:</span>
            <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-green-500"
              value={displayCurrency} onChange={e => setDisplayCurrency(e.target.value)}>
              {CURRENCIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {/* Total Net Worth */}
        <div className="bg-gradient-to-r from-green-900/30 to-gray-900 rounded-2xl p-6 border border-green-800/40 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-400 text-sm mb-1">
                {selectedEntity === "all" ? "Consolidated Net Worth" : ENTITIES.find(e => e.id === selectedEntity)?.name}
              </p>
              <p className="text-4xl font-bold text-green-400">{fmt(totalValue)}</p>
              <p className="text-gray-500 text-sm mt-1">{filteredAssets.length} assets · {displayCurrency} equivalent</p>
            </div>
            <div className="text-right">
              <p className="text-gray-400 text-xs mb-2">Currency Exposure</p>
              {currencyBreakdown.map(c => (
                <div key={c.cur} className="flex items-center gap-2 justify-end mb-1">
                  <span className="text-gray-400 text-xs">{c.cur}</span>
                  <span className="text-white text-xs font-medium">{((c.value / totalValue) * 100).toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          {categoryBreakdown.map(c => (
            <div key={c.cat} className="bg-gray-900 rounded-xl p-4 border border-gray-800">
              <p className="text-lg mb-1">{catIcons[c.cat]}</p>
              <p className={`text-xs font-medium mb-1 ${catColors[c.cat]}`}>{c.cat}</p>
              <p className="text-sm font-bold text-white">{fmt(c.value)}</p>
              <p className="text-gray-500 text-xs">{((c.value / totalValue) * 100).toFixed(1)}%</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4 overflow-x-auto">
          {[
            { key: "all", label: "All Assets" },
            { key: "equities", label: "📈 Equities" },
            { key: "fixed-income", label: "🏦 Fixed Income" },
            { key: "real-estate", label: "🏠 Real Estate" },
            { key: "alternatives", label: "🔮 Alternatives" },
          ].map(tab => (
            <button key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${activeTab === tab.key ? "bg-green-500 text-white" : "bg-gray-900 text-gray-400 hover:text-white border border-gray-800"}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Add Form */}
        {showForm && (
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-700 mb-6">
            <h2 className="text-lg font-semibold mb-4">Add New Asset</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-gray-400 text-xs block mb-1">Asset Name *</label>
                <StockSearch
                  value={form.name}
                  onChange={(name, stock) => setForm({
                      ...form,
                      name,
                      ...(stock ? {
                      currency: stock.exchange === "NYSE" || stock.exchange === "NASDAQ" ? "USD" : "INR",
                      type: stock.marketCap === "ETF" ? "Global ETFs" :
                      stock.exchange === "NYSE" || stock.exchange === "NASDAQ" ? "US Equities (NYSE/NASDAQ)" :
                    "Listed Equities (NSE/BSE)",
                    } : {})
                    })}
  placeholder="Search company name or ticker..."
/>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Asset Type *</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                  value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  {ASSET_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Entity *</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                  value={form.entity} onChange={e => setForm({ ...form, entity: e.target.value })}>
                  {ENTITIES.filter(e => e.id !== "all").map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Currency *</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                  value={form.currency} onChange={e => setForm({ ...form, currency: e.target.value })}>
                  {CURRENCIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Current Value ({form.currency}) *</label>
                <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                  placeholder="1000000" value={form.value} onChange={e => setForm({ ...form, value: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Quantity / Units</label>
                <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                  placeholder="100" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
              </div>

              {/* Fixed Income Fields */}
              {isFixedIncome(form.type) && (<>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Face Value ({form.currency})</label>
                  <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                    placeholder="1000000" value={form.faceValue} onChange={e => setForm({ ...form, faceValue: e.target.value })} />
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Coupon / Interest Rate (%)</label>
                  <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                    placeholder="7.26" value={form.couponRate} onChange={e => setForm({ ...form, couponRate: e.target.value })} />
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Maturity Date</label>
                  <input type="date" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                    value={form.maturityDate} onChange={e => setForm({ ...form, maturityDate: e.target.value })} />
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Credit Rating</label>
                  <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                    placeholder="AAA / AA+ / BBB" value={form.creditRating} onChange={e => setForm({ ...form, creditRating: e.target.value })} />
                </div>
                <div className="flex items-center gap-2 mt-4">
                  <input type="checkbox" id="taxfree" checked={form.isTaxFree} onChange={e => setForm({ ...form, isTaxFree: e.target.checked })} className="w-4 h-4 accent-green-500" />
                  <label htmlFor="taxfree" className="text-gray-300 text-sm">Tax-Free Interest</label>
                </div>
              </>)}

              {/* PE/AIF Fields */}
              {isAlternative(form.type) && (<>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Total Commitment ({form.currency})</label>
                  <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                    placeholder="10000000" value={form.totalCommitment} onChange={e => setForm({ ...form, totalCommitment: e.target.value })} />
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Capital Called ({form.currency})</label>
                  <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                    placeholder="5000000" value={form.capitalCalled} onChange={e => setForm({ ...form, capitalCalled: e.target.value })} />
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">IRR (%)</label>
                  <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                    placeholder="18.5" value={form.irr} onChange={e => setForm({ ...form, irr: e.target.value })} />
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">MOIC</label>
                  <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                    placeholder="1.4" value={form.moic} onChange={e => setForm({ ...form, moic: e.target.value })} />
                </div>
              </>)}

              <div className="md:col-span-3">
                <label className="text-gray-400 text-xs block mb-1">Notes</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                  placeholder="Optional notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleAdd} className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors">Add Asset</button>
              <button onClick={() => setShowForm(false)} className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors">Cancel</button>
            </div>
          </div>
        )}

        {/* Asset List */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
          <div className="p-4 border-b border-gray-800 flex justify-between items-center">
            <h2 className="font-semibold">Assets ({filteredAssets.length})</h2>
            <p className="text-gray-400 text-sm">Values in {displayCurrency}</p>
          </div>
          <div className="divide-y divide-gray-800">
            {filteredAssets.map(asset => {
              const displayValue = toDisplayCurrency(asset.valueInOriginalCurrency, asset.currency);
              const cat = ASSET_CATEGORIES[asset.type];
              const pct = totalValue > 0 ? ((displayValue / totalValue) * 100).toFixed(1) : "0";
              const taxLot = asset.taxLots?.[0];
              const gainPct = taxLot && asset.currentPrice
                ? (((asset.currentPrice - taxLot.costPrice) / taxLot.costPrice) * 100).toFixed(2)
                : null;

              return (
                <div key={asset.id} className="p-4 hover:bg-gray-800/40 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="text-xl mt-0.5">{catIcons[cat]}</div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{asset.name}</p>
                          {asset.isTaxFree && <span className="text-xs bg-green-900/50 text-green-400 px-1.5 py-0.5 rounded">Tax-Free</span>}
                          {asset.currency !== "INR" && <span className="text-xs bg-blue-900/50 text-blue-400 px-1.5 py-0.5 rounded">{asset.currency}</span>}
                        </div>
                        <p className="text-gray-400 text-xs mt-0.5">
                          {asset.type} · {ENTITIES.find(e => e.id === asset.entity)?.name}
                          {asset.quantity ? ` · ${asset.quantity} units` : ""}
                        </p>
                        {/* Fixed Income Details */}
                        {asset.couponRate && (
                          <p className="text-yellow-400 text-xs mt-1">
                            {asset.couponRate}% coupon
                            {asset.maturityDate ? ` · Matures ${asset.maturityDate}` : ""}
                            {asset.creditRating ? ` · ${asset.creditRating}` : ""}
                          </p>
                        )}
                        {/* PE/AIF Details */}
                        {asset.totalCommitment && (
                          <div className="mt-1">
                            <p className="text-purple-400 text-xs">
                              Called: {fmtOrig(asset.capitalCalled || 0, asset.currency)} / {fmtOrig(asset.totalCommitment, asset.currency)}
                              {asset.irr ? ` · IRR: ${asset.irr}%` : ""}
                              {asset.moic ? ` · MOIC: ${asset.moic}x` : ""}
                            </p>
                            <div className="w-32 bg-gray-800 rounded-full h-1 mt-1">
                              <div className="h-1 rounded-full bg-purple-500"
                                style={{ width: `${((asset.capitalCalled || 0) / asset.totalCommitment) * 100}%` }} />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-400">{fmt(displayValue)}</p>
                      {asset.currency !== displayCurrency && (
                        <p className="text-gray-500 text-xs">{fmtOrig(asset.valueInOriginalCurrency, asset.currency)}</p>
                      )}
                      <p className="text-gray-500 text-xs">{pct}% of portfolio</p>
                      {gainPct && (
                        <p className={`text-xs font-medium mt-0.5 ${parseFloat(gainPct) >= 0 ? "text-green-400" : "text-red-400"}`}>
                          {parseFloat(gainPct) >= 0 ? "▲" : "▼"} {Math.abs(parseFloat(gainPct))}%
                        </p>
                      )}
                      <button onClick={() => setAssets(assets.filter(a => a.id !== asset.id))}
                        className="text-gray-600 hover:text-red-400 transition-colors text-xs mt-1">✕ remove</button>
                    </div>
                  </div>
                </div>
              );
            })}
            {filteredAssets.length === 0 && (
              <div className="p-8 text-center text-gray-500">No assets found for this filter</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}