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

type ActionType =
  | "dividend"
  | "bonus"
  | "split"
  | "rights"
  | "buyback"
  | "merger"
  | "demerger"
  | "subdivision"
  | "interest"
  | "redemption";

interface CorporateAction {
  id: number;
  stock: string;
  ticker: string;
  exchange: string;
  entity: string;
  actionType: ActionType;
  announcementDate: string;
  exDate: string;
  recordDate: string;
  paymentDate: string;
  status: "announced" | "ex-date-passed" | "paid" | "pending";
  // Dividend specific
  dividendPerShare?: number;
  totalDividend?: number;
  tdsDeducted?: number;
  netReceived?: number;
  // Bonus specific
  bonusRatio?: string; // e.g. "1:2" means 1 share for every 2 held
  sharesHeld?: number;
  bonusSharesReceived?: number;
  // Split specific
  splitRatio?: string; // e.g. "5:1" means 5 shares for every 1
  preSplitShares?: number;
  postSplitShares?: number;
  preSplitPrice?: number;
  postSplitPrice?: number;
  // Rights
  rightsRatio?: string;
  rightsPrice?: number;
  // Buyback
  buybackPrice?: number;
  sharesTendered?: number;
  // General
  notes?: string;
  impactOnHolding?: string;
}

const ACTION_TYPES: ActionType[] = [
  "dividend", "bonus", "split", "rights", "buyback",
  "merger", "demerger", "subdivision", "interest", "redemption",
];

