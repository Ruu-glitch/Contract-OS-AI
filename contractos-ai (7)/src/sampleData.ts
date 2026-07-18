import { Contract } from './types';

export const SAMPLE_CONTRACTS: Contract[] = [
  {
    id: "con_saas_01",
    title: "Enterprise SaaS Vendor Agreement",
    counterparty: "CloudSaaS Solutions Inc.",
    contractType: "Vendor Agreement",
    effectiveDate: "2025-08-01",
    expiryDate: "2026-08-01",
    noticePeriodDays: 30,
    renewalType: "Auto-Renewal",
    value: 120000,
    currency: "USD",
    summary: "This is a master services agreement for CloudSaaS enterprise hosting and software suite license. Includes 1,500 active user seats and standard premium support SLAs. Subject to annual price indexation capped at 5%. Includes strong SLA requirements of 99.9% uptime with service credit mitigation.",
    legalRating: 2,
    uploadedAt: "2025-08-02",
    status: "Active",
    clauses: [
      {
        category: "Liability",
        title: "Section 12.1 - Limitation of Liability",
        text: "Notwithstanding any provision to the contrary in this Agreement, Vendor’s total cumulative liability for any breach, negligence, or indemnity claim under this Agreement shall be unlimited. Client waives any capping of direct or indirect damages.",
        summary: "Unlimited liability for the client. This is extremely high risk and highly unusual for enterprise procurement.",
        status: "High Risk"
      },
      {
        category: "Indemnity",
        title: "Section 14.3 - Intellectual Property Indemnification",
        text: "Vendor will defend, indemnify, and hold harmless Client from any third-party claims alleging that the software infringes any patent or copyright, provided Client cooperates fully and grants Vendor sole authority over defense and settlement.",
        summary: "Standard intellectual property indemnity protecting the client from copyright or patent lawsuits relating to the SaaS software.",
        status: "Standard"
      },
      {
        category: "Payment Terms",
        title: "Section 5.2 - Invoicing and Payment Schedule",
        text: "Client shall pay all fees on an upfront quarterly basis within fifteen (15) days of receipt of invoice. Late payments shall accumulate interest at the rate of 1.5% per month.",
        summary: "Standard net-15 payment terms with high late payment interest fees of 18% annualized.",
        status: "Medium Risk"
      },
      {
        category: "Termination",
        title: "Section 9.4 - Non-Renewal Notice",
        text: "This agreement automatically renews for successive 1-year terms unless either party provides written notice of non-renewal at least thirty (30) days prior to the expiration of the then-current term.",
        summary: "Auto-renewal clause with 30 days notice. Because expiry is 2026-08-01 and today is 2026-07-16, the cancellation deadline was 2026-07-02 (14 days ago). We missed the notice period and are committed for another year!",
        status: "High Risk"
      },
      {
        category: "Intellectual Property",
        title: "Section 8.1 - Proprietary Rights",
        text: "Vendor retains all right, title, and interest in and to the cloud software, database schemas, and documentation. Client retains all rights to any data uploaded into the system.",
        summary: "Standard ownership clause protecting the IP of both the software vendor and client data.",
        status: "Standard"
      }
    ],
    risks: [
      {
        title: "Unlimited Liability Exposure",
        description: "Section 12.1 establishes unlimited liability. If an issue occurs, the organization has no contractual ceiling to protect itself from catastrophic damages.",
        severity: "High",
        clauseReference: "Section 12.1 - Limitation of Liability",
        mitigation: "Negotiate a standard liability cap of 1x or 2x the annual contract value ($120k to $240k), with carve-outs limited only to gross negligence or willful misconduct."
      },
      {
        title: "Missed Termination Notice Deadline",
        description: "The 30-day notice period for non-renewal expired on 2026-07-02. The contract has automatically renewed for another $120,000 obligation.",
        severity: "High",
        clauseReference: "Section 9.4 - Non-Renewal Notice",
        mitigation: "Contact the vendor immediately to negotiate a termination or transition buffer, or proactively declare intentions if vendor is agreeable to waive the auto-renewal deadline."
      },
      {
        title: "High Late Payment Interest Rate",
        description: "Late payments trigger an interest charge of 1.5% monthly (18% annually), which is significantly higher than the typical prime rate.",
        severity: "Medium",
        clauseReference: "Section 5.2 - Payment Schedule",
        mitigation: "Request to lower late payment interest to 0.5% per month or the maximum legal rate, whichever is lower, and extend payment terms to net-30."
      }
    ],
    payments: [
      {
        dueDate: "2026-07-25",
        amount: 30000,
        description: "Q3 SaaS Platform Licensing Fee",
        status: "Pending"
      },
      {
        dueDate: "2026-10-25",
        amount: 30000,
        description: "Q4 SaaS Platform Licensing Fee",
        status: "Pending"
      }
    ],
    obligations: [
      {
        dueDate: "2026-07-28",
        description: "Submit Annual User Audits and Security Compliance Verification to Vendor",
        owner: "Client",
        category: "Compliance",
        status: "Pending"
      },
      {
        dueDate: "2026-08-01",
        description: "Maintain Active Cyber Liability Insurance policy capping at $5,000,000",
        owner: "Client",
        category: "Insurance",
        status: "Pending"
      }
    ]
  },
  {
    id: "con_lease_02",
    title: "Commercial Office Lease Agreement",
    counterparty: "Urban Office Holdings LLC",
    contractType: "Lease",
    effectiveDate: "2023-10-01",
    expiryDate: "2026-10-01",
    noticePeriodDays: 60,
    renewalType: "Manual Renewal",
    value: 540000,
    currency: "USD",
    summary: "Commercial lease agreement for Headquarters office space on 14th Floor, Suite 1400. Includes common area maintenance (CAM) fees, access controls, utility responsibilities, and tenant improvement (TI) allowances. Includes renewal options at fair-market value.",
    legalRating: 4,
    uploadedAt: "2023-10-05",
    status: "Active",
    clauses: [
      {
        category: "Payment Terms",
        title: "Section 3.1 - Base Rent",
        text: "Tenant shall pay to Landlord a Monthly Rent of $15,000.00 in advance on the first (1st) day of each calendar month. Payment must be made electronically via ACH.",
        summary: "Monthly base rent of $15,000 due on the 1st of every month.",
        status: "Standard"
      },
      {
        category: "Insurance",
        title: "Section 7.2 - Tenant's Property Insurance",
        text: "Tenant shall, at its own expense, maintain comprehensive commercial general liability insurance of not less than $2,000,000 per occurrence. An active insurance certificate naming Landlord as additional insured must be supplied annually.",
        summary: "Mandates tenant maintains general liability insurance of $2M and provides annual validation to the landlord.",
        status: "Standard"
      },
      {
        category: "Termination",
        title: "Section 18.1 - Option to Renew",
        text: "Tenant is granted one (1) option to renew this Lease for an additional three (3) years at the current Market Rent, provided Tenant delivers written exercise of the option to Landlord at least sixty (60) days prior to the original Expiry Date.",
        summary: "Lease option renewal notice period is 60 days. Original Expiry is 2026-10-01. Notice deadline is 2026-08-01 (in 16 days!). Immediate management decision needed.",
        status: "Medium Risk"
      },
      {
        category: "Maintenance",
        title: "Section 6.4 - Tenant Maintenance Commitments",
        text: "Tenant agrees to perform quarterly inspections of all internal HVAC equipment and deliver certified service reports to Landlord within fifteen (15) days of the end of each quarter.",
        summary: "Requires Tenant to hire HVAC contractors quarterly and file compliance records to Landlord.",
        status: "Medium Risk"
      }
    ],
    risks: [
      {
        title: "Approaching Rent Renewal Deadline",
        description: "The Headquarters lease expires on 2026-10-01. The option to renew must be exercised in writing by 2026-08-01 (16 days from today). Failure to exercise this option may result in losing the office space or paying premium month-to-month holdover rates.",
        severity: "High",
        clauseReference: "Section 18.1 - Option to Renew",
        mitigation: "Corporate management must decide within 7 days whether to renew the lease or relocate, and issue the formal renewal letter before August 1st."
      },
      {
        title: "Onerous HVAC Service Mandate",
        description: "Section 6.4 puts full HVAC maintenance and quarterly certification reporting costs on the tenant, which is typically a landlord-shared structural cost.",
        severity: "Medium",
        clauseReference: "Section 6.4 - Tenant Maintenance Commitments",
        mitigation: "During negotiations or lease renewal, request that CAM charges cover HVAC structural maintenance, or cap tenant's repair expenses to $1,000 per year."
      }
    ],
    payments: [
      {
        dueDate: "2026-08-01",
        amount: 15000,
        description: "Monthly Base Office Rent (August 2026)",
        status: "Pending"
      },
      {
        dueDate: "2026-09-01",
        amount: 15000,
        description: "Monthly Base Office Rent (September 2026)",
        status: "Pending"
      }
    ],
    obligations: [
      {
        dueDate: "2026-07-31",
        description: "Submit annual active liability insurance certificate naming landlord as additional insured",
        owner: "Client",
        category: "Insurance",
        status: "Pending"
      },
      {
        dueDate: "2026-09-15",
        description: "Schedule HVAC internal system inspection and file report with Landlord",
        owner: "Client",
        category: "Reporting",
        status: "Pending"
      }
    ]
  },
  {
    id: "con_nda_03",
    title: "Mutual Non-Disclosure Agreement",
    counterparty: "PartnerGroup Global LLC",
    contractType: "NDA",
    effectiveDate: "2026-03-15",
    expiryDate: "2029-03-15",
    noticePeriodDays: 0,
    renewalType: "None",
    value: 0,
    currency: "None",
    summary: "Standard 3-year mutual non-disclosure agreement to facilitate commercial and technology joint evaluation discussions. Restricts disclosure of proprietary codebases, pricing models, and strategic blueprints.",
    legalRating: 3,
    uploadedAt: "2026-03-16",
    status: "Inactive",
    clauses: [
      {
        category: "Confidentiality",
        title: "Section 2.2 - Scope of Confidentiality",
        text: "Both parties agree to hold all disclosed trade secrets, product roadmaps, and business strategies in strict confidence for a period of three (3) years from the date of disclosure.",
        summary: "Sets standard confidentiality rules for mutual tech discussions, bound to a 3-year term.",
        status: "Standard"
      },
      {
        category: "Non-Solicitation",
        title: "Section 6.1 - Strict Non-Solicitation",
        text: "Neither party shall, during the term of this Agreement and for a period of twenty-four (24) months thereafter, directly or indirectly solicit, recruit, or hire any engineer, salesperson, or manager employed by the other party.",
        summary: "Imposes a highly restrictive 2-year hiring ban. This prevents normal hiring of candidates who apply independently.",
        status: "High Risk"
      },
      {
        category: "Governing Law",
        title: "Section 8.5 - Governing Law & Venue",
        text: "This Agreement shall be governed by, and construed in accordance with, the laws of the State of Delaware, without giving effect to conflict of laws principles. Venue shall reside in New Castle County, DE.",
        summary: "Establishes Delaware as the governing jurisdiction, which is favorable and standard for US businesses.",
        status: "Standard"
      }
    ],
    risks: [
      {
        title: "Overly Restrictive Non-Solicitation Clause",
        description: "The non-solicitation clause bans recruiting and hiring of ANY employees for 24 months, with no exception for general public job postings or independent applications.",
        severity: "High",
        clauseReference: "Section 6.1 - Strict Non-Solicitation",
        mitigation: "Modify clause to exclude 'indirect solicitation via general public advertising' and limit hiring bans only to key individuals directly assigned to joint project discussions."
      }
    ],
    payments: [],
    obligations: [
      {
        dueDate: "2029-03-15",
        description: "Destroy or certify return of all technical documentation and proprietary code repos upon agreement expiration",
        owner: "Both",
        category: "Compliance",
        status: "Pending"
      }
    ]
  }
];

