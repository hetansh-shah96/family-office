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

const DEAL_STAGES = [
  "Sourcing",
  "Initial Review",
  "Due Diligence",
  "Term Sheet",
  "Legal & Closing",
  "Closed",
  "Passed",
];

const DEAL_TYPES = [
  "Private Equity",
  "Pre-IPO",
  "Startup / Angel",
  "Real Estate",
  "Venture Capital",
  "Structured Credit",
  "Co-Investment",
  "Other",
];

const SECTORS = [
  "Technology", "Healthcare", "Fintech", "Real Estate",
  "Consumer", "Manufacturing", "Energy", "Infrastructure",
  "Financial Services", "Education", "Other",
];

type DealStage = typeof DEAL_STAGES[number];
type Priority = "high" | "medium" | "low";

interface Document {
  name: string;
  type: string;
  uploadedOn: string;
}

interface Activity {
  date: string;
  type: string;
  note: string;
  by: string;
}

interface Deal {
  id: number;
  name: string;
  company: string;
  type: string;
  sector: string;
  entity: string;
  stage: DealStage;
  priority: Priority;
  ticketSize: number;
  currency: string;
  expectedReturn: number;
  leadContact: string;
  sourcedFrom: string;
  description: string;
  keyRisks: string;
  targetCloseDate: string;
  coInvestors: string[];
  documents: Document[];
  activities: Activity[];
  isFavourite: boolean;
  tags: string[];
}

