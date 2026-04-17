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

type TaxRegime = "new" | "old";
type GainType = "STCG" | "LTCG";

interface TaxLot {
  id: number;
  assetName: string;
  assetType: string;
  entity: string;
  purchaseDate: string;
  purchasePrice: number;
  currentPrice: number;
  quantity: number;
  currency: string;
  isTaxFree: boolean;
}

interface Sale {
  id: number;
  lotId: number;
  assetName: string;
  entity: string;
  saleDate: string;
  salePrice: number;
  quantity: number;
  purchaseDate: string;
  purchasePrice: number;
  gainType: GainType;
  gain: number;
  taxRate: number;
  taxPayable: number;
  assetType: string;
}

const ASSET_TYPES = [
  "Listed Equities",
  "Equity Mutual Funds",
  "Debt Mutual Funds",
  "Real Estate",
  "Unlisted Shares",
  "Bonds / NCDs",
  "Gold / SGBs",
  "Crypto",
  "Other",
];

// Tax rates as per IT Act 2025 (effective April 2026)
const TAX_RULES: Record<string, { stcgRate: number; ltcgRate: number; ltcgMonths: number; ltcgExemptionLimit: number }> = {
  "Listed Equities":       { stcgRate: 20, ltcgRate: 12.5, ltcgMonths: 12, ltcgExemptionLimit: 125000 },
  "Equity Mutual Funds":   { stcgRate: 20, ltcgRate: 12.5, ltcgMonths: 12, ltcgExemptionLimit: 125000 },
  "Debt Mutual Funds":     { stcgRate: 30, ltcgRate: 30,   ltcgMonths: 24, ltcgExemptionLimit: 0 },
  "Real Estate":           { stcgRate: 30, ltcgRate: 12.5, ltcgMonths: 24, ltcgExemptionLimit: 0 },
  "Unlisted Shares":       { stcgRate: 30, ltcgRate: 12.5, ltcgMonths: 24, ltcgExemptionLimit: 0 },
  "Bonds / NCDs":          { stcgRate: 30, ltcgRate: 12.5, ltcgMonths: 12, ltcgExemptionLimit: 0 },
  "Gold / SGBs":           { stcgRate: 30, ltcgRate: 12.5, ltcgMonths: 24, ltcgExemptionLimit: 0 },
  "Crypto":                { stcgRate: 30, ltcgRate: 30,   ltcgMonths: 36, ltcgExemptionLimit: 0 },
  "Other":                 { stcgRate: 30, ltcgRate: 20,   ltcgMonths: 24, ltcgExemptionLimit: 0 },
};

const INITIAL_LOTS: TaxLot[] = [
  { id: 1, assetName: "Reliance Industries", assetType: "Listed Equities", entity: "individual", purchaseDate: "2022-03-15", purchasePrice: 4200, currentPrice: 5000, quantity: 100, currency: "INR", isTaxFree: false },
  { id: 2, assetName: "Reliance Industries", assetType: "Listed Equities", entity: "individual", purchaseDate: "2023-08-10", purchasePrice: 4600, currentPrice: 5000, quantity: 50, currency: "INR", isTaxFree: false },
  { id: 3, assetName: "HDFC Flexi Cap Fund", assetType: "Equity Mutual Funds", entity: "individual", purchaseDate: "2021-06-01", purchasePrice: 450, currentPrice: 720, quantity: 500, currency: "INR", isTaxFree: false },
  { id: 4, assetName: "Mumbai Commercial Property", assetType: "Real Estate", entity: "llp", purchaseDate: "2018-04-20", purchasePrice: 8000000, currentPrice: 15000000, quantity: 1, currency: "INR", isTaxFree: false },
  { id: 5, assetName: "NHAI Tax-Free Bond", assetType: "Bonds / NCDs", entity: "huf", purchaseDate: "2020-03-20", purchasePrice: 1000, currentPrice: 1050, quantity: 500, currency: "INR", isTaxFree: true },
  { id: 6, assetName: "Apple Inc (AAPL)", assetType: "Listed Equities", entity: "individual", purchaseDate: "2023-01-10", purchasePrice: 12950, currentPrice: 16700, quantity: 60, currency: "INR", isTaxFree: false },
  { id: 7, assetName: "SGB Series XII", assetType: "Gold / SGBs", entity: "huf", purchaseDate: "2023-11-30", purchasePrice: 5900, currentPrice: 7200, quantity: 50, currency: "INR", isTaxFree: false },
  { id: 8, assetName: "Tata Nexarc AIF Cat II", assetType: "Unlisted Shares", entity: "pvtltd", purchaseDate: "2022-07-01", purchasePrice: 3500000, currentPrice: 5000000, quantity: 1, currency: "INR", isTaxFree: false },
];