export const CONTRACT_TEMPLATES = [
  {
    name: "Standard Mutual NDA Template",
    type: "NDA",
    content: `MUTUAL NON-DISCLOSURE AGREEMENT

This Mutual Non-Disclosure Agreement ("Agreement") is entered into on March 15, 2026 ("Effective Date"), by and between Acme Corp ("Disclosing Party") and PartnerGroup Global LLC ("Receiving Party").

1. Confidential Information. The term "Confidential Information" shall include all proprietary software source code, customer databases, pricing lists, and marketing schedules.
2. Obligation of Confidentiality. Both parties agree to protect the Confidential Information with a reasonable standard of care and shall not disclose it to any third parties for three (3) years from the date of disclosure.
3. Strict Non-Solicitation. Neither party shall, during the term of this Agreement and for a period of twenty-four (24) months thereafter, directly or indirectly solicit, recruit, or hire any developer, project manager, or sales representative employed by the other party.
4. Governing Law. This agreement shall be governed by the laws of the State of Delaware.

In witness whereof, the parties have signed this Agreement.
ACME CORP: ______________      PARTNERGROUP: ______________`
  },
  {
    name: "Enterprise Software License (High Risk Covenants)",
    type: "Vendor Agreement",
    content: `ENTERPRISE SOFTWARE LICENSE & SUPPORT AGREEMENT

This Agreement is made on August 1, 2025 ("Effective Date") between ClientCorp ("Client") and SaaS-Heavy Industries ("Vendor").

1. Software License Fee. Client shall pay Vendor a quarterly license fee of $30,000.00 USD on Net-15 invoicing terms. Any payment delayed past the due date shall accumulate interest at the rate of 1.5% per month (18% annually).
2. LIMITATION OF LIABILITY. IN NO EVENT SHALL THE CUMULATIVE LIABILITY OF THE CLIENT BE CAPPED. CLIENT AGREES TO ASSUME FULL, UNLIMITED FINANCIAL LIABILITY FOR ANY DATA INTEGRATION BREACH OR TERMINATION OF SERVICE.
3. Term and Automatic Renewal. This Agreement shall begin on the Effective Date and expire on August 1, 2026. This Agreement shall automatically renew for subsequent one (1) year terms unless either party delivers a written non-renewal notice at least thirty (30) days prior to expiration.
4. Client Obligation. Client shall maintain a minimum of $5,000,000.00 USD in active Cyber Liability Insurance and deliver validation certificates of such to the Vendor annually on the anniversary of the Effective Date.

Signed:
CLIENT: ______________          VENDOR: ______________`
  },
  {
    name: "Equipment Lease Agreement",
    type: "Lease",
    content: `INDUSTRIAL EQUIPMENT LEASE AGREEMENT

This lease is executed on January 1, 2026, by and between LeasePro LLC ("Lessor") and BuildTech Constructors ("Lessee").

1. Term of Lease. The lease shall commence on January 1, 2026 and continue until January 1, 2027.
2. Lease Payments. Lessee shall pay monthly rent of $5,000 on the first day of each month. Late fees of $250 shall apply for any payment received after the 5th.
3. Notice of Intent to Purchase or Renew. Lessee must provide notice of renewal or intent to purchase the leased machinery at least 90 days before expiration. Deadlines for notice are October 3, 2026.
4. Maintenance. Lessee is solely responsible for monthly safety inspections, keeping logs, and filing compliance reports quarterly with Lessor.

Signed:
LESSOR: ______________          LESSEE: ______________`
  }
];