const INITIAL_DEALS: Deal[] = [
  {
    id: 1,
    name: "Series B — HealthTech Startup",
    company: "MediSync Technologies",
    type: "Startup / Angel",
    sector: "Healthcare",
    entity: "pvtltd",
    stage: "Due Diligence",
    priority: "high",
    ticketSize: 5000000,
    currency: "INR",
    expectedReturn: 28,
    leadContact: "Amit Patel (Tiger Global)",
    sourcedFrom: "YPO Network",
    description: "AI-powered diagnostics platform targeting tier-2 cities. Series B at ₹180Cr valuation. Strong unit economics with 3x revenue growth YoY.",
    keyRisks: "Regulatory approvals pending. Competition from established players. Key person dependency on founding team.",
    targetCloseDate: "2025-06-30",
    coInvestors: ["Sequoia India", "Blume Ventures"],
    documents: [
      { name: "Pitch Deck v3.pdf", type: "Pitch Deck", uploadedOn: "2025-04-01" },
      { name: "Financial Model FY25.xlsx", type: "Financial Model", uploadedOn: "2025-04-05" },
      { name: "Due Diligence Checklist.pdf", type: "DD Checklist", uploadedOn: "2025-04-10" },
    ],
    activities: [
      { date: "2025-04-15", type: "Meeting", note: "Introductory call with CEO Rohan Mehta. Positive impression.", by: "Rajesh Shah" },
      { date: "2025-04-20", type: "Document", note: "Received financial model and cap table.", by: "Rajesh Shah" },
      { date: "2025-04-28", type: "Due Diligence", note: "Legal DD initiated via Mehta Partners.", by: "Priya Shah" },
    ],
    isFavourite: true,
    tags: ["healthtech", "ai", "series-b"],
  },
  {
    id: 2,
    name: "Pre-IPO — Fintech Unicorn",
    company: "PayEase Financial",
    type: "Pre-IPO",
    sector: "Fintech",
    entity: "pvtltd",
    stage: "Term Sheet",
    priority: "high",
    ticketSize: 15000000,
    currency: "INR",
    expectedReturn: 35,
    leadContact: "Vikram Singh (Avendus)",
    sourcedFrom: "Avendus Capital",
    description: "Pre-IPO opportunity in payments infrastructure company. IPO expected in 12-18 months. Lock-in of 6 months post-listing.",
    keyRisks: "IPO timeline uncertainty. Market conditions at time of listing. Lock-in period liquidity risk.",
    targetCloseDate: "2025-05-15",
    coInvestors: ["Family Office Network", "HNI Syndicate"],
    documents: [
      { name: "Term Sheet v2.pdf", type: "Term Sheet", uploadedOn: "2025-04-20" },
      { name: "DRHP Draft.pdf", type: "DRHP", uploadedOn: "2025-04-22" },
    ],
    activities: [
      { date: "2025-04-18", type: "Meeting", note: "Term sheet received from Avendus. Negotiating valuation.", by: "Rajesh Shah" },
      { date: "2025-04-25", type: "Legal", note: "SHA review by Mehta Partners in progress.", by: "Priya Shah" },
    ],
    isFavourite: true,
    tags: ["fintech", "pre-ipo", "payments"],
  },
  {
    id: 3,
    name: "Commercial RE — Pune IT Park",
    company: "Panchshil Realty",
    type: "Real Estate",
    sector: "Real Estate",
    entity: "llp",
    stage: "Legal & Closing",
    priority: "high",
    ticketSize: 30000000,
    currency: "INR",
    expectedReturn: 14,
    leadContact: "Sanjay Doshi (Panchshil)",
    sourcedFrom: "Direct Relationship",
    description: "Grade A commercial office in Pune IT corridor. Pre-leased to MNC tenant for 9 years. 8% rental yield with capital appreciation potential.",
    keyRisks: "Commercial RE slowdown risk. Single tenant concentration. Regulatory approvals for LLP structure.",
    targetCloseDate: "2025-05-31",
    coInvestors: [],
    documents: [
      { name: "Sale Agreement Draft.pdf", type: "Legal", uploadedOn: "2025-04-25" },
      { name: "Property Valuation Report.pdf", type: "Valuation", uploadedOn: "2025-04-20" },
      { name: "Lease Agreement - MNC.pdf", type: "Lease", uploadedOn: "2025-04-15" },
    ],
    activities: [
      { date: "2025-04-22", type: "Legal", note: "Sale agreement under review. 3 open items.", by: "Rajesh Shah" },
      { date: "2025-04-28", type: "Meeting", note: "Final price negotiation call. Agreed at ₹3Cr/unit.", by: "Rajesh Shah" },
    ],
    isFavourite: false,
    tags: ["commercial-re", "pune", "pre-leased"],
  },
  {
    id: 4,
    name: "Seed Round — EdTech Platform",
    company: "LearnSphere India",
    type: "Startup / Angel",
    sector: "Education",
    entity: "individual",
    stage: "Initial Review",
    priority: "medium",
    ticketSize: 2500000,
    currency: "INR",
    expectedReturn: 40,
    leadContact: "Neha Kapoor (Founder)",
    sourcedFrom: "EO Chapter Mumbai",
    description: "Vernacular language EdTech platform targeting K-12 in tier-3 cities. Pre-revenue but strong traction with 50K DAU.",
    keyRisks: "Pre-revenue stage. Monetisation unproven. Competitive market with well-funded players.",
    targetCloseDate: "2025-07-31",
    coInvestors: ["Angel Network"],
    documents: [
      { name: "Pitch Deck.pdf", type: "Pitch Deck", uploadedOn: "2025-04-28" },
    ],
    activities: [
      { date: "2025-04-28", type: "Meeting", note: "Initial pitch meeting. Promising team, early stage.", by: "Rajesh Shah" },
    ],
    isFavourite: false,
    tags: ["edtech", "seed", "vernacular"],
  },
  {
    id: 5,
    name: "Structured Credit — NBFC",
    company: "Artha Capital NBFC",
    type: "Structured Credit",
    sector: "Financial Services",
    entity: "pvtltd",
    stage: "Closed",
    priority: "medium",
    ticketSize: 10000000,
    currency: "INR",
    expectedReturn: 16,
    leadContact: "Rahul Jain (Artha Capital)",
    sourcedFrom: "CA Firm Referral",
    description: "12-month structured NCD with 16% yield. Secured against receivables. CRISIL rated AA-.",
    keyRisks: "NBFC sector systemic risk. Asset quality deterioration risk.",
    targetCloseDate: "2024-12-15",
    coInvestors: [],
    documents: [
      { name: "NCD Agreement.pdf", type: "Legal", uploadedOn: "2024-11-20" },
      { name: "CRISIL Rating Report.pdf", type: "Rating", uploadedOn: "2024-11-15" },
    ],
    activities: [
      { date: "2024-12-15", type: "Closed", note: "Investment completed. ₹1Cr deployed.", by: "Rajesh Shah" },
    ],
    isFavourite: false,
    tags: ["structured-credit", "ncd", "nbfc"],
  },
  {
    id: 6,
    name: "EV Infrastructure — Series A",
    company: "ChargeFast Networks",
    type: "Startup / Angel",
    sector: "Energy",
    entity: "individual",
    stage: "Passed",
    priority: "low",
    ticketSize: 3000000,
    currency: "INR",
    expectedReturn: 25,
    leadContact: "Kavya Reddy (Founder)",
    sourcedFrom: "LinkedIn Inbound",
    description: "EV charging network targeting highways and commercial spaces. Passed due to valuation concerns.",
    keyRisks: "Valuation too high for current traction. Capital intensive business model.",
    targetCloseDate: "2025-03-31",
    coInvestors: [],
    documents: [],
    activities: [
      { date: "2025-03-20", type: "Passed", note: "Passed — valuation at 80x revenue not justified at Series A.", by: "Rajesh Shah" },
    ],
    isFavourite: false,
    tags: ["ev", "infrastructure", "passed"],
  },
];

