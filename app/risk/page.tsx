"use client";
import { useState } from "react";
import Link from "next/link";

const ENTITIES = [
  { id: "all", name: "All Entities (Consolidated)" },
  { id: "individual", name: "Rajesh Shah (Individual)" },
  { id: "huf", name: "Shah HUF" },
  { id: "pvtltd", name: "Shah Holdings Pvt Ltd" },
  { id: "trust", name: "Shah Family Trust" },
  { id: "llp", name: "Shah Real Estate LLP" },
];

type Severity = "critical" | "high" | "medium" | "low";
type RiskDomain = "investment" | "operational" | "external";
type RiskCategory =
  | "Market Risk" | "Liquidity Risk" | "Credit Risk" | "Currency Risk" | "Concentration Risk"
  | "Internal Controls" | "Cyber Risk" | "Talent & Governance" | "Succession Risk"
  | "Reputation Risk" | "Regulatory & Legal" | "ESG & Compliance";

interface RiskItem {
  id: number;
  title: string;
  domain: RiskDomain;
  category: RiskCategory;
  severity: Severity;
  probability: number; // 1-5
  impact: number; // 1-5
  description: string;
  recommendation: string;
  owner: string;
  reviewDate: string;
  status: "open" | "mitigating" | "resolved";
  entity: string;
}

interface FrameworkStep {
  step: number;
  title: string;
  description: string;
  status: "complete" | "in-progress" | "pending";
  details: string[];
}

interface InternalControl {
  id: number;
  control: string;
  category: string;
  implemented: boolean;
  owner: string;
  lastReview: string;
}

interface StressScenario {
  id: number;
  name: string;
  description: string;
  equityImpact: number;
  debtImpact: number;
  realEstateImpact: number;
  altImpact: number;
  currencyImpact: number;
}

