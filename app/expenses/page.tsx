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

const EXPENSE_CATEGORIES = [
  "Household", "Staff & Payroll", "Property Maintenance",
  "Professional Fees", "Insurance", "Travel & Lifestyle",
  "Education", "Medical", "Taxes & Duties",
  "Charitable / CSR", "Vehicle", "Utilities", "Other",
];

const VENDORS = [
  "HDFC Bank", "ICICI Bank", "LIC of India", "Star Health Insurance",
  "CA Firm - Shah & Associates", "Law Firm - Mehta Partners",
  "Property Manager", "Household Staff", "School / University",
  "Other",
];

type BillStatus = "pending" | "approved" | "paid" | "overdue";
type ExpenseType = "one-time" | "recurring";

interface Bill {
  id: number;
  description: string;
  vendor: string;
  category: string;
  entity: string;
  amount: number;
  currency: string;
  dueDate: string;
  status: BillStatus;
  type: ExpenseType;
  recurringFrequency?: string;
  approvedBy?: string;
  paidOn?: string;
  notes?: string;
  tags: string[];
}

interface Expense {
  id: number;
  description: string;
  category: string;
  entity: string;
  amount: number;
  currency: string;
  date: string;
  vendor: string;
  paymentMode: string;
  tags: string[];
  notes?: string;
}

const INITIAL_BILLS: Bill[] = [
  { id: 1, description: "HDFC Home Loan EMI", vendor: "HDFC Bank", category: "Property Maintenance", entity: "individual", amount: 185000, currency: "INR", dueDate: "2025-05-05", status: "pending", type: "recurring", recurringFrequency: "Monthly", tags: ["loan", "emi"] },
  { id: 2, description: "LIC Premium - Term Plan", vendor: "LIC of India", category: "Insurance", entity: "individual", amount: 45000, currency: "INR", dueDate: "2025-04-30", status: "approved", type: "recurring", recurringFrequency: "Quarterly", approvedBy: "Rajesh Shah", tags: ["insurance", "lic"] },
  { id: 3, description: "CA Firm - Annual Retainer", vendor: "CA Firm - Shah & Associates", category: "Professional Fees", entity: "pvtltd", amount: 120000, currency: "INR", dueDate: "2025-04-15", status: "overdue", type: "recurring", recurringFrequency: "Annual", tags: ["ca", "professional"] },
  { id: 4, description: "Star Health Insurance Premium", vendor: "Star Health Insurance", category: "Insurance", entity: "individual", amount: 85000, currency: "INR", dueDate: "2025-05-20", status: "pending", type: "recurring", recurringFrequency: "Annual", tags: ["health", "insurance"] },
  { id: 5, description: "Property Tax - Mumbai Commercial", vendor: "BMC", category: "Taxes & Duties", entity: "llp", amount: 48000, currency: "INR", dueDate: "2025-04-25", status: "paid", type: "one-time", paidOn: "2025-04-20", tags: ["property-tax", "bmc"] },
  { id: 6, description: "School Fee - Arjun Shah", vendor: "School / University", category: "Education", entity: "individual", amount: 95000, currency: "INR", dueDate: "2025-05-01", status: "pending", type: "recurring", recurringFrequency: "Quarterly", tags: ["education", "school"] },
];

