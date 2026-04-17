"use client";
import { useState } from "react";
import Link from "next/link";
import StockSearch from "../lib/StockSearch";

const ENTITIES = [
  { id: "individual", name: "Rajesh Shah (Individual)" },
  { id: "huf", name: "Shah HUF" },
  { id: "pvtltd", name: "Shah Holdings Pvt Ltd" },
  { id: "trust", name: "Shah Family Trust" },
  { id: "llp", name: "Shah Real Estate LLP" },
];

const EXCHANGES = ["NSE", "BSE", "NYSE", "NASDAQ", "Other"];

type TransactionType = "buy" | "sell" | "bonus" | "split" | "rights" | "dividend" | "transfer_in" | "transfer_out";

interface Transaction {
  id: number;
  date: string;
  type: TransactionType;
  quantity: number;
  price: number;
  brokerage: number;
  stt: number;
  otherCharges: number;
  totalCost: number;
  notes: string;
}

interface StockHolding {
  id: number;
  name: string;
  ticker: string;
  exchange: string;
  entity: string;
  sector: string;
  isin: string;
  faceValue: number;
  currentPrice: number;
  currency: string;
  transactions: Transaction[];
}

const SECTORS = [
  "Banking & Finance", "Technology", "Healthcare", "Consumer", "Energy",
  "Real Estate", "Automobile", "Infrastructure", "Telecom", "FMCG",
  "Metals & Mining", "Chemicals", "Media", "Other",
];

function computeHolding(stock: StockHolding) {
  let quantity = 0;
  let totalCostBasis = 0;
  let totalBrokerage = 0;
  let totalSTT = 0;
  let realisedGain = 0;
  const lots: { date: string; qty: number; price: number }[] = [];

  for (const t of stock.transactions) {
    if (t.type === "buy" || t.type === "transfer_in") {
      quantity += t.quantity;
      totalCostBasis += t.totalCost;
      totalBrokerage += t.brokerage;
      totalSTT += t.stt;
      lots.push({ date: t.date, qty: t.quantity, price: t.price });
    } else if (t.type === "sell" || t.type === "transfer_out") {
      const avgCost = quantity > 0 ? totalCostBasis / quantity : 0;
      realisedGain += (t.price - avgCost) * t.quantity;
      quantity -= t.quantity;
      totalCostBasis -= avgCost * t.quantity;
      totalBrokerage += t.brokerage;
      totalSTT += t.stt;
    } else if (t.type === "bonus") {
      quantity += t.quantity;
      // Bonus shares have 0 cost
    } else if (t.type === "split") {
      // Split handled via quantity ratio in notes
      quantity += t.quantity;
    }
  }

  const avgCostPerShare = quantity > 0 ? totalCostBasis / quantity : 0;
  const currentValue = quantity * stock.currentPrice;
  const unrealisedGain = currentValue - totalCostBasis;
  const unrealisedGainPct = totalCostBasis > 0 ? (unrealisedGain / totalCostBasis) * 100 : 0;
  const totalInvested = stock.transactions
    .filter(t => t.type === "buy")
    .reduce((s, t) => s + t.totalCost, 0);

  // XIRR approximation
  const firstBuy = stock.transactions.find(t => t.type === "buy");
  const firstDate = firstBuy ? new Date(firstBuy.date) : new Date();
  const days = (new Date().getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24);
  const years = days / 365;
  const cagr = years > 0 && totalCostBasis > 0 && currentValue > 0
    ? (Math.pow(currentValue / totalCostBasis, 1 / years) - 1) * 100
    : 0;

  // Day gain (mock — would be live data in production)
  const dayGainPct = (Math.random() * 4 - 2);
  const dayGain = currentValue * dayGainPct / 100;

  return {
    quantity, avgCostPerShare, currentValue, totalCostBasis,
    unrealisedGain, unrealisedGainPct, realisedGain,
    totalBrokerage, totalSTT, totalInvested, cagr, dayGain, dayGainPct, lots,
  };
}

const INITIAL_STOCKS: StockHolding[] = [
  {
    id: 1, name: "Reliance Industries", ticker: "RELIANCE", exchange: "NSE",
    entity: "individual", sector: "Energy", isin: "INE002A01018",
    faceValue: 10, currentPrice: 5000, currency: "INR",
    transactions: [
      { id: 1, date: "2021-06-15", type: "buy", quantity: 50, price: 2100, brokerage: 105, stt: 105, otherCharges: 50, totalCost: 105260, notes: "Initial purchase" },
      { id: 2, date: "2022-03-15", type: "buy", quantity: 50, price: 4200, brokerage: 210, stt: 210, otherCharges: 80, totalCost: 210500, notes: "Added on dip" },
      { id: 3, date: "2023-08-10", type: "buy", quantity: 50, price: 4600, brokerage: 230, stt: 230, otherCharges: 90, totalCost: 230550, notes: "Top up" },
      { id: 4, date: "2024-06-01", type: "dividend", quantity: 0, price: 10, brokerage: 0, stt: 0, otherCharges: 0, totalCost: 0, notes: "Dividend ₹10/share" },
    ],
  },
  {
    id: 2, name: "HDFC Bank", ticker: "HDFCBANK", exchange: "NSE",
    entity: "individual", sector: "Banking & Finance", isin: "INE040A01034",
    faceValue: 1, currentPrice: 1720, currency: "INR",
    transactions: [
      { id: 1, date: "2020-04-01", type: "buy", quantity: 100, price: 850, brokerage: 85, stt: 85, otherCharges: 30, totalCost: 85200, notes: "COVID low purchase" },
      { id: 2, date: "2021-09-15", type: "buy", quantity: 100, price: 1520, brokerage: 152, stt: 152, otherCharges: 50, totalCost: 152354, notes: "Added" },
      { id: 3, date: "2023-06-01", type: "sell", quantity: 50, price: 1680, brokerage: 84, stt: 84, otherCharges: 30, totalCost: 83802, notes: "Partial profit booking" },
      { id: 4, date: "2024-03-22", type: "dividend", quantity: 0, price: 19, brokerage: 0, stt: 0, otherCharges: 0, totalCost: 0, notes: "Interim dividend" },
    ],
  },
  {
    id: 3, name: "Infosys", ticker: "INFY", exchange: "NSE",
    entity: "huf", sector: "Technology", isin: "INE009A01021",
    faceValue: 5, currentPrice: 1780, currency: "INR",
    transactions: [
      { id: 1, date: "2019-01-10", type: "buy", quantity: 200, price: 680, brokerage: 136, stt: 136, otherCharges: 50, totalCost: 136322, notes: "Long term bet" },
      { id: 2, date: "2021-10-20", type: "sell", quantity: 50, price: 1780, brokerage: 89, stt: 89, otherCharges: 30, totalCost: 88792, notes: "Partial exit" },
      { id: 3, date: "2022-06-01", type: "buy", quantity: 150, price: 1420, brokerage: 213, stt: 213, otherCharges: 60, totalCost: 213486, notes: "Re-entry on correction" },
      { id: 4, date: "2024-10-15", type: "buyback", quantity: -50, price: 1890, brokerage: 0, stt: 0, otherCharges: 0, totalCost: 0, notes: "Buyback participation" } as unknown as Transaction,
    ],
  },
  {
    id: 4, name: "TCS", ticker: "TCS", exchange: "NSE",
    entity: "pvtltd", sector: "Technology", isin: "INE467B01029",
    faceValue: 1, currentPrice: 3850, currency: "INR",
    transactions: [
      { id: 1, date: "2020-07-01", type: "buy", quantity: 100, price: 2200, brokerage: 220, stt: 220, otherCharges: 80, totalCost: 220520, notes: "WFH rally play" },
      { id: 2, date: "2024-10-18", type: "bonus", quantity: 100, price: 0, brokerage: 0, stt: 0, otherCharges: 0, totalCost: 0, notes: "1:1 bonus issue" },
    ],
  },
  {
    id: 5, name: "Avenue Supermarts (DMart)", ticker: "DMART", exchange: "NSE",
    entity: "individual", sector: "Consumer", isin: "INE192R01011",
    faceValue: 10, currentPrice: 3750, currency: "INR",
    transactions: [
      { id: 1, date: "2021-03-01", type: "buy", quantity: 20, price: 2900, brokerage: 58, stt: 58, otherCharges: 20, totalCost: 58136, notes: "Initiated position" },
      { id: 2, date: "2024-09-15", type: "split", quantity: 80, price: 0, brokerage: 0, stt: 0, otherCharges: 0, totalCost: 0, notes: "5:1 stock split — 20 shares became 100" },
    ],
  },
  {
    id: 6, name: "Apple Inc", ticker: "AAPL", exchange: "NASDAQ",
    entity: "individual", sector: "Technology", isin: "US0378331005",
    faceValue: 0.00001, currentPrice: 16700, currency: "INR",
    transactions: [
      { id: 1, date: "2023-01-10", type: "buy", quantity: 30, price: 12950, brokerage: 200, stt: 0, otherCharges: 100, totalCost: 389100, notes: "US equity via LRS" },
      { id: 2, date: "2023-09-01", type: "buy", quantity: 30, price: 14800, brokerage: 200, stt: 0, otherCharges: 100, totalCost: 444300, notes: "Added position" },
    ],
  },
  {
    id: 7, name: "MRF", ticker: "MRF", exchange: "NSE",
    entity: "huf", sector: "Automobile", isin: "INE883A01011",
    faceValue: 10, currentPrice: 127000, currency: "INR",
    transactions: [
      { id: 1, date: "2022-01-05", type: "buy", quantity: 5, price: 75000, brokerage: 375, stt: 375, otherCharges: 100, totalCost: 375850, notes: "High conviction bet" },
      { id: 2, date: "2025-03-05", type: "split", quantity: 45, price: 0, brokerage: 0, stt: 0, otherCharges: 0, totalCost: 0, notes: "10:1 stock split — 5 shares became 50" },
    ],
  },
];