const RISK_ITEMS: RiskItem[] = [
  // ── Investment & Financial Risks ─────────────────────────────────────────
  {
    id: 1, title: "Real Estate Concentration — 56% of Portfolio",
    domain: "investment", category: "Concentration Risk",
    severity: "critical", probability: 4, impact: 5,
    description: "Real estate constitutes 56% of total portfolio value vs the policy limit of 30%. A 20% correction in commercial real estate would destroy ₹1.4Cr in value.",
    recommendation: "Divest 1-2 commercial properties and redeploy into listed equities and debt. Target: reduce RE to below 35% within 12 months.",
    owner: "Principal", reviewDate: "2025-06-30", status: "open", entity: "all",
  },
  {
    id: 2, title: "Equity Portfolio — 100% India, No Global Diversification",
    domain: "investment", category: "Market Risk",
    severity: "high", probability: 3, impact: 4,
    description: "Listed equity holdings are entirely in Indian markets. Correlation risk is high — a systemic India event (election shock, RBI rate spike) hits the entire equity book simultaneously.",
    recommendation: "Allocate 15-20% of equity to international markets via US stocks (AAPL, MSFT, NVDA) or international ETFs through LRS route.",
    owner: "Investment Advisor", reviewDate: "2025-07-31", status: "mitigating", entity: "individual",
  },
  {
    id: 3, title: "AIF Capital Uncalled — ₹50L Commitment Due",
    domain: "investment", category: "Liquidity Risk",
    severity: "high", probability: 4, impact: 3,
    description: "Tata Nexarc AIF Cat II has ₹50L in uncalled capital expected within 6 months. Operating cash reserves may be insufficient without liquidating other assets.",
    recommendation: "Maintain minimum ₹60L in liquid funds or overnight funds as a capital call buffer. Set up auto-alert when buffer drops below ₹40L.",
    owner: "FO Manager", reviewDate: "2025-05-31", status: "open", entity: "pvtltd",
  },
  {
    id: 4, title: "LRS Utilisation at 72% — FEMA Breach Risk",
    domain: "investment", category: "Currency Risk",
    severity: "high", probability: 3, impact: 4,
    description: "Principal member has used $180,000 of the $250,000 LRS annual limit. Three planned overseas transactions remain. If all proceed, the $250K limit will be breached by ~$20,000.",
    recommendation: "Route next overseas investment via GIFT City IFSC / FIF structure. Review LRS utilisation monthly. Engage CA to advise on FEMA ODI restructuring.",
    owner: "CA Firm", reviewDate: "2025-05-15", status: "open", entity: "individual",
  },
  {
    id: 5, title: "Dubai Property — Unhedged AED/INR Exposure",
    domain: "investment", category: "Currency Risk",
    severity: "medium", probability: 3, impact: 3,
    description: "Dubai apartment (₹1.8Cr equivalent in AED) is unhedged. An AED/INR depreciation of 10% would reduce INR value by ₹18L. AED is USD-pegged but still carries indirect USD/INR risk.",
    recommendation: "Evaluate cost of partial USD/INR hedge via forwards. Alternatively accept currency risk as AED is USD-pegged and stable historically.",
    owner: "Treasury Advisor", reviewDate: "2025-09-30", status: "open", entity: "individual",
  },
  {
    id: 6, title: "Credit Risk — NBFC NCD Exposure",
    domain: "investment", category: "Credit Risk",
    severity: "medium", probability: 2, impact: 4,
    description: "₹1Cr in Artha Capital NBFC structured NCD (CRISIL AA-). NBFC sector systemic risk remains elevated post IL&FS. AA- is not immune to credit events.",
    recommendation: "Reduce NBFC NCD exposure to maximum ₹50L. Diversify credit portfolio across CRISIL AAA-rated PSU bonds and G-Secs.",
    owner: "Investment Advisor", reviewDate: "2025-12-31", status: "mitigating", entity: "pvtltd",
  },
  {
    id: 7, title: "Private Equity — Illiquidity Risk for 7+ Years",
    domain: "investment", category: "Liquidity Risk",
    severity: "medium", probability: 2, impact: 3,
    description: "PE and AIF commitments total ₹5.25Cr with an average lock-in of 7-10 years. In a liquidity stress scenario, these assets cannot be monetised quickly.",
    recommendation: "Ensure PE/AIF exposure does not exceed 15% of total liquid wealth. Maintain a separate liquidity reserve equal to 2x annual operating expenses.",
    owner: "Principal", reviewDate: "2025-12-31", status: "open", entity: "pvtltd",
  },
  // ── Operational & Organisational Risks ───────────────────────────────────
  {
    id: 8, title: "No Formal Investment Policy Statement (IPS)",
    domain: "operational", category: "Talent & Governance",
    severity: "critical", probability: 5, impact: 4,
    description: "The family has no formal Investment Policy Statement defining asset allocation targets, risk tolerance, liquidity requirements, and prohibited investments. This leads to ad-hoc decision making and is cited as a top governance failure in 50% of family offices.",
    recommendation: "Engage a family wealth advisor to draft a formal IPS within 60 days. Include: target allocation, return objective, risk tolerance, ESG policy, rebalancing triggers, and prohibited securities.",
    owner: "Principal + Advisor", reviewDate: "2025-06-30", status: "open", entity: "all",
  },
  {
    id: 9, title: "Succession Documents Outdated — 2 Beneficiaries Missing",
    domain: "operational", category: "Succession Risk",
    severity: "critical", probability: 5, impact: 5,
    description: "Family trust deed was last amended in 2023. Two beneficiaries added to the family in 2024 are not reflected. In the event of the principal's incapacity, legal disputes could arise over distributions.",
    recommendation: "Engage legal counsel (Mehta Partners) immediately to amend trust deed. Update will and letter of wishes. Review all succession documents annually or on any life event.",
    owner: "Legal Counsel", reviewDate: "2025-05-31", status: "open", entity: "trust",
  },
  {
    id: 10, title: "No Cyber Insurance Coverage",
    domain: "operational", category: "Cyber Risk",
    severity: "high", probability: 3, impact: 4,
    description: "Family office operations manage ₹15Cr+ in digital assets, online banking, and sensitive personal data without any cyber liability coverage. Risk of phishing, wire fraud, and data breach is real for UHNW families.",
    recommendation: "Procure cyber insurance policy with minimum ₹2Cr coverage. Implement MFA on all financial accounts. Conduct annual phishing simulation with staff.",
    owner: "FO Manager", reviewDate: "2025-06-30", status: "open", entity: "all",
  },
  {
    id: 11, title: "No Separation of Duties in Payment Process",
    domain: "operational", category: "Internal Controls",
    severity: "high", probability: 3, impact: 4,
    description: "The same person initiates, approves, and executes payments. This creates significant fraud risk. Segregation of duties is a fundamental internal control that is absent.",
    recommendation: "Implement 4-eyes approval for all payments above ₹1L. Designate separate initiator and approver roles. Use the platform's approval workflow for all bill payments.",
    owner: "FO Manager", reviewDate: "2025-06-30", status: "mitigating", entity: "all",
  },
  {
    id: 12, title: "Key Person Dependency — Single Decision Maker",
    domain: "operational", category: "Talent & Governance",
    severity: "high", probability: 3, impact: 5,
    description: "All critical investment and financial decisions are made by the principal alone. Incapacitation or unavailability of the principal would paralyse family office operations.",
    recommendation: "Appoint a Deputy or Family Office Manager with defined authority limits. Document decision-making framework in the family constitution. Designate a Power of Attorney holder.",
    owner: "Principal", reviewDate: "2025-09-30", status: "open", entity: "all",
  },
  {
    id: 13, title: "No Formal Disaster Recovery Plan",
    domain: "operational", category: "Internal Controls",
    severity: "medium", probability: 2, impact: 4,
    description: "No documented disaster recovery or business continuity plan exists. Critical financial documents, access credentials, and contact lists are not systematically backed up or accessible to trusted alternates.",
    recommendation: "Create a Digital Legacy Vault with encrypted storage of: account access credentials, emergency contacts, document locations, advisor contacts, and instructions for heirs.",
    owner: "FO Manager", reviewDate: "2025-09-30", status: "open", entity: "all",
  },
  // ── External & Reputational Risks ─────────────────────────────────────────
  {
    id: 14, title: "SEBI AIF Reporting Non-Compliance Risk",
    domain: "external", category: "Regulatory & Legal",
    severity: "high", probability: 2, impact: 4,
    description: "AIF Cat II investment requires quarterly reporting to SEBI. Failure to file or late filing attracts penalties of ₹1L per day. Current tracking is manual with no automated alerts.",
    recommendation: "Set automated compliance calendar alerts 30 days before each SEBI filing deadline. Delegate filing responsibility to CA firm with a signed engagement letter.",
    owner: "CA Firm", reviewDate: "2025-06-15", status: "mitigating", entity: "pvtltd",
  },
  {
    id: 15, title: "ESG Exposure — Fossil Fuel Holdings",
    domain: "external", category: "ESG & Compliance",
    severity: "low", probability: 2, impact: 2,
    description: "Portfolio has ~12% exposure to fossil fuel companies (ONGC, BPCL, Reliance). Increasing ESG scrutiny and potential carbon pricing regulations could impact valuations over a 5-10 year horizon.",
    recommendation: "Develop a formal ESG policy as part of the IPS. Consider gradual rebalancing towards clean energy and ESG-screened funds over a 3-year horizon.",
    owner: "Investment Advisor", reviewDate: "2025-12-31", status: "open", entity: "all",
  },
  {
    id: 16, title: "Reputational Risk — Undisclosed Related Party Transactions",
    domain: "external", category: "Reputation Risk",
    severity: "low", probability: 1, impact: 4,
    description: "Intercompany loans between Pvt Ltd and LLP entities are not formally documented with arm's length terms. Could attract scrutiny under Companies Act and Income Tax related party transaction rules.",
    recommendation: "Ensure all intercompany transactions are at arm's length, documented with board resolutions, and disclosed in annual filings. Engage CA to review transfer pricing.",
    owner: "CA Firm", reviewDate: "2025-12-31", status: "open", entity: "pvtltd",
  },
];

