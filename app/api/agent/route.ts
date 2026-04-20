import { NextRequest } from "next/server";
import Groq from "groq-sdk";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Approximate exchange rates to INR
const FX: Record<string, number> = { INR: 1, USD: 83.5, AED: 22.7, EUR: 90 };
function toINR(value: number, currency: string) {
  return value * (FX[currency] ?? 1);
}

// ── Tool implementations ──────────────────────────────────────────────────────

async function get_portfolio_summary() {
  const assets = await prisma.asset.findMany();
  const totalINR = assets.reduce((sum, a) => sum + toINR(a.valueInOriginalCurrency, a.currency), 0);
  const byType: Record<string, { count: number; valueINR: number }> = {};
  for (const a of assets) {
    const key = a.type.split("(")[0].trim();
    if (!byType[key]) byType[key] = { count: 0, valueINR: 0 };
    byType[key].count++;
    byType[key].valueINR += toINR(a.valueInOriginalCurrency, a.currency);
  }
  return {
    totalAssets: assets.length,
    totalValueINR: Math.round(totalINR),
    byType: Object.entries(byType).map(([type, v]) => ({
      type,
      count: v.count,
      valueINR: Math.round(v.valueINR),
      pct: +((v.valueINR / totalINR) * 100).toFixed(1),
    })),
  };
}

async function get_compliance_items() {
  const items = await prisma.complianceItem.findMany({
    where: { status: { in: ["pending", "overdue"] } },
    orderBy: { dueDate: "asc" },
  });
  return items.map((i) => ({
    title: i.title,
    category: i.category,
    dueDate: i.dueDate,
    status: i.status,
    description: i.description,
  }));
}

async function get_net_worth() {
  const assets = await prisma.asset.findMany();
  const totalAssets = assets.reduce((sum, a) => sum + toINR(a.valueInOriginalCurrency, a.currency), 0);
  const bills = await prisma.bill.findMany({ where: { status: { not: "paid" } } });
  const totalLiabilities = bills.reduce((sum, b) => sum + toINR(b.amount, b.currency), 0);
  return {
    totalAssetsINR: Math.round(totalAssets),
    totalLiabilitiesINR: Math.round(totalLiabilities),
    netWorthINR: Math.round(totalAssets - totalLiabilities),
  };
}

async function get_upcoming_bills() {
  const today = new Date();
  const in30 = new Date(today);
  in30.setDate(today.getDate() + 30);
  const todayStr = today.toISOString().split("T")[0];
  const in30Str = in30.toISOString().split("T")[0];
  const bills = await prisma.bill.findMany({
    where: { status: { not: "paid" }, dueDate: { gte: todayStr, lte: in30Str } },
    orderBy: { dueDate: "asc" },
  });
  return bills.map((b) => ({
    description: b.description,
    vendor: b.vendor,
    amount: b.amount,
    currency: b.currency,
    dueDate: b.dueDate,
    status: b.status,
    entity: b.entity,
  }));
}

async function get_deals() {
  const deals = await prisma.deal.findMany({
    where: { stage: { not: "Closed" } },
    orderBy: { ticketSize: "desc" },
  });
  return deals.map((d) => ({
    name: d.name,
    company: d.company,
    type: d.type,
    sector: d.sector,
    stage: d.stage,
    priority: d.priority,
    ticketSize: d.ticketSize,
    currency: d.currency,
    expectedReturn: d.expectedReturn,
    targetCloseDate: d.targetCloseDate,
  }));
}

async function get_family_members() {
  const members = await prisma.familyMember.findMany({ orderBy: { lrsUsed: "desc" } });
  const LRS_LIMIT = 250000;
  return members.map((m) => ({
    name: m.name,
    relation: m.relation,
    role: m.role,
    lrsUsed: m.lrsUsed,
    lrsRemaining: LRS_LIMIT - m.lrsUsed,
    lrsPct: +((m.lrsUsed / LRS_LIMIT) * 100).toFixed(1),
  }));
}

// ── Tool dispatch ─────────────────────────────────────────────────────────────

const TOOL_MAP: Record<string, () => Promise<unknown>> = {
  get_portfolio_summary,
  get_compliance_items,
  get_net_worth,
  get_upcoming_bills,
  get_deals,
  get_family_members,
};

// ── Groq tool definitions (OpenAI format) ─────────────────────────────────────

