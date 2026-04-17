"use client";
import { useState } from "react";
import Link from "next/link";

interface Document {
  id: number;
  name: string;
  category: string;
  uploadedOn: string;
  expiryDate?: string;
  size: string;
  status: "valid" | "expiring" | "expired";
}

const categories = ["Identity", "Legal", "Tax", "Investment", "Property", "Insurance", "Trust", "Other"];

export default function Documents() {
  const [documents, setDocuments] = useState<Document[]>([
    { id: 1, name: "PAN Card - Rajesh Shah", category: "Identity", uploadedOn: "2024-01-10", size: "245 KB", status: "valid" },
    { id: 2, name: "Passport - Rajesh Shah", category: "Identity", uploadedOn: "2024-01-10", expiryDate: "2025-06-15", size: "1.2 MB", status: "expiring" },
    { id: 3, name: "Family Trust Deed", category: "Trust", uploadedOn: "2023-08-20", size: "3.4 MB", status: "valid" },
    { id: 4, name: "Property Registration - Mumbai", category: "Property", uploadedOn: "2022-03-15", size: "8.1 MB", status: "valid" },
    { id: 5, name: "ITR-2 FY2023-24", category: "Tax", uploadedOn: "2024-07-31", size: "512 KB", status: "valid" },
    { id: 6, name: "Health Insurance Policy", category: "Insurance", uploadedOn: "2024-04-01", expiryDate: "2025-03-31", size: "2.1 MB", status: "expired" },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [form, setForm] = useState({ name: "", category: "Legal", expiryDate: "", size: "1 MB" });

  const handleAdd = () => {
    if (!form.name) return;
    const today = new Date().toISOString().split("T")[0];
    let status: "valid" | "expiring" | "expired" = "valid";
    if (form.expiryDate) {
      const expiry = new Date(form.expiryDate);
      const now = new Date();
      const diff = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      if (diff < 0) status = "expired";
      else if (diff < 90) status = "expiring";
    }
    setDocuments([...documents, { id: Date.now(), name: form.name, category: form.category, uploadedOn: today, expiryDate: form.expiryDate || undefined, size: form.size, status }]);
    setForm({ name: "", category: "Legal", expiryDate: "", size: "1 MB" });
    setShowForm(false);
  };

  const handleDelete = (id: number) => setDocuments(documents.filter(d => d.id !== id));

  const filtered = documents.filter(d =>
    (filterCategory === "All" || d.category === filterCategory) &&
    d.name.toLowerCase().includes(search.toLowerCase())
  );

  const statusColor = (status: string) => {
    if (status === "valid") return "text-green-400 bg-green-400/10";
    if (status === "expiring") return "text-yellow-400 bg-yellow-400/10";
    return "text-red-400 bg-red-400/10";
  };

  const categoryIcon = (category: string) => {
    const icons: Record<string, string> = {
      "Identity": "🪪", "Legal": "⚖️", "Tax": "🧾", "Investment": "📈",
      "Property": "🏠", "Insurance": "🛡️", "Trust": "📜", "Other": "📄"
    };
    return icons[category] || "📄";
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/" className="text-gray-500 text-sm hover:text-white mb-1 block">← Back to Dashboard</Link>
            <h1 className="text-3xl font-bold">Documents</h1>
            <p className="text-gray-400">Secure document vault</p>
          </div>
          <button onClick={() => setShowForm(!showForm)} className="bg-purple-500 hover:bg-purple-600 text-white px-5 py-2.5 rounded-xl font-medium transition-colors">
            + Add Document
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <p className="text-gray-400 text-sm mb-1">Total Documents</p>
            <p className="text-3xl font-bold text-purple-400">{documents.length}</p>
          </div>
          <div className="bg-gray-900 rounded-2xl p-6 border border-yellow-800/50">
            <p className="text-gray-400 text-sm mb-1">Expiring Soon</p>
            <p className="text-3xl font-bold text-yellow-400">{documents.filter(d => d.status === "expiring").length}</p>
            <p className="text-gray-500 text-xs mt-1">Within 90 days</p>
          </div>
          <div className="bg-gray-900 rounded-2xl p-6 border border-red-800/50">
            <p className="text-gray-400 text-sm mb-1">Expired</p>
            <p className="text-3xl font-bold text-red-400">{documents.filter(d => d.status === "expired").length}</p>
            <p className="text-gray-500 text-xs mt-1">Needs renewal</p>
          </div>
        </div>

        {/* Add Form */}
        {showForm && (
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-700 mb-8">
            <h2 className="text-lg font-semibold mb-4">Add Document</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-gray-400 text-sm block mb-1">Document Name *</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white border border-gray-700 focus:outline-none focus:border-purple-500" placeholder="e.g. Passport - John" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-sm block mb-1">Category *</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white border border-gray-700 focus:outline-none focus:border-purple-500" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  {categories.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-sm block mb-1">Expiry Date</label>
                <input type="date" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white border border-gray-700 focus:outline-none focus:border-purple-500" value={form.expiryDate} onChange={e => setForm({ ...form, expiryDate: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-sm block mb-1">File Size</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white border border-gray-700 focus:outline-none focus:border-purple-500" placeholder="e.g. 1.2 MB" value={form.size} onChange={e => setForm({ ...form, size: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleAdd} className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-2 rounded-lg font-medium transition-colors">Add Document</button>
              <button onClick={() => setShowForm(false)} className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg font-medium transition-colors">Cancel</button>
            </div>
          </div>
        )}

        {/* Search & Filter */}
        <div className="flex gap-4 mb-6">
          <input
            className="flex-1 bg-gray-900 rounded-xl px-4 py-2.5 text-white border border-gray-800 focus:outline-none focus:border-purple-500"
            placeholder="🔍 Search documents..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="bg-gray-900 rounded-xl px-4 py-2.5 text-white border border-gray-800 focus:outline-none focus:border-purple-500"
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>

        {/* Document List */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
          <div className="p-4 border-b border-gray-800 flex justify-between items-center">
            <h2 className="font-semibold">Documents ({filtered.length})</h2>
          </div>
          <div className="divide-y divide-gray-800">
            {filtered.map(doc => (
              <div key={doc.id} className="p-4 flex items-center justify-between hover:bg-gray-800/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="bg-gray-800 rounded-lg p-2 text-xl">{categoryIcon(doc.category)}</div>
                  <div>
                    <p className="font-medium">{doc.name}</p>
                    <p className="text-gray-400 text-sm">{doc.category} · {doc.size} · Uploaded {doc.uploadedOn}</p>
                    {doc.expiryDate && <p className="text-gray-500 text-xs">Expires: {doc.expiryDate}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor(doc.status)}`}>{doc.status}</span>
                  <button onClick={() => handleDelete(doc.id)} className="text-gray-600 hover:text-red-400 transition-colors text-sm">✕</button>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="p-8 text-center text-gray-500">No documents found</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}