const INITIAL_EXPENSES: Expense[] = [
  { id: 1, description: "Household groceries & supplies - April", category: "Household", entity: "individual", amount: 45000, currency: "INR", date: "2025-04-30", vendor: "Various", paymentMode: "UPI", tags: ["household", "monthly"] },
  { id: 2, description: "Driver salary - April", category: "Staff & Payroll", entity: "individual", amount: 22000, currency: "INR", date: "2025-04-30", vendor: "Household Staff", paymentMode: "Bank Transfer", tags: ["salary", "staff"] },
  { id: 3, description: "Cook salary - April", category: "Staff & Payroll", entity: "individual", amount: 18000, currency: "INR", date: "2025-04-30", vendor: "Household Staff", paymentMode: "Bank Transfer", tags: ["salary", "staff"] },
  { id: 4, description: "Electricity bill - Mumbai residence", category: "Utilities", entity: "individual", amount: 8500, currency: "INR", date: "2025-04-28", vendor: "Adani Electricity", paymentMode: "Net Banking", tags: ["utilities", "electricity"] },
  { id: 5, description: "Car service - Mercedes GLE", category: "Vehicle", entity: "individual", amount: 35000, currency: "INR", date: "2025-04-15", vendor: "Mercedes Service Centre", paymentMode: "Credit Card", tags: ["vehicle", "maintenance"] },
  { id: 6, description: "Legal fees - Trust deed amendment", category: "Professional Fees", entity: "trust", amount: 75000, currency: "INR", date: "2025-04-10", vendor: "Law Firm - Mehta Partners", paymentMode: "Cheque", tags: ["legal", "trust"] },
  { id: 7, description: "Family holiday - Maldives", category: "Travel & Lifestyle", entity: "individual", amount: 350000, currency: "INR", date: "2025-04-05", vendor: "Thomas Cook", paymentMode: "Credit Card", tags: ["travel", "holiday"] },
  { id: 8, description: "CSR donation - NGO", category: "Charitable / CSR", entity: "pvtltd", amount: 100000, currency: "INR", date: "2025-04-01", vendor: "Smile Foundation", paymentMode: "Cheque", tags: ["csr", "donation"] },
];