const FRAMEWORK_STEPS: FrameworkStep[] = [
  {
    step: 1, title: "Define Long-Term Goals & Risk Appetite",
    status: "in-progress",
    description: "Establish the family's purpose, ethos, and financial objectives to align risk appetite with desired outcomes.",
    details: [
      "Family wealth purpose: Preservation + moderate growth + philanthropy",
      "Return objective: XIRR > 12% p.a. across full portfolio",
      "Risk tolerance: Moderate — can absorb 20% drawdown over 12 months",
      "⚠️ Formal IPS not yet drafted — in progress",
    ],
  },
  {
    step: 2, title: "Identify the Full Risk Spectrum",
    status: "complete",
    description: "Proactively identify all potential risks across investment, operational, and external domains.",
    details: [
      "✓ 16 risk items identified across 3 domains",
      "✓ Investment risks: Market, Liquidity, Credit, Currency, Concentration",
      "✓ Operational risks: Internal controls, Cyber, Governance, Succession",
      "✓ External risks: Regulatory, ESG, Reputation",
    ],
  },
  {
    step: 3, title: "Establish Risk Hierarchy",
    status: "complete",
    description: "Prioritise risks based on probability of occurrence and potential impact using a risk matrix.",
    details: [
      "✓ 2 Critical risks identified (immediate action required)",
      "✓ 6 High risks (act within 30 days)",
      "✓ 5 Medium risks (monitor and plan)",
      "✓ 3 Low risks (monitor quarterly)",
    ],
  },
  {
    step: 4, title: "Formulate Mitigation Strategies",
    status: "in-progress",
    description: "Develop specific action plans for top-priority risks with owners and deadlines.",
    details: [
      "✓ Mitigation plans defined for all 16 risk items",
      "✓ Owners assigned to each risk",
      "⚠️ 12 risks still in 'open' status — mitigation not yet started",
      "✓ 3 risks currently being mitigated",
    ],
  },
  {
    step: 5, title: "Commit Resources",
    status: "pending",
    description: "Allocate financial and human resources to implement mitigation plans.",
    details: [
      "⏳ Cyber insurance procurement — budget: ₹2L/yr",
      "⏳ Legal counsel for trust deed — budget: ₹1.5L",
      "⏳ IPS drafting engagement — budget: ₹2L",
      "⏳ CRO / Risk Officer appointment — under review",
    ],
  },
  {
    step: 6, title: "Monitor Continuously",
    status: "pending",
    description: "Regularly review the risk landscape and update strategies as threats evolve.",
    details: [
      "⏳ Monthly risk review meeting — not yet scheduled",
      "⏳ Quarterly risk report to family council — not yet implemented",
      "⏳ Annual third-party risk audit — not yet engaged",
      "⏳ Real-time concentration alerts — platform configured ✓",
    ],
  },
];

const INTERNAL_CONTROLS: InternalControl[] = [
  { id: 1, control: "4-eyes approval for payments above ₹1L", category: "Financial Controls", implemented: true, owner: "FO Manager", lastReview: "2025-04-01" },
  { id: 2, control: "Monthly bank reconciliation across all entities", category: "Financial Controls", implemented: true, owner: "Accountant", lastReview: "2025-04-01" },
  { id: 3, control: "Segregation of payment initiation and approval", category: "Financial Controls", implemented: false, owner: "FO Manager", lastReview: "—" },
  { id: 4, control: "Multi-factor authentication on all banking portals", category: "Cyber Security", implemented: true, owner: "FO Manager", lastReview: "2025-03-01" },
  { id: 5, control: "Annual password rotation for all financial accounts", category: "Cyber Security", implemented: false, owner: "FO Manager", lastReview: "—" },
  { id: 6, control: "Encrypted digital vault for critical documents", category: "Cyber Security", implemented: true, owner: "FO Manager", lastReview: "2025-04-01" },
  { id: 7, control: "Formal investment committee approval for deals >₹50L", category: "Investment Controls", implemented: false, owner: "Principal", lastReview: "—" },
  { id: 8, control: "Concentration limit alerts (single stock >10%, sector >30%)", category: "Investment Controls", implemented: true, owner: "Platform", lastReview: "2025-04-01" },
  { id: 9, control: "Annual valuation of unlisted holdings by independent CA", category: "Investment Controls", implemented: false, owner: "CA Firm", lastReview: "—" },
  { id: 10, control: "Mandatory leave policy for staff handling finances", category: "Operational Controls", implemented: false, owner: "Principal", lastReview: "—" },
  { id: 11, control: "Background verification for all FO staff", category: "Operational Controls", implemented: true, owner: "HR", lastReview: "2024-01-01" },
  { id: 12, control: "Annual compliance calendar review with CA", category: "Compliance Controls", implemented: true, owner: "CA Firm", lastReview: "2025-04-01" },
  { id: 13, control: "Board resolution for all related party transactions", category: "Compliance Controls", implemented: false, owner: "Legal Counsel", lastReview: "—" },
  { id: 14, control: "Quarterly LRS utilisation review per family member", category: "Compliance Controls", implemented: true, owner: "CA Firm", lastReview: "2025-04-01" },
];

const STRESS_SCENARIOS: StressScenario[] = [
  { id: 1, name: "2008 Global Financial Crisis", description: "Severe market crash, credit freeze, real estate collapse", equityImpact: -55, debtImpact: -8, realEstateImpact: -35, altImpact: -45, currencyImpact: -15 },
  { id: 2, name: "2020 COVID Crash", description: "Pandemic-driven liquidity crisis, 38-day correction", equityImpact: -38, debtImpact: 3, realEstateImpact: -15, altImpact: -25, currencyImpact: -8 },
  { id: 3, name: "India Credit Event (IL&FS / NBFC crisis)", description: "Systemic NBFC failure, credit market freeze", equityImpact: -22, debtImpact: -18, realEstateImpact: -20, altImpact: -30, currencyImpact: -5 },
  { id: 4, name: "INR Depreciation 20%", description: "Sharp INR devaluation vs USD/AED", equityImpact: -8, debtImpact: -5, realEstateImpact: -5, altImpact: -8, currencyImpact: -20 },
  { id: 5, name: "RBI Rate Hike +300bps", description: "Aggressive monetary tightening cycle", equityImpact: -20, debtImpact: -22, realEstateImpact: -15, altImpact: -12, currencyImpact: 3 },
  { id: 6, name: "India Election Shock", description: "Unexpected election result, policy uncertainty", equityImpact: -18, debtImpact: -5, realEstateImpact: -8, altImpact: -15, currencyImpact: -10 },
];