const INITIAL_ACTIONS: CorporateAction[] = [
  // Dividends
  {
    id: 1, stock: "Reliance Industries", ticker: "RELIANCE", exchange: "NSE",
    entity: "individual", actionType: "dividend",
    announcementDate: "2025-04-10", exDate: "2025-04-18",
    recordDate: "2025-04-19", paymentDate: "2025-05-02",
    status: "announced",
    dividendPerShare: 10, sharesHeld: 150,
    totalDividend: 1500, tdsDeducted: 150, netReceived: 1350,
    notes: "Final dividend FY2024-25",
    impactOnHolding: "No change in share count",
  },
  {
    id: 2, stock: "HDFC Bank", ticker: "HDFCBANK", exchange: "NSE",
    entity: "individual", actionType: "dividend",
    announcementDate: "2025-03-15", exDate: "2025-03-22",
    recordDate: "2025-03-23", paymentDate: "2025-04-05",
    status: "paid",
    dividendPerShare: 19, sharesHeld: 200,
    totalDividend: 3800, tdsDeducted: 380, netReceived: 3420,
    notes: "Interim dividend FY2024-25",
    impactOnHolding: "No change in share count",
  },
  {
    id: 3, stock: "Infosys", ticker: "INFY", exchange: "NSE",
    entity: "huf", actionType: "dividend",
    announcementDate: "2025-04-17", exDate: "2025-05-29",
    recordDate: "2025-05-30", paymentDate: "2025-06-10",
    status: "announced",
    dividendPerShare: 22, sharesHeld: 300,
    totalDividend: 6600, tdsDeducted: 660, netReceived: 5940,
    notes: "Final + special dividend",
    impactOnHolding: "No change in share count",
  },
  // Bonus Issues
  {
    id: 4, stock: "Tata Consultancy Services", ticker: "TCS", exchange: "NSE",
    entity: "individual", actionType: "bonus",
    announcementDate: "2024-10-10", exDate: "2024-10-18",
    recordDate: "2024-10-19", paymentDate: "2024-11-01",
    status: "paid",
    bonusRatio: "1:1", sharesHeld: 100,
    bonusSharesReceived: 100,
    notes: "1 bonus share for every 1 share held",
    impactOnHolding: "Shares doubled from 100 to 200. Price halved proportionally.",
  },
  {
    id: 5, stock: "Wipro", ticker: "WIPRO", exchange: "NSE",
    entity: "pvtltd", actionType: "bonus",
    announcementDate: "2024-12-05", exDate: "2025-01-10",
    recordDate: "2025-01-11", paymentDate: "2025-01-25",
    status: "paid",
    bonusRatio: "1:3", sharesHeld: 300,
    bonusSharesReceived: 100,
    notes: "1 bonus share for every 3 shares held",
    impactOnHolding: "Shares increased from 300 to 400.",
  },
  // Stock Splits
  {
    id: 6, stock: "Avenue Supermarts (DMart)", ticker: "DMART", exchange: "NSE",
    entity: "individual", actionType: "split",
    announcementDate: "2024-09-01", exDate: "2024-09-15",
    recordDate: "2024-09-16", paymentDate: "2024-09-20",
    status: "paid",
    splitRatio: "5:1",
    preSplitShares: 20, postSplitShares: 100,
    preSplitPrice: 18500, postSplitPrice: 3700,
    notes: "Face value reduced from ₹10 to ₹2",
    impactOnHolding: "20 shares became 100 shares. Price adjusted from ₹18,500 to ₹3,700.",
  },
  {
    id: 7, stock: "MRF", ticker: "MRF", exchange: "NSE",
    entity: "huf", actionType: "split",
    announcementDate: "2025-02-10", exDate: "2025-03-05",
    recordDate: "2025-03-06", paymentDate: "2025-03-10",
    status: "paid",
    splitRatio: "10:1",
    preSplitShares: 5, postSplitShares: 50,
    preSplitPrice: 120000, postSplitPrice: 12000,
    notes: "Face value split from ₹10 to ₹1",
    impactOnHolding: "5 shares became 50 shares. Price adjusted from ₹1,20,000 to ₹12,000.",
  },
  // Rights Issue
  {
    id: 8, stock: "Bharti Airtel", ticker: "BHARTIARTL", exchange: "NSE",
    entity: "individual", actionType: "rights",
    announcementDate: "2025-03-01", exDate: "2025-04-10",
    recordDate: "2025-04-11", paymentDate: "2025-05-15",
    status: "ex-date-passed",
    rightsRatio: "1:14", sharesHeld: 280,
    rightsPrice: 535,
    notes: "1 rights share for every 14 shares held at ₹535",
    impactOnHolding: "Entitled to 20 shares at ₹535. Total cost: ₹10,700",
  },
  // Buyback
  {
    id: 9, stock: "Infosys", ticker: "INFY", exchange: "NSE",
    entity: "pvtltd", actionType: "buyback",
    announcementDate: "2024-06-01", exDate: "2024-07-01",
    recordDate: "2024-07-02", paymentDate: "2024-07-20",
    status: "paid",
    buybackPrice: 1750, sharesTendered: 50,
    notes: "Buyback at ₹1,750 per share via tender offer",
    impactOnHolding: "50 shares tendered at ₹1,750 = ₹87,500 received",
  },
  // FD Interest
  {
    id: 10, stock: "HDFC Bank FD", ticker: "FD", exchange: "Bank",
    entity: "individual", actionType: "interest",
    announcementDate: "2025-04-01", exDate: "2025-04-01",
    recordDate: "2025-04-01", paymentDate: "2025-04-01",
    status: "paid",
    dividendPerShare: 0, totalDividend: 72500,
    tdsDeducted: 7250, netReceived: 65250,
    notes: "FD interest payout — ₹10L @ 7.1% for 6 months",
    impactOnHolding: "No change in principal",
  },
];

