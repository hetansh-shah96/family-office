"use client";
import { useState } from "react";
import Link from "next/link";

const ENTITIES = [
  { id: "individual", name: "Rajesh Shah (Individual)", type: "Individual" },
  { id: "huf", name: "Shah HUF", type: "HUF" },
  { id: "pvtltd", name: "Shah Holdings Pvt Ltd", type: "Pvt Ltd" },
  { id: "trust", name: "Shah Family Trust", type: "Trust" },
  { id: "llp", name: "Shah Real Estate LLP", type: "LLP" },
];

const ACCOUNT_GROUPS = ["Assets", "Liabilities", "Income", "Expenses", "Capital"];

const CURRENCIES = ["INR", "USD", "AED", "GBP", "SGD", "EUR"];

const FX_RATES: Record<string, number> = {
  INR: 1,
  USD: 83.5,
  AED: 22.7,
  GBP: 105.2,
  SGD: 61.8,
  EUR: 90.3,
};

const CHART_OF_ACCOUNTS = [
  { code: "1001", name: "Cash & Bank - HDFC", group: "Assets", subgroup: "Current Assets" },
  { code: "1002", name: "Cash & Bank - ICICI", group: "Assets", subgroup: "Current Assets" },
  { code: "1003", name: "Listed Equities", group: "Assets", subgroup: "Investments" },
  { code: "1004", name: "Mutual Funds", group: "Assets", subgroup: "Investments" },
  { code: "1005", name: "Fixed Deposits", group: "Assets", subgroup: "Investments" },
  { code: "1006", name: "Bonds & G-Secs", group: "Assets", subgroup: "Investments" },
  { code: "1007", name: "Real Estate", group: "Assets", subgroup: "Fixed Assets" },
  { code: "1008", name: "Private Equity / AIF", group: "Assets", subgroup: "Investments" },
  { code: "1009", name: "Gold & SGBs", group: "Assets", subgroup: "Investments" },
  { code: "1010", name: "Foreign Currency Assets", group: "Assets", subgroup: "Investments" },
  { code: "2001", name: "Home Loan - HDFC", group: "Liabilities", subgroup: "Long Term Loans" },
  { code: "2002", name: "Loan Against Securities", group: "Liabilities", subgroup: "Short Term Loans" },
  { code: "2003", name: "Credit Card Payable", group: "Liabilities", subgroup: "Current Liabilities" },
  { code: "2004", name: "TDS Payable", group: "Liabilities", subgroup: "Tax Liabilities" },
  { code: "2005", name: "Advance Tax Payable", group: "Liabilities", subgroup: "Tax Liabilities" },
  { code: "3001", name: "Dividend Income", group: "Income", subgroup: "Investment Income" },
  { code: "3002", name: "Interest Income", group: "Income", subgroup: "Investment Income" },
  { code: "3003", name: "Rental Income", group: "Income", subgroup: "Property Income" },
  { code: "3004", name: "Capital Gains - STCG", group: "Income", subgroup: "Capital Gains" },
  { code: "3005", name: "Capital Gains - LTCG", group: "Income", subgroup: "Capital Gains" },
  { code: "3006", name: "Business Income", group: "Income", subgroup: "Operating Income" },
  { code: "3007", name: "Foreign Income", group: "Income", subgroup: "Investment Income" },
  { code: "4001", name: "Household Expenses", group: "Expenses", subgroup: "Personal" },
  { code: "4002", name: "Staff Salaries", group: "Expenses", subgroup: "Personnel" },
  { code: "4003", name: "Professional Fees (CA/Legal)", group: "Expenses", subgroup: "Advisory" },
  { code: "4004", name: "Property Maintenance", group: "Expenses", subgroup: "Property" },
  { code: "4005", name: "Insurance Premiums", group: "Expenses", subgroup: "Insurance" },
  { code: "4006", name: "Travel & Lifestyle", group: "Expenses", subgroup: "Personal" },
  { code: "4007", name: "Income Tax Paid", group: "Expenses", subgroup: "Taxes" },
  { code: "4008", name: "GST Paid", group: "Expenses", subgroup: "Taxes" },
  { code: "5001", name: "Capital Account", group: "Capital", subgroup: "Equity" },
  { code: "5002", name: "Retained Earnings", group: "Capital", subgroup: "Equity" },
  { code: "5003", name: "HUF Corpus", group: "Capital", subgroup: "Equity" },
];