const INITIAL_SALES: Sale[] = [
  {
    id: 1, lotId: 1, assetName: "Infosys Ltd", entity: "individual",
    saleDate: "2025-02-10", salePrice: 1800, quantity: 200,
    purchaseDate: "2023-06-15", purchasePrice: 1400,
    gainType: "LTCG", gain: 80000, taxRate: 12.5, taxPayable: 0,
    assetType: "Listed Equities",
  },
  {
    id: 2, lotId: 2, assetName: "HDFC Bank", entity: "individual",
    saleDate: "2025-03-20", salePrice: 1650, quantity: 100,
    purchaseDate: "2024-11-10", purchasePrice: 1500,
    gainType: "STCG", gain: 15000, taxRate: 20, taxPayable: 3000,
    assetType: "Listed Equities",
  },
];

function monthsBetween(d1: string, d2: string): number {
  const date1 = new Date(d1);
  const date2 = new Date(d2);
  return (date2.getFullYear() - date1.getFullYear()) * 12 + (date2.getMonth() - date1.getMonth());
}

export default function TaxPage() {
  const [lots, setLots] = useState<TaxLot[]>(INITIAL_LOTS);
  const [sales, setSales] = useState<Sale[]>(INITIAL_SALES);
  const [selectedEntity, setSelectedEntity] = useState("all");
  const [activeTab, setActiveTab] = useState<"lots" | "harvesting" | "sales" | "summary">("lots");
  const [showLotForm, setShowLotForm] = useState(false);
  const [showSaleForm, setShowSaleForm] = useState(false);
  const [taxRegime] = useState<TaxRegime>("new");

  const [lotForm, setLotForm] = useState({
    assetName: "", assetType: "Listed Equities", entity: "individual",
    purchaseDate: "", purchasePrice: "", currentPrice: "",
    quantity: "", currency: "INR", isTaxFree: false,
  });

  const [saleForm, setSaleForm] = useState({
    assetName: "", assetType: "Listed Equities", entity: "individual",
    purchaseDate: "", purchasePrice: "", saleDate: "", salePrice: "", quantity: "",
  });

  const filteredLots = lots.filter(l => selectedEntity === "all" || l.entity === selectedEntity);
  const filteredSales = sales.filter(s => selectedEntity === "all" || s.entity === selectedEntity);

  // Unrealised gains per lot
  const lotsWithGains = filteredLots.map(lot => {
    const rules = TAX_RULES[lot.assetType];
    const holdingMonths = monthsBetween(lot.purchaseDate, new Date().toISOString().split("T")[0]);
    const isLTCG = holdingMonths >= rules.ltcgMonths;
    const gainType: GainType = isLTCG ? "LTCG" : "STCG";
    const totalGain = (lot.currentPrice - lot.purchasePrice) * lot.quantity;
    const taxRate = isLTCG ? rules.ltcgRate : rules.stcgRate;
    const taxableGain = isLTCG ? Math.max(0, totalGain - rules.ltcgExemptionLimit) : totalGain;
    const estimatedTax = lot.isTaxFree ? 0 : (taxableGain * taxRate) / 100;
    return { ...lot, holdingMonths, gainType, totalGain, taxRate, estimatedTax, taxableGain, rules };
  });

  // Tax-loss harvesting candidates (unrealised losses)
  const harvestingCandidates = lotsWithGains.filter(l => l.totalGain < 0);
  const totalHarvestableLoss = harvestingCandidates.reduce((s, l) => s + Math.abs(l.totalGain), 0);

  // Realised gains summary
  const realisedSTCG = filteredSales.filter(s => s.gainType === "STCG").reduce((s, sale) => s + sale.gain, 0);
  const realisedLTCG = filteredSales.filter(s => s.gainType === "LTCG").reduce((s, sale) => s + sale.gain, 0);
  const taxPaidSTCG = filteredSales.filter(s => s.gainType === "STCG").reduce((s, sale) => s + sale.taxPayable, 0);
  const taxPaidLTCG = filteredSales.filter(s => s.gainType === "LTCG").reduce((s, sale) => s + sale.taxPayable, 0);

  // Unrealised gains summary
  const unrealisedGains = lotsWithGains.filter(l => l.totalGain > 0).reduce((s, l) => s + l.totalGain, 0);
  const estimatedUnrealisedTax = lotsWithGains.reduce((s, l) => s + l.estimatedTax, 0);

  const handleAddLot = () => {
    if (!lotForm.assetName || !lotForm.purchaseDate || !lotForm.purchasePrice) return;
    setLots([...lots, {
      id: Date.now(), assetName: lotForm.assetName, assetType: lotForm.assetType,
      entity: lotForm.entity, purchaseDate: lotForm.purchaseDate,
      purchasePrice: parseFloat(lotForm.purchasePrice),
      currentPrice: parseFloat(lotForm.currentPrice) || parseFloat(lotForm.purchasePrice),
      quantity: parseFloat(lotForm.quantity) || 1,
      currency: lotForm.currency, isTaxFree: lotForm.isTaxFree,
    }]);
    setShowLotForm(false);
  };

  const handleAddSale = () => {
    if (!saleForm.assetName || !saleForm.saleDate || !saleForm.salePrice) return;
    const rules = TAX_RULES[saleForm.assetType];
    const holdingMonths = monthsBetween(saleForm.purchaseDate, saleForm.saleDate);
    const isLTCG = holdingMonths >= rules.ltcgMonths;
    const gain = (parseFloat(saleForm.salePrice) - parseFloat(saleForm.purchasePrice)) * parseFloat(saleForm.quantity || "1");
    const taxRate = isLTCG ? rules.ltcgRate : rules.stcgRate;
    const taxableGain = isLTCG ? Math.max(0, gain - rules.ltcgExemptionLimit) : gain;
    const taxPayable = Math.max(0, (taxableGain * taxRate) / 100);
    setSales([...sales, {
      id: Date.now(), lotId: 0, assetName: saleForm.assetName,
      entity: saleForm.entity, saleDate: saleForm.saleDate,
      salePrice: parseFloat(saleForm.salePrice),
      quantity: parseFloat(saleForm.quantity || "1"),
      purchaseDate: saleForm.purchaseDate,
      purchasePrice: parseFloat(saleForm.purchasePrice),
      gainType: isLTCG ? "LTCG" : "STCG",
      gain, taxRate, taxPayable, assetType: saleForm.assetType,
    }]);
    setShowSaleForm(false);
  };

  const fmt = (n: number) => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0,
  }).format(n);

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/" className="text-gray-500 text-sm hover:text-white mb-1 block">← Dashboard</Link>
            <h1 className="text-3xl font-bold">Tax & Capital Gains</h1>
            <p className="text-gray-400 text-sm">Tax Lots · STCG/LTCG · Harvesting · IT Act 2025</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowLotForm(!showLotForm)}
              className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
              + Add Tax Lot
            </button>
            <button onClick={() => setShowSaleForm(!showSaleForm)}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
              + Record Sale
            </button>
          </div>
        </div>

        {/* Entity Selector */}
        <div className="flex items-center gap-2 mb-6">
          <span className="text-gray-400 text-sm">Entity:</span>
          <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-orange-500"
            value={selectedEntity} onChange={e => setSelectedEntity(e.target.value)}>
            <option value="all">All Entities</option>
            {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
          <span className="ml-4 text-xs bg-orange-900/40 text-orange-400 px-2 py-1 rounded">
            Regime: IT Act 2025 (New)
          </span>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Unrealised Gains</p>
            <p className="text-xl font-bold text-green-400">{fmt(unrealisedGains)}</p>
            <p className="text-gray-500 text-xs mt-1">If sold today</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-orange-800/50">
            <p className="text-gray-400 text-xs mb-1">Est. Tax on Unrealised</p>
            <p className="text-xl font-bold text-orange-400">{fmt(estimatedUnrealisedTax)}</p>
            <p className="text-gray-500 text-xs mt-1">Potential liability</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Realised STCG</p>
            <p className="text-xl font-bold text-yellow-400">{fmt(realisedSTCG)}</p>
            <p className="text-gray-500 text-xs mt-1">Tax: {fmt(taxPaidSTCG)}</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Realised LTCG</p>
            <p className="text-xl font-bold text-blue-400">{fmt(realisedLTCG)}</p>
            <p className="text-gray-500 text-xs mt-1">Tax: {fmt(taxPaidLTCG)}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { key: "lots", label: "📦 Tax Lots" },
            { key: "harvesting", label: "🌾 Tax-Loss Harvesting" },
            { key: "sales", label: "💸 Realised Sales" },
            { key: "summary", label: "📋 Tax Summary" },
          ].map(tab => (
            <button key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === tab.key ? "bg-orange-500 text-white" : "bg-gray-900 text-gray-400 hover:text-white border border-gray-800"}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Add Lot Form */}
        {showLotForm && (
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-700 mb-6">
            <h2 className="text-lg font-semibold mb-4">Add Tax Lot</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-gray-400 text-xs block mb-1">Asset Name *</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-orange-500"
                  placeholder="e.g. Reliance Industries" value={lotForm.assetName}
                  onChange={e => setLotForm({ ...lotForm, assetName: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Asset Type</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-orange-500"
                  value={lotForm.assetType} onChange={e => setLotForm({ ...lotForm, assetType: e.target.value })}>
                  {ASSET_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Entity</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-orange-500"
                  value={lotForm.entity} onChange={e => setLotForm({ ...lotForm, entity: e.target.value })}>
                  {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Purchase Date *</label>
                <input type="date" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-orange-500"
                  value={lotForm.purchaseDate} onChange={e => setLotForm({ ...lotForm, purchaseDate: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Purchase Price (per unit) *</label>
                <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-orange-500"
                  placeholder="4200" value={lotForm.purchasePrice}
                  onChange={e => setLotForm({ ...lotForm, purchasePrice: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Current Price (per unit)</label>
                <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-orange-500"
                  placeholder="5000" value={lotForm.currentPrice}
                  onChange={e => setLotForm({ ...lotForm, currentPrice: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Quantity</label>
                <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-orange-500"
                  placeholder="100" value={lotForm.quantity}
                  onChange={e => setLotForm({ ...lotForm, quantity: e.target.value })} />
              </div>
              <div className="flex items-center gap-2 mt-4">
                <input type="checkbox" id="taxfree" checked={lotForm.isTaxFree}
                  onChange={e => setLotForm({ ...lotForm, isTaxFree: e.target.checked })}
                  className="w-4 h-4 accent-green-500" />
                <label htmlFor="taxfree" className="text-gray-300 text-sm">Tax-Free Asset</label>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleAddLot} className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg text-sm font-medium">Add Lot</button>
              <button onClick={() => setShowLotForm(false)} className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg text-sm font-medium">Cancel</button>
            </div>
          </div>
        )}

        {/* Add Sale Form */}
        {showSaleForm && (
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-700 mb-6">
            <h2 className="text-lg font-semibold mb-4">Record Sale</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-gray-400 text-xs block mb-1">Asset Name *</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-red-500"
                  placeholder="e.g. Infosys Ltd" value={saleForm.assetName}
                  onChange={e => setSaleForm({ ...saleForm, assetName: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Asset Type</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-red-500"
                  value={saleForm.assetType} onChange={e => setSaleForm({ ...saleForm, assetType: e.target.value })}>
                  {ASSET_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Entity</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-red-500"
                  value={saleForm.entity} onChange={e => setSaleForm({ ...saleForm, entity: e.target.value })}>
                  {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Purchase Date</label>
                <input type="date" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-red-500"
                  value={saleForm.purchaseDate} onChange={e => setSaleForm({ ...saleForm, purchaseDate: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Purchase Price (per unit)</label>
                <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-red-500"
                  placeholder="1400" value={saleForm.purchasePrice}
                  onChange={e => setSaleForm({ ...saleForm, purchasePrice: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Quantity</label>
                <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-red-500"
                  placeholder="100" value={saleForm.quantity}
                  onChange={e => setSaleForm({ ...saleForm, quantity: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Sale Date *</label>
                <input type="date" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-red-500"
                  value={saleForm.saleDate} onChange={e => setSaleForm({ ...saleForm, saleDate: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Sale Price (per unit) *</label>
                <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-red-500"
                  placeholder="1800" value={saleForm.salePrice}
                  onChange={e => setSaleForm({ ...saleForm, salePrice: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleAddSale} className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg text-sm font-medium">Record Sale</button>
              <button onClick={() => setShowSaleForm(false)} className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg text-sm font-medium">Cancel</button>
            </div>
          </div>
        )}

        {/* TAX LOTS TAB */}
        {activeTab === "lots" && (
          <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
            <div className="p-4 border-b border-gray-800">
              <h2 className="font-semibold">Tax Lots ({filteredLots.length})</h2>
              <p className="text-gray-500 text-xs mt-0.5">Each purchase is tracked separately for STCG/LTCG classification</p>
            </div>
            <div className="divide-y divide-gray-800">
              {lotsWithGains.map(lot => (
                <div key={lot.id} className="p-4 hover:bg-gray-800/30 transition-colors">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{lot.assetName}</p>
                        {lot.isTaxFree && <span className="text-xs bg-green-900/50 text-green-400 px-1.5 py-0.5 rounded">Tax-Free</span>}
                        <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${lot.gainType === "LTCG" ? "bg-blue-900/50 text-blue-400" : "bg-yellow-900/50 text-yellow-400"}`}>
                          {lot.gainType}
                        </span>
                      </div>
                      <p className="text-gray-400 text-xs mt-0.5">
                        {lot.assetType} · {ENTITIES.find(e => e.id === lot.entity)?.name}
                      </p>
                      <p className="text-gray-500 text-xs mt-0.5">
                        Bought {lot.purchaseDate} · {lot.quantity} units @ {fmt(lot.purchasePrice)}
                        · Held {lot.holdingMonths} months
                        · LTCG threshold: {lot.rules.ltcgMonths} months
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${lot.totalGain >= 0 ? "text-green-400" : "text-red-400"}`}>
                        {lot.totalGain >= 0 ? "+" : ""}{fmt(lot.totalGain)}
                      </p>
                      <p className="text-gray-400 text-xs">
                        {fmt(lot.purchasePrice)} → {fmt(lot.currentPrice)}
                      </p>
                      {!lot.isTaxFree && (
                        <p className="text-orange-400 text-xs mt-0.5">
                          Est. tax: {fmt(lot.estimatedTax)} @ {lot.taxRate}%
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAX LOSS HARVESTING TAB */}
        {activeTab === "harvesting" && (
          <div>
            <div className="bg-yellow-900/20 border border-yellow-800/50 rounded-2xl p-4 mb-6">
              <h3 className="text-yellow-400 font-semibold mb-1">🌾 Tax-Loss Harvesting Opportunity</h3>
              <p className="text-gray-300 text-sm">
                You have <span className="text-red-400 font-bold">{fmt(totalHarvestableLoss)}</span> in unrealised losses
                that can be harvested to offset capital gains and reduce your tax liability.
              </p>
              <p className="text-gray-500 text-xs mt-1">
                STCG losses can offset both STCG and LTCG. LTCG losses can only offset LTCG.
              </p>
            </div>
            {harvestingCandidates.length === 0 ? (
              <div className="bg-gray-900 rounded-2xl p-8 text-center text-gray-500 border border-gray-800">
                No loss-making positions found. All your holdings are currently in profit.
              </div>
            ) : (
              <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
                <div className="p-4 border-b border-gray-800">
                  <h2 className="font-semibold">Loss Positions — Harvesting Candidates</h2>
                </div>
                <div className="divide-y divide-gray-800">
                  {harvestingCandidates.map(lot => (
                    <div key={lot.id} className="p-4 flex items-center justify-between hover:bg-gray-800/30">
                      <div>
                        <p className="font-medium">{lot.assetName}</p>
                        <p className="text-gray-400 text-xs">{lot.assetType} · {lot.quantity} units</p>
                        <p className="text-gray-500 text-xs">Bought @ {fmt(lot.purchasePrice)} · Now @ {fmt(lot.currentPrice)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-red-400 font-bold">{fmt(lot.totalGain)}</p>
                        <p className="text-green-400 text-xs">Tax saving if harvested: {fmt(Math.abs(lot.totalGain) * lot.taxRate / 100)}</p>
                        <span className={`text-xs px-1.5 py-0.5 rounded ${lot.gainType === "LTCG" ? "bg-blue-900/50 text-blue-400" : "bg-yellow-900/50 text-yellow-400"}`}>
                          {lot.gainType} loss
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* REALISED SALES TAB */}
        {activeTab === "sales" && (
          <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
            <div className="p-4 border-b border-gray-800">
              <h2 className="font-semibold">Realised Sales ({filteredSales.length})</h2>
            </div>
            <div className="divide-y divide-gray-800">
              {filteredSales.map(sale => (
                <div key={sale.id} className="p-4 hover:bg-gray-800/30 transition-colors">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{sale.assetName}</p>
                        <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${sale.gainType === "LTCG" ? "bg-blue-900/50 text-blue-400" : "bg-yellow-900/50 text-yellow-400"}`}>
                          {sale.gainType}
                        </span>
                      </div>
                      <p className="text-gray-400 text-xs mt-0.5">
                        {sale.assetType} · {sale.quantity} units · {ENTITIES.find(e => e.id === sale.entity)?.name}
                      </p>
                      <p className="text-gray-500 text-xs">
                        Bought {sale.purchaseDate} @ {fmt(sale.purchasePrice)} · Sold {sale.saleDate} @ {fmt(sale.salePrice)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${sale.gain >= 0 ? "text-green-400" : "text-red-400"}`}>
                        {sale.gain >= 0 ? "+" : ""}{fmt(sale.gain)}
                      </p>
                      <p className="text-orange-400 text-xs">Tax: {fmt(sale.taxPayable)} @ {sale.taxRate}%</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAX SUMMARY TAB */}
        {activeTab === "summary" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">FY 2025-26 Tax Summary</h2>
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b border-gray-800">
                  <span className="text-gray-400 text-sm">Realised STCG</span>
                  <span className="text-yellow-400 font-medium">{fmt(realisedSTCG)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-800">
                  <span className="text-gray-400 text-sm">Tax on STCG @ 20%</span>
                  <span className="text-orange-400 font-medium">{fmt(taxPaidSTCG)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-800">
                  <span className="text-gray-400 text-sm">Realised LTCG</span>
                  <span className="text-blue-400 font-medium">{fmt(realisedLTCG)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-800">
                  <span className="text-gray-400 text-sm">LTCG Exemption (₹1.25L)</span>
                  <span className="text-green-400 font-medium">- {fmt(125000)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-800">
                  <span className="text-gray-400 text-sm">Tax on LTCG @ 12.5%</span>
                  <span className="text-orange-400 font-medium">{fmt(taxPaidLTCG)}</span>
                </div>
                <div className="flex justify-between py-3 font-bold">
                  <span className="text-white">Total Tax Payable</span>
                  <span className="text-red-400 text-lg">{fmt(taxPaidSTCG + taxPaidLTCG)}</span>
                </div>
              </div>
            </div>
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">Tax Rates — IT Act 2025</h2>
              <div className="space-y-2">
                {Object.entries(TAX_RULES).map(([type, rule]) => (
                  <div key={type} className="bg-gray-800 rounded-lg p-3">
                    <p className="text-white text-sm font-medium">{type}</p>
                    <div className="flex gap-4 mt-1">
                      <span className="text-yellow-400 text-xs">STCG: {rule.stcgRate}% (&lt;{rule.ltcgMonths}m)</span>
                      <span className="text-blue-400 text-xs">LTCG: {rule.ltcgRate}% (≥{rule.ltcgMonths}m)</span>
                      {rule.ltcgExemptionLimit > 0 && <span className="text-green-400 text-xs">Exempt: ₹{(rule.ltcgExemptionLimit / 100000).toFixed(2)}L</span>}
                    </div>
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