export default function CorporateActionsPage() {
  const [actions, setActions] = useState<CorporateAction[]>(INITIAL_ACTIONS);
  const [selectedEntity, setSelectedEntity] = useState("all");
  const [filterType, setFilterType] = useState<ActionType | "all">("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [activeTab, setActiveTab] = useState<"all" | "upcoming" | "dividends" | "bonus-splits" | "summary">("all");
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const [form, setForm] = useState({
    stock: "", ticker: "", exchange: "NSE", entity: "individual",
    actionType: "dividend" as ActionType,
    announcementDate: "", exDate: "", recordDate: "", paymentDate: "",
    dividendPerShare: "", sharesHeld: "", tdsDeducted: "",
    bonusRatio: "", splitRatio: "", preSplitShares: "", postSplitShares: "",
    preSplitPrice: "", postSplitPrice: "",
    rightsRatio: "", rightsPrice: "",
    buybackPrice: "", sharesTendered: "",
    notes: "",
  });

  const filteredActions = actions.filter(a => {
    const entityMatch = selectedEntity === "all" || a.entity === selectedEntity;
    const typeMatch = filterType === "all" || a.actionType === filterType;
    const statusMatch = filterStatus === "all" || a.status === filterStatus;
    const tabMatch =
      activeTab === "all" ||
      (activeTab === "upcoming" && (a.status === "announced" || a.status === "ex-date-passed")) ||
      (activeTab === "dividends" && (a.actionType === "dividend" || a.actionType === "interest")) ||
      (activeTab === "bonus-splits" && (a.actionType === "bonus" || a.actionType === "split" || a.actionType === "subdivision"));
    return entityMatch && typeMatch && statusMatch && tabMatch;
  });

  // Summary stats
  const totalDividendReceived = actions
    .filter(a => (a.actionType === "dividend" || a.actionType === "interest") && a.status === "paid" && (selectedEntity === "all" || a.entity === selectedEntity))
    .reduce((s, a) => s + (a.netReceived || 0), 0);

  const totalTDSDeducted = actions
    .filter(a => a.status === "paid" && (selectedEntity === "all" || a.entity === selectedEntity))
    .reduce((s, a) => s + (a.tdsDeducted || 0), 0);

  const upcomingActions = actions.filter(a =>
    (a.status === "announced" || a.status === "ex-date-passed") &&
    (selectedEntity === "all" || a.entity === selectedEntity)
  );

  const upcomingDividend = upcomingActions
    .filter(a => a.actionType === "dividend" || a.actionType === "interest")
    .reduce((s, a) => s + (a.netReceived || 0), 0);

  const handleAdd = () => {
    if (!form.stock || !form.exDate) return;
    const sharesHeld = parseFloat(form.sharesHeld) || 0;
    const dividendPerShare = parseFloat(form.dividendPerShare) || 0;
    const totalDividend = dividendPerShare * sharesHeld;
    const tdsDeducted = parseFloat(form.tdsDeducted) || totalDividend * 0.1;
    setActions([...actions, {
      id: Date.now(),
      stock: form.stock, ticker: form.ticker, exchange: form.exchange,
      entity: form.entity, actionType: form.actionType,
      announcementDate: form.announcementDate, exDate: form.exDate,
      recordDate: form.recordDate, paymentDate: form.paymentDate,
      status: "announced",
      dividendPerShare: dividendPerShare || undefined,
      sharesHeld: sharesHeld || undefined,
      totalDividend: totalDividend || undefined,
      tdsDeducted: tdsDeducted || undefined,
      netReceived: (totalDividend - tdsDeducted) || undefined,
      bonusRatio: form.bonusRatio || undefined,
      splitRatio: form.splitRatio || undefined,
      preSplitShares: parseFloat(form.preSplitShares) || undefined,
      postSplitShares: parseFloat(form.postSplitShares) || undefined,
      preSplitPrice: parseFloat(form.preSplitPrice) || undefined,
      postSplitPrice: parseFloat(form.postSplitPrice) || undefined,
      rightsRatio: form.rightsRatio || undefined,
      rightsPrice: parseFloat(form.rightsPrice) || undefined,
      buybackPrice: parseFloat(form.buybackPrice) || undefined,
      sharesTendered: parseFloat(form.sharesTendered) || undefined,
      notes: form.notes || undefined,
    }]);
    setShowForm(false);
  };

  const markAsPaid = (id: number) => {
    setActions(actions.map(a => a.id === id ? { ...a, status: "paid" } : a));
  };

  const fmt = (n: number) => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0,
  }).format(n);

  const actionIcon = (type: ActionType) => {
    const icons: Record<ActionType, string> = {
      dividend: "💰", bonus: "🎁", split: "✂️", rights: "📜",
      buyback: "🔄", merger: "🤝", demerger: "🔀",
      subdivision: "📊", interest: "🏦", redemption: "💳",
    };
    return icons[type] || "📋";
  };

  const actionColor = (type: ActionType) => {
    const colors: Record<ActionType, string> = {
      dividend: "text-green-400 bg-green-400/10",
      bonus: "text-blue-400 bg-blue-400/10",
      split: "text-purple-400 bg-purple-400/10",
      rights: "text-orange-400 bg-orange-400/10",
      buyback: "text-red-400 bg-red-400/10",
      merger: "text-yellow-400 bg-yellow-400/10",
      demerger: "text-pink-400 bg-pink-400/10",
      subdivision: "text-cyan-400 bg-cyan-400/10",
      interest: "text-teal-400 bg-teal-400/10",
      redemption: "text-gray-400 bg-gray-400/10",
    };
    return colors[type] || "text-gray-400 bg-gray-400/10";
  };

  const statusColor = (status: string) => {
    if (status === "paid") return "text-green-400 bg-green-400/10";
    if (status === "announced") return "text-blue-400 bg-blue-400/10";
    if (status === "ex-date-passed") return "text-yellow-400 bg-yellow-400/10";
    return "text-gray-400 bg-gray-400/10";
  };

  // Summary data for the summary tab
  const dividendsByStock = actions
    .filter(a => (a.actionType === "dividend" || a.actionType === "interest") &&
      a.status === "paid" && (selectedEntity === "all" || a.entity === selectedEntity))
    .reduce((acc, a) => {
      const key = a.stock;
      if (!acc[key]) acc[key] = { stock: a.stock, ticker: a.ticker, total: 0, tds: 0, net: 0, count: 0 };
      acc[key].total += a.totalDividend || 0;
      acc[key].tds += a.tdsDeducted || 0;
      acc[key].net += a.netReceived || 0;
      acc[key].count += 1;
      return acc;
    }, {} as Record<string, { stock: string; ticker: string; total: number; tds: number; net: number; count: number }>);

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/" className="text-gray-500 text-sm hover:text-white mb-1 block">← Dashboard</Link>
            <h1 className="text-3xl font-bold">Corporate Actions</h1>
            <p className="text-gray-400 text-sm">Dividends · Bonus · Splits · Rights · Buybacks · Interest</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-green-500 hover:bg-green-600 text-white px-5 py-2.5 rounded-xl font-medium transition-colors">
            + Add Action
          </button>
        </div>

        {/* Entity + Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Entity:</span>
            <select
              className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-green-500"
              value={selectedEntity} onChange={e => setSelectedEntity(e.target.value)}>
              <option value="all">All Entities</option>
              {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Type:</span>
            <select
              className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-green-500"
              value={filterType} onChange={e => setFilterType(e.target.value as ActionType | "all")}>
              <option value="all">All Types</option>
              {ACTION_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Status:</span>
            <select
              className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-green-500"
              value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="all">All Status</option>
              <option value="announced">Announced</option>
              <option value="ex-date-passed">Ex-date Passed</option>
              <option value="paid">Paid</option>
            </select>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-900 rounded-xl p-4 border border-green-800/50">
            <p className="text-gray-400 text-xs mb-1">Dividend Received (Net)</p>
            <p className="text-2xl font-bold text-green-400">{fmt(totalDividendReceived)}</p>
            <p className="text-gray-500 text-xs mt-1">After TDS deduction</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-orange-800/50">
            <p className="text-gray-400 text-xs mb-1">TDS Deducted</p>
            <p className="text-2xl font-bold text-orange-400">{fmt(totalTDSDeducted)}</p>
            <p className="text-gray-500 text-xs mt-1">Claimable in ITR</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-blue-800/50">
            <p className="text-gray-400 text-xs mb-1">Upcoming Actions</p>
            <p className="text-2xl font-bold text-blue-400">{upcomingActions.length}</p>
            <p className="text-gray-500 text-xs mt-1">Announced / pending</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-teal-800/50">
            <p className="text-gray-400 text-xs mb-1">Upcoming Dividend</p>
            <p className="text-2xl font-bold text-teal-400">{fmt(upcomingDividend)}</p>
            <p className="text-gray-500 text-xs mt-1">Expected net receipt</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {[
            { key: "all", label: "📋 All Actions" },
            { key: "upcoming", label: "🔔 Upcoming" },
            { key: "dividends", label: "💰 Dividends & Interest" },
            { key: "bonus-splits", label: "🎁 Bonus & Splits" },
            { key: "summary", label: "📊 Summary" },
          ].map(tab => (
            <button key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.key
                  ? "bg-green-500 text-white"
                  : "bg-gray-900 text-gray-400 hover:text-white border border-gray-800"
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Add Action Form */}
        {showForm && (
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-700 mb-6">
            <h2 className="text-lg font-semibold mb-4">Add Corporate Action</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-gray-400 text-xs block mb-1">Stock Name *</label>
                <input
                  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                  placeholder="e.g. Reliance Industries"
                  value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Ticker</label>
                <input
                  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                  placeholder="RELIANCE"
                  value={form.ticker} onChange={e => setForm({ ...form, ticker: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Exchange</label>
                <select
                  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                  value={form.exchange} onChange={e => setForm({ ...form, exchange: e.target.value })}>
                  {["NSE", "BSE", "NYSE", "NASDAQ", "Bank", "Other"].map(ex => <option key={ex}>{ex}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Action Type *</label>
                <select
                  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                  value={form.actionType} onChange={e => setForm({ ...form, actionType: e.target.value as ActionType })}>
                  {ACTION_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Entity</label>
                <select
                  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                  value={form.entity} onChange={e => setForm({ ...form, entity: e.target.value })}>
                  {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Ex-Date *</label>
                <input type="date"
                  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                  value={form.exDate} onChange={e => setForm({ ...form, exDate: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Record Date</label>
                <input type="date"
                  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                  value={form.recordDate} onChange={e => setForm({ ...form, recordDate: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Payment Date</label>
                <input type="date"
                  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                  value={form.paymentDate} onChange={e => setForm({ ...form, paymentDate: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Shares Held</label>
                <input type="number"
                  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                  placeholder="100"
                  value={form.sharesHeld} onChange={e => setForm({ ...form, sharesHeld: e.target.value })} />
              </div>

              {/* Dividend specific */}
              {(form.actionType === "dividend" || form.actionType === "interest") && (<>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Dividend Per Share (₹)</label>
                  <input type="number"
                    className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                    placeholder="10"
                    value={form.dividendPerShare} onChange={e => setForm({ ...form, dividendPerShare: e.target.value })} />
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">TDS Deducted (₹)</label>
                  <input type="number"
                    className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                    placeholder="Auto 10%"
                    value={form.tdsDeducted} onChange={e => setForm({ ...form, tdsDeducted: e.target.value })} />
                </div>
              </>)}

              {/* Bonus specific */}
              {form.actionType === "bonus" && (
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Bonus Ratio (e.g. 1:2)</label>
                  <input
                    className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                    placeholder="1:2"
                    value={form.bonusRatio} onChange={e => setForm({ ...form, bonusRatio: e.target.value })} />
                </div>
              )}

              {/* Split specific */}
              {form.actionType === "split" && (<>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Split Ratio (e.g. 5:1)</label>
                  <input
                    className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                    placeholder="5:1"
                    value={form.splitRatio} onChange={e => setForm({ ...form, splitRatio: e.target.value })} />
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Pre-Split Price (₹)</label>
                  <input type="number"
                    className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                    placeholder="18500"
                    value={form.preSplitPrice} onChange={e => setForm({ ...form, preSplitPrice: e.target.value })} />
                </div>
              </>)}

              {/* Rights specific */}
              {form.actionType === "rights" && (<>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Rights Ratio (e.g. 1:14)</label>
                  <input
                    className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                    placeholder="1:14"
                    value={form.rightsRatio} onChange={e => setForm({ ...form, rightsRatio: e.target.value })} />
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Rights Price (₹)</label>
                  <input type="number"
                    className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                    placeholder="535"
                    value={form.rightsPrice} onChange={e => setForm({ ...form, rightsPrice: e.target.value })} />
                </div>
              </>)}

              {/* Buyback specific */}
              {form.actionType === "buyback" && (<>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Buyback Price (₹)</label>
                  <input type="number"
                    className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                    placeholder="1750"
                    value={form.buybackPrice} onChange={e => setForm({ ...form, buybackPrice: e.target.value })} />
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Shares Tendered</label>
                  <input type="number"
                    className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                    placeholder="50"
                    value={form.sharesTendered} onChange={e => setForm({ ...form, sharesTendered: e.target.value })} />
                </div>
              </>)}

              <div className="md:col-span-3">
                <label className="text-gray-400 text-xs block mb-1">Notes</label>
                <input
                  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                  placeholder="Optional notes"
                  value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleAdd}
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg text-sm font-medium">
                Add Action
              </button>
              <button onClick={() => setShowForm(false)}
                className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg text-sm font-medium">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* ── ACTIONS LIST (all / upcoming / dividends / bonus-splits) ─────── */}
        {activeTab !== "summary" && (
          <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
            <div className="p-4 border-b border-gray-800 flex justify-between items-center">
              <h2 className="font-semibold">Corporate Actions ({filteredActions.length})</h2>
              <p className="text-gray-500 text-xs">Click any row to expand details</p>
            </div>
            <div className="divide-y divide-gray-800">
              {filteredActions.length === 0 && (
                <div className="p-8 text-center text-gray-500">No actions found for this filter.</div>
              )}
              {filteredActions.map(action => (
                <div key={action.id}
                  className="hover:bg-gray-800/30 transition-colors cursor-pointer"
                  onClick={() => setExpandedId(expandedId === action.id ? null : action.id)}>
                  <div className="p-4 flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <span className="text-2xl mt-0.5">{actionIcon(action.actionType)}</span>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold">{action.stock}</p>
                          <span className="text-xs bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded font-mono">
                            {action.ticker}
                          </span>
                          <span className="text-xs bg-gray-800 text-gray-500 px-1.5 py-0.5 rounded">
                            {action.exchange}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${actionColor(action.actionType)}`}>
                            {action.actionType}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor(action.status)}`}>
                            {action.status.replace("-", " ")}
                          </span>
                        </div>
                        <p className="text-gray-400 text-xs mt-0.5">
                          {ENTITIES.find(e => e.id === action.entity)?.name}
                          {action.sharesHeld ? ` · ${action.sharesHeld} shares held` : ""}
                        </p>
                        <div className="flex gap-4 mt-1 text-xs text-gray-500">
                          <span>Ex: <span className="text-gray-300">{action.exDate}</span></span>
                          <span>Record: <span className="text-gray-300">{action.recordDate}</span></span>
                          <span>Payment: <span className="text-gray-300">{action.paymentDate}</span></span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      {/* Action-specific summary */}
                      {(action.actionType === "dividend" || action.actionType === "interest") && (
                        <div>
                          {action.dividendPerShare && (
                            <p className="text-gray-400 text-xs">
                              ₹{action.dividendPerShare}/share
                            </p>
                          )}
                          <p className="text-green-400 font-bold">
                            {action.netReceived ? fmt(action.netReceived) : "—"}
                          </p>
                          {action.tdsDeducted && (
                            <p className="text-orange-400 text-xs">TDS: {fmt(action.tdsDeducted)}</p>
                          )}
                        </div>
                      )}
                      {action.actionType === "bonus" && (
                        <div>
                          <p className="text-blue-400 font-bold">Ratio: {action.bonusRatio}</p>
                          <p className="text-gray-400 text-xs">
                            +{action.bonusSharesReceived} shares
                          </p>
                        </div>
                      )}
                      {action.actionType === "split" && (
                        <div>
                          <p className="text-purple-400 font-bold">Ratio: {action.splitRatio}</p>
                          <p className="text-gray-400 text-xs">
                            {action.preSplitShares} → {action.postSplitShares} shares
                          </p>
                        </div>
                      )}
                      {action.actionType === "rights" && (
                        <div>
                          <p className="text-orange-400 font-bold">Ratio: {action.rightsRatio}</p>
                          <p className="text-gray-400 text-xs">@ ₹{action.rightsPrice}/share</p>
                        </div>
                      )}
                      {action.actionType === "buyback" && (
                        <div>
                          <p className="text-red-400 font-bold">@ ₹{action.buybackPrice}/share</p>
                          <p className="text-gray-400 text-xs">{action.sharesTendered} shares tendered</p>
                        </div>
                      )}
                      {action.status !== "paid" && (
                        <button
                          onClick={e => { e.stopPropagation(); markAsPaid(action.id); }}
                          className="mt-2 text-xs bg-green-500/20 text-green-400 hover:bg-green-500/30 px-2 py-1 rounded transition-colors">
                          ✓ Mark Paid
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Expanded detail */}
                  {expandedId === action.id && (
                    <div className="px-4 pb-4 pt-0 bg-gray-800/20 border-t border-gray-800">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                        <div className="bg-gray-900 rounded-xl p-4">
                          <p className="text-gray-400 text-xs font-medium mb-2">Action Details</p>
                          <div className="space-y-1.5 text-sm">
                            {action.actionType === "dividend" || action.actionType === "interest" ? (<>
                              <div className="flex justify-between">
                                <span className="text-gray-400">Dividend/share</span>
                                <span className="text-white">₹{action.dividendPerShare}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-400">Shares held</span>
                                <span className="text-white">{action.sharesHeld?.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-400">Gross dividend</span>
                                <span className="text-white">{fmt(action.totalDividend || 0)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-400">TDS @ 10%</span>
                                <span className="text-orange-400">- {fmt(action.tdsDeducted || 0)}</span>
                              </div>
                              <div className="flex justify-between font-bold border-t border-gray-700 pt-1">
                                <span className="text-white">Net received</span>
                                <span className="text-green-400">{fmt(action.netReceived || 0)}</span>
                              </div>
                            </>) : action.actionType === "split" ? (<>
                              <div className="flex justify-between">
                                <span className="text-gray-400">Split ratio</span>
                                <span className="text-white">{action.splitRatio}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-400">Pre-split shares</span>
                                <span className="text-white">{action.preSplitShares}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-400">Post-split shares</span>
                                <span className="text-purple-400 font-bold">{action.postSplitShares}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-400">Pre-split price</span>
                                <span className="text-white">₹{action.preSplitPrice?.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-400">Post-split price</span>
                                <span className="text-white">₹{action.postSplitPrice?.toLocaleString()}</span>
                              </div>
                            </>) : action.actionType === "bonus" ? (<>
                              <div className="flex justify-between">
                                <span className="text-gray-400">Bonus ratio</span>
                                <span className="text-white">{action.bonusRatio}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-400">Shares before</span>
                                <span className="text-white">{action.sharesHeld}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-400">Bonus shares</span>
                                <span className="text-blue-400 font-bold">+{action.bonusSharesReceived}</span>
                              </div>
                              <div className="flex justify-between font-bold border-t border-gray-700 pt-1">
                                <span className="text-white">Total shares after</span>
                                <span className="text-blue-400">{(action.sharesHeld || 0) + (action.bonusSharesReceived || 0)}</span>
                              </div>
                            </>) : null}
                          </div>
                        </div>
                        <div className="bg-gray-900 rounded-xl p-4">
                          <p className="text-gray-400 text-xs font-medium mb-2">Impact on Holding</p>
                          <p className="text-gray-300 text-sm">{action.impactOnHolding || action.notes || "No impact details provided."}</p>
                          {action.notes && action.impactOnHolding && (
                            <>
                              <p className="text-gray-400 text-xs font-medium mt-3 mb-1">Notes</p>
                              <p className="text-gray-400 text-xs">{action.notes}</p>
                            </>
                          )}
                          <div className="mt-3 pt-3 border-t border-gray-800">
                            <p className="text-gray-400 text-xs font-medium mb-1">Key Dates</p>
                            <div className="grid grid-cols-2 gap-1 text-xs">
                              <span className="text-gray-500">Announced:</span>
                              <span className="text-gray-300">{action.announcementDate}</span>
                              <span className="text-gray-500">Ex-date:</span>
                              <span className="text-yellow-400">{action.exDate}</span>
                              <span className="text-gray-500">Record date:</span>
                              <span className="text-gray-300">{action.recordDate}</span>
                              <span className="text-gray-500">Payment:</span>
                              <span className="text-green-400">{action.paymentDate}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── SUMMARY TAB ─────────────────────────────────────────────────── */}
        {activeTab === "summary" && (
          <div className="space-y-6">
            {/* Dividend summary by stock */}
            <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
              <div className="p-4 border-b border-gray-800">
                <h2 className="font-semibold">Dividend Income Summary — FY 2024-25</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-800">
                      <th className="text-left p-3 text-gray-400 font-medium">Stock</th>
                      <th className="text-right p-3 text-gray-400 font-medium">Payments</th>
                      <th className="text-right p-3 text-gray-400 font-medium">Gross</th>
                      <th className="text-right p-3 text-gray-400 font-medium">TDS</th>
                      <th className="text-right p-3 text-gray-400 font-medium">Net Received</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.values(dividendsByStock).sort((a, b) => b.net - a.net).map(row => (
                      <tr key={row.stock} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                        <td className="p-3">
                          <p className="text-gray-300 font-medium">{row.stock}</p>
                          <p className="text-gray-500 text-xs font-mono">{row.ticker}</p>
                        </td>
                        <td className="p-3 text-right text-gray-400">{row.count}</td>
                        <td className="p-3 text-right text-white">{fmt(row.total)}</td>
                        <td className="p-3 text-right text-orange-400">- {fmt(row.tds)}</td>
                        <td className="p-3 text-right text-green-400 font-bold">{fmt(row.net)}</td>
                      </tr>
                    ))}
                    <tr className="border-t-2 border-gray-700 font-bold">
                      <td className="p-3 text-white">TOTAL</td>
                      <td className="p-3 text-right text-gray-400">
                        {Object.values(dividendsByStock).reduce((s, r) => s + r.count, 0)}
                      </td>
                      <td className="p-3 text-right text-white">
                        {fmt(Object.values(dividendsByStock).reduce((s, r) => s + r.total, 0))}
                      </td>
                      <td className="p-3 text-right text-orange-400">
                        - {fmt(Object.values(dividendsByStock).reduce((s, r) => s + r.tds, 0))}
                      </td>
                      <td className="p-3 text-right text-green-400 text-lg">
                        {fmt(Object.values(dividendsByStock).reduce((s, r) => s + r.net, 0))}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Bonus & Splits summary */}
            <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
              <div className="p-4 border-b border-gray-800">
                <h2 className="font-semibold">Bonus Issues & Stock Splits</h2>
              </div>
              <div className="divide-y divide-gray-800">
                {actions.filter(a => (a.actionType === "bonus" || a.actionType === "split") &&
                  (selectedEntity === "all" || a.entity === selectedEntity)).map(a => (
                  <div key={a.id} className="p-4 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span>{actionIcon(a.actionType)}</span>
                        <p className="font-medium">{a.stock}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${actionColor(a.actionType)}`}>
                          {a.actionType}
                        </span>
                      </div>
                      <p className="text-gray-500 text-xs mt-0.5">{a.exDate} · {ENTITIES.find(e => e.id === a.entity)?.name}</p>
                    </div>
                    <div className="text-right">
                      {a.actionType === "bonus" ? (
                        <>
                          <p className="text-blue-400 font-bold">Ratio: {a.bonusRatio}</p>
                          <p className="text-gray-400 text-xs">{a.sharesHeld} → {(a.sharesHeld || 0) + (a.bonusSharesReceived || 0)} shares</p>
                        </>
                      ) : (
                        <>
                          <p className="text-purple-400 font-bold">Ratio: {a.splitRatio}</p>
                          <p className="text-gray-400 text-xs">{a.preSplitShares} → {a.postSplitShares} shares</p>
                          <p className="text-gray-500 text-xs">₹{a.preSplitPrice?.toLocaleString()} → ₹{a.postSplitPrice?.toLocaleString()}</p>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* TDS summary */}
            <div className="bg-orange-900/10 border border-orange-800/40 rounded-2xl p-6">
              <h2 className="font-semibold mb-3">🧾 TDS Summary — Claimable in ITR</h2>
              <p className="text-gray-300 text-sm mb-4">
                Total TDS deducted on dividends and interest:
                <span className="text-orange-400 font-bold ml-2">{fmt(totalTDSDeducted)}</span>
              </p>
              <p className="text-gray-400 text-xs">
                This amount appears in your Form 26AS and can be claimed as credit when filing your Income Tax Return.
                Ensure your broker/company has correctly deposited TDS before filing.
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}