export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>(INITIAL_DEALS);
  const [selectedEntity, setSelectedEntity] = useState("all");
  const [activeTab, setActiveTab] = useState<"pipeline" | "kanban" | "closed" | "analytics">("pipeline");
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [filterStage, setFilterStage] = useState("All");
  const [filterType, setFilterType] = useState("All");

  const [form, setForm] = useState({
    name: "", company: "", type: "Private Equity", sector: "Technology",
    entity: "pvtltd", stage: "Sourcing" as DealStage, priority: "medium" as Priority,
    ticketSize: "", currency: "INR", expectedReturn: "",
    leadContact: "", sourcedFrom: "", description: "", keyRisks: "",
    targetCloseDate: "", coInvestors: "", tags: "",
  });

  const filteredDeals = deals.filter(d => {
    const entityMatch = selectedEntity === "all" || d.entity === selectedEntity;
    const stageMatch = filterStage === "All" || d.stage === filterStage;
    const typeMatch = filterType === "All" || d.type === filterType;
    return entityMatch && stageMatch && typeMatch;
  });

  const activeDeals = filteredDeals.filter(d => d.stage !== "Closed" && d.stage !== "Passed");
  const closedDeals = filteredDeals.filter(d => d.stage === "Closed");
  const passedDeals = filteredDeals.filter(d => d.stage === "Passed");

  const totalPipeline = activeDeals.reduce((s, d) => s + d.ticketSize, 0);
  const totalDeployed = closedDeals.reduce((s, d) => s + d.ticketSize, 0);
  const avgReturn = activeDeals.length > 0
    ? activeDeals.reduce((s, d) => s + d.expectedReturn, 0) / activeDeals.length
    : 0;

  const stageOrder = ["Sourcing", "Initial Review", "Due Diligence", "Term Sheet", "Legal & Closing"];

  const handleAddDeal = () => {
    if (!form.name || !form.company || !form.ticketSize) return;
    setDeals([...deals, {
      id: Date.now(),
      name: form.name, company: form.company, type: form.type,
      sector: form.sector, entity: form.entity, stage: form.stage,
      priority: form.priority, ticketSize: parseFloat(form.ticketSize),
      currency: form.currency, expectedReturn: parseFloat(form.expectedReturn) || 0,
      leadContact: form.leadContact, sourcedFrom: form.sourcedFrom,
      description: form.description, keyRisks: form.keyRisks,
      targetCloseDate: form.targetCloseDate,
      coInvestors: form.coInvestors.split(",").map(c => c.trim()).filter(Boolean),
      documents: [], activities: [], isFavourite: false,
      tags: form.tags.split(",").map(t => t.trim()).filter(Boolean),
    }]);
    setShowForm(false);
  };

  const toggleFavourite = (id: number) => {
    setDeals(deals.map(d => d.id === id ? { ...d, isFavourite: !d.isFavourite } : d));
  };

  const moveStage = (id: number, direction: "forward" | "back") => {
    setDeals(deals.map(d => {
      if (d.id !== id) return d;
      const idx = stageOrder.indexOf(d.stage);
      if (direction === "forward" && idx < stageOrder.length - 1)
        return { ...d, stage: stageOrder[idx + 1] };
      if (direction === "back" && idx > 0)
        return { ...d, stage: stageOrder[idx - 1] };
      return d;
    }));
  };

  const fmt = (n: number) => `₹${(n / 10000000).toFixed(2)}Cr`;

  const priorityColor = (p: Priority) => {
    if (p === "high") return "text-red-400 bg-red-400/10";
    if (p === "medium") return "text-yellow-400 bg-yellow-400/10";
    return "text-green-400 bg-green-400/10";
  };

  const stageColor = (s: string) => {
    if (s === "Closed") return "text-green-400 bg-green-400/10";
    if (s === "Passed") return "text-gray-400 bg-gray-400/10";
    if (s === "Legal & Closing") return "text-blue-400 bg-blue-400/10";
    if (s === "Term Sheet") return "text-purple-400 bg-purple-400/10";
    if (s === "Due Diligence") return "text-orange-400 bg-orange-400/10";
    if (s === "Initial Review") return "text-yellow-400 bg-yellow-400/10";
    return "text-gray-400 bg-gray-400/10";
  };

  const typeIcon = (type: string) => {
    if (type === "Real Estate") return "🏢";
    if (type === "Startup / Angel") return "🚀";
    if (type === "Pre-IPO") return "📈";
    if (type === "Structured Credit") return "🏦";
    if (type === "Private Equity") return "💼";
    if (type === "Venture Capital") return "💡";
    return "🔷";
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/" className="text-gray-500 text-sm hover:text-white mb-1 block">← Dashboard</Link>
            <h1 className="text-3xl font-bold">Deal Pipeline</h1>
            <p className="text-gray-400 text-sm">Private deals · Co-investments · Due diligence tracker</p>
          </div>
          <button onClick={() => setShowForm(!showForm)}
            className="bg-indigo-500 hover:bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-medium transition-colors">
            + Add Deal
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Entity:</span>
            <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              value={selectedEntity} onChange={e => setSelectedEntity(e.target.value)}>
              <option value="all">All Entities</option>
              {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Stage:</span>
            <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              value={filterStage} onChange={e => setFilterStage(e.target.value)}>
              <option value="All">All Stages</option>
              {DEAL_STAGES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Type:</span>
            <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
              value={filterType} onChange={e => setFilterType(e.target.value)}>
              <option value="All">All Types</option>
              {DEAL_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-900 rounded-xl p-4 border border-indigo-800/50">
            <p className="text-gray-400 text-xs mb-1">Active Pipeline</p>
            <p className="text-2xl font-bold text-indigo-400">{fmt(totalPipeline)}</p>
            <p className="text-gray-500 text-xs mt-1">{activeDeals.length} deals</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-green-800/50">
            <p className="text-gray-400 text-xs mb-1">Total Deployed</p>
            <p className="text-2xl font-bold text-green-400">{fmt(totalDeployed)}</p>
            <p className="text-gray-500 text-xs mt-1">{closedDeals.length} closed deals</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Avg Expected Return</p>
            <p className="text-2xl font-bold text-yellow-400">{avgReturn.toFixed(1)}%</p>
            <p className="text-gray-500 text-xs mt-1">Active pipeline</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Passed / Declined</p>
            <p className="text-2xl font-bold text-gray-400">{passedDeals.length}</p>
            <p className="text-gray-500 text-xs mt-1">This year</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { key: "pipeline", label: "📋 Pipeline List" },
            { key: "kanban", label: "🗂️ Kanban Board" },
            { key: "closed", label: "✅ Closed Deals" },
            { key: "analytics", label: "📊 Analytics" },
          ].map(tab => (
            <button key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === tab.key ? "bg-indigo-500 text-white" : "bg-gray-900 text-gray-400 hover:text-white border border-gray-800"}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Add Deal Form */}
        {showForm && (
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-700 mb-6">
            <h2 className="text-lg font-semibold mb-4">Add New Deal</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="text-gray-400 text-xs block mb-1">Deal Name *</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. Series B — HealthTech Startup" value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Company *</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-indigo-500"
                  placeholder="Company name" value={form.company}
                  onChange={e => setForm({ ...form, company: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Deal Type</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-indigo-500"
                  value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  {DEAL_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Sector</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-indigo-500"
                  value={form.sector} onChange={e => setForm({ ...form, sector: e.target.value })}>
                  {SECTORS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Entity</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-indigo-500"
                  value={form.entity} onChange={e => setForm({ ...form, entity: e.target.value })}>
                  {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Stage</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-indigo-500"
                  value={form.stage} onChange={e => setForm({ ...form, stage: e.target.value as DealStage })}>
                  {DEAL_STAGES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Priority</label>
                <select className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-indigo-500"
                  value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value as Priority })}>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Ticket Size (₹) *</label>
                <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-indigo-500"
                  placeholder="5000000" value={form.ticketSize}
                  onChange={e => setForm({ ...form, ticketSize: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Expected Return (%)</label>
                <input type="number" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-indigo-500"
                  placeholder="25" value={form.expectedReturn}
                  onChange={e => setForm({ ...form, expectedReturn: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Target Close Date</label>
                <input type="date" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-indigo-500"
                  value={form.targetCloseDate} onChange={e => setForm({ ...form, targetCloseDate: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Lead Contact</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-indigo-500"
                  placeholder="Name (Firm)" value={form.leadContact}
                  onChange={e => setForm({ ...form, leadContact: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Sourced From</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-indigo-500"
                  placeholder="YPO, CA Firm, Direct..." value={form.sourcedFrom}
                  onChange={e => setForm({ ...form, sourcedFrom: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Co-Investors</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-indigo-500"
                  placeholder="Sequoia, Blume (comma separated)" value={form.coInvestors}
                  onChange={e => setForm({ ...form, coInvestors: e.target.value })} />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Tags</label>
                <input className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-indigo-500"
                  placeholder="healthtech, series-b" value={form.tags}
                  onChange={e => setForm({ ...form, tags: e.target.value })} />
              </div>
              <div className="md:col-span-3">
                <label className="text-gray-400 text-xs block mb-1">Description</label>
                <textarea className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-indigo-500 h-20 resize-none"
                  placeholder="Deal thesis and description" value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="md:col-span-3">
                <label className="text-gray-400 text-xs block mb-1">Key Risks</label>
                <textarea className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm border border-gray-700 focus:outline-none focus:border-indigo-500 h-16 resize-none"
                  placeholder="Key risks to consider" value={form.keyRisks}
                  onChange={e => setForm({ ...form, keyRisks: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleAddDeal} className="bg-indigo-500 hover:bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-medium">Add Deal</button>
              <button onClick={() => setShowForm(false)} className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg text-sm font-medium">Cancel</button>
            </div>
          </div>
        )}

        {/* PIPELINE LIST */}
        {activeTab === "pipeline" && (
          <div className="space-y-3">
            {activeDeals.map(deal => (
              <div key={deal.id}
                className="bg-gray-900 rounded-2xl border border-gray-800 p-5 hover:border-indigo-800/50 transition-colors cursor-pointer"
                onClick={() => setSelectedDeal(selectedDeal?.id === deal.id ? null : deal)}>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl mt-0.5">{typeIcon(deal.type)}</span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold">{deal.name}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${stageColor(deal.stage)}`}>{deal.stage}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColor(deal.priority)}`}>{deal.priority}</span>
                        {deal.isFavourite && <span className="text-yellow-400 text-sm">⭐</span>}
                      </div>
                      <p className="text-gray-400 text-sm mt-0.5">
                        {deal.company} · {deal.sector} · {ENTITIES.find(e => e.id === deal.entity)?.name}
                      </p>
                      <p className="text-gray-500 text-xs mt-0.5">
                        Source: {deal.sourcedFrom} · Contact: {deal.leadContact}
                        {deal.targetCloseDate ? ` · Target close: ${deal.targetCloseDate}` : ""}
                      </p>
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {deal.tags.map(t => (
                          <span key={t} className="text-xs bg-gray-800 text-gray-500 px-1.5 py-0.5 rounded">{t}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <p className="font-bold text-white text-lg">{fmt(deal.ticketSize)}</p>
                    <p className="text-green-400 text-sm">{deal.expectedReturn}% exp. return</p>
                    <div className="flex gap-1 mt-2 justify-end">
                      <button onClick={e => { e.stopPropagation(); toggleFavourite(deal.id); }}
                        className="text-xs bg-gray-800 hover:bg-gray-700 px-2 py-1 rounded transition-colors">
                        {deal.isFavourite ? "⭐" : "☆"}
                      </button>
                      <button onClick={e => { e.stopPropagation(); moveStage(deal.id, "back"); }}
                        className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-400 px-2 py-1 rounded transition-colors">← Back</button>
                      <button onClick={e => { e.stopPropagation(); moveStage(deal.id, "forward"); }}
                        className="text-xs bg-indigo-500/20 hover:bg-indigo-500/40 text-indigo-400 px-2 py-1 rounded transition-colors">Advance →</button>
                    </div>
                  </div>
                </div>

                {/* Expanded Detail */}
                {selectedDeal?.id === deal.id && (
                  <div className="mt-4 pt-4 border-t border-gray-800">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-gray-400 text-xs font-medium mb-1">Deal Thesis</p>
                        <p className="text-gray-300 text-sm">{deal.description}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs font-medium mb-1">Key Risks</p>
                        <p className="text-red-300 text-sm">{deal.keyRisks}</p>
                      </div>
                      {deal.coInvestors.length > 0 && (
                        <div>
                          <p className="text-gray-400 text-xs font-medium mb-1">Co-Investors</p>
                          <div className="flex gap-1 flex-wrap">
                            {deal.coInvestors.map(c => (
                              <span key={c} className="text-xs bg-indigo-900/30 text-indigo-400 px-2 py-0.5 rounded">{c}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      <div>
                        <p className="text-gray-400 text-xs font-medium mb-1">Documents ({deal.documents.length})</p>
                        <div className="space-y-1">
                          {deal.documents.map((doc, i) => (
                            <div key={i} className="flex items-center gap-2 text-xs text-gray-300">
                              <span>📄</span>
                              <span>{doc.name}</span>
                              <span className="text-gray-600">·</span>
                              <span className="text-gray-500">{doc.uploadedOn}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="mt-4">
                      <p className="text-gray-400 text-xs font-medium mb-2">Activity Log</p>
                      <div className="space-y-2">
                        {deal.activities.map((act, i) => (
                          <div key={i} className="flex items-start gap-3 text-sm">
                            <span className="text-gray-600 text-xs mt-0.5 whitespace-nowrap">{act.date}</span>
                            <span className="text-xs bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded whitespace-nowrap">{act.type}</span>
                            <span className="text-gray-300">{act.note}</span>
                            <span className="text-gray-600 text-xs whitespace-nowrap">— {act.by}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {activeDeals.length === 0 && (
              <div className="bg-gray-900 rounded-2xl p-8 text-center text-gray-500 border border-gray-800">
                No active deals found for this filter.
              </div>
            )}
          </div>
        )}

        {/* KANBAN BOARD */}
        {activeTab === "kanban" && (
          <div className="overflow-x-auto">
            <div className="flex gap-4 min-w-max pb-4">
              {stageOrder.map(stage => {
                const stageDeals = filteredDeals.filter(d => d.stage === stage);
                const stageTotal = stageDeals.reduce((s, d) => s + d.ticketSize, 0);
                return (
                  <div key={stage} className="w-72 flex-shrink-0">
                    <div className="bg-gray-900 rounded-t-xl p-3 border border-gray-800 border-b-0">
                      <div className="flex justify-between items-center">
                        <p className="font-medium text-sm">{stage}</p>
                        <span className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full">{stageDeals.length}</span>
                      </div>
                      {stageTotal > 0 && <p className="text-indigo-400 text-xs mt-0.5">{fmt(stageTotal)}</p>}
                    </div>
                    <div className="bg-gray-900/50 border border-gray-800 border-t-0 rounded-b-xl p-2 min-h-32 space-y-2">
                      {stageDeals.map(deal => (
                        <div key={deal.id} className="bg-gray-900 rounded-xl p-3 border border-gray-800 hover:border-indigo-700 transition-colors">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="text-sm font-medium leading-tight">{typeIcon(deal.type)} {deal.company}</p>
                              <p className="text-gray-400 text-xs mt-0.5">{deal.sector}</p>
                            </div>
                            <span className={`text-xs px-1.5 py-0.5 rounded ${priorityColor(deal.priority)}`}>{deal.priority}</span>
                          </div>
                          <p className="text-white font-bold text-sm mt-2">{fmt(deal.ticketSize)}</p>
                          <p className="text-green-400 text-xs">{deal.expectedReturn}% exp.</p>
                          {deal.targetCloseDate && (
                            <p className="text-gray-600 text-xs mt-1">Close: {deal.targetCloseDate}</p>
                          )}
                          <div className="flex gap-1 mt-2">
                            <button onClick={() => moveStage(deal.id, "back")}
                              className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-400 px-2 py-0.5 rounded">←</button>
                            <button onClick={() => moveStage(deal.id, "forward")}
                              className="text-xs bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 px-2 py-0.5 rounded">→</button>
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

        {/* CLOSED DEALS */}
        {activeTab === "closed" && (
          <div className="space-y-3">
            {[...closedDeals, ...passedDeals].map(deal => (
              <div key={deal.id} className="bg-gray-900 rounded-2xl border border-gray-800 p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{typeIcon(deal.type)}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold">{deal.name}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${stageColor(deal.stage)}`}>{deal.stage}</span>
                      </div>
                      <p className="text-gray-400 text-xs">{deal.company} · {deal.sector}</p>
                      {deal.activities.length > 0 && (
                        <p className="text-gray-500 text-xs mt-0.5">{deal.activities[deal.activities.length - 1].note}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-white">{fmt(deal.ticketSize)}</p>
                    <p className={`text-sm ${deal.stage === "Closed" ? "text-green-400" : "text-gray-500"}`}>
                      {deal.stage === "Closed" ? `${deal.expectedReturn}% target return` : "Passed"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ANALYTICS */}
        {activeTab === "analytics" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">Pipeline by Stage</h2>
              <div className="space-y-3">
                {stageOrder.map(stage => {
                  const stageDeals = filteredDeals.filter(d => d.stage === stage);
                  const stageTotal = stageDeals.reduce((s, d) => s + d.ticketSize, 0);
                  if (stageDeals.length === 0) return null;
                  return (
                    <div key={stage}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-300">{stage}</span>
                        <div className="flex gap-4 text-xs">
                          <span className="text-gray-500">{stageDeals.length} deals</span>
                          <span className="text-indigo-400 font-medium">{fmt(stageTotal)}</span>
                        </div>
                      </div>
                      <div className="w-full bg-gray-800 rounded-full h-2">
                        <div className="h-2 rounded-full bg-indigo-500"
                          style={{ width: `${(stageTotal / (totalPipeline || 1)) * 100}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">Pipeline by Type</h2>
              <div className="space-y-3">
                {DEAL_TYPES.map(type => {
                  const typeDeals = filteredDeals.filter(d => d.type === type);
                  const typeTotal = typeDeals.reduce((s, d) => s + d.ticketSize, 0);
                  if (typeDeals.length === 0) return null;
                  return (
                    <div key={type}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-300">{typeIcon(type)} {type}</span>
                        <span className="text-indigo-400 text-xs font-medium">{fmt(typeTotal)}</span>
                      </div>
                      <div className="w-full bg-gray-800 rounded-full h-2">
                        <div className="h-2 rounded-full bg-purple-500"
                          style={{ width: `${(typeTotal / (totalPipeline + totalDeployed || 1)) * 100}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">Deal Source Analysis</h2>
              <div className="space-y-2">
                {Array.from(new Set(filteredDeals.map(d => d.sourcedFrom))).map(source => {
                  const sourceDeals = filteredDeals.filter(d => d.sourcedFrom === source);
                  return (
                    <div key={source} className="flex justify-between items-center bg-gray-800 rounded-lg p-3">
                      <span className="text-gray-300 text-sm">{source}</span>
                      <div className="text-right">
                        <span className="text-white text-sm font-medium">{sourceDeals.length} deals</span>
                        <p className="text-gray-400 text-xs">{fmt(sourceDeals.reduce((s, d) => s + d.ticketSize, 0))}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">Expected Returns by Deal</h2>
              <div className="space-y-2">
                {filteredDeals.filter(d => d.stage !== "Passed").sort((a, b) => b.expectedReturn - a.expectedReturn).map(deal => (
                  <div key={deal.id} className="flex justify-between items-center">
                    <span className="text-gray-300 text-sm truncate max-w-48">{deal.company}</span>
                    <div className="flex items-center gap-3">
                      <div className="w-24 bg-gray-800 rounded-full h-1.5">
                        <div className="h-1.5 rounded-full bg-green-500"
                          style={{ width: `${Math.min(deal.expectedReturn, 50) * 2}%` }} />
                      </div>
                      <span className="text-green-400 text-sm font-medium w-12 text-right">{deal.expectedReturn}%</span>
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