const PORTFOLIO = {
  totalValue: 163500000,
  equity: 22500000,
  debt: 48200000,
  realEstate: 65000000,
  alternatives: 21800000,
  cash: 6000000,
};

export default function RiskPage() {
  const [selectedEntity, setSelectedEntity] = useState("all");
  const [activeTab, setActiveTab] = useState<"overview" | "risk-register" | "framework" | "controls" | "stress">("overview");
  const [selectedScenario, setSelectedScenario] = useState<StressScenario>(STRESS_SCENARIOS[0]);
  const [filterDomain, setFilterDomain] = useState<RiskDomain | "all">("all");
  const [filterSeverity, setFilterSeverity] = useState<Severity | "all">("all");
  const [expandedRisk, setExpandedRisk] = useState<number | null>(null);
  const [riskItems, setRiskItems] = useState<RiskItem[]>(RISK_ITEMS);

  const filteredRisks = riskItems.filter(r => {
    const entityMatch = selectedEntity === "all" || r.entity === "all" || r.entity === selectedEntity;
    const domainMatch = filterDomain === "all" || r.domain === filterDomain;
    const severityMatch = filterSeverity === "all" || r.severity === filterSeverity;
    return entityMatch && domainMatch && severityMatch;
  });

  const critical = riskItems.filter(r => r.severity === "critical").length;
  const high = riskItems.filter(r => r.severity === "high").length;
  const medium = riskItems.filter(r => r.severity === "medium").length;
  const low = riskItems.filter(r => r.severity === "low").length;
  const open = riskItems.filter(r => r.status === "open").length;
  const mitigating = riskItems.filter(r => r.status === "mitigating").length;

  const controlsImplemented = INTERNAL_CONTROLS.filter(c => c.implemented).length;
  const controlsTotal = INTERNAL_CONTROLS.length;
  const controlsPct = Math.round((controlsImplemented / controlsTotal) * 100);

  // Risk score calculation — weighted average of probability × impact
  const riskScore = riskItems.reduce((s, r) => s + (r.probability * r.impact), 0) /
    (riskItems.length * 25) * 10;

  const fmt = (n: number) => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0,
  }).format(Math.abs(n));

  const fmtCr = (n: number) => `₹${(Math.abs(n) / 10000000).toFixed(2)}Cr`;

  const severityColor = (s: Severity) => {
    if (s === "critical") return "text-red-400 bg-red-400/10 border-red-800/50";
    if (s === "high") return "text-orange-400 bg-orange-400/10 border-orange-800/50";
    if (s === "medium") return "text-yellow-400 bg-yellow-400/10 border-yellow-800/50";
    return "text-green-400 bg-green-400/10 border-green-800/50";
  };

  const severityBadge = (s: Severity) => {
    if (s === "critical") return "bg-red-500/20 text-red-400";
    if (s === "high") return "bg-orange-500/20 text-orange-400";
    if (s === "medium") return "bg-yellow-500/20 text-yellow-400";
    return "bg-green-500/20 text-green-400";
  };

  const domainColor = (d: RiskDomain) => {
    if (d === "investment") return "text-blue-400 bg-blue-400/10";
    if (d === "operational") return "text-purple-400 bg-purple-400/10";
    return "text-orange-400 bg-orange-400/10";
  };

  const domainLabel = (d: RiskDomain) => {
    if (d === "investment") return "Investment & Financial";
    if (d === "operational") return "Operational & Organisational";
    return "External & Reputational";
  };

  const stressImpact = (s: StressScenario) => {
    const equityLoss = PORTFOLIO.equity * s.equityImpact / 100;
    const debtLoss = PORTFOLIO.debt * s.debtImpact / 100;
    const reLoss = PORTFOLIO.realEstate * s.realEstateImpact / 100;
    const altLoss = PORTFOLIO.alternatives * s.altImpact / 100;
    const total = equityLoss + debtLoss + reLoss + altLoss;
    const surviving = PORTFOLIO.totalValue + total;
    return { equityLoss, debtLoss, reLoss, altLoss, total, surviving };
  };

  const impact = stressImpact(selectedScenario);

  const updateStatus = (id: number, status: RiskItem["status"]) => {
    setRiskItems(riskItems.map(r => r.id === id ? { ...r, status } : r));
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/" className="text-gray-500 text-sm hover:text-white mb-1 block">← Dashboard</Link>
            <h1 className="text-3xl font-bold">Risk Management</h1>
            <p className="text-gray-400 text-sm">Institutional risk framework · Investment · Operational · External · IQ-EQ 6-Step Model</p>
          </div>
        </div>

        {/* Entity Selector */}
        <div className="flex items-center gap-2 mb-6">
          <span className="text-gray-400 text-sm">Entity:</span>
          <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-red-500"
            value={selectedEntity} onChange={e => setSelectedEntity(e.target.value)}>
            {ENTITIES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>

        {/* Risk Score Hero */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-6">
          <div className="md:col-span-2 bg-gradient-to-r from-red-900/30 to-gray-900 rounded-2xl p-5 border border-red-800/40">
            <p className="text-gray-400 text-sm mb-1">Overall Risk Score</p>
            <p className={`text-5xl font-bold ${riskScore >= 7 ? "text-red-400" : riskScore >= 5 ? "text-orange-400" : "text-yellow-400"}`}>
              {riskScore.toFixed(1)}<span className="text-2xl text-gray-500">/10</span>
            </p>
            <p className={`text-sm mt-1 font-medium ${riskScore >= 7 ? "text-red-400" : riskScore >= 5 ? "text-orange-400" : "text-yellow-400"}`}>
              {riskScore >= 7 ? "High Risk" : riskScore >= 5 ? "Moderate-High Risk" : "Moderate Risk"}
            </p>
            <p className="text-gray-500 text-xs mt-1">Based on probability × impact matrix</p>
          </div>
          <div className="bg-red-900/20 border border-red-800/50 rounded-xl p-4">
            <p className="text-gray-400 text-xs mb-1">Critical</p>
            <p className="text-3xl font-bold text-red-400">{critical}</p>
            <p className="text-gray-500 text-xs">Immediate action</p>
          </div>
          <div className="bg-orange-900/20 border border-orange-800/50 rounded-xl p-4">
            <p className="text-gray-400 text-xs mb-1">High</p>
            <p className="text-3xl font-bold text-orange-400">{high}</p>
            <p className="text-gray-500 text-xs">Act within 30 days</p>
          </div>
          <div className="bg-yellow-900/20 border border-yellow-800/50 rounded-xl p-4">
            <p className="text-gray-400 text-xs mb-1">Medium</p>
            <p className="text-3xl font-bold text-yellow-400">{medium}</p>
            <p className="text-gray-500 text-xs">Monitor closely</p>
          </div>
          <div className="bg-green-900/20 border border-green-800/50 rounded-xl p-4">
            <p className="text-gray-400 text-xs mb-1">Low</p>
            <p className="text-3xl font-bold text-green-400">{low}</p>
            <p className="text-gray-500 text-xs">Under control</p>
          </div>
        </div>

        {/* Secondary stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Open Risks</p>
            <p className="text-2xl font-bold text-red-400">{open}</p>
            <p className="text-gray-500 text-xs">No action taken yet</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Being Mitigated</p>
            <p className="text-2xl font-bold text-yellow-400">{mitigating}</p>
            <p className="text-gray-500 text-xs">Action in progress</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">Internal Controls</p>
            <p className="text-2xl font-bold text-blue-400">{controlsImplemented}/{controlsTotal}</p>
            <div className="w-full bg-gray-800 rounded-full h-1.5 mt-1">
              <div className={`h-1.5 rounded-full ${controlsPct >= 70 ? "bg-green-500" : controlsPct >= 50 ? "bg-yellow-500" : "bg-red-500"}`}
                style={{ width: `${controlsPct}%` }} />
            </div>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-gray-400 text-xs mb-1">CRO Appointed</p>
            <p className="text-2xl font-bold text-red-400">No</p>
            <p className="text-gray-500 text-xs">⚠️ Recommended for SFOs</p>
          </div>
        </div>

        {/* Concentration Bars */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-5 mb-6">
          <h2 className="font-semibold mb-4">📊 Asset Class Concentration vs Policy Limits</h2>
          <div className="space-y-3">
            {[
              { label: "Real Estate", value: PORTFOLIO.realEstate, total: PORTFOLIO.totalValue, limit: 30, color: "bg-orange-500" },
              { label: "Debt / Fixed Income", value: PORTFOLIO.debt, total: PORTFOLIO.totalValue, limit: 50, color: "bg-green-500" },
              { label: "Equity (Listed)", value: PORTFOLIO.equity, total: PORTFOLIO.totalValue, limit: 40, color: "bg-blue-500" },
              { label: "Alternatives (PE/AIF/VC)", value: PORTFOLIO.alternatives, total: PORTFOLIO.totalValue, limit: 20, color: "bg-purple-500" },
              { label: "Cash & Equivalents", value: PORTFOLIO.cash, total: PORTFOLIO.totalValue, limit: 10, color: "bg-gray-500" },
            ].map(item => {
              const actual = (item.value / item.total) * 100;
              const over = actual > item.limit;
              return (
                <div key={item.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-300">{item.label}</span>
                    <div className="flex gap-4 text-xs">
                      <span className="text-gray-500">Policy limit: {item.limit}%</span>
                      <span className={`font-bold ${over ? "text-red-400" : "text-green-400"}`}>
                        Actual: {actual.toFixed(1)}%
                        {over ? ` ⚠️ +${(actual - item.limit).toFixed(1)}% over` : " ✓"}
                      </span>
                      <span className="text-gray-400">{fmtCr(item.value)}</span>
                    </div>
                  </div>
                  <div className="relative w-full bg-gray-800 rounded-full h-3">
                    <div className={`h-3 rounded-full ${over ? "bg-red-500" : item.color}`}
                      style={{ width: `${Math.min(actual, 100)}%` }} />
                    <div className="absolute top-0 h-3 w-0.5 bg-white/40 rounded"
                      style={{ left: `${item.limit}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-gray-600 text-xs mt-3">White line = policy limit · Red bar = limit breached</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {[
            { key: "overview", label: "⚠️ Risk Overview" },
            { key: "risk-register", label: "📋 Risk Register" },
            { key: "framework", label: "🏛️ 6-Step Framework" },
            { key: "controls", label: "🔒 Internal Controls" },
            { key: "stress", label: "🧪 Stress Testing" },
          ].map(tab => (
            <button key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.key
                  ? "bg-red-500 text-white"
                  : "bg-gray-900 text-gray-400 hover:text-white border border-gray-800"
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW TAB ─────────────────────────────────────────────────── */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Risk Matrix */}
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">Risk Heat Map — Probability vs Impact</h2>
              <div className="relative">
                <div className="grid grid-cols-5 gap-1 mb-1">
                  {["Very Low", "Low", "Medium", "High", "Very High"].map(label => (
                    <div key={label} className="text-center text-xs text-gray-500">{label}</div>
                  ))}
                </div>
                <p className="text-gray-500 text-xs text-center mb-2">← Impact →</p>
                <div className="grid grid-cols-5 grid-rows-5 gap-1 h-48">
                  {Array.from({ length: 25 }, (_, i) => {
                    const row = 4 - Math.floor(i / 5); // probability (5=top, 1=bottom)
                    const col = i % 5; // impact (1=left, 5=right)
                    const prob = row + 1;
                    const imp = col + 1;
                    const score = prob * imp;
                    const cellColor = score >= 16 ? "bg-red-900/60" : score >= 9 ? "bg-orange-900/60" : score >= 4 ? "bg-yellow-900/60" : "bg-green-900/30";
                    const risksHere = filteredRisks.filter(r => r.probability === prob && r.impact === imp);
                    return (
                      <div key={i} className={`${cellColor} rounded flex flex-wrap items-center justify-center gap-0.5 p-0.5 relative`}>
                        {risksHere.map(r => (
                          <div key={r.id} className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold cursor-pointer ${
                            r.severity === "critical" ? "bg-red-500" :
                            r.severity === "high" ? "bg-orange-500" :
                            r.severity === "medium" ? "bg-yellow-500" : "bg-green-500"
                          }`} title={r.title}>
                            {r.id}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
                <div className="flex flex-col items-center absolute -left-6 top-0 h-48 justify-around">
                  {["5", "4", "3", "2", "1"].map(n => (
                    <span key={n} className="text-gray-600 text-xs">{n}</span>
                  ))}
                </div>
              </div>
              <p className="text-gray-500 text-xs mt-3">Numbers = Risk ID · Colour = Severity · Axis: Impact (horizontal) × Probability (vertical)</p>
            </div>

            {/* Domain summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(["investment", "operational", "external"] as RiskDomain[]).map(domain => {
                const domainRisks = filteredRisks.filter(r => r.domain === domain);
                const domainCritical = domainRisks.filter(r => r.severity === "critical").length;
                const domainHigh = domainRisks.filter(r => r.severity === "high").length;
                return (
                  <div key={domain} className="bg-gray-900 rounded-2xl border border-gray-800 p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${domainColor(domain)}`}>
                        {domain === "investment" ? "💰" : domain === "operational" ? "⚙️" : "🌐"} {domainLabel(domain)}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-white mb-1">{domainRisks.length} risks</p>
                    <div className="flex gap-3 text-xs">
                      {domainCritical > 0 && <span className="text-red-400">{domainCritical} critical</span>}
                      {domainHigh > 0 && <span className="text-orange-400">{domainHigh} high</span>}
                    </div>
                    <div className="mt-3 space-y-1">
                      {domainRisks.filter(r => r.severity === "critical" || r.severity === "high").slice(0, 2).map(r => (
                        <p key={r.id} className="text-gray-400 text-xs">• {r.title}</p>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── RISK REGISTER TAB ────────────────────────────────────────────── */}
        {activeTab === "risk-register" && (
          <div className="space-y-4">
            {/* Filters */}
            <div className="flex gap-3 flex-wrap">
              <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none"
                value={filterDomain} onChange={e => setFilterDomain(e.target.value as typeof filterDomain)}>
                <option value="all">All Domains</option>
                <option value="investment">Investment & Financial</option>
                <option value="operational">Operational & Organisational</option>
                <option value="external">External & Reputational</option>
              </select>
              <select className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none"
                value={filterSeverity} onChange={e => setFilterSeverity(e.target.value as typeof filterSeverity)}>
                <option value="all">All Severities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              <span className="text-gray-500 text-sm self-center">{filteredRisks.length} risks shown</span>
            </div>

            {(["critical", "high", "medium", "low"] as Severity[]).map(sev => {
              const items = filteredRisks.filter(r => r.severity === sev);
              if (items.length === 0) return null;
              return (
                <div key={sev}>
                  <h3 className={`text-sm font-semibold uppercase tracking-wide mb-3 ${
                    sev === "critical" ? "text-red-400" : sev === "high" ? "text-orange-400" :
                    sev === "medium" ? "text-yellow-400" : "text-green-400"
                  }`}>
                    {sev} severity — {items.length} risk{items.length > 1 ? "s" : ""}
                  </h3>
                  <div className="space-y-3">
                    {items.map(risk => (
                      <div key={risk.id} className={`rounded-xl border ${severityColor(risk.severity)} overflow-hidden`}>
                        <div className="p-4 cursor-pointer"
                          onClick={() => setExpandedRisk(expandedRisk === risk.id ? null : risk.id)}>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 flex-wrap mb-1">
                                <span className="text-gray-500 text-xs font-mono">#{risk.id}</span>
                                <p className="font-semibold">{risk.title}</p>
                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${severityBadge(risk.severity)}`}>
                                  {risk.severity}
                                </span>
                                <span className={`text-xs px-2 py-0.5 rounded-full ${domainColor(risk.domain)}`}>
                                  {risk.category}
                                </span>
                                <span className={`text-xs px-2 py-0.5 rounded-full ${
                                  risk.status === "resolved" ? "bg-green-500/20 text-green-400" :
                                  risk.status === "mitigating" ? "bg-yellow-500/20 text-yellow-400" :
                                  "bg-red-500/20 text-red-400"
                                }`}>
                                  {risk.status}
                                </span>
                              </div>
                              <p className="text-gray-300 text-sm">{risk.description}</p>
                            </div>
                            <div className="ml-4 text-right flex-shrink-0">
                              <p className="text-gray-500 text-xs">P×I Score</p>
                              <p className="text-white font-bold text-lg">{risk.probability * risk.impact}/25</p>
                              <p className="text-gray-500 text-xs">Owner: {risk.owner}</p>
                              <p className="text-gray-500 text-xs">Review: {risk.reviewDate}</p>
                            </div>
                          </div>
                        </div>
                        {expandedRisk === risk.id && (
                          <div className="px-4 pb-4 border-t border-gray-700/50 bg-black/10">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                              <div>
                                <p className="text-gray-400 text-xs font-medium mb-1">💡 Recommendation</p>
                                <p className="text-gray-300 text-sm">{risk.recommendation}</p>
                              </div>
                              <div>
                                <p className="text-gray-400 text-xs font-medium mb-2">Update Status</p>
                                <div className="flex gap-2">
                                  {(["open", "mitigating", "resolved"] as RiskItem["status"][]).map(s => (
                                    <button key={s} onClick={() => updateStatus(risk.id, s)}
                                      className={`text-xs px-3 py-1 rounded-lg transition-colors ${
                                        risk.status === s
                                          ? s === "resolved" ? "bg-green-500 text-white" :
                                            s === "mitigating" ? "bg-yellow-500 text-black" :
                                            "bg-red-500 text-white"
                                          : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                                      }`}>
                                      {s}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── 6-STEP FRAMEWORK TAB ─────────────────────────────────────────── */}
        {activeTab === "framework" && (
          <div className="space-y-4">
            <div className="bg-blue-900/20 border border-blue-800/40 rounded-xl p-4 mb-2">
              <p className="text-blue-400 font-medium text-sm">🏛️ IQ-EQ 6-Step Risk Management Framework</p>
              <p className="text-gray-300 text-sm mt-1">
                A structured, institutional-grade approach to risk oversight adopted by leading family offices globally.
                Ensures comprehensive coverage of all risk domains with clear ownership and accountability.
              </p>
            </div>
            {FRAMEWORK_STEPS.map(step => (
              <div key={step.step} className={`rounded-2xl border overflow-hidden ${
                step.status === "complete" ? "border-green-800/50 bg-green-900/10" :
                step.status === "in-progress" ? "border-yellow-800/50 bg-yellow-900/10" :
                "border-gray-800 bg-gray-900"
              }`}>
                <div className="p-5">
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold flex-shrink-0 ${
                      step.status === "complete" ? "bg-green-500 text-white" :
                      step.status === "in-progress" ? "bg-yellow-500 text-black" :
                      "bg-gray-700 text-gray-400"
                    }`}>
                      {step.status === "complete" ? "✓" : step.step}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <p className="font-semibold text-white">Step {step.step}: {step.title}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          step.status === "complete" ? "bg-green-500/20 text-green-400" :
                          step.status === "in-progress" ? "bg-yellow-500/20 text-yellow-400" :
                          "bg-gray-700 text-gray-500"
                        }`}>
                          {step.status.replace("-", " ")}
                        </span>
                      </div>
                      <p className="text-gray-400 text-sm mb-3">{step.description}</p>
                      <div className="bg-black/20 rounded-lg p-3 space-y-1">
                        {step.details.map((d, i) => (
                          <p key={i} className={`text-xs ${
                            d.startsWith("✓") ? "text-green-400" :
                            d.startsWith("⚠️") ? "text-yellow-400" :
                            d.startsWith("⏳") ? "text-gray-500" :
                            "text-gray-300"
                          }`}>{d}</p>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* CRO Recommendation */}
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-3">👤 Chief Risk Officer (CRO) Appointment</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-red-900/20 border border-red-800/40 rounded-xl p-4">
                  <p className="text-red-400 font-medium text-sm mb-2">Current Status: No CRO Appointed</p>
                  <p className="text-gray-400 text-xs">
                    Research shows that family offices with a dedicated CRO or Chief Security Officer experience
                    significantly fewer operational failures and regulatory breaches. Risk oversight is currently
                    informal and distributed.
                  </p>
                </div>
                <div className="bg-gray-800 rounded-xl p-4">
                  <p className="text-white font-medium text-sm mb-2">Recommended Options</p>
                  <div className="space-y-2 text-xs text-gray-300">
                    <p>• <span className="text-blue-400">Option 1:</span> Appoint internal FO Manager as part-time CRO with formal mandate</p>
                    <p>• <span className="text-blue-400">Option 2:</span> Engage external risk consultant on a quarterly retainer</p>
                    <p>• <span className="text-blue-400">Option 3:</span> Use existing CA firm to include risk reporting in annual engagement</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── INTERNAL CONTROLS TAB ───────────────────────────────────────── */}
        {activeTab === "controls" && (
          <div className="space-y-6">
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-5 mb-2">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold">Internal Controls Checklist</h2>
                <div className="text-right">
                  <p className="text-2xl font-bold text-blue-400">{controlsPct}%</p>
                  <p className="text-gray-500 text-xs">implemented ({controlsImplemented}/{controlsTotal})</p>
                </div>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-3">
                <div className={`h-3 rounded-full transition-all ${controlsPct >= 70 ? "bg-green-500" : controlsPct >= 50 ? "bg-yellow-500" : "bg-red-500"}`}
                  style={{ width: `${controlsPct}%` }} />
              </div>
              <p className="text-gray-500 text-xs mt-2">
                {controlsPct < 50 ? "⚠️ Critical — Immediate remediation required" :
                 controlsPct < 70 ? "⚠️ Below standard — Significant gaps exist" :
                 controlsPct < 85 ? "✓ Adequate — Continue improving" :
                 "✓ Strong — Well-controlled"}
              </p>
            </div>

            {["Financial Controls", "Cyber Security", "Investment Controls", "Operational Controls", "Compliance Controls"].map(cat => {
              const catControls = INTERNAL_CONTROLS.filter(c => c.category === cat);
              const catImplemented = catControls.filter(c => c.implemented).length;
              return (
                <div key={cat} className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
                  <div className="p-4 border-b border-gray-800 flex justify-between items-center">
                    <h3 className="font-medium">{cat}</h3>
                    <span className={`text-sm font-bold ${catImplemented === catControls.length ? "text-green-400" : catImplemented >= catControls.length / 2 ? "text-yellow-400" : "text-red-400"}`}>
                      {catImplemented}/{catControls.length}
                    </span>
                  </div>
                  <div className="divide-y divide-gray-800">
                    {catControls.map(control => (
                      <div key={control.id} className="p-4 flex items-center justify-between hover:bg-gray-800/30">
                        <div className="flex items-start gap-3">
                          <div className={`w-5 h-5 rounded-full flex-shrink-0 mt-0.5 flex items-center justify-center text-xs ${
                            control.implemented ? "bg-green-500 text-white" : "bg-gray-700 text-gray-500"
                          }`}>
                            {control.implemented ? "✓" : "✗"}
                          </div>
                          <div>
                            <p className={`text-sm ${control.implemented ? "text-gray-200" : "text-gray-400"}`}>
                              {control.control}
                            </p>
                            <p className="text-gray-600 text-xs mt-0.5">Owner: {control.owner}</p>
                          </div>
                        </div>
                        <div className="text-right ml-4 flex-shrink-0">
                          {control.implemented ? (
                            <p className="text-green-400 text-xs">Last reviewed: {control.lastReview}</p>
                          ) : (
                            <p className="text-red-400 text-xs font-medium">Not implemented</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── STRESS TEST TAB ──────────────────────────────────────────────── */}
        {activeTab === "stress" && (
          <div className="space-y-6">
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">🧪 Stress Test Scenarios</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
                {STRESS_SCENARIOS.map(s => (
                  <button key={s.id}
                    onClick={() => setSelectedScenario(s)}
                    className={`text-left p-4 rounded-xl border transition-colors ${
                      selectedScenario.id === s.id
                        ? "bg-red-900/20 border-red-700"
                        : "bg-gray-800 border-gray-700 hover:border-gray-600"
                    }`}>
                    <p className="font-medium text-sm">{s.name}</p>
                    <p className="text-gray-400 text-xs mt-0.5">{s.description}</p>
                    <div className="flex gap-2 mt-2 text-xs flex-wrap">
                      <span className="text-red-400">EQ: {s.equityImpact}%</span>
                      <span className="text-orange-400">Debt: {s.debtImpact}%</span>
                      <span className="text-yellow-400">RE: {s.realEstateImpact}%</span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Impact Panel */}
              <div className="bg-red-900/10 border border-red-800/40 rounded-xl p-5">
                <h3 className="font-semibold text-red-400 mb-4">
                  Impact Analysis: {selectedScenario.name}
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                  {[
                    { label: "Equity Loss", value: impact.equityLoss, pct: selectedScenario.equityImpact },
                    { label: "Debt Impact", value: impact.debtLoss, pct: selectedScenario.debtImpact },
                    { label: "Real Estate Loss", value: impact.reLoss, pct: selectedScenario.realEstateImpact },
                    { label: "Alternatives", value: impact.altLoss, pct: selectedScenario.altImpact },
                    { label: "Currency Impact", value: PORTFOLIO.totalValue * selectedScenario.currencyImpact / 100, pct: selectedScenario.currencyImpact },
                  ].map(item => (
                    <div key={item.label} className="bg-gray-900/50 rounded-lg p-3">
                      <p className="text-gray-400 text-xs mb-1">{item.label}</p>
                      <p className={`font-bold ${item.value < 0 ? "text-red-400" : "text-green-400"}`}>
                        {item.value < 0 ? "-" : "+"}{fmtCr(Math.abs(item.value))}
                      </p>
                      <p className="text-gray-500 text-xs">{item.pct}%</p>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-900/50 rounded-lg p-4">
                    <p className="text-gray-400 text-sm mb-1">Total Portfolio Loss</p>
                    <p className="text-red-400 text-3xl font-bold">-{fmtCr(Math.abs(impact.total))}</p>
                    <p className="text-gray-500 text-xs mt-1">
                      {((impact.total / PORTFOLIO.totalValue) * 100).toFixed(1)}% of total wealth destroyed
                    </p>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-4">
                    <p className="text-gray-400 text-sm mb-1">Surviving Portfolio Value</p>
                    <p className="text-white text-3xl font-bold">{fmtCr(impact.surviving)}</p>
                    <p className="text-gray-500 text-xs mt-1">
                      From {fmtCr(PORTFOLIO.totalValue)} current value
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Key Risk Indicators */}
            <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
              <h2 className="font-semibold mb-4">📊 Key Risk Indicators (KRIs)</h2>
              <div className="space-y-3">
                {[
                  { label: "Real Estate Concentration", current: 56, threshold: 30, unit: "%", status: "breach" },
                  { label: "Single Stock Max Exposure (Reliance)", current: 14.3, threshold: 10, unit: "%", status: "breach" },
                  { label: "LRS Annual Utilisation (Principal)", current: 72, threshold: 80, unit: "%", status: "warning" },
                  { label: "Liquid Assets vs 12-month Expenses", current: 3.2, threshold: 2.0, unit: "x", status: "ok" },
                  { label: "Debt/Total Assets Ratio", current: 6.4, threshold: 20, unit: "%", status: "ok" },
                  { label: "Uncalled Capital as % of Liquid Assets", current: 8.3, threshold: 15, unit: "%", status: "ok" },
                  { label: "Internal Controls Implementation", current: controlsPct, threshold: 80, unit: "%", status: controlsPct >= 80 ? "ok" : "warning" },
                ].map(kri => (
                  <div key={kri.label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-300">{kri.label}</span>
                      <div className="flex gap-4 text-xs">
                        <span className="text-gray-500">Threshold: {kri.threshold}{kri.unit}</span>
                        <span className={`font-bold ${
                          kri.status === "breach" ? "text-red-400" :
                          kri.status === "warning" ? "text-yellow-400" : "text-green-400"
                        }`}>
                          Current: {kri.current}{kri.unit}
                          {kri.status === "breach" ? " ⚠️ BREACH" :
                           kri.status === "warning" ? " ⚡ WATCH" : " ✓"}
                        </span>
                      </div>
                    </div>
                    <div className="relative w-full bg-gray-800 rounded-full h-2">
                      <div className={`h-2 rounded-full ${
                        kri.status === "breach" ? "bg-red-500" :
                        kri.status === "warning" ? "bg-yellow-500" : "bg-green-500"
                      }`} style={{ width: `${Math.min((kri.current / (kri.threshold * 1.5)) * 100, 100)}%` }} />
                      <div className="absolute top-0 h-2 w-0.5 bg-white/40"
                        style={{ left: `${Math.min((kri.threshold / (kri.threshold * 1.5)) * 100, 100)}%` }} />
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