export default function ExpensesPage() {
  const [bills, setBills] = useState<Bill[]>(INITIAL_BILLS);
  const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES);
  const [selectedEntity, setSelectedEntity] = useState("all");
  const [activeTab, setActiveTab] = useState<"bills" | "expenses" | "analytics" | "payroll">("bills");
  const [showBillForm, setShowBillForm] = useState(false);
  const [showExpenseForm, setShowExpenseForm] = useState(false);

  const [billForm, setBillForm] = useState({
    description: "", vendor: "HDFC Bank", category: "Household",
    entity: "individual", amount: "", currency: "INR",
    dueDate: "", type: "recurring" as ExpenseType,
    recurringFrequency: "Monthly", notes: "", tags: "",
  });

  const [expenseForm, setExpenseForm] = useState({
    description: "", category: "Household", entity: "individual",
    amount: "", currency: "INR", date: "", vendor: "Other",
    paymentMode: "UPI", notes: "", tags: "",
  });

  const filteredBills = bills.filter(b => selectedEntity === "all" || b.entity === selectedEntity);
  const filteredExpenses = expenses.filter(e => selectedEntity === "all" || e.entity === selectedEntity);

  // Bill stats
  const pendingBills = filteredBills.filter(b => b.status === "pending");
  const overdueBills = filteredBills.filter(b => b.status === "overdue");
  const paidBills = filteredBills.filter(b => b.status === "paid");
  const totalPending = pendingBills.reduce((s, b) => s + b.amount, 0);
  const totalOverdue = overdueBills.reduce((s, b) => s + b.amount, 0);

  // Expense analytics
  const totalExpenses = filteredExpenses.reduce((s, e) => s + e.amount, 0);
  const byCategory = EXPENSE_CATEGORIES.map(cat => ({
    cat,
    amount: filteredExpenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0),
    count: filteredExpenses.filter(e => e.category === cat).length,
  })).filter(c => c.count > 0).sort((a, b) => b.amount - a.amount);

  // Payroll
  const payrollItems = filteredExpenses.filter(e => e.category === "Staff & Payroll");
  const totalPayroll = payrollItems.reduce((s, e) => s + e.amount, 0);

  const handleApproveBill = (id: number) => {
    setBills(bills.map(b => b.id === id ? { ...b, status: "approved", approvedBy: "Rajesh Shah" } : b));
  };

  const handleMarkPaid = (id: number) => {
    setBills(bills.map(b => b.id === id ? { ...b, status: "paid", paidOn: new Date().toISOString().split("T")[0] } : b));
  };

  const handleAddBill = () => {
    if (!billForm.description || !billForm.amount || !billForm.dueDate) return;
    setBills([...bills, {
      id: Date.now(), description: billForm.description, vendor: billForm.vendor,
      category: billForm.category, entity: billForm.entity,
      amount: parseFloat(billForm.amount), currency: billForm.currency,
      dueDate: billForm.dueDate, status: "pending", type: billForm.type,
      recurringFrequency: billForm.type === "recurring" ? billForm.recurringFrequency : undefined,
      notes: billForm.notes, tags: billForm.tags.split(",").map(t => t.trim()).filter(Boolean),
    }]);
    setShowBillForm(false);
  };

  const handleAddExpense = () => {
    if (!expenseForm.description || !expenseForm.amount || !expenseForm.date) return;
    setExpenses([...expenses, {
      id: Date.now(), description: expenseForm.description,
      category: expenseForm.category, entity: expenseForm.entity,
      amount: parseFloat(expenseForm.amount), currency: expenseForm.currency,
      date: expenseForm.date, vendor: expenseForm.vendor,
      paymentMode: expenseForm.paymentMode,
      notes: expenseForm.notes,
      tags: expenseForm.tags.split(",").map(t => t.trim()).filter(Boolean),
    }]);
    setShowExpenseForm(false);
  };

  const fmt = (n: number) => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0,
  }).format(n);

  const statusColor = (status: BillStatus) => {
    if (status === "paid") return "text-green-400 bg-green-400/10";
    if (status === "approved") return "text-blue-400 bg-blue-400/10";
    if (status === "overdue") return "text-red-400 bg-red-400/10";
    return "text-yellow-400 bg-yellow-400/10";
  };

  const categoryColors: Record<string, string> = {
    "Household": "text-blue-400", "Staff & Payroll": "text-purple-400",
    "Property Maintenance": "text-orange-400", "Professional Fees": "text-cyan-400",
    "Insurance": "text-green-400", "Travel & Lifestyle": "text-pink-400",
    "Education": "text-yellow-400", "Medical": "text-red-400",
    "Taxes & Duties": "text-orange-400", "Charitable / CSR": "text-teal-400",
    "Vehicle": "text-gray-400", "Utilities": "text-indigo-400",
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/" className="text-gray-500 text-sm hover:text-white mb-1 block">← Dashboard</Link>
            <h1 className="text-3xl font-bold">Expenses & Bill Pay</h1>
            <p className="text-gray-400 text-sm">Bills · Payments · Payroll · Analytics</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowBillForm(!showBillForm)}
              className="bg-yellow-500 hover:bg-yellow-600 text-black px-4 py-2 rounded-xl text-sm font-medium transition-colors">
              + Add Bill
            </button>
            <button onClick={() => setShowExpenseForm(!showExpenseForm)}
              className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
              + Log Expense
            </button>
          </div>
        </div>

        {/* Entity Selector */}
        <div className="flex items-center gap-2 mb-6">
          <span className="text-gray-400 text-sm">Entity:</span>
          <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-yellow-500"
            value={selectedEntity} onChange={e => setSelectedEntity(e.target.value)}>
            <option value="all">All Entities</option>
            {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-900 rounded-xl p-4 border border-yellow-800/50">
            <p className="text-gray-400 text-xs mb-1">Bills Pending</p>
            <p className="text-2xl font-bold text-yellow-400">{fmt(totalPending)}</p>
            <p className="text-gray-500 text-xs mt-1">{pendingBills.length} bills</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-red-800/50">
            <p className="text-gray-400 text-xs mb-1">Overdue</p>
            <p className="text-2xl font-bold text-red-400">{fmt(totalOverdue)}</p>
            <p className="text-gray-500 text-xs mt-1">{overdueBills.length} bills</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-green-800/50">
            <p className="text-gray-400 text-xs mb-1">Paid This Month</p>
            <p className="text-2xl font-bold text-green-400">{fmt(paidBills.reduce((s, b) => s + b.amount, 0))}</p>
            <p className="text-gray-500 text-xs mt-1">{paidBills.length} bills</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-purple-800/50">
            <p className="text-gray-400 text-xs mb-1">Total Expenses</p>
            <p className="text-2xl font-bold text-purple-400">{fmt(totalExpenses)}</p>
            <p className="text-gray-500 text-xs mt-1">{filteredExpenses.length} entries</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { key: "bills", label: "📋 Bills & Pay" },
            { key: "expenses", label: "💸 Expenses" },
            { key: "analytics", label: "📊 Analytics" },
            { key: "payroll", label: "👥 Payroll" },
          ].map(tab => (
            <button key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === tab.key ? "bg-yellow-500 text-black" : "bg-gray-900 text-gray-400 hover:text-white border border-gray-800"}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Add Bill Form */}
        {showBillForm && (
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-700 mb-6">
            <h2 className="text-lg font-semibold mb-4">Add Bill</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="text-gray-400 text-xs block mb-1">Description *</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-yellow-500"
                  placeholder="e.g. HDFC Home Loan EMI" value={billForm.description}
                  onChange={e => setBillForm({ ...billForm, description: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Vendor</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-yellow-500"
                  value={billForm.vendor} onChange={e => setBillForm({ ...billForm, vendor: e.target.value })}>
                  {VENDORS.map(v => <option key={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Category</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-yellow-500"
                  value={billForm.category} onChange={e => setBillForm({ ...billForm, category: e.target.value })}>
                  {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Entity</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-yellow-500"
                  value={billForm.entity} onChange={e => setBillForm({ ...billForm, entity: e.target.value })}>
                  {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Amount (₹) *</label>
                <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-yellow-500"
                  placeholder="185000" value={billForm.amount}
                  onChange={e => setBillForm({ ...billForm, amount: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Due Date *</label>
                <input type="date" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-yellow-500"
                  value={billForm.dueDate} onChange={e => setBillForm({ ...billForm, dueDate: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Type</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-yellow-500"
                  value={billForm.type} onChange={e => setBillForm({ ...billForm, type: e.target.value as ExpenseType })}>
                  <option value="recurring">Recurring</option>
                  <option value="one-time">One-time</option>
                </select>
              </div>
              {billForm.type === "recurring" && (
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Frequency</label>
                  <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-yellow-500"
                    value={billForm.recurringFrequency} onChange={e => setBillForm({ ...billForm, recurringFrequency: e.target.value })}>
                    {["Weekly", "Monthly", "Quarterly", "Half-Yearly", "Annual"].map(f => <option key={f}>{f}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="text-gray-400 text-xs block mb-1">Tags</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-yellow-500"
                  placeholder="loan, emi, insurance" value={billForm.tags}
                  onChange={e => setBillForm({ ...billForm, tags: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleAddBill} className="bg-yellow-500 hover:bg-yellow-600 text-black px-6 py-2 rounded-lg text-sm font-medium">Add Bill</button>
              <button onClick={() => setShowBillForm(false)} className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg text-sm font-medium">Cancel</button>
            </div>
          </div>
        )}

        {/* Add Expense Form */}
        {showExpenseForm && (
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-700 mb-6">
            <h2 className="text-lg font-semibold mb-4">Log Expense</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="text-gray-400 text-xs block mb-1">Description *</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  placeholder="e.g. Household groceries April" value={expenseForm.description}
                  onChange={e => setExpenseForm({ ...expenseForm, description: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Category</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  value={expenseForm.category} onChange={e => setExpenseForm({ ...expenseForm, category: e.target.value })}>
                  {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Entity</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  value={expenseForm.entity} onChange={e => setExpenseForm({ ...expenseForm, entity: e.target.value })}>
                  {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Amount (₹) *</label>
                <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  placeholder="45000" value={expenseForm.amount}
                  onChange={e => setExpenseForm({ ...expenseForm, amount: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Date *</label>
                <input type="date" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  value={expenseForm.date} onChange={e => setExpenseForm({ ...expenseForm, date: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Payment Mode</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  value={expenseForm.paymentMode} onChange={e => setExpenseForm({ ...expenseForm, paymentMode: e.target.value })}>
                  {["UPI", "Net Banking", "Credit Card", "Debit Card", "Cheque", "Bank Transfer", "Cash"].map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Vendor</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  value={expenseForm.vendor} onChange={e => setExpenseForm({ ...expenseForm, vendor: e.target.value })}>
                  {VENDORS.map(v => <option key={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Tags</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-purple-500"
                  placeholder="household, monthly" value={expenseForm.tags}
                  onChange={e => setExpenseForm({ ...expenseForm, tags: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleAddExpense} className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-2 rounded-lg text-sm font-medium">Log Expense</button>
              <button onClick={() => setShowExpenseForm(false)} className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg text-sm font-medium">Cancel</button>
            </div>
          </div>
        )}

        {/* BILLS TAB */}
        {activeTab === "bills" && (
          <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
            <div className="p-4 border-b border-gray-800 flex justify-between items-center">
              <h2 className="font-semibold">Bills & Payments ({filteredBills.length})</h2>
              <p className="text-gray-500 text-xs">Approval workflow enabled</p>
            </div>
            <div className="divide-y divide-gray-800">
              {filteredBills.map(bill => (
                <div key={bill.id} className="p-4 hover:bg-gray-800/30 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium">{bill.description}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor(bill.status)}`}>
                          {bill.status}
                        </span>
                        {bill.type === "recurring" && (
                          <span className="text-xs bg-blue-900/30 text-blue-400 px-1.5 py-0.5 rounded">
                            🔄 {bill.recurringFrequency}
                          </span>
                        )}
                      </div>
                      <p className="text-gray-400 text-xs mt-0.5">
                        {bill.vendor} · {bill.category} · {ENTITIES.find(e => e.id === bill.entity)?.name}
                      </p>
                      <p className="text-gray-500 text-xs mt-0.5">
                        Due: {bill.dueDate}
                        {bill.approvedBy ? ` · Approved by ${bill.approvedBy}` : ""}
                        {bill.paidOn ? ` · Paid on ${bill.paidOn}` : ""}
                      </p>
                      <div className="flex gap-1 mt-1">
                        {bill.tags.map(t => (
                          <span key={t} className="text-xs bg-gray-800 text-gray-500 px-1.5 py-0.5 rounded">{t}</span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <p className="font-bold text-white">{fmt(bill.amount)}</p>
                      <div className="flex gap-2 mt-2 justify-end">
                        {bill.status === "pending" && (
                          <button onClick={() => handleApproveBill(bill.id)}
                            className="text-xs bg-blue-500/20 text-blue-400 hover:bg-blue-500/40 px-2 py-1 rounded transition-colors">
                            ✓ Approve
                          </button>
                        )}
                        {(bill.status === "approved" || bill.status === "pending") && (
                          <button onClick={() => handleMarkPaid(bill.id)}
                            className="text-xs bg-green-500/20 text-green-400 hover:bg-green-500/40 px-2 py-1 rounded transition-colors">
                            💳 Pay
                          </button>
                        )}
                        {bill.status === "overdue" && (
                          <button onClick={() => handleMarkPaid(bill.id)}
                            className="text-xs bg-red-500/20 text-red-400 hover:bg-red-500/40 px-2 py-1 rounded transition-colors">
                            ⚠️ Pay Now
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* EXPENSES TAB */}
        {activeTab === "expenses" && (
          <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
            <div className="p-4 border-b border-gray-800">
              <h2 className="font-semibold">Expense Log ({filteredExpenses.length})</h2>
            </div>
            <div className="divide-y divide-gray-800">
              {filteredExpenses.map(expense => (
                <div key={expense.id} className="p-4 flex items-center justify-between hover:bg-gray-800/30 transition-colors">
                  <div>
                    <p className="font-medium">{expense.description}</p>
                    <p className="text-gray-400 text-xs mt-0.5">
                      {expense.vendor} · {expense.paymentMode} · {expense.date}
                    </p>
                    <p className="text-gray-500 text-xs">{ENTITIES.find(e => e.id === expense.entity)?.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-white">{fmt(expense.amount)}</p>
                    <span className={`text-xs font-medium ${categoryColors[expense.category] || "text-gray-400"}`}>
                      {expense.category}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === "analytics" && (
          <div className="space-y-6">
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">Spending by Category</h2>
              <div className="space-y-3">
                {byCategory.map(c => (
                  <div key={c.cat}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className={categoryColors[c.cat] || "text-gray-300"}>{c.cat}</span>
                      <div className="flex gap-4">
                        <span className="text-gray-400 text-xs">{((c.amount / totalExpenses) * 100).toFixed(1)}%</span>
                        <span className="text-white font-medium">{fmt(c.amount)}</span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-2">
                      <div className="h-2 rounded-full bg-gradient-to-r from-purple-500 to-purple-400"
                        style={{ width: `${(c.amount / byCategory[0].amount) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-800 flex justify-between font-bold">
                <span>Total Expenses</span>
                <span className="text-purple-400">{fmt(totalExpenses)}</span>
              </div>
            </div>

            {/* Monthly Budget Tracker */}
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">Monthly Budget vs Actual</h2>
              <div className="space-y-3">
                {[
                  { cat: "Household", budget: 60000, actual: 45000 },
                  { cat: "Staff & Payroll", budget: 50000, actual: 40000 },
                  { cat: "Travel & Lifestyle", budget: 200000, actual: 350000 },
                  { cat: "Professional Fees", budget: 100000, actual: 75000 },
                  { cat: "Vehicle", budget: 20000, actual: 35000 },
                ].map(item => {
                  const pct = (item.actual / item.budget) * 100;
                  const over = pct > 100;
                  return (
                    <div key={item.cat}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-300">{item.cat}</span>
                        <div className="flex gap-3 text-xs">
                          <span className="text-gray-500">Budget: {fmt(item.budget)}</span>
                          <span className={over ? "text-red-400 font-medium" : "text-green-400 font-medium"}>
                            Actual: {fmt(item.actual)}
                          </span>
                        </div>
                      </div>
                      <div className="w-full bg-gray-800 rounded-full h-2">
                        <div className={`h-2 rounded-full ${over ? "bg-red-500" : "bg-green-500"}`}
                          style={{ width: `${Math.min(pct, 100)}%` }} />
                      </div>
                      {over && <p className="text-red-400 text-xs mt-0.5">⚠️ Over budget by {fmt(item.actual - item.budget)}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* PAYROLL TAB */}
        {activeTab === "payroll" && (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4 mb-2">
              <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
                <p className="text-gray-400 text-xs mb-1">Total Payroll</p>
                <p className="text-2xl font-bold text-purple-400">{fmt(totalPayroll)}</p>
              </div>
              <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
                <p className="text-gray-400 text-xs mb-1">Staff Count</p>
                <p className="text-2xl font-bold text-white">{payrollItems.length}</p>
              </div>
              <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
                <p className="text-gray-400 text-xs mb-1">PF Liability (12%)</p>
                <p className="text-2xl font-bold text-orange-400">{fmt(totalPayroll * 0.12)}</p>
              </div>
            </div>
            <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
              <div className="p-4 border-b border-gray-800">
                <h2 className="font-semibold">Staff Payroll Register</h2>
              </div>
              <div className="divide-y divide-gray-800">
                {payrollItems.map(item => (
                  <div key={item.id} className="p-4 flex items-center justify-between hover:bg-gray-800/30">
                    <div>
                      <p className="font-medium">{item.description}</p>
                      <p className="text-gray-400 text-xs">{item.paymentMode} · {item.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-white">{fmt(item.amount)}</p>
                      <p className="text-orange-400 text-xs">PF: {fmt(item.amount * 0.12)}</p>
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