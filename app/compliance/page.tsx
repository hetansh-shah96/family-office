"use client";
import { useState } from "react";
import Link from "next/link";

interface ComplianceItem {
  id: number;
  title: string;
  category: string;
  dueDate: string;
  status: "pending" | "completed" | "overdue";
  description: string;
}

const categories = ["SEBI", "RBI/FEMA", "Income Tax", "GST", "Companies Act", "LRS", "Other"];

export default function Compliance() {
  const [items, setItems] = useState<ComplianceItem[]>([
    { id: 1, title: "Advance Tax Payment (Q4)", category: "Income Tax", dueDate: "2025-03-15", status: "pending", description: "Q4 advance tax installment due" },
    { id: 2, title: "LRS Annual Limit Check", category: "RBI/FEMA", dueDate: "2025-03-31", status: "pending", description: "Verify $250K LRS utilisation across all family members" },
    { id: 3, title: "SEBI AIF Quarterly Report", category: "SEBI", dueDate: "2025-01-15", status: "completed", description: "Category II AIF quarterly filing" },
    { id: 4, title: "GSTR-3B Filing", category: "GST", dueDate: "2025-01-20", status: "overdue", description: "Monthly GST return for operating entity" },
    { id: 5, title: "ROC Annual Return", category: "Companies Act", dueDate: "2025-11-30", status: "pending", description: "Annual return filing for family Pvt Ltd" },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", category: "Income Tax", dueDate: "", description: "" });

  const pending = items.filter(i => i.status === "pending").length;
  const overdue = items.filter(i => i.status === "overdue").length;
  const completed = items.filter(i => i.status === "completed").length;

  const handleAdd = () => {
    if (!form.title || !form.dueDate) return;
    setItems([...items, { id: Date.now(), title: form.title, category: form.category, dueDate: form.dueDate, status: "pending", description: form.description }]);
    setForm({ title: "", category: "Income Tax", dueDate: "", description: "" });
    setShowForm(false);
  };

  const toggleStatus = (id: number) => {
    setItems(items.map(item => item.id === id ? { ...item, status: item.status === "completed" ? "pending" : "completed" } : item));
  };

  const handleDelete = (id: number) => setItems(items.filter(i => i.id !== id));

  const statusColor = (status: string) => {
    if (status === "completed") return "text-green-400 bg-green-400/10";
    if (status === "overdue") return "text-red-400 bg-red-400/10";
    return "text-yellow-400 bg-yellow-400/10";
  };

  const categoryColor = (category: string) => {
    const colors: Record<string, string> = {
      "SEBI": "text-blue-400 bg-blue-400/10",
      "RBI/FEMA": "text-purple-400 bg-purple-400/10",
      "Income Tax": "text-orange-400 bg-orange-400/10",
      "GST": "text-cyan-400 bg-cyan-400/10",
      "Companies Act": "text-pink-400 bg-pink-400/10",
      "LRS": "text-indigo-400 bg-indigo-400/10",
    };
    return colors[category] || "text-gray-400 bg-gray-400/10";
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/" className="text-gray-500 text-sm hover:text-white mb-1 block">← Back to Dashboard</Link>
            <h1 className="text-3xl font-bold">Compliance</h1>
            <p className="text-gray-400">SEBI · RBI · FEMA · Income Tax · GST tracking</p>
          </div>
          <button onClick={() => setShowForm(!showForm)} className="bg-yellow-500 hover:bg-yellow-600 text-black px-5 py-2.5 rounded-xl font-medium transition-colors">
            + Add Item
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="bg-gray-900 rounded-2xl p-6 border border-yellow-800/50">
            <p className="text-gray-400 text-sm mb-1">Pending</p>
            <p className="text-3xl font-bold text-yellow-400">{pending}</p>
            <p className="text-gray-500 text-xs mt-1">Action required</p>
          </div>
          <div className="bg-gray-900 rounded-2xl p-6 border border-red-800/50">
            <p className="text-gray-400 text-sm mb-1">Overdue</p>
            <p className="text-3xl font-bold text-red-400">{overdue}</p>
            <p className="text-gray-500 text-xs mt-1">Immediate attention</p>
          </div>
          <div className="bg-gray-900 rounded-2xl p-6 border border-green-800/50">
            <p className="text-gray-400 text-sm mb-1">Completed</p>
            <p className="text-3xl font-bold text-green-400">{completed}</p>
            <p className="text-gray-500 text-xs mt-1">This period</p>
          </div>
        </div>

        {/* LRS Tracker */}
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 mb-8">
          <h2 className="font-semibold mb-4">🌍 LRS Utilisation Tracker (RBI $250K Annual Limit)</h2>
          <div className="space-y-3">
            {[
              { name: "Principal Member", used: 180000, limit: 250000 },
              { name: "Spouse", used: 75000, limit: 250000 },
              { name: "Child 1", used: 12000, limit: 250000 },
            ].map(member => (
              <div key={member.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-300">{member.name}</span>
                  <span className="text-gray-400">${member.used.toLocaleString()} / $250,000</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${(member.used / member.limit) > 0.8 ? "bg-red-500" : (member.used / member.limit) > 0.5 ? "bg-yellow-500" : "bg-green-500"}`}
                    style={{ width: `${(member.used / member.limit) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add Form */}
        {showForm && (
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-700 mb-8">
            <h2 className="text-lg font-semibold mb-4">Add Compliance Item</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-gray-400 text-sm block mb-1">Title *</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white border border-gray-700 focus:outline-none focus:border-yellow-500" placeholder="e.g. Advance Tax Payment" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-sm block mb-1">Category *</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white border border-gray-700 focus:outline-none focus:border-yellow-500" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  {categories.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-sm block mb-1">Due Date *</label>
                <input type="date" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white border border-gray-700 focus:outline-none focus:border-yellow-500" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-sm block mb-1">Description</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white border border-gray-700 focus:outline-none focus:border-yellow-500" placeholder="Optional details" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleAdd} className="bg-yellow-500 hover:bg-yellow-600 text-black px-6 py-2 rounded-lg font-medium transition-colors">Add Item</button>
              <button onClick={() => setShowForm(false)} className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg font-medium transition-colors">Cancel</button>
            </div>
          </div>
        )}

        {/* Compliance List */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
          <div className="p-4 border-b border-gray-800">
            <h2 className="font-semibold">Compliance Calendar</h2>
          </div>
          <div className="divide-y divide-gray-800">
            {items.map(item => (
              <div key={item.id} className="p-4 flex items-center justify-between hover:bg-gray-800/50 transition-colors">
                <div className="flex items-center gap-4">
                  <input type="checkbox" checked={item.status === "completed"} onChange={() => toggleStatus(item.id)} className="w-4 h-4 accent-green-500 cursor-pointer" />
                  <div>
                    <p className={`font-medium ${item.status === "completed" ? "line-through text-gray-500" : ""}`}>{item.title}</p>
                    <p className="text-gray-500 text-sm">{item.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${categoryColor(item.category)}`}>{item.category}</span>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor(item.status)}`}>{item.status}</span>
                  <span className="text-gray-500 text-xs">{item.dueDate}</span>
                  <button onClick={() => handleDelete(item.id)} className="text-gray-600 hover:text-red-400 transition-colors text-sm">✕</button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}