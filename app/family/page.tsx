"use client";
import { useState } from "react";
import Link from "next/link";

interface FamilyMember {
  id: number;
  name: string;
  relation: string;
  email: string;
  phone: string;
  role: string;
  lrsUsed: number;
}

const relations = ["Self", "Spouse", "Child", "Parent", "Sibling", "Other"];
const roles = ["Principal", "Member", "Trustee", "Beneficiary", "Director"];

export default function Family() {
  const [members, setMembers] = useState<FamilyMember[]>([
    { id: 1, name: "Rajesh Shah", relation: "Self", email: "rajesh@shah.com", phone: "+91 98765 43210", role: "Principal", lrsUsed: 180000 },
    { id: 2, name: "Priya Shah", relation: "Spouse", email: "priya@shah.com", phone: "+91 98765 43211", role: "Trustee", lrsUsed: 75000 },
    { id: 3, name: "Arjun Shah", relation: "Child", email: "arjun@shah.com", phone: "+91 98765 43212", role: "Beneficiary", lrsUsed: 12000 },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", relation: "Spouse", email: "", phone: "", role: "Member", lrsUsed: "" });

  const handleAdd = () => {
    if (!form.name) return;
    setMembers([...members, { id: Date.now(), name: form.name, relation: form.relation, email: form.email, phone: form.phone, role: form.role, lrsUsed: parseFloat(form.lrsUsed) || 0 }]);
    setForm({ name: "", relation: "Spouse", email: "", phone: "", role: "Member", lrsUsed: "" });
    setShowForm(false);
  };

  const handleDelete = (id: number) => setMembers(members.filter(m => m.id !== id));

  const roleColor = (role: string) => {
    const colors: Record<string, string> = {
      "Principal": "text-yellow-400 bg-yellow-400/10",
      "Trustee": "text-blue-400 bg-blue-400/10",
      "Beneficiary": "text-green-400 bg-green-400/10",
      "Director": "text-purple-400 bg-purple-400/10",
      "Member": "text-gray-400 bg-gray-400/10",
    };
    return colors[role] || "text-gray-400 bg-gray-400/10";
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/" className="text-gray-500 text-sm hover:text-white mb-1 block">← Back to Dashboard</Link>
            <h1 className="text-3xl font-bold">Family</h1>
            <p className="text-gray-400">Members, roles & governance</p>
          </div>
          <button onClick={() => setShowForm(!showForm)} className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2.5 rounded-xl font-medium transition-colors">
            + Add Member
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <p className="text-gray-400 text-sm mb-1">Total Members</p>
            <p className="text-3xl font-bold text-blue-400">{members.length}</p>
          </div>
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <p className="text-gray-400 text-sm mb-1">Trustees</p>
            <p className="text-3xl font-bold text-purple-400">{members.filter(m => m.role === "Trustee").length}</p>
          </div>
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <p className="text-gray-400 text-sm mb-1">Beneficiaries</p>
            <p className="text-3xl font-bold text-green-400">{members.filter(m => m.role === "Beneficiary").length}</p>
          </div>
        </div>

        {/* Governance Notes */}
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 mb-8">
          <h2 className="font-semibold mb-3">📜 Family Governance</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-800 rounded-xl p-4">
              <p className="text-yellow-400 font-medium text-sm mb-1">Family Constitution</p>
              <p className="text-gray-400 text-xs">Last updated: March 2024</p>
              <p className="text-gray-500 text-xs mt-2">Version 2.1 · 12 clauses</p>
            </div>
            <div className="bg-gray-800 rounded-xl p-4">
              <p className="text-blue-400 font-medium text-sm mb-1">Next Family Council</p>
              <p className="text-gray-400 text-xs">Scheduled: June 15, 2025</p>
              <p className="text-gray-500 text-xs mt-2">Agenda: Investment review</p>
            </div>
            <div className="bg-gray-800 rounded-xl p-4">
              <p className="text-green-400 font-medium text-sm mb-1">Succession Plan</p>
              <p className="text-gray-400 text-xs">Status: In progress</p>
              <p className="text-gray-500 text-xs mt-2">3 scenarios modelled</p>
            </div>
          </div>
        </div>

        {/* Add Member Form */}
        {showForm && (
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-700 mb-8">
            <h2 className="text-lg font-semibold mb-4">Add Family Member</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-gray-400 text-sm block mb-1">Full Name *</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white border border-gray-700 focus:outline-none focus:border-blue-500" placeholder="e.g. Priya Shah" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-sm block mb-1">Relation</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white border border-gray-700 focus:outline-none focus:border-blue-500" value={form.relation} onChange={e => setForm({ ...form, relation: e.target.value })}>
                  {relations.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-sm block mb-1">Email</label>
                <input type="email" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white border border-gray-700 focus:outline-none focus:border-blue-500" placeholder="email@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-sm block mb-1">Phone</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white border border-gray-700 focus:outline-none focus:border-blue-500" placeholder="+91 98765 43210" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-sm block mb-1">Role</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white border border-gray-700 focus:outline-none focus:border-blue-500" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                  {roles.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-sm block mb-1">LRS Used (USD)</label>
                <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white border border-gray-700 focus:outline-none focus:border-blue-500" placeholder="0" value={form.lrsUsed} onChange={e => setForm({ ...form, lrsUsed: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleAdd} className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium transition-colors">Add Member</button>
              <button onClick={() => setShowForm(false)} className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg font-medium transition-colors">Cancel</button>
            </div>
          </div>
        )}

        {/* Members List */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
          <div className="p-4 border-b border-gray-800">
            <h2 className="font-semibold">Family Members</h2>
          </div>
          <div className="divide-y divide-gray-800">
            {members.map(member => (
              <div key={member.id} className="p-4 flex items-center justify-between hover:bg-gray-800/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="bg-blue-500/20 rounded-full w-10 h-10 flex items-center justify-center text-blue-400 font-bold">
                    {member.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium">{member.name}</p>
                    <p className="text-gray-400 text-sm">{member.relation} · {member.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right text-xs text-gray-500">
                    <p>LRS: ${member.lrsUsed.toLocaleString()} / $250K</p>
                    <div className="w-20 bg-gray-800 rounded-full h-1 mt-1">
                      <div className={`h-1 rounded-full ${(member.lrsUsed / 250000) > 0.8 ? "bg-red-500" : "bg-green-500"}`} style={{ width: `${Math.min((member.lrsUsed / 250000) * 100, 100)}%` }} />
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${roleColor(member.role)}`}>{member.role}</span>
                  <button onClick={() => handleDelete(member.id)} className="text-gray-600 hover:text-red-400 transition-colors text-sm">✕</button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}