interface JournalLine {
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
}

interface JournalEntry {
  id: number;
  date: string;
  description: string;
  entity: string;
  reference: string;
  currency: string;
  exchangeRate: number;
  lines: JournalLine[];
  tags: string[];
  isIntercompany: boolean;
}

const INITIAL_ENTRIES: JournalEntry[] = [
  {
    id: 1,
    date: "2025-04-01",
    description: "Dividend received from Reliance Industries",
    entity: "individual",
    reference: "DIV-2025-001",
    currency: "INR",
    exchangeRate: 1,
    lines: [
      { accountCode: "1001", accountName: "Cash & Bank - HDFC", debit: 85000, credit: 0 },
      { accountCode: "3001", accountName: "Dividend Income", debit: 0, credit: 100000 },
      { accountCode: "2004", accountName: "TDS Payable", debit: 0, credit: 15000 },
    ],
    tags: ["dividend", "reliance", "tds"],
    isIntercompany: false,
  },
  {
    id: 2,
    date: "2025-04-05",
    description: "Rental income - Mumbai Commercial Property",
    entity: "llp",
    reference: "RENT-APR-2025",
    currency: "INR",
    exchangeRate: 1,
    lines: [
      { accountCode: "1002", accountName: "Cash & Bank - ICICI", debit: 180000, credit: 0 },
      { accountCode: "2004", accountName: "TDS Payable", debit: 0, credit: 20000 },
      { accountCode: "3003", accountName: "Rental Income", debit: 0, credit: 200000 },
    ],
    tags: ["rental", "property", "tds"],
    isIntercompany: false,
  },
  {
    id: 3,
    date: "2025-04-08",
    description: "Apple Inc dividend — USD account",
    entity: "individual",
    reference: "DIV-AAPL-2025",
    currency: "USD",
    exchangeRate: 83.5,
    lines: [
      { accountCode: "1010", accountName: "Foreign Currency Assets", debit: 1200, credit: 0 },
      { accountCode: "3007", accountName: "Foreign Income", debit: 0, credit: 1200 },
    ],
    tags: ["dividend", "aapl", "usd"],
    isIntercompany: false,
  },
  {
    id: 4,
    date: "2025-04-10",
    description: "Intercompany loan — Pvt Ltd to LLP",
    entity: "pvtltd",
    reference: "ICT-2025-001",
    currency: "INR",
    exchangeRate: 1,
    lines: [
      { accountCode: "1008", accountName: "Private Equity / AIF", debit: 500000, credit: 0 },
      { accountCode: "1001", accountName: "Cash & Bank - HDFC", debit: 0, credit: 500000 },
    ],
    tags: ["intercompany", "loan"],
    isIntercompany: true,
  },
  {
    id: 5,
    date: "2025-04-15",
    description: "Advance tax payment Q1 FY2025-26",
    entity: "individual",
    reference: "ADVTAX-Q1-2025",
    currency: "INR",
    exchangeRate: 1,
    lines: [
      { accountCode: "2005", accountName: "Advance Tax Payable", debit: 250000, credit: 0 },
      { accountCode: "1001", accountName: "Cash & Bank - HDFC", debit: 0, credit: 250000 },
    ],
    tags: ["tax", "advance-tax"],
    isIntercompany: false,
  },
  {
    id: 6,
    date: "2025-04-20",
    description: "G-Sec interest received - 7.26% GOI 2033",
    entity: "pvtltd",
    reference: "INT-GSEC-2025",
    currency: "INR",
    exchangeRate: 1,
    lines: [
      { accountCode: "1001", accountName: "Cash & Bank - HDFC", debit: 72600, credit: 0 },
      { accountCode: "3002", accountName: "Interest Income", debit: 0, credit: 72600 },
    ],
    tags: ["interest", "gsec", "bonds"],
    isIntercompany: false,
  },
  {
    id: 7,
    date: "2025-04-22",
    description: "Dubai rental income — AED",
    entity: "individual",
    reference: "RENT-DUBAI-APR",
    currency: "AED",
    exchangeRate: 22.7,
    lines: [
      { accountCode: "1010", accountName: "Foreign Currency Assets", debit: 8000, credit: 0 },
      { accountCode: "3003", accountName: "Rental Income", debit: 0, credit: 8000 },
    ],
    tags: ["rental", "dubai", "aed"],
    isIntercompany: false,
  },
];

