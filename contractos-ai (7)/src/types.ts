export interface ContractClause {
  category: string;
  title: string;
  text: string;
  summary: string;
  status: 'Standard' | 'Medium Risk' | 'High Risk';
}

export interface ContractRisk {
  title: string;
  description: string;
  severity: 'Low' | 'Medium' | 'High';
  clauseReference: string;
  mitigation: string;
}

export interface PaymentObligation {
  dueDate: string; // YYYY-MM-DD
  amount: number;
  description: string;
  status: 'Pending' | 'Paid' | 'Overdue';
}

export interface GeneralObligation {
  dueDate: string; // YYYY-MM-DD
  description: string;
  owner: string;
  category: 'Insurance' | 'Compliance' | 'Reporting' | 'Milestone' | 'Other';
  status: 'Pending' | 'Completed' | 'Overdue';
}

export interface Contract {
  id: string;
  title: string;
  counterparty: string;
  contractType: string; // e.g. NDA, Lease, Vendor Agreement, Employment, etc.
  effectiveDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD or 'Perpetual'
  noticePeriodDays: number;
  renewalType: string; // Auto-Renewal, Manual Renewal, None
  value: number; // numeric total value, 0 if non-monetary
  currency: string; // USD, EUR, etc.
  summary: string; // markdown executive summary
  legalRating: number; // 1 to 5 (5 is best)
  clauses: ContractClause[];
  risks: ContractRisk[];
  payments: PaymentObligation[];
  obligations: GeneralObligation[];
  uploadedAt: string; // YYYY-MM-DD
  status?: 'Active' | 'Inactive';
}

export type ViewType = 'dashboard' | 'contracts' | 'risks' | 'obligations' | 'payments' | 'compare' | 'knowledge-base' | 'reports';

export interface QueueItem {
  id: string;
  fileName: string;
  file: File | null; // null if pasted text or simulation template
  text: string;
  pdfData: string | null;
  title: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progressMessage: string;
  error: string | null;
}