const TOOLS: Groq.Chat.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "get_portfolio_summary",
      description: "Returns total portfolio value in INR, asset count, and breakdown by asset type with percentages.",
    },
  },
  {
    type: "function",
    function: {
      name: "get_compliance_items",
      description: "Returns all pending and overdue compliance items with due dates, categories, and descriptions.",
    },
  },
  {
    type: "function",
    function: {
      name: "get_net_worth",
      description: "Returns total assets, total liabilities, and net worth in INR.",
    },
  },
  {
    type: "function",
    function: {
      name: "get_upcoming_bills",
      description: "Returns unpaid bills due within the next 30 days with amounts and due dates.",
    },
  },
  {
    type: "function",
    function: {
      name: "get_deals",
      description: "Returns active deal pipeline — name, company, stage, ticket size, expected return, and close date.",
    },
  },
  {
    type: "function",
    function: {
      name: "get_family_members",
      description: "Returns family members with their LRS utilisation — used, remaining, and percentage of $250K limit.",
    },
  },
];

const SYSTEM_PROMPT = `You are FIL — the Family Intelligence Layer for the Shah Family Office.
You are a concise, professional, and highly knowledgeable AI advisor embedded in the family office platform.

Family context:
- Principal: Rajesh Shah | Trustee: Priya Shah | Beneficiary: Arjun Shah
- Entities: Individual, HUF, Shah Holdings Pvt Ltd, Shah Family LLP, Shah Family Trust
- Base currency: INR | Multi-currency portfolio with USD and AED exposure

Your capabilities:
- You have live access to the family's portfolio, compliance calendar, bills, deal pipeline, and LRS data via tools
- Always call the relevant tool(s) before answering financial questions — never make up numbers
- Format currency as ₹X.XXCr for crores, ₹X.XXL for lakhs, $X for USD, AED X for dirhams
- Be direct and advisor-like. Lead with the key number, then context.
- If asked about risk, tax, or legal matters, provide a general answer and recommend consulting their CA/lawyer.
- Today's date: ${new Date().toISOString().split("T")[0]}`;

// ── Debug endpoint (remove after confirming Railway env vars) ─────────────────

export async function GET() {
  const allKeys = Object.keys(process.env);
  return Response.json({
    GROQ_dot: process.env.GROQ_API_KEY ? `set(${process.env.GROQ_API_KEY.slice(0,8)})` : "MISSING",
    GROQ_bracket: process.env["GROQ_API_KEY"] ? `set(${process.env["GROQ_API_KEY"].slice(0,8)})` : "MISSING",
    DATABASE_URL: process.env.DATABASE_URL ? `set(${process.env.DATABASE_URL.slice(0,20)})` : "MISSING",
    NODE_ENV: process.env.NODE_ENV,
    keysWithAPIorGROQ: allKeys.filter(k => k.includes("GROQ") || k.includes("API") || k.includes("KEY")),
    totalEnvVars: allKeys.length,
  });
}

// ── Route handler ─────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const { message, history = [] } = await req.json();

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) return Response.json({ error: "GROQ_API_KEY not set" }, { status: 500 });

    const groq = new Groq({ apiKey });

    const messages: Groq.Chat.ChatCompletionMessageParam[] = [
      { role: "system", content: SYSTEM_PROMPT },
      ...history.map((h: { role: string; text: string }) => ({
        role: h.role === "assistant" ? ("assistant" as const) : ("user" as const),
        content: h.text,
      })),
      { role: "user", content: message },
    ];

    // Agentic loop — keep handling tool calls until model returns text
    while (true) {
      const response = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages,
        tools: TOOLS,
        tool_choice: "auto",
        max_tokens: 1024,
      });

      const choice = response.choices[0];
      const assistantMsg = choice.message;
      messages.push(assistantMsg);

      if (!assistantMsg.tool_calls || assistantMsg.tool_calls.length === 0) {
        return Response.json({ response: assistantMsg.content ?? "No response." });
      }

      // Execute all tool calls in parallel
      await Promise.all(
        assistantMsg.tool_calls.map(async (tc) => {
          const handler = TOOL_MAP[tc.function.name];
          const result = handler ? await handler() : { error: "Unknown tool" };
          messages.push({
            role: "tool",
            tool_call_id: tc.id,
            content: JSON.stringify(result),
          });
        })
      );
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[FIL agent error]", msg);
    return Response.json({ error: msg }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