export default function Ledger() {
  const [entries, setEntries] = useState<JournalEntry[]>(INITIAL_ENTRIES);
  const [selectedEntity, setSelectedEntity] = useState("all");
  const [displayCurrency, setDisplayCurrency] = useState("INR");
  const [activeView, setActiveView] = useState<"journal" | "trial-balance" | "pnl" | "balance-sheet">("journal");
  const [showForm, setShowForm] = useState(false);
  const [filterGroup, setFilterGroup] = useState("All");

  const [form, setForm] = useState({
    date: "",
    description: "",
    entity: "individual",
    reference: "",
    currency: "INR",
    isIntercompany: false,
    tags: "",
    lines: [
      { accountCode: "1001", accountName: "Cash & Bank - HDFC", debit: "", credit: "" },
      { accountCode: "3001", accountName: "Dividend Income", debit: "", credit: "" },
    ],
  });

  const filteredEntries = entries.filter(e =>
    selectedEntity === "all" || e.entity === selectedEntity
  );

  // Convert amount from entry currency to display currency
  const toDisplay = (amount: number, fromCurrency: string) => {
    const inINR = amount * FX_RATES[fromCurrency];
    return inINR / FX_RATES[displayCurrency];
  };

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: displayCurrency,
      maximumFractionDigits: 0,
    }).format(n);

  const fmtOrig = (n: number, currency: string) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(n);

  // Total debits/credits converted to display currency
  const totalDebits = filteredEntries.reduce((sum, e) =>
    sum + e.lines.reduce((s, l) => s + toDisplay(l.debit, e.currency), 0), 0);
  const totalCredits = filteredEntries.reduce((sum, e) =>
    sum + e.lines.reduce((s, l) => s + toDisplay(l.credit, e.currency), 0), 0);
  const isBalanced = Math.abs(totalDebits - totalCredits) < 1;

  // Trial Balance — converted to display currency
  const trialBalance = CHART_OF_ACCOUNTS.map(acc => {
    let debit = 0, credit = 0;
    filteredEntries.forEach(e => {
      e.lines.forEach(l => {
        if (l.accountCode === acc.code) {
          debit += toDisplay(l.debit, e.currency);
          credit += toDisplay(l.credit, e.currency);
        }
      });
    });
    return { ...acc, debit, credit, net: debit - credit };
  }).filter(a => a.debit > 0 || a.credit > 0);

  const income = trialBalance.filter(a => a.group === "Income");
  const expenses = trialBalance.filter(a => a.group === "Expenses");
  const totalIncome = income.reduce((s, a) => s + a.credit - a.debit, 0);
  const totalExpenses = expenses.reduce((s, a) => s + a.debit - a.credit, 0);
  const netProfit = totalIncome - totalExpenses;

  const assets = trialBalance.filter(a => a.group === "Assets");
  const liabilities = trialBalance.filter(a => a.group === "Liabilities");
  const capital = trialBalance.filter(a => a.group === "Capital");
  const totalAssets = assets.reduce((s, a) => s + Math.abs(a.net), 0);
  const totalLiabilities = liabilities.reduce((s, a) => s + Math.abs(a.net), 0);
  const totalCapital = capital.reduce((s, a) => s + Math.abs(a.net), 0) + netProfit;

  // Currency breakdown
  const currencyBreakdown = CURRENCIES.map(cur => {
    const val = filteredEntries
      .filter(e => e.currency === cur)
      .reduce((s, e) => s + e.lines.reduce((ls, l) => ls + toDisplay(l.debit, e.currency), 0), 0);
    return { cur, val };
  }).filter(c => c.val > 0);

  const addLine = () =>
    setForm({
      ...form,
      lines: [...form.lines, { accountCode: "1001", accountName: "Cash & Bank - HDFC", debit: "", credit: "" }],
    });

  const updateLine = (idx: number, field: string, value: string) => {
    const newLines = [...form.lines];
    if (field === "accountCode") {
      const acc = CHART_OF_ACCOUNTS.find(a => a.code === value);
      newLines[idx] = { ...newLines[idx], accountCode: value, accountName: acc?.name || "" };
    } else {
      newLines[idx] = { ...newLines[idx], [field]: value };
    }
    setForm({ ...form, lines: newLines });
  };

  const formDebits = form.lines.reduce((s, l) => s + (parseFloat(l.debit) || 0), 0);
  const formCredits = form.lines.reduce((s, l) => s + (parseFloat(l.credit) || 0), 0);
  const formBalanced = Math.abs(formDebits - formCredits) < 0.01;

  const handleAddEntry = () => {
    if (!form.date || !form.description || !formBalanced) return;
    const rate = FX_RATES[form.currency] || 1;
    setEntries([...entries, {
      id: Date.now(),
      date: form.date,
      description: form.description,
      entity: form.entity,
      reference: form.reference,
      currency: form.currency,
      exchangeRate: rate,
      isIntercompany: form.isIntercompany,
      tags: form.tags.split(",").map(t => t.trim()).filter(Boolean),
      lines: form.lines.map(l => ({
        accountCode: l.accountCode,
        accountName: l.accountName,
        debit: parseFloat(l.debit) || 0,
        credit: parseFloat(l.credit) || 0,
      })),
    }]);
    setShowForm(false);
  };

  const groupColors: Record<string, string> = {
    Assets: "text-blue-400",
    Liabilities: "text-red-400",
    Income: "text-green-400",
    Expenses: "text-orange-400",
    Capital: "text-purple-400",
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/" className="text-gray-500 text-sm hover:text-white mb-1 block">← Dashboard</Link>
            <h1 className="text-3xl font-bold">General Ledger</h1>
            <p className="text-gray-400 text-sm">Double-entry accounting · Multi-entity · Multi-currency · ABOR</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2.5 rounded-xl font-medium transition-colors">
            + Journal Entry
          </button>
        </div>

        {/* Entity + Currency Selectors */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Entity:</span>
            <select
              className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500"
              value={selectedEntity}
              onChange={e => setSelectedEntity(e.target.value)}>
              <option value="all">All Entities (Consolidated)</option>
              {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Display Currency:</span>
            <select
              className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500"
              value={displayCurrency}
              onChange={e => setDisplayCurrency(e.target.value)}>
              {CURRENCIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <span className="text-gray-600 text-xs">FX rates are indicative</span>
          </div>
        </div>

        {/* Currency Exposure Mini Bar */}
        {currencyBreakdown.length > 1 && (
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 mb-6">
            <p className="text-gray-400 text-xs mb-3">Transaction Currency Breakdown</p>
            <div className="flex gap-3 flex-wrap">
              {currencyBreakdown.map(c => (
                <div key={c.cur} className="flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-1.5">
                  <span className="text-white text-xs font-medium">{c.cur}</span>
                  <span className="text-blue-400 text-xs">{fmt(c.val)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Journal Entries</p>
            <p className="text-2xl font-bold text-white">{filteredEntries.length}</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Total Debits ({displayCurrency})</p>
            <p className="text-xl font-bold text-blue-400">{fmt(totalDebits)}</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Total Credits ({displayCurrency})</p>
            <p className="text-xl font-bold text-green-400">{fmt(totalCredits)}</p>
          </div>
          <div className={`rounded-xl p-4 border ${isBalanced ? "bg-green-900/20 border-green-800/50" : "bg-red-900/20 border-red-800/50"}`}>
            <p className="text-gray-400 text-xs mb-1">Books Status</p>
            <p className={`text-xl font-bold ${isBalanced ? "text-green-400" : "text-red-400"}`}>
              {isBalanced ? "✓ Balanced" : "✗ Unbalanced"}
            </p>
          </div>
        </div>

        {/* View Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { key: "journal", label: "📒 Journal" },
            { key: "trial-balance", label: "⚖️ Trial Balance" },
            { key: "pnl", label: "📊 P&L Statement" },
            { key: "balance-sheet", label: "🏛️ Balance Sheet" },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveView(tab.key as typeof activeView)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeView === tab.key
                  ? "bg-blue-500 text-white"
                  : "bg-gray-900 text-gray-400 hover:text-white border border-gray-800"
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Add Entry Form */}
        {showForm && (
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-700 mb-6">
            <h2 className="text-lg font-semibold mb-4">New Journal Entry</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="text-gray-400 text-xs block mb-1">Date *</label>
                <input
                  type="date"
                  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-blue-500"
                  value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className="md:col-span-2">
                <label className="text-gray-400 text-xs block mb-1">Description *</label>
                <input
                  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-blue-500"
                  placeholder="e.g. Dividend received from Reliance"
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Reference</label>
                <input
                  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-blue-500"
                  placeholder="DIV-2025-001"
                  value={form.reference}
                  onChange={e => setForm({ ...form, reference: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Entity *</label>
                <select
                  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-blue-500"
                  value={form.entity}
                  onChange={e => setForm({ ...form, entity: e.target.value })}>
                  {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Transaction Currency</label>
                <select
                  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-blue-500"
                  value={form.currency}
                  onChange={e => setForm({ ...form, currency: e.target.value })}>
                  {CURRENCIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">FX Rate to INR</label>
                <input
                  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-gray-400 text-sm border border-gray-700"
                  readOnly
                  value={`1 ${form.currency} = ₹${FX_RATES[form.currency]}`} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Tags</label>
                <input
                  className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-blue-500"
                  placeholder="dividend, tds, rental"
                  value={form.tags}
                  onChange={e => setForm({ ...form, tags: e.target.value })} />
              </div>
              <div className="flex items-center gap-2 mt-4">
                <input
                  type="checkbox"
                  id="ic"
                  checked={form.isIntercompany}
                  onChange={e => setForm({ ...form, isIntercompany: e.target.checked })}
                  className="w-4 h-4 accent-blue-500" />
                <label htmlFor="ic" className="text-gray-300 text-sm">Intercompany Transaction</label>
              </div>
            </div>

            {/* Debit/Credit Lines */}
            <div className="bg-gray-800 rounded-xl p-4 mb-4">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-gray-400 text-xs font-medium">
                  Amounts in: <span className="text-blue-400 font-bold">{form.currency}</span>
                </span>
                {form.currency !== "INR" && (
                  <span className="text-gray-500 text-xs">
                    (1 {form.currency} = ₹{FX_RATES[form.currency]} · INR equivalent shown in reports)
                  </span>
                )}
              </div>
              <div className="grid grid-cols-12 gap-2 mb-2 text-gray-400 text-xs font-medium">
                <div className="col-span-2">Account Code</div>
                <div className="col-span-5">Account Name</div>
                <div className="col-span-2">Debit ({form.currency})</div>
                <div className="col-span-2">Credit ({form.currency})</div>
                <div className="col-span-1"></div>
              </div>
              {form.lines.map((line, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 mb-2">
                  <div className="col-span-2">
                    <select
                      className="w-full bg-gray-700 rounded px-2 py-1.5 text-white text-xs border border-gray-600 focus:outline-none"
                      value={line.accountCode}
                      onChange={e => updateLine(idx, "accountCode", e.target.value)}>
                      {CHART_OF_ACCOUNTS.map(a => (
                        <option key={a.code} value={a.code}>{a.code}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-5">
                    <input
                      className="w-full bg-gray-700 rounded px-2 py-1.5 text-gray-300 text-xs border border-gray-600"
                      readOnly
                      value={line.accountName} />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      className="w-full bg-gray-700 rounded px-2 py-1.5 text-white text-xs border border-gray-600 focus:outline-none focus:border-blue-500"
                      placeholder="0"
                      value={line.debit}
                      onChange={e => updateLine(idx, "debit", e.target.value)} />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      className="w-full bg-gray-700 rounded px-2 py-1.5 text-white text-xs border border-gray-600 focus:outline-none focus:border-blue-500"
                      placeholder="0"
                      value={line.credit}
                      onChange={e => updateLine(idx, "credit", e.target.value)} />
                  </div>
                  <div className="col-span-1 flex items-center">
                    <button
                      onClick={() => setForm({ ...form, lines: form.lines.filter((_, i) => i !== idx) })}
                      className="text-gray-500 hover:text-red-400 text-xs">✕</button>
                  </div>
                </div>
              ))}
              <button
                onClick={addLine}
                className="text-blue-400 hover:text-blue-300 text-xs mt-2">
                + Add Line
              </button>

              {/* Running total */}
              <div className="grid grid-cols-12 gap-2 mt-3 pt-3 border-t border-gray-700">
                <div className="col-span-7 text-right text-xs text-gray-400 font-medium">
                  Totals ({form.currency}):
                </div>
                <div className={`col-span-2 text-xs font-bold ${formBalanced ? "text-green-400" : "text-red-400"}`}>
                  {form.currency} {formDebits.toLocaleString()}
                </div>
                <div className={`col-span-2 text-xs font-bold ${formBalanced ? "text-green-400" : "text-red-400"}`}>
                  {form.currency} {formCredits.toLocaleString()}
                </div>
              </div>
              {!formBalanced && (
                <p className="text-red-400 text-xs mt-2">
                  ⚠️ Entry is not balanced. Difference: {form.currency} {Math.abs(formDebits - formCredits).toLocaleString()}
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleAddEntry}
                disabled={!formBalanced}
                className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${
                  formBalanced
                    ? "bg-blue-500 hover:bg-blue-600 text-white"
                    : "bg-gray-700 text-gray-500 cursor-not-allowed"
                }`}>
                Post Entry
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* ── JOURNAL VIEW ─────────────────────────────────────────────────── */}
        {activeView === "journal" && (
          <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
            <div className="p-4 border-b border-gray-800 flex justify-between items-center">
              <h2 className="font-semibold">Journal Entries ({filteredEntries.length})</h2>
              <p className="text-gray-500 text-xs">All amounts shown in {displayCurrency}</p>
            </div>
            <div className="divide-y divide-gray-800">
              {filteredEntries.map(entry => {
                const entryDebitsConverted = entry.lines.reduce((s, l) => s + toDisplay(l.debit, entry.currency), 0);
                const entryCreditsConverted = entry.lines.reduce((s, l) => s + toDisplay(l.credit, entry.currency), 0);
                const entryBalanced = Math.abs(entryDebitsConverted - entryCreditsConverted) < 1;
                return (
                  <div key={entry.id} className="p-4 hover:bg-gray-800/30 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-gray-400 text-xs">{entry.date}</span>
                          {entry.currency !== "INR" && (
                            <span className="text-xs bg-blue-900/40 text-blue-400 px-1.5 py-0.5 rounded font-medium">
                              {entry.currency} @ ₹{FX_RATES[entry.currency]}
                            </span>
                          )}
                          {entry.isIntercompany && (
                            <span className="text-xs bg-yellow-900/50 text-yellow-400 px-1.5 py-0.5 rounded">
                              Intercompany
                            </span>
                          )}
                          {entry.tags.map(t => (
                            <span key={t} className="text-xs bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded">{t}</span>
                          ))}
                        </div>
                        <p className="font-medium mt-0.5">{entry.description}</p>
                        <p className="text-gray-500 text-xs">
                          {entry.reference} · {ENTITIES.find(e => e.id === entry.entity)?.name}
                        </p>
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-white font-bold text-sm">{fmt(entryDebitsConverted)}</p>
                        {entry.currency !== "INR" && (
                          <p className="text-gray-500 text-xs">
                            {fmtOrig(entry.lines.reduce((s, l) => s + l.debit, 0), entry.currency)} original
                          </p>
                        )}
                        <p className={`text-xs ${entryBalanced ? "text-green-400" : "text-red-400"}`}>
                          {entryBalanced ? "✓ Balanced" : "✗ Error"}
                        </p>
                      </div>
                    </div>
                    <div className="bg-gray-800/50 rounded-lg p-3">
                      <div className="grid grid-cols-12 text-xs text-gray-500 mb-1 font-medium">
                        <div className="col-span-2">Code</div>
                        <div className="col-span-5">Account</div>
                        <div className="col-span-2 text-right">Debit ({displayCurrency})</div>
                        <div className="col-span-3 text-right">Credit ({displayCurrency})</div>
                      </div>
                      {entry.lines.map((line, i) => (
                        <div key={i} className="grid grid-cols-12 text-xs py-0.5">
                          <div className="col-span-2 text-gray-500">{line.accountCode}</div>
                          <div className="col-span-5 text-gray-300">{line.accountName}</div>
                          <div className="col-span-2 text-right text-blue-300">
                            {line.debit > 0 ? fmt(toDisplay(line.debit, entry.currency)) : "—"}
                          </div>
                          <div className="col-span-3 text-right text-green-300">
                            {line.credit > 0 ? fmt(toDisplay(line.credit, entry.currency)) : "—"}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── TRIAL BALANCE ────────────────────────────────────────────────── */}
        {activeView === "trial-balance" && (
          <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
            <div className="p-4 border-b border-gray-800 flex justify-between items-center">
              <h2 className="font-semibold">Trial Balance</h2>
              <div className="flex items-center gap-3">
                <p className="text-gray-500 text-xs">All in {displayCurrency}</p>
                <select
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none"
                  value={filterGroup}
                  onChange={e => setFilterGroup(e.target.value)}>
                  <option value="All">All Groups</option>
                  {ACCOUNT_GROUPS.map(g => <option key={g}>{g}</option>)}
                </select>
              </div>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-12 text-xs text-gray-500 font-medium mb-2 px-2">
                <div className="col-span-2">Code</div>
                <div className="col-span-4">Account Name</div>
                <div className="col-span-2">Group</div>
                <div className="col-span-2 text-right">Debit ({displayCurrency})</div>
                <div className="col-span-2 text-right">Credit ({displayCurrency})</div>
              </div>
              {trialBalance
                .filter(a => filterGroup === "All" || a.group === filterGroup)
                .map(acc => (
                  <div key={acc.code} className="grid grid-cols-12 text-sm py-2 px-2 border-b border-gray-800 hover:bg-gray-800/30">
                    <div className="col-span-2 text-gray-500 text-xs">{acc.code}</div>
                    <div className="col-span-4 text-white">{acc.name}</div>
                    <div className={`col-span-2 text-xs font-medium ${groupColors[acc.group]}`}>{acc.group}</div>
                    <div className="col-span-2 text-right text-blue-300 text-xs">
                      {acc.debit > 0 ? fmt(acc.debit) : "—"}
                    </div>
                    <div className="col-span-2 text-right text-green-300 text-xs">
                      {acc.credit > 0 ? fmt(acc.credit) : "—"}
                    </div>
                  </div>
                ))}
              <div className="grid grid-cols-12 text-sm py-3 px-2 mt-2 border-t-2 border-gray-600 font-bold">
                <div className="col-span-8 text-white">TOTAL ({displayCurrency})</div>
                <div className="col-span-2 text-right text-blue-400">{fmt(totalDebits)}</div>
                <div className="col-span-2 text-right text-green-400">{fmt(totalCredits)}</div>
              </div>
              <p className={`text-center text-sm mt-2 ${isBalanced ? "text-green-400" : "text-red-400"}`}>
                {isBalanced ? "✓ Trial Balance is Balanced" : "✗ Books are Unbalanced — Check Entries"}
              </p>
            </div>
          </div>
        )}

        {/* ── P&L ──────────────────────────────────────────────────────────── */}
        {activeView === "pnl" && (
          <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
            <div className="p-4 border-b border-gray-800 flex justify-between items-center">
              <div>
                <h2 className="font-semibold">Profit & Loss Statement</h2>
                <p className="text-gray-400 text-xs mt-0.5">
                  {selectedEntity === "all" ? "Consolidated" : ENTITIES.find(e => e.id === selectedEntity)?.name}
                  {" · "}All amounts in {displayCurrency}
                </p>
              </div>
            </div>
            <div className="p-6">
              <div className="mb-6">
                <h3 className="text-green-400 font-semibold mb-3 text-sm uppercase tracking-wide">Income</h3>
                {income.map(a => (
                  <div key={a.code} className="flex justify-between py-2 border-b border-gray-800 text-sm">
                    <span className="text-gray-300">{a.name}</span>
                    <span className="text-green-400 font-medium">{fmt(a.credit - a.debit)}</span>
                  </div>
                ))}
                <div className="flex justify-between py-3 font-bold">
                  <span className="text-white">Total Income</span>
                  <span className="text-green-400 text-lg">{fmt(totalIncome)}</span>
                </div>
              </div>
              <div className="mb-6">
                <h3 className="text-orange-400 font-semibold mb-3 text-sm uppercase tracking-wide">Expenses</h3>
                {expenses.map(a => (
                  <div key={a.code} className="flex justify-between py-2 border-b border-gray-800 text-sm">
                    <span className="text-gray-300">{a.name}</span>
                    <span className="text-orange-400 font-medium">{fmt(a.debit - a.credit)}</span>
                  </div>
                ))}
                <div className="flex justify-between py-3 font-bold">
                  <span className="text-white">Total Expenses</span>
                  <span className="text-orange-400 text-lg">{fmt(totalExpenses)}</span>
                </div>
              </div>
              <div className={`rounded-xl p-4 ${netProfit >= 0 ? "bg-green-900/20 border border-green-800/50" : "bg-red-900/20 border border-red-800/50"}`}>
                <div className="flex justify-between items-center">
                  <span className="text-white font-bold text-lg">Net Profit / (Loss)</span>
                  <span className={`text-2xl font-bold ${netProfit >= 0 ? "text-green-400" : "text-red-400"}`}>
                    {fmt(netProfit)}
                  </span>
                </div>
                <p className="text-gray-500 text-xs mt-1">All values converted to {displayCurrency} using indicative FX rates</p>
              </div>
            </div>
          </div>
        )}

        {/* ── BALANCE SHEET ────────────────────────────────────────────────── */}
        {activeView === "balance-sheet" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
              <div className="p-4 border-b border-gray-800 bg-blue-900/20 flex justify-between items-center">
                <h2 className="font-semibold text-blue-400">Assets</h2>
                <span className="text-gray-500 text-xs">{displayCurrency} equivalent</span>
              </div>
              <div className="p-4">
                {assets.map(a => (
                  <div key={a.code} className="flex justify-between py-2 border-b border-gray-800 text-sm">
                    <span className="text-gray-300">{a.name}</span>
                    <span className="text-blue-400 font-medium">{fmt(Math.abs(a.net))}</span>
                  </div>
                ))}
                <div className="flex justify-between py-3 font-bold mt-1">
                  <span className="text-white">Total Assets</span>
                  <span className="text-blue-400 text-lg">{fmt(totalAssets)}</span>
                </div>
              </div>
            </div>
            <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
              <div className="p-4 border-b border-gray-800 bg-red-900/20 flex justify-between items-center">
                <h2 className="font-semibold text-red-400">Liabilities & Capital</h2>
                <span className="text-gray-500 text-xs">{displayCurrency} equivalent</span>
              </div>
              <div className="p-4">
                <p className="text-gray-500 text-xs uppercase tracking-wide mb-2">Liabilities</p>
                {liabilities.map(a => (
                  <div key={a.code} className="flex justify-between py-2 border-b border-gray-800 text-sm">
                    <span className="text-gray-300">{a.name}</span>
                    <span className="text-red-400 font-medium">{fmt(Math.abs(a.net))}</span>
                  </div>
                ))}
                <p className="text-gray-500 text-xs uppercase tracking-wide mt-4 mb-2">Capital & Reserves</p>
                {capital.map(a => (
                  <div key={a.code} className="flex justify-between py-2 border-b border-gray-800 text-sm">
                    <span className="text-gray-300">{a.name}</span>
                    <span className="text-purple-400 font-medium">{fmt(Math.abs(a.net))}</span>
                  </div>
                ))}
                <div className="flex justify-between py-2 border-b border-gray-800 text-sm">
                  <span className="text-gray-300">Retained Earnings (Current Period)</span>
                  <span className={`font-medium ${netProfit >= 0 ? "text-green-400" : "text-red-400"}`}>
                    {fmt(netProfit)}
                  </span>
                </div>
                <div className="flex justify-between py-3 font-bold mt-1">
                  <span className="text-white">Total Liabilities + Capital</span>
                  <span className="text-purple-400 text-lg">{fmt(totalLiabilities + totalCapital)}</span>
                </div>
              </div>
            </div>
            <div className={`md:col-span-2 rounded-xl p-4 text-center ${
              Math.abs(totalAssets - (totalLiabilities + totalCapital)) < 1
                ? "bg-green-900/20 border border-green-800/50"
                : "bg-red-900/20 border border-red-800/50"
            }`}>
              <p className={`font-bold ${
                Math.abs(totalAssets - (totalLiabilities + totalCapital)) < 1 ? "text-green-400" : "text-red-400"
              }`}>
                {Math.abs(totalAssets - (totalLiabilities + totalCapital)) < 1
                  ? "✓ Balance Sheet Balances"
                  : "✗ Balance Sheet Does Not Balance"}
              </p>
              <p className="text-gray-500 text-xs mt-1">
                All values converted to {displayCurrency} using indicative FX rates
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}