export default function StockRegisterPage() {
  const [stocks, setStocks] = useState<StockHolding[]>(INITIAL_STOCKS);
  const [selectedEntity, setSelectedEntity] = useState("all");
  const [selectedSector, setSelectedSector] = useState("all");
  const [selectedExchange, setSelectedExchange] = useState("all");
  const [activeTab, setActiveTab] = useState<"register" | "transactions" | "analytics" | "add">("register");
  const [expandedStock, setExpandedStock] = useState<number | null>(null);
  const [showAddStock, setShowAddStock] = useState(false);
  const [showAddTx, setShowAddTx] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<"value" | "gain" | "name" | "cagr">("value");

  const [stockForm, setStockForm] = useState({
    name: "", ticker: "", exchange: "NSE", entity: "individual",
    sector: "Technology", isin: "", faceValue: "10",
    currentPrice: "", currency: "INR",
  });

  const [txForm, setTxForm] = useState({
    date: "", type: "buy" as TransactionType,
    quantity: "", price: "", brokerage: "", stt: "", otherCharges: "", notes: "",
  });

  const filteredStocks = stocks.filter(s => {
    const entityMatch = selectedEntity === "all" || s.entity === selectedEntity;
    const sectorMatch = selectedSector === "all" || s.sector === selectedSector;
    const exchangeMatch = selectedExchange === "all" || s.exchange === selectedExchange;
    return entityMatch && sectorMatch && exchangeMatch;
  });

  const stocksWithMetrics = filteredStocks.map(s => ({
    stock: s,
    metrics: computeHolding(s),
  })).sort((a, b) => {
    if (sortBy === "value") return b.metrics.currentValue - a.metrics.currentValue;
    if (sortBy === "gain") return b.metrics.unrealisedGainPct - a.metrics.unrealisedGainPct;
    if (sortBy === "cagr") return b.metrics.cagr - a.metrics.cagr;
    return a.stock.name.localeCompare(b.stock.name);
  });

  // Portfolio totals
  const totalCurrentValue = stocksWithMetrics.reduce((s, { metrics }) => s + metrics.currentValue, 0);
  const totalCostBasis = stocksWithMetrics.reduce((s, { metrics }) => s + metrics.totalCostBasis, 0);
  const totalUnrealisedGain = stocksWithMetrics.reduce((s, { metrics }) => s + metrics.unrealisedGain, 0);
  const totalRealisedGain = stocksWithMetrics.reduce((s, { metrics }) => s + metrics.realisedGain, 0);
  const totalBrokerage = stocksWithMetrics.reduce((s, { metrics }) => s + metrics.totalBrokerage, 0);

  const handleAddStock = () => {
    if (!stockForm.name || !stockForm.ticker) return;
    setStocks([...stocks, {
      id: Date.now(),
      name: stockForm.name, ticker: stockForm.ticker,
      exchange: stockForm.exchange, entity: stockForm.entity,
      sector: stockForm.sector, isin: stockForm.isin,
      faceValue: parseFloat(stockForm.faceValue) || 10,
      currentPrice: parseFloat(stockForm.currentPrice) || 0,
      currency: stockForm.currency, transactions: [],
    }]);
    setShowAddStock(false);
  };

  const handleAddTransaction = (stockId: number) => {
    if (!txForm.date || !txForm.quantity) return;
    const qty = parseFloat(txForm.quantity);
    const price = parseFloat(txForm.price) || 0;
    const brokerage = parseFloat(txForm.brokerage) || 0;
    const stt = parseFloat(txForm.stt) || 0;
    const otherCharges = parseFloat(txForm.otherCharges) || 0;
    const totalCost = txForm.type === "buy"
      ? (qty * price) + brokerage + stt + otherCharges
      : (qty * price) - brokerage - stt - otherCharges;

    setStocks(stocks.map(s => s.id === stockId ? {
      ...s,
      transactions: [...s.transactions, {
        id: Date.now(), date: txForm.date, type: txForm.type,
        quantity: qty, price, brokerage, stt, otherCharges,
        totalCost, notes: txForm.notes,
      }].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
    } : s));

    setTxForm({ date: "", type: "buy", quantity: "", price: "", brokerage: "", stt: "", otherCharges: "", notes: "" });
    setShowAddTx(null);
  };

  const updateCurrentPrice = (stockId: number, price: number) => {
    setStocks(stocks.map(s => s.id === stockId ? { ...s, currentPrice: price } : s));
  };

  const fmt = (n: number) => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0,
  }).format(n);

  const fmtQty = (n: number) => n.toLocaleString("en-IN");

  const txTypeColor = (type: TransactionType) => {
    const colors: Record<TransactionType, string> = {
      buy: "text-green-400 bg-green-400/10",
      sell: "text-red-400 bg-red-400/10",
      bonus: "text-blue-400 bg-blue-400/10",
      split: "text-purple-400 bg-purple-400/10",
      rights: "text-orange-400 bg-orange-400/10",
      dividend: "text-teal-400 bg-teal-400/10",
      transfer_in: "text-cyan-400 bg-cyan-400/10",
      transfer_out: "text-pink-400 bg-pink-400/10",
    };
    return colors[type] || "text-gray-400 bg-gray-400/10";
  };

  const txTypeIcon = (type: TransactionType) => {
    const icons: Record<TransactionType, string> = {
      buy: "↓", sell: "↑", bonus: "🎁", split: "✂️",
      rights: "📜", dividend: "💰", transfer_in: "→", transfer_out: "←",
    };
    return icons[type] || "•";
  };

  // Sector breakdown
  const sectorBreakdown = SECTORS.map(sector => {
    const sectorStocks = stocksWithMetrics.filter(({ stock }) => stock.sector === sector);
    const value = sectorStocks.reduce((s, { metrics }) => s + metrics.currentValue, 0);
    return { sector, value, count: sectorStocks.length };
  }).filter(s => s.count > 0).sort((a, b) => b.value - a.value);

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/" className="text-gray-500 text-sm hover:text-white mb-1 block">← Dashboard</Link>
            <h1 className="text-3xl font-bold">Stock Register</h1>
            <p className="text-gray-400 text-sm">Full transaction history · Average cost · P&L · CAGR per stock</p>
          </div>
          <button
            onClick={() => setShowAddStock(!showAddStock)}
            className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2.5 rounded-xl font-medium transition-colors">
            + Add Stock
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Entity:</span>
            <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500"
              value={selectedEntity} onChange={e => setSelectedEntity(e.target.value)}>
              <option value="all">All Entities</option>
              {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Sector:</span>
            <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500"
              value={selectedSector} onChange={e => setSelectedSector(e.target.value)}>
              <option value="all">All Sectors</option>
              {SECTORS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Exchange:</span>
            <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500"
              value={selectedExchange} onChange={e => setSelectedExchange(e.target.value)}>
              <option value="all">All Exchanges</option>
              {EXCHANGES.map(ex => <option key={ex}>{ex}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Sort:</span>
            <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500"
              value={sortBy} onChange={e => setSortBy(e.target.value as typeof sortBy)}>
              <option value="value">By Value</option>
              <option value="gain">By Gain %</option>
              <option value="cagr">By CAGR</option>
              <option value="name">By Name</option>
            </select>
          </div>
        </div>

        {/* Portfolio Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Total Holdings</p>
            <p className="text-2xl font-bold text-blue-400">{stocksWithMetrics.length}</p>
            <p className="text-gray-500 text-xs">stocks</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Current Value</p>
            <p className="text-xl font-bold text-green-400">{fmt(totalCurrentValue)}</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Cost Basis</p>
            <p className="text-xl font-bold text-white">{fmt(totalCostBasis)}</p>
          </div>
          <div className={`rounded-xl p-4 border ${totalUnrealisedGain >= 0 ? "bg-green-900/20 border-green-800/50" : "bg-red-900/20 border-red-800/50"}`}>
            <p className="text-gray-400 text-xs mb-1">Unrealised P&L</p>
            <p className={`text-xl font-bold ${totalUnrealisedGain >= 0 ? "text-green-400" : "text-red-400"}`}>
              {totalUnrealisedGain >= 0 ? "+" : ""}{fmt(totalUnrealisedGain)}
            </p>
            <p className={`text-xs ${totalUnrealisedGain >= 0 ? "text-green-500" : "text-red-500"}`}>
              {((totalUnrealisedGain / totalCostBasis) * 100).toFixed(1)}%
            </p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Realised Gain</p>
            <p className={`text-xl font-bold ${totalRealisedGain >= 0 ? "text-teal-400" : "text-red-400"}`}>
              {totalRealisedGain >= 0 ? "+" : ""}{fmt(totalRealisedGain)}
            </p>
            <p className="text-gray-500 text-xs">Brokerage: {fmt(totalBrokerage)}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {[
            { key: "register", label: "📋 Stock Register" },
            { key: "transactions", label: "📝 All Transactions" },
            { key: "analytics", label: "📊 Analytics" },
          ].map(tab => (
            <button key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.key
                  ? "bg-blue-500 text-white"
                  : "bg-gray-900 text-gray-400 hover:text-white border border-gray-800"
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Add Stock Form */}
        {showAddStock && (
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-700 mb-6">
            <h2 className="text-lg font-semibold mb-4">Add Stock to Register</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="text-gray-400 text-xs block mb-1">Stock Name *</label>
                <StockSearch
  value={stockForm.name}
  onChange={(name, stock) => setStockForm({
    ...stockForm,
    name,
    ...(stock ? {
      ticker: stock.ticker,
      exchange: stock.exchange,
      sector: stock.sector,
    } : {})
  })}
  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-blue-500"
  placeholder="Search company name or ticker..."
/>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Ticker *</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-blue-500"
                  placeholder="RELIANCE"
                  value={stockForm.ticker} onChange={e => setStockForm({ ...stockForm, ticker: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Exchange</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-blue-500"
                  value={stockForm.exchange} onChange={e => setStockForm({ ...stockForm, exchange: e.target.value })}>
                  {EXCHANGES.map(ex => <option key={ex}>{ex}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Entity</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-blue-500"
                  value={stockForm.entity} onChange={e => setStockForm({ ...stockForm, entity: e.target.value })}>
                  {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Sector</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-blue-500"
                  value={stockForm.sector} onChange={e => setStockForm({ ...stockForm, sector: e.target.value })}>
                  {SECTORS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">ISIN</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-blue-500"
                  placeholder="INE002A01018"
                  value={stockForm.isin} onChange={e => setStockForm({ ...stockForm, isin: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Current Price (₹)</label>
                <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-blue-500"
                  placeholder="5000"
                  value={stockForm.currentPrice} onChange={e => setStockForm({ ...stockForm, currentPrice: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Face Value (₹)</label>
                <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-blue-500"
                  placeholder="10"
                  value={stockForm.faceValue} onChange={e => setStockForm({ ...stockForm, faceValue: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleAddStock} className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium">Add Stock</button>
              <button onClick={() => setShowAddStock(false)} className="bg-gray-700 text-white px-6 py-2 rounded-lg text-sm font-medium">Cancel</button>
            </div>
          </div>
        )}

        {/* ── STOCK REGISTER TAB ──────────────────────────────────────────── */}
        {activeTab === "register" && (
          <div className="space-y-3">
            {stocksWithMetrics.map(({ stock, metrics }) => (
              <div key={stock.id} className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
                {/* Stock Header Row */}
                <div
                  className="p-4 cursor-pointer hover:bg-gray-800/30 transition-colors"
                  onClick={() => setExpandedStock(expandedStock === stock.id ? null : stock.id)}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="bg-blue-500/10 rounded-lg p-2 text-center min-w-12">
                        <p className="text-blue-400 font-bold text-xs">{stock.ticker}</p>
                        <p className="text-gray-600 text-xs">{stock.exchange}</p>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold">{stock.name}</p>
                          <span className="text-xs bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded">{stock.sector}</span>
                          <span className="text-xs bg-gray-800 text-gray-500 px-1.5 py-0.5 rounded">
                            {ENTITIES.find(e => e.id === stock.entity)?.name}
                          </span>
                          {stock.isin && (
                            <span className="text-xs text-gray-600 font-mono">{stock.isin}</span>
                          )}
                        </div>
                        <div className="flex gap-4 mt-1 text-xs text-gray-500">
                          <span>Qty: <span className="text-white font-medium">{fmtQty(metrics.quantity)}</span></span>
                          <span>Avg Cost: <span className="text-white font-medium">{fmt(metrics.avgCostPerShare)}</span></span>
                          <span>CMP: <span className="text-blue-400 font-medium">{fmt(stock.currentPrice)}</span></span>
                          <span>FV: <span className="text-gray-400">₹{stock.faceValue}</span></span>
                          <span>Txns: <span className="text-gray-400">{stock.transactions.length}</span></span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <p className="font-bold text-white text-lg">{fmt(metrics.currentValue)}</p>
                      <p className="text-gray-400 text-xs">Cost: {fmt(metrics.totalCostBasis)}</p>
                      <p className={`font-bold text-sm ${metrics.unrealisedGain >= 0 ? "text-green-400" : "text-red-400"}`}>
                        {metrics.unrealisedGain >= 0 ? "+" : ""}{fmt(metrics.unrealisedGain)}
                        {" "}({metrics.unrealisedGainPct >= 0 ? "+" : ""}{metrics.unrealisedGainPct.toFixed(1)}%)
                      </p>
                      <p className="text-blue-400 text-xs mt-0.5">CAGR: {metrics.cagr.toFixed(1)}%</p>
                    </div>
                  </div>

                  {/* Mini progress bar */}
                  <div className="mt-3 flex items-center gap-2">
                    <div className="flex-1 bg-gray-800 rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full ${metrics.unrealisedGain >= 0 ? "bg-green-500" : "bg-red-500"}`}
                        style={{ width: `${Math.min(Math.abs(metrics.unrealisedGainPct), 200) / 2}%` }} />
                    </div>
                    <span className={`text-xs font-medium ${metrics.unrealisedGain >= 0 ? "text-green-400" : "text-red-400"}`}>
                      {metrics.unrealisedGainPct >= 0 ? "+" : ""}{metrics.unrealisedGainPct.toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* Expanded: Transaction History */}
                {expandedStock === stock.id && (
                  <div className="border-t border-gray-800 bg-gray-800/10">
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-medium text-sm">Transaction History</h3>
                        <div className="flex items-center gap-3">
                          {/* Update current price */}
                          <div className="flex items-center gap-2">
                            <span className="text-gray-500 text-xs">Update CMP:</span>
                            <input
                              type="number"
                              className="bg-gray-800 rounded px-2 py-1 text-white text-xs border border-gray-700 w-24 focus:outline-none focus:border-blue-500"
                              placeholder={String(stock.currentPrice)}
                              onBlur={e => e.target.value && updateCurrentPrice(stock.id, parseFloat(e.target.value))}
                            />
                          </div>
                          <button
                            onClick={() => setShowAddTx(showAddTx === stock.id ? null : stock.id)}
                            className="text-xs bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 px-3 py-1 rounded transition-colors">
                            + Add Transaction
                          </button>
                        </div>
                      </div>

                      {/* Add transaction form */}
                      {showAddTx === stock.id && (
                        <div className="bg-gray-900 rounded-xl p-4 mb-4 border border-gray-700">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            <div>
                              <label className="text-gray-400 text-xs block mb-1">Date *</label>
                              <input type="date" className="w-full bg-gray-800 rounded px-2 py-1.5 text-white text-xs border border-gray-700 focus:outline-none focus:border-blue-500"
                                value={txForm.date} onChange={e => setTxForm({ ...txForm, date: e.target.value })} />
                            </div>
                            <div>
                              <label className="text-gray-400 text-xs block mb-1">Type</label>
                              <select className="w-full bg-gray-800 rounded px-2 py-1.5 text-white text-xs border border-gray-700 focus:outline-none focus:border-blue-500"
                                value={txForm.type} onChange={e => setTxForm({ ...txForm, type: e.target.value as TransactionType })}>
                                {(["buy", "sell", "bonus", "split", "rights", "dividend", "transfer_in", "transfer_out"] as TransactionType[]).map(t => (
                                  <option key={t} value={t}>{t.replace("_", " ")}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="text-gray-400 text-xs block mb-1">Quantity *</label>
                              <input type="number" className="w-full bg-gray-800 rounded px-2 py-1.5 text-white text-xs border border-gray-700 focus:outline-none focus:border-blue-500"
                                placeholder="100"
                                value={txForm.quantity} onChange={e => setTxForm({ ...txForm, quantity: e.target.value })} />
                            </div>
                            <div>
                              <label className="text-gray-400 text-xs block mb-1">Price (₹)</label>
                              <input type="number" className="w-full bg-gray-800 rounded px-2 py-1.5 text-white text-xs border border-gray-700 focus:outline-none focus:border-blue-500"
                                placeholder="5000"
                                value={txForm.price} onChange={e => setTxForm({ ...txForm, price: e.target.value })} />
                            </div>
                            <div>
                              <label className="text-gray-400 text-xs block mb-1">Brokerage (₹)</label>
                              <input type="number" className="w-full bg-gray-800 rounded px-2 py-1.5 text-white text-xs border border-gray-700 focus:outline-none focus:border-blue-500"
                                placeholder="0"
                                value={txForm.brokerage} onChange={e => setTxForm({ ...txForm, brokerage: e.target.value })} />
                            </div>
                            <div>
                              <label className="text-gray-400 text-xs block mb-1">STT (₹)</label>
                              <input type="number" className="w-full bg-gray-800 rounded px-2 py-1.5 text-white text-xs border border-gray-700 focus:outline-none focus:border-blue-500"
                                placeholder="0"
                                value={txForm.stt} onChange={e => setTxForm({ ...txForm, stt: e.target.value })} />
                            </div>
                            <div>
                              <label className="text-gray-400 text-xs block mb-1">Other Charges</label>
                              <input type="number" className="w-full bg-gray-800 rounded px-2 py-1.5 text-white text-xs border border-gray-700 focus:outline-none focus:border-blue-500"
                                placeholder="0"
                                value={txForm.otherCharges} onChange={e => setTxForm({ ...txForm, otherCharges: e.target.value })} />
                            </div>
                            <div>
                              <label className="text-gray-400 text-xs block mb-1">Notes</label>
                              <input className="w-full bg-gray-800 rounded px-2 py-1.5 text-white text-xs border border-gray-700 focus:outline-none focus:border-blue-500"
                                placeholder="Optional"
                                value={txForm.notes} onChange={e => setTxForm({ ...txForm, notes: e.target.value })} />
                            </div>
                          </div>
                          <div className="flex gap-2 mt-3">
                            <button onClick={() => handleAddTransaction(stock.id)}
                              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-1.5 rounded text-xs">Add</button>
                            <button onClick={() => setShowAddTx(null)}
                              className="bg-gray-700 text-white px-4 py-1.5 rounded text-xs">Cancel</button>
                          </div>
                        </div>
                      )}

                      {/* Transaction table */}
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="border-b border-gray-800">
                              <th className="text-left py-2 px-2 text-gray-500 font-medium">Date</th>
                              <th className="text-left py-2 px-2 text-gray-500 font-medium">Type</th>
                              <th className="text-right py-2 px-2 text-gray-500 font-medium">Qty</th>
                              <th className="text-right py-2 px-2 text-gray-500 font-medium">Price</th>
                              <th className="text-right py-2 px-2 text-gray-500 font-medium">Brokerage</th>
                              <th className="text-right py-2 px-2 text-gray-500 font-medium">STT</th>
                              <th className="text-right py-2 px-2 text-gray-500 font-medium">Total Cost</th>
                              <th className="text-right py-2 px-2 text-gray-500 font-medium">Cumulative Qty</th>
                              <th className="text-left py-2 px-2 text-gray-500 font-medium">Notes</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(() => {
                              let runningQty = 0;
                              let runningCost = 0;
                              return stock.transactions.map((tx, idx) => {
                                if (tx.type === "buy" || tx.type === "transfer_in") {
                                  runningQty += tx.quantity;
                                  runningCost += tx.totalCost;
                                } else if (tx.type === "sell" || tx.type === "transfer_out") {
                                  runningQty -= tx.quantity;
                                  const avgCost = runningQty > 0 ? runningCost / (runningQty + tx.quantity) : 0;
                                  runningCost -= avgCost * tx.quantity;
                                } else if (tx.type === "bonus" || tx.type === "split") {
                                  runningQty += tx.quantity;
                                }
                                const avgCostNow = runningQty > 0 ? runningCost / runningQty : 0;
                                return (
                                  <tr key={tx.id} className={`border-b border-gray-800/50 ${idx % 2 === 0 ? "" : "bg-gray-800/10"}`}>
                                    <td className="py-2 px-2 text-gray-400">{tx.date}</td>
                                    <td className="py-2 px-2">
                                      <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${txTypeColor(tx.type)}`}>
                                        {txTypeIcon(tx.type)} {tx.type.replace("_", " ")}
                                      </span>
                                    </td>
                                    <td className={`py-2 px-2 text-right font-medium ${tx.type === "sell" ? "text-red-400" : "text-green-400"}`}>
                                      {tx.type === "sell" || tx.type === "transfer_out" ? "-" : "+"}{fmtQty(tx.quantity)}
                                    </td>
                                    <td className="py-2 px-2 text-right text-white">
                                      {tx.price > 0 ? `₹${tx.price.toLocaleString()}` : "—"}
                                    </td>
                                    <td className="py-2 px-2 text-right text-gray-400">
                                      {tx.brokerage > 0 ? `₹${tx.brokerage}` : "—"}
                                    </td>
                                    <td className="py-2 px-2 text-right text-gray-400">
                                      {tx.stt > 0 ? `₹${tx.stt}` : "—"}
                                    </td>
                                    <td className={`py-2 px-2 text-right font-medium ${tx.type === "sell" ? "text-red-300" : "text-white"}`}>
                                      {tx.totalCost > 0 ? fmt(tx.totalCost) : "—"}
                                    </td>
                                    <td className="py-2 px-2 text-right">
                                      <span className="text-white font-bold">{fmtQty(runningQty)}</span>
                                      {avgCostNow > 0 && (
                                        <p className="text-gray-500 text-xs">@ {fmt(avgCostNow)}</p>
                                      )}
                                    </td>
                                    <td className="py-2 px-2 text-gray-500">{tx.notes}</td>
                                  </tr>
                                );
                              });
                            })()}
                          </tbody>
                          <tfoot>
                            <tr className="border-t-2 border-gray-700 bg-gray-800/30">
                              <td colSpan={2} className="py-2 px-2 text-white font-bold text-xs">CURRENT POSITION</td>
                              <td className="py-2 px-2 text-right text-blue-400 font-bold">{fmtQty(metrics.quantity)}</td>
                              <td className="py-2 px-2 text-right text-blue-400 font-bold">{fmt(stock.currentPrice)}</td>
                              <td colSpan={2} className="py-2 px-2 text-right text-gray-400 text-xs">
                                Avg: {fmt(metrics.avgCostPerShare)}
                              </td>
                              <td className="py-2 px-2 text-right font-bold text-green-400">{fmt(metrics.currentValue)}</td>
                              <td className="py-2 px-2 text-right">
                                <span className={`font-bold text-xs ${metrics.unrealisedGain >= 0 ? "text-green-400" : "text-red-400"}`}>
                                  {metrics.unrealisedGain >= 0 ? "+" : ""}{fmt(metrics.unrealisedGain)}
                                </span>
                              </td>
                              <td className="py-2 px-2 text-right text-blue-400 text-xs">CAGR: {metrics.cagr.toFixed(1)}%</td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── ALL TRANSACTIONS TAB ─────────────────────────────────────────── */}
        {activeTab === "transactions" && (
          <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
            <div className="p-4 border-b border-gray-800 flex justify-between items-center">
              <h2 className="font-semibold">All Transactions</h2>
              <p className="text-gray-500 text-xs">
                {stocksWithMetrics.reduce((s, { stock }) => s + stock.transactions.length, 0)} total transactions
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-800">
                    <th className="text-left p-3 text-gray-400 font-medium">Date</th>
                    <th className="text-left p-3 text-gray-400 font-medium">Stock</th>
                    <th className="text-left p-3 text-gray-400 font-medium">Type</th>
                    <th className="text-right p-3 text-gray-400 font-medium">Qty</th>
                    <th className="text-right p-3 text-gray-400 font-medium">Price</th>
                    <th className="text-right p-3 text-gray-400 font-medium">Total</th>
                    <th className="text-left p-3 text-gray-400 font-medium">Entity</th>
                    <th className="text-left p-3 text-gray-400 font-medium">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {stocksWithMetrics
                    .flatMap(({ stock }) => stock.transactions.map(tx => ({ tx, stock })))
                    .sort((a, b) => new Date(b.tx.date).getTime() - new Date(a.tx.date).getTime())
                    .map(({ tx, stock }) => (
                      <tr key={`${stock.id}-${tx.id}`} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                        <td className="p-3 text-gray-400">{tx.date}</td>
                        <td className="p-3">
                          <p className="text-white font-medium">{stock.name}</p>
                          <p className="text-gray-500 text-xs font-mono">{stock.ticker}</p>
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${txTypeColor(tx.type)}`}>
                            {txTypeIcon(tx.type)} {tx.type.replace("_", " ")}
                          </span>
                        </td>
                        <td className={`p-3 text-right font-medium ${tx.type === "sell" ? "text-red-400" : "text-green-400"}`}>
                          {tx.type === "sell" ? "-" : "+"}{fmtQty(tx.quantity)}
                        </td>
                        <td className="p-3 text-right text-white">
                          {tx.price > 0 ? `₹${tx.price.toLocaleString()}` : "—"}
                        </td>
                        <td className={`p-3 text-right font-bold ${tx.type === "sell" ? "text-red-400" : "text-white"}`}>
                          {tx.totalCost > 0 ? fmt(tx.totalCost) : "—"}
                        </td>
                        <td className="p-3 text-gray-400 text-xs">
                          {ENTITIES.find(e => e.id === stock.entity)?.name}
                        </td>
                        <td className="p-3 text-gray-500 text-xs">{tx.notes}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── ANALYTICS TAB ────────────────────────────────────────────────── */}
        {activeTab === "analytics" && (
          <div className="space-y-6">
            {/* P&L Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
                <h2 className="font-semibold mb-4">Portfolio P&L Summary</h2>
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-gray-800">
                    <span className="text-gray-400">Total Cost Basis</span>
                    <span className="text-white font-medium">{fmt(totalCostBasis)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-800">
                    <span className="text-gray-400">Current Market Value</span>
                    <span className="text-green-400 font-medium">{fmt(totalCurrentValue)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-800">
                    <span className="text-gray-400">Unrealised Gain / (Loss)</span>
                    <span className={`font-bold ${totalUnrealisedGain >= 0 ? "text-green-400" : "text-red-400"}`}>
                      {totalUnrealisedGain >= 0 ? "+" : ""}{fmt(totalUnrealisedGain)}
                      {" "}({((totalUnrealisedGain / totalCostBasis) * 100).toFixed(1)}%)
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-800">
                    <span className="text-gray-400">Realised Gain / (Loss)</span>
                    <span className={`font-bold ${totalRealisedGain >= 0 ? "text-teal-400" : "text-red-400"}`}>
                      {totalRealisedGain >= 0 ? "+" : ""}{fmt(totalRealisedGain)}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-800">
                    <span className="text-gray-400">Total Brokerage Paid</span>
                    <span className="text-orange-400">{fmt(totalBrokerage)}</span>
                  </div>
                  <div className="flex justify-between py-3 font-bold">
                    <span className="text-white">Total P&L (Realised + Unrealised)</span>
                    <span className="text-green-400 text-lg">{fmt(totalUnrealisedGain + totalRealisedGain)}</span>
                  </div>
                </div>
              </div>

              {/* Best & Worst performers */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
                <h2 className="font-semibold mb-4">Best & Worst Performers</h2>
                <div className="space-y-2">
                  {stocksWithMetrics
                    .sort((a, b) => b.metrics.unrealisedGainPct - a.metrics.unrealisedGainPct)
                    .map(({ stock, metrics }, idx) => (
                      <div key={stock.id} className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                          idx === 0 ? "bg-yellow-500 text-black" :
                          idx === stocksWithMetrics.length - 1 ? "bg-red-800 text-white" :
                          "bg-gray-800 text-gray-400"
                        }`}>{idx + 1}</div>
                        <div className="flex-1">
                          <p className="text-gray-300 text-sm">{stock.name}</p>
                          <p className="text-gray-500 text-xs">{metrics.quantity} shares · CAGR {metrics.cagr.toFixed(1)}%</p>
                        </div>
                        <div className="text-right">
                          <p className={`text-sm font-bold ${metrics.unrealisedGainPct >= 0 ? "text-green-400" : "text-red-400"}`}>
                            {metrics.unrealisedGainPct >= 0 ? "+" : ""}{metrics.unrealisedGainPct.toFixed(1)}%
                          </p>
                          <p className="text-gray-500 text-xs">{fmt(metrics.unrealisedGain)}</p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* Sector Breakdown */}
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">Sector Allocation</h2>
              <div className="space-y-3">
                {sectorBreakdown.map(s => (
                  <div key={s.sector}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-300">{s.sector} ({s.count} stocks)</span>
                      <div className="flex gap-4 text-xs">
                        <span className="text-gray-400">{((s.value / totalCurrentValue) * 100).toFixed(1)}%</span>
                        <span className="text-white font-medium">{fmt(s.value)}</span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-2">
                      <div className="h-2 rounded-full bg-blue-500"
                        style={{ width: `${(s.value / totalCurrentValue) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Exchange breakdown */}
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">Exchange Breakdown</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {EXCHANGES.map(ex => {
                  const exStocks = stocksWithMetrics.filter(({ stock }) => stock.exchange === ex);
                  const exValue = exStocks.reduce((s, { metrics }) => s + metrics.currentValue, 0);
                  if (exStocks.length === 0) return null;
                  return (
                    <div key={ex} className="bg-gray-800 rounded-xl p-4 text-center">
                      <p className="text-white font-bold text-lg">{ex}</p>
                      <p className="text-blue-400 font-semibold mt-1">{fmt(exValue)}</p>
                      <p className="text-gray-500 text-xs">{exStocks.length} stocks</p>
                      <p className="text-gray-400 text-xs">{((exValue / totalCurrentValue) * 100).toFixed(1)}%</p>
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