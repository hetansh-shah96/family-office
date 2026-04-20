import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding Family Office database...");

  // ── Clean existing data ──────────────────────────────────────────────────
  await prisma.sale.deleteMany();
  await prisma.taxLot.deleteMany();
  await prisma.journalLine.deleteMany();
  await prisma.journalEntry.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.bill.deleteMany();
  await prisma.deal.deleteMany();
  await prisma.document.deleteMany();
  await prisma.familyMember.deleteMany();
  await prisma.complianceItem.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.user.deleteMany();

  console.log("✓ Cleared existing data");

  // ── Users ────────────────────────────────────────────────────────────────
  await prisma.user.createMany({
    data: [
      {
        email: "rajesh@shahfamily.com",
        name: "Rajesh Shah",
        password: "hashed_password_here",
        role: "principal",
      },
      {
        email: "priya@shahfamily.com",
        name: "Priya Shah",
        password: "hashed_password_here",
        role: "trustee",
      },
      {
        email: "arjun@shahfamily.com",
        name: "Arjun Shah",
        password: "hashed_password_here",
        role: "member",
      },
    ],
  });
  console.log("✓ Users seeded");

  // ── Family Members ───────────────────────────────────────────────────────
  await prisma.familyMember.createMany({
    data: [
      {
        name: "Rajesh Shah",
        relation: "Self",
        email: "rajesh@shahfamily.com",
        phone: "+91 98765 43210",
        role: "Principal",
        lrsUsed: 180000,
      },
      {
        name: "Priya Shah",
        relation: "Spouse",
        email: "priya@shahfamily.com",
        phone: "+91 98765 43211",
        role: "Trustee",
        lrsUsed: 75000,
      },
      {
        name: "Arjun Shah",
        relation: "Child",
        email: "arjun@shahfamily.com",
        phone: "+91 98765 43212",
        role: "Beneficiary",
        lrsUsed: 12000,
      },
      {
        name: "Meena Shah",
        relation: "Parent",
        email: "meena@shahfamily.com",
        phone: "+91 98765 43213",
        role: "Beneficiary",
        lrsUsed: 0,
      },
    ],
  });
  console.log("✓ Family members seeded");

  // ── Assets ───────────────────────────────────────────────────────────────
  const assets = await Promise.all([
    // Listed Equities
    prisma.asset.create({
      data: {
        name: "Reliance Industries",
        type: "Listed Equities (NSE/BSE)",
        entity: "individual",
        currency: "INR",
        valueInOriginalCurrency: 750000,
        quantity: 150,
        currentPrice: 5000,
        notes: "Core holding — energy and consumer play",
        taxLots: {
          create: [
            {
              assetName: "Reliance Industries",
              assetType: "Listed Equities (NSE/BSE)",
              entity: "individual",
              purchaseDate: "2022-03-15",
              purchasePrice: 4200,
              currentPrice: 5000,
              quantity: 100,
              currency: "INR",
              isTaxFree: false,
            },
            {
              assetName: "Reliance Industries",
              assetType: "Listed Equities (NSE/BSE)",
              entity: "individual",
              purchaseDate: "2023-08-10",
              purchasePrice: 4600,
              currentPrice: 5000,
              quantity: 50,
              currency: "INR",
              isTaxFree: false,
            },
          ],
        },
      },
    }),
    prisma.asset.create({
      data: {
        name: "HDFC Bank",
        type: "Listed Equities (NSE/BSE)",
        entity: "individual",
        currency: "INR",
        valueInOriginalCurrency: 258000,
        quantity: 150,
        currentPrice: 1720,
        notes: "Banking sector anchor position",
        taxLots: {
          create: [
            {
              assetName: "HDFC Bank",
              assetType: "Listed Equities (NSE/BSE)",
              entity: "individual",
              purchaseDate: "2020-04-01",
              purchasePrice: 850,
              currentPrice: 1720,
              quantity: 150,
              currency: "INR",
              isTaxFree: false,
            },
          ],
        },
      },
    }),
    prisma.asset.create({
      data: {
        name: "Infosys",
        type: "Listed Equities (NSE/BSE)",
        entity: "huf",
        currency: "INR",
        valueInOriginalCurrency: 534000,
        quantity: 300,
        currentPrice: 1780,
        notes: "IT sector holding in HUF",
        taxLots: {
          create: [
            {
              assetName: "Infosys",
              assetType: "Listed Equities (NSE/BSE)",
              entity: "huf",
              purchaseDate: "2019-01-10",
              purchasePrice: 680,
              currentPrice: 1780,
              quantity: 300,
              currency: "INR",
              isTaxFree: false,
            },
          ],
        },
      },
    }),
    prisma.asset.create({
      data: {
        name: "Apple Inc (AAPL)",
        type: "US Equities (NYSE/NASDAQ)",
        entity: "individual",
        currency: "USD",
        valueInOriginalCurrency: 10020,
        quantity: 60,
        currentPrice: 167,
        notes: "US equity via LRS",
        taxLots: {
          create: [
            {
              assetName: "Apple Inc (AAPL)",
              assetType: "US Equities (NYSE/NASDAQ)",
              entity: "individual",
              purchaseDate: "2023-01-10",
              purchasePrice: 130,
              currentPrice: 167,
              quantity: 60,
              currency: "USD",
              isTaxFree: false,
            },
          ],
        },
      },
    }),
    // Mutual Funds
    prisma.asset.create({
      data: {
        name: "HDFC Flexi Cap Fund",
        type: "Mutual Funds — Equity",
        entity: "individual",
        currency: "INR",
        valueInOriginalCurrency: 850000,
        notes: "SIP since 2021 — ₹10,000/month",
      },
    }),
    prisma.asset.create({
      data: {
        name: "Nippon Overnight Fund",
        type: "Overnight Fund",
        entity: "individual",
        currency: "INR",
        valueInOriginalCurrency: 5000000,
        notes: "Operating reserve — near-zero risk",
      },
    }),
    // Fixed Income
    prisma.asset.create({
      data: {
        name: "7.26% GOI 2033",
        type: "Government Securities (G-Sec)",
        entity: "pvtltd",
        currency: "INR",
        valueInOriginalCurrency: 2000000,
        faceValue: 2000000,
        couponRate: 7.26,
        maturityDate: "2033-08-15",
        creditRating: "AAA (Sovereign)",
        isTaxFree: false,
        notes: "Core sovereign bond holding",
      },
    }),
    prisma.asset.create({
      data: {
        name: "NHAI Tax-Free Bond",
        type: "Tax-Free Bonds",
        entity: "huf",
        currency: "INR",
        valueInOriginalCurrency: 500000,
        faceValue: 500000,
        couponRate: 7.11,
        maturityDate: "2031-03-20",
        creditRating: "AAA",
        isTaxFree: true,
        notes: "Tax-free interest income",
      },
    }),
    prisma.asset.create({
      data: {
        name: "HDFC Bank FD",
        type: "Fixed Deposits (FD)",
        entity: "individual",
        currency: "INR",
        valueInOriginalCurrency: 1000000,
        couponRate: 7.1,
        maturityDate: "2025-12-31",
        notes: "12-month FD at 7.1%",
      },
    }),
    prisma.asset.create({
      data: {
        name: "SBI FMP Series 47",
        type: "FMP (Fixed Maturity Plan)",
        entity: "pvtltd",
        currency: "INR",
        valueInOriginalCurrency: 3000000,
        couponRate: 7.45,
        maturityDate: "2026-03-15",
        notes: "1100-day FMP — indexation benefit",
      },
    }),
    // Real Estate
    prisma.asset.create({
      data: {
        name: "Mumbai Commercial Property",
        type: "Real Estate - Commercial",
        entity: "llp",
        currency: "INR",
        valueInOriginalCurrency: 15000000,
        notes: "Grade A office — pre-leased to MNC",
      },
    }),
    prisma.asset.create({
      data: {
        name: "Dubai Apartment",
        type: "Real Estate - Residential",
        entity: "individual",
        currency: "AED",
        valueInOriginalCurrency: 800000,
        notes: "Dubai Marina — rental income AED 8,000/month",
      },
    }),
    // Alternatives
    prisma.asset.create({
      data: {
        name: "Tata Nexarc AIF Cat II",
        type: "AIF (Cat II)",
        entity: "pvtltd",
        currency: "INR",
        valueInOriginalCurrency: 5000000,
        totalCommitment: 10000000,
        capitalCalled: 5000000,
        irr: 18.5,
        moic: 1.4,
        notes: "Growth stage PE fund",
      },
    }),
    prisma.asset.create({
      data: {
        name: "SGB Series XII",
        type: "Sovereign Gold Bonds (SGB)",
        entity: "huf",
        currency: "INR",
        valueInOriginalCurrency: 320000,
        couponRate: 2.5,
        maturityDate: "2031-11-30",
        notes: "Gold bonds — 8 year maturity",
      },
    }),
    prisma.asset.create({
      data: {
        name: "IndiGrid InvIT",
        type: "InvITs",
        entity: "individual",
        currency: "INR",
        valueInOriginalCurrency: 2500000,
        couponRate: 9.2,
        notes: "Infrastructure investment trust",
      },
    }),
  ]);
  console.log(`✓ ${assets.length} assets seeded`);

  // ── Compliance Items ─────────────────────────────────────────────────────
  await prisma.complianceItem.createMany({
    data: [
      {
        title: "Advance Tax Payment Q1 FY2025-26",
        category: "Income Tax",
        dueDate: "2025-06-15",
        status: "pending",
        description: "15% of estimated annual tax liability due by June 15",
      },
      {
        title: "SEBI AIF Quarterly Report",
        category: "SEBI",
        dueDate: "2025-07-15",
        status: "pending",
        description: "Category II AIF quarterly filing for Q1 FY2025-26",
      },
      {
        title: "LRS Annual Limit Check — Rajesh Shah",
        category: "RBI/FEMA",
        dueDate: "2025-06-30",
        status: "pending",
        description: "Verify $250K LRS utilisation — currently at $180K (72%)",
      },
      {
        title: "GSTR-3B Monthly Filing",
        category: "GST",
        dueDate: "2025-05-20",
        status: "overdue",
        description: "Monthly GST return for Shah Holdings Pvt Ltd",
      },
      {
        title: "ROC Annual Return — Shah Holdings Pvt Ltd",
        category: "Companies Act",
        dueDate: "2025-11-30",
        status: "pending",
        description: "Annual return filing with Registrar of Companies",
      },
      {
        title: "Trust Deed Amendment — Add 2 Beneficiaries",
        category: "Legal",
        dueDate: "2025-05-31",
        status: "pending",
        description: "Critical: 2 new beneficiaries not reflected in trust deed",
      },
      {
        title: "TDS Return Q4 FY2024-25",
        category: "Income Tax",
        dueDate: "2025-05-31",
        status: "completed",
        description: "Quarterly TDS return filed successfully",
      },
      {
        title: "HDFC Bank FD Renewal",
        category: "Other",
        dueDate: "2025-12-31",
        status: "pending",
        description: "₹10L FD matures — decide on renewal or redeploy",
      },
    ],
  });
  console.log("✓ Compliance items seeded");

  // ── Documents ────────────────────────────────────────────────────────────
  await prisma.document.createMany({
    data: [
      {
        name: "PAN Card — Rajesh Shah",
        category: "Identity",
        size: "245 KB",
        status: "valid",
      },
      {
        name: "Passport — Rajesh Shah",
        category: "Identity",
        expiryDate: "2025-09-15",
        size: "1.2 MB",
        status: "expiring",
      },
      {
        name: "Shah Family Trust Deed",
        category: "Trust",
        size: "3.4 MB",
        status: "valid",
      },
      {
        name: "Mumbai Commercial Property — Sale Deed",
        category: "Property",
        size: "8.1 MB",
        status: "valid",
      },
      {
        name: "ITR-3 FY2023-24 — Rajesh Shah",
        category: "Tax",
        size: "512 KB",
        status: "valid",
      },
      {
        name: "Health Insurance — Star Health",
        category: "Insurance",
        expiryDate: "2025-06-30",
        size: "2.1 MB",
        status: "expiring",
      },
      {
        name: "LIC Term Plan Policy",
        category: "Insurance",
        expiryDate: "2045-03-31",
        size: "1.8 MB",
        status: "valid",
      },
      {
        name: "Shah Holdings Pvt Ltd — MOA & AOA",
        category: "Legal",
        size: "2.3 MB",
        status: "valid",
      },
    ],
  });
  console.log("✓ Documents seeded");

  // ── Journal Entries ───────────────────────────────────────────────────────
  await prisma.journalEntry.createMany({
    data: [
      {
        date: "2025-04-01",
        description: "Dividend received — Reliance Industries",
        entity: "individual",
        reference: "DIV-RIL-2025",
        currency: "INR",
        exchangeRate: 1,
        isIntercompany: false,
        tags: ["dividend", "reliance", "tds"],
      },
      {
        date: "2025-04-05",
        description: "Rental income — Mumbai Commercial Property",
        entity: "llp",
        reference: "RENT-APR-2025",
        currency: "INR",
        exchangeRate: 1,
        isIntercompany: false,
        tags: ["rental", "property"],
      },
      {
        date: "2025-04-15",
        description: "Advance tax payment Q4 FY2024-25",
        entity: "individual",
        reference: "ADVTAX-Q4-2025",
        currency: "INR",
        exchangeRate: 1,
        isIntercompany: false,
        tags: ["tax", "advance-tax"],
      },
      {
        date: "2025-04-20",
        description: "G-Sec interest — 7.26% GOI 2033",
        entity: "pvtltd",
        reference: "INT-GSEC-APR",
        currency: "INR",
        exchangeRate: 1,
        isIntercompany: false,
        tags: ["interest", "gsec"],
      },
      {
        date: "2025-04-22",
        description: "Dubai rental income — AED",
        entity: "individual",
        reference: "RENT-DUBAI-APR",
        currency: "AED",
        exchangeRate: 22.7,
        isIntercompany: false,
        tags: ["rental", "dubai", "aed"],
      },
    ],
  });
  console.log("✓ Journal entries seeded");

  // ── Bills ─────────────────────────────────────────────────────────────────
  await prisma.bill.createMany({
    data: [
      {
        description: "HDFC Home Loan EMI",
        vendor: "HDFC Bank",
        category: "Property Maintenance",
        entity: "individual",
        amount: 185000,
        currency: "INR",
        dueDate: "2025-05-05",
        status: "pending",
        type: "recurring",
        recurringFrequency: "Monthly",
        tags: ["loan", "emi"],
      },
      {
        description: "LIC Term Plan Premium",
        vendor: "LIC of India",
        category: "Insurance",
        entity: "individual",
        amount: 45000,
        currency: "INR",
        dueDate: "2025-05-31",
        status: "pending",
        type: "recurring",
        recurringFrequency: "Annual",
        tags: ["insurance", "lic"],
      },
      {
        description: "CA Firm Annual Retainer — Shah & Associates",
        vendor: "CA Firm",
        category: "Professional Fees",
        entity: "pvtltd",
        amount: 120000,
        currency: "INR",
        dueDate: "2025-04-15",
        status: "overdue",
        type: "recurring",
        recurringFrequency: "Annual",
        tags: ["ca", "professional"],
      },
      {
        description: "Star Health Insurance Premium",
        vendor: "Star Health",
        category: "Insurance",
        entity: "individual",
        amount: 85000,
        currency: "INR",
        dueDate: "2025-06-30",
        status: "pending",
        type: "recurring",
        recurringFrequency: "Annual",
        tags: ["health", "insurance"],
      },
      {
        description: "Property Tax — Mumbai Commercial",
        vendor: "BMC",
        category: "Taxes & Duties",
        entity: "llp",
        amount: 48000,
        currency: "INR",
        dueDate: "2025-04-25",
        status: "paid",
        paidOn: "2025-04-20",
        type: "one-time",
        tags: ["property-tax"],
      },
    ],
  });
  console.log("✓ Bills seeded");

  // ── Expenses ──────────────────────────────────────────────────────────────
  await prisma.expense.createMany({
    data: [
      {
        description: "Household groceries & supplies — April 2025",
        category: "Household",
        entity: "individual",
        amount: 45000,
        currency: "INR",
        date: "2025-04-30",
        vendor: "Various",
        paymentMode: "UPI",
        tags: ["household", "monthly"],
      },
      {
        description: "Driver salary — April 2025",
        category: "Staff & Payroll",
        entity: "individual",
        amount: 22000,
        currency: "INR",
        date: "2025-04-30",
        vendor: "Household Staff",
        paymentMode: "Bank Transfer",
        tags: ["salary", "staff"],
      },
      {
        description: "Cook salary — April 2025",
        category: "Staff & Payroll",
        entity: "individual",
        amount: 18000,
        currency: "INR",
        date: "2025-04-30",
        vendor: "Household Staff",
        paymentMode: "Bank Transfer",
        tags: ["salary", "staff"],
      },
      {
        description: "Electricity — Mumbai residence",
        category: "Utilities",
        entity: "individual",
        amount: 8500,
        currency: "INR",
        date: "2025-04-28",
        vendor: "Adani Electricity",
        paymentMode: "Net Banking",
        tags: ["utilities"],
      },
      {
        description: "Legal fees — Trust deed amendment",
        category: "Professional Fees",
        entity: "trust",
        amount: 75000,
        currency: "INR",
        date: "2025-04-10",
        vendor: "Mehta Law Partners",
        paymentMode: "Cheque",
        tags: ["legal", "trust"],
      },
      {
        description: "Family holiday — Maldives",
        category: "Travel & Lifestyle",
        entity: "individual",
        amount: 350000,
        currency: "INR",
        date: "2025-04-05",
        vendor: "Thomas Cook",
        paymentMode: "Credit Card",
        tags: ["travel", "holiday"],
      },
      {
        description: "CSR donation — Smile Foundation",
        category: "Charitable / CSR",
        entity: "pvtltd",
        amount: 100000,
        currency: "INR",
        date: "2025-04-01",
        vendor: "Smile Foundation",
        paymentMode: "Cheque",
        tags: ["csr", "donation"],
      },
    ],
  });
  console.log("✓ Expenses seeded");

  // ── Deals ─────────────────────────────────────────────────────────────────
  await prisma.deal.createMany({
    data: [
      {
        name: "Series B — MediSync HealthTech",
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
        description: "AI diagnostics platform targeting tier-2 cities. Series B at ₹180Cr valuation.",
        keyRisks: "Regulatory approvals pending. Key person dependency.",
        targetCloseDate: "2025-06-30",
        coInvestors: ["Sequoia India", "Blume Ventures"],
        isFavourite: true,
        tags: ["healthtech", "ai", "series-b"],
      },
      {
        name: "Pre-IPO — PayEase Fintech",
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
        description: "Pre-IPO in payments infrastructure. IPO expected in 12-18 months.",
        keyRisks: "IPO timeline uncertainty. Lock-in liquidity risk.",
        targetCloseDate: "2025-05-15",
        coInvestors: ["HNI Syndicate"],
        isFavourite: true,
        tags: ["fintech", "pre-ipo"],
      },
      {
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
        description: "Grade A commercial office in Pune IT corridor. Pre-leased to MNC for 9 years.",
        keyRisks: "Single tenant concentration. Regulatory approvals.",
        targetCloseDate: "2025-05-31",
        coInvestors: [],
        tags: ["commercial-re", "pune"],
      },
      {
        name: "Structured Credit — Artha NBFC",
        company: "Artha Capital",
        type: "Structured Credit / NCD",
        sector: "Financial Services",
        entity: "pvtltd",
        stage: "Closed",
        priority: "medium",
        ticketSize: 10000000,
        currency: "INR",
        expectedReturn: 16,
        leadContact: "Rahul Jain (Artha)",
        sourcedFrom: "CA Firm Referral",
        description: "12-month NCD at 16% yield. CRISIL AA-.",
        keyRisks: "NBFC sector systemic risk.",
        targetCloseDate: "2024-12-15",
        coInvestors: [],
        tags: ["ncd", "nbfc"],
      },
    ],
  });
  console.log("✓ Deals seeded");

  // ── Sales (Realised gains) ───────────────────────────────────────────────
  await prisma.sale.createMany({
    data: [
      {
        assetName: "Infosys Ltd",
        assetType: "Listed Equities (NSE/BSE)",
        entity: "individual",
        saleDate: "2025-02-10",
        salePrice: 1800,
        quantity: 200,
        purchaseDate: "2023-06-15",
        purchasePrice: 1400,
        gainType: "LTCG",
        gain: 80000,
        taxRate: 12.5,
        taxPayable: 0,
      },
      {
        assetName: "HDFC Bank",
        assetType: "Listed Equities (NSE/BSE)",
        entity: "individual",
        saleDate: "2025-03-20",
        salePrice: 1650,
        quantity: 100,
        purchaseDate: "2024-11-10",
        purchasePrice: 1500,
        gainType: "STCG",
        gain: 15000,
        taxRate: 20,
        taxPayable: 3000,
      },
      {
        assetName: "Asian Paints",
        assetType: "Listed Equities (NSE/BSE)",
        entity: "huf",
        saleDate: "2025-01-15",
        salePrice: 2400,
        quantity: 50,
        purchaseDate: "2021-05-01",
        purchasePrice: 2800,
        gainType: "LTCG",
        gain: -20000,
        taxRate: 12.5,
        taxPayable: 0,
      },
    ],
  });
  console.log("✓ Sales / realised gains seeded");

  console.log("\n✅ Database seeded successfully!");
  console.log("📊 Summary:");
  console.log("   - 3 users");
  console.log("   - 4 family members");
  console.log("   - 15 assets across all entity types");
  console.log("   - 8 compliance items");
  console.log("   - 8 documents");
  console.log("   - 5 journal entries");
  console.log("   - 5 bills");
  console.log("   - 7 expenses");
  console.log("   - 4 deals");
  console.log("   - 3 sales records");
}

main()
  .catch(e => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });