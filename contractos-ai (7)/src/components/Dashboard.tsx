import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  AlertTriangle, 
  Coins, 
  Clock, 
  ArrowRight, 
  Calendar, 
  CheckCircle2, 
  AlertCircle,
  FileCheck2,
  ShieldCheck,
  TrendingUp,
  Star,
  FilePlus,
  RotateCw,
  Trash2,
  Play,
  Pause,
  FileClock,
  X,
  ChevronRight,
  Mail,
  ExternalLink,
  Loader2
} from 'lucide-react';
import { Contract, PaymentObligation, GeneralObligation } from '../types';
import { formatCurrency, formatMultiCurrencySum } from '../utils';

interface DashboardProps {
  contracts: Contract[];
  onNavigate: (view: any) => void;
  onSelectContract: (contract: Contract) => void;
  onDeleteContract?: (id: string) => void;
  onRenewContract?: (id: string) => void;
  onUploadClick?: () => void;
}

export default function Dashboard({ 
  contracts, 
  onNavigate, 
  onSelectContract,
  onDeleteContract,
  onRenewContract,
  onUploadClick
}: DashboardProps) {
  // Current date anchor for calculations: 2026-07-16
  const TODAY = new Date('2026-07-16');

  const [dashboardTab, setDashboardTab] = useState<'active' | 'inactive'>('active');
  const [activeKpiDetail, setActiveKpiDetail] = useState<'portfolio' | 'renewals' | 'payments' | 'risks' | null>(null);
  const [renewConfirmId, setRenewConfirmId] = useState<string | null>(null);
  const [terminateConfirmId, setTerminateConfirmId] = useState<string | null>(null);

  const getDaysRemaining = (dateStr: string) => {
    if (dateStr === 'Perpetual') return Infinity;
    const date = new Date(dateStr);
    const diffTime = date.getTime() - TODAY.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const activeContracts = contracts.filter(c => c.status !== 'Inactive');
  const inactiveContracts = contracts.filter(c => c.status === 'Inactive');

  // 1. Calculations for Renewals requiring action (30, 60, 90 days)
  const renewals30 = activeContracts.filter(c => {
    const days = getDaysRemaining(c.expiryDate);
    return days >= 0 && days <= 30;
  });

  const renewals60 = activeContracts.filter(c => {
    const days = getDaysRemaining(c.expiryDate);
    return days > 30 && days <= 60;
  });

  const renewals90 = activeContracts.filter(c => {
    const days = getDaysRemaining(c.expiryDate);
    return days > 60 && days <= 90;
  });

  // Highlight urgent renewals (including notice period warnings)
  const urgentRenewals = activeContracts.filter(c => {
    if (c.expiryDate === 'Perpetual') return false;
    const daysToExpiry = getDaysRemaining(c.expiryDate);
    const daysToNotice = daysToExpiry - c.noticePeriodDays;
    
    // Urgent if notice period is within 30 days or already missed
    return daysToNotice <= 30 && daysToExpiry > 0;
  });

  // 2. Calculations for Payment obligations due (7, 15, 30 days)
  const allPayments = activeContracts.flatMap(c => 
    c.payments.map(p => ({ ...p, contractTitle: c.title, counterparty: c.counterparty, contractId: c.id, currency: c.currency }))
  );

  const getPaymentsInDays = (days: number) => {
    return allPayments.filter(p => {
      const remaining = getDaysRemaining(p.dueDate);
      return p.status === 'Pending' && remaining >= 0 && remaining <= days;
    });
  };

  const payments7 = getPaymentsInDays(7);
  const payments15 = getPaymentsInDays(15);
  const payments30 = getDaysRemaining ? getPaymentsInDays(30) : [];

  const totalPayments30Amount = payments30.reduce((sum, p) => sum + p.amount, 0);

  // 3. Obligations due
  const allObligations = activeContracts.flatMap(c => 
    c.obligations.map(o => ({ ...o, contractTitle: c.title, counterparty: c.counterparty, contractId: c.id }))
  );

  const urgentObligations = allObligations.filter(o => {
    const remaining = getDaysRemaining(o.dueDate);
    return o.status === 'Pending' && remaining >= 0 && remaining <= 30;
  });

  // 4. Portfolio values & risk ratings
  const totalValue = activeContracts.reduce((sum, c) => sum + (c.currency === 'USD' ? c.value : 0), 0);
  const highRiskContracts = activeContracts.filter(c => c.legalRating <= 2);
  const avgRating = contracts.length > 0 
    ? (contracts.reduce((sum, c) => sum + c.legalRating, 0) / contracts.length).toFixed(1)
    : '5.0';

  return (
    <div className="space-y-8">
      {/* Upper Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950">Contract Intelligence</h1>
          <p className="mt-1 text-sm text-slate-500">Real-time contract timeline, legal risks, and operational compliance tracking.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onUploadClick}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs rounded-lg shadow-sm hover:shadow-md transition-all cursor-pointer transform hover:-translate-y-0.5"
            id="dashboard-upload-pdf-btn"
          >
            <FilePlus className="h-4 w-4" />
            <span>Upload & Scan PDF</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
      >
        {/* KPI 1: Active Portfolio */}
        <button
          onClick={() => setActiveKpiDetail(activeKpiDetail === 'portfolio' ? null : 'portfolio')}
          className={`group text-left w-full bg-white p-5 rounded-xl border transition-all duration-200 shadow-sm flex items-start justify-between cursor-pointer hover:border-blue-400 hover:shadow-md transform hover:-translate-y-0.5 focus:outline-none ${
            activeKpiDetail === 'portfolio' 
              ? 'border-blue-600 ring-2 ring-blue-100 bg-blue-50/20' 
              : 'border-slate-200'
          }`}
        >
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider group-hover:text-blue-600 transition">Active Portfolio</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-display font-bold text-slate-900">{activeContracts.length}</span>
              <span className="text-xs font-medium text-slate-500">agreements</span>
            </div>
            <p className="text-xs font-mono text-slate-500">Avg Rating: {avgRating}/5.0</p>
          </div>
          <div className={`p-3 rounded-xl transition ${activeKpiDetail === 'portfolio' ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600 group-hover:bg-blue-100'}`}>
            <FileText className="h-5 w-5" />
          </div>
        </button>

        {/* KPI 2: Urgent Renewals */}
        <button
          onClick={() => setActiveKpiDetail(activeKpiDetail === 'renewals' ? null : 'renewals')}
          className={`group text-left w-full bg-white p-5 rounded-xl border transition-all duration-200 shadow-sm flex items-start justify-between cursor-pointer hover:border-amber-400 hover:shadow-md transform hover:-translate-y-0.5 focus:outline-none ${
            activeKpiDetail === 'renewals' 
              ? 'border-amber-500 ring-2 ring-amber-100 bg-amber-50/10' 
              : 'border-slate-200'
          }`}
        >
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider group-hover:text-amber-600 transition">Urgent Renewals</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-display font-bold text-amber-600">{urgentRenewals.length}</span>
              <span className="text-xs font-medium text-slate-500">require action</span>
            </div>
            <p className="text-xs text-slate-500">Within 30/60 days</p>
          </div>
          <div className={`p-3 rounded-xl transition ${activeKpiDetail === 'renewals' ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-600 group-hover:bg-amber-100'}`}>
            <AlertTriangle className="h-5 w-5" />
          </div>
        </button>

        {/* KPI 3: Payments Next 30 Days */}
        <button
          onClick={() => setActiveKpiDetail(activeKpiDetail === 'payments' ? null : 'payments')}
          className={`group text-left w-full bg-white p-5 rounded-xl border transition-all duration-200 shadow-sm flex items-start justify-between cursor-pointer hover:border-emerald-400 hover:shadow-md transform hover:-translate-y-0.5 focus:outline-none ${
            activeKpiDetail === 'payments' 
              ? 'border-emerald-500 ring-2 ring-emerald-100 bg-emerald-50/10' 
              : 'border-slate-200'
          }`}
        >
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider group-hover:text-emerald-600 transition">Payments Next 30 Days</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-display font-bold text-slate-900">
                {formatMultiCurrencySum(payments30)}
              </span>
              <span className="text-xs font-medium text-slate-500">{payments30.length} due</span>
            </div>
            <p className="text-xs text-slate-500">Scheduled outlays</p>
          </div>
          <div className={`p-3 rounded-xl transition ${activeKpiDetail === 'payments' ? 'bg-emerald-500 text-white' : 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100'}`}>
            <Coins className="h-5 w-5" />
          </div>
        </button>

        {/* KPI 4: High Legal Risk */}
        <button
          onClick={() => setActiveKpiDetail(activeKpiDetail === 'risks' ? null : 'risks')}
          className={`group text-left w-full bg-white p-5 rounded-xl border transition-all duration-200 shadow-sm flex items-start justify-between cursor-pointer hover:border-rose-400 hover:shadow-md transform hover:-translate-y-0.5 focus:outline-none ${
            activeKpiDetail === 'risks' 
              ? 'border-rose-500 ring-2 ring-rose-100 bg-rose-50/10' 
              : 'border-slate-200'
          }`}
        >
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider group-hover:text-rose-600 transition">High Risk Contracts</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-display font-bold text-rose-600">{highRiskContracts.length}</span>
              <span className="text-xs font-medium text-slate-500">flagged</span>
            </div>
            <p className="text-xs text-slate-500">Legal score ≤ 2★</p>
          </div>
          <div className={`p-3 rounded-xl transition ${activeKpiDetail === 'risks' ? 'bg-rose-500 text-white' : 'bg-rose-50 text-rose-600 group-hover:bg-rose-100'}`}>
            <ShieldCheck className="h-5 w-5" />
          </div>
        </button>
      </motion.div>

      {/* KPI Details Display Panel */}
      <AnimatePresence mode="wait">
        {activeKpiDetail && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
          >
            {/* Panel Header */}
            <div className={`px-6 py-4 border-b border-slate-100 flex items-center justify-between ${
              activeKpiDetail === 'portfolio' ? 'bg-blue-50/30' :
              activeKpiDetail === 'renewals' ? 'bg-amber-50/20' :
              activeKpiDetail === 'payments' ? 'bg-emerald-50/20' : 'bg-rose-50/20'
            }`}>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  {activeKpiDetail === 'portfolio' && <FileText className="h-4 w-4 text-blue-600" />}
                  {activeKpiDetail === 'renewals' && <AlertTriangle className="h-4 w-4 text-amber-600" />}
                  {activeKpiDetail === 'payments' && <Coins className="h-4 w-4 text-emerald-600" />}
                  {activeKpiDetail === 'risks' && <ShieldCheck className="h-4 w-4 text-rose-600" />}
                  <h3 className="font-display font-bold text-slate-900 text-base">
                    {activeKpiDetail === 'portfolio' && 'Active Portfolio Directory'}
                    {activeKpiDetail === 'renewals' && 'Urgent Renewals Audit'}
                    {activeKpiDetail === 'payments' && 'Scheduled 30-Day Outlays'}
                    {activeKpiDetail === 'risks' && 'High Legal Risk Checklist'}
                  </h3>
                </div>
                <p className="text-xs text-slate-500">
                  {activeKpiDetail === 'portfolio' && 'Overview of active agreements and license keys registered within ContractOS AI.'}
                  {activeKpiDetail === 'renewals' && 'Contracts requiring intervention, notices, or operational renegotiations.'}
                  {activeKpiDetail === 'payments' && 'Complete breakdown of pending and paid payment obligations due in the next 30 days.'}
                  {activeKpiDetail === 'risks' && 'Agreements with critical compliance warnings (<= 2★) that require review.'}
                </p>
              </div>
              <button
                onClick={() => setActiveKpiDetail(null)}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition"
                title="Close Panel"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Panel Content */}
            <div className="p-6 max-h-[380px] overflow-y-auto">
              {/* PORTFOLIO DETAIL */}
              {activeKpiDetail === 'portfolio' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                        <th className="pb-3 pl-2">Contract Title</th>
                        <th className="pb-3">Counterparty</th>
                        <th className="pb-3">Value</th>
                        <th className="pb-3">Rating</th>
                        <th className="pb-3 text-right pr-2">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activeContracts.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-50/50 transition">
                          <td className="py-3 pl-2 font-semibold text-slate-900">
                            <div className="flex flex-col">
                              <span>{c.title}</span>
                              <span className="text-[10px] text-slate-400 font-normal">{c.contractType}</span>
                            </div>
                          </td>
                          <td className="py-3 text-slate-600">{c.counterparty}</td>
                          <td className="py-3 font-mono text-slate-700 font-medium">
                            {formatCurrency(c.value, c.currency)}
                          </td>
                          <td className="py-3">
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-bold text-[10px] border border-amber-200/50">
                              {c.legalRating}★
                            </span>
                          </td>
                          <td className="py-3 text-right pr-2">
                            <button
                              onClick={() => onSelectContract(c)}
                              className="text-blue-600 hover:text-blue-800 font-bold inline-flex items-center gap-1 hover:underline cursor-pointer"
                            >
                              <span>View</span>
                              <ChevronRight className="h-3 w-3" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* RENEWALS DETAIL */}
              {activeKpiDetail === 'renewals' && (
                urgentRenewals.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-6">No urgent contract renewals or upcoming notice deadlines.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                          <th className="pb-3 pl-2">Contract Title</th>
                          <th className="pb-3">Notice Window</th>
                          <th className="pb-3">Expiry Date</th>
                          <th className="pb-3">Days Left</th>
                          <th className="pb-3 text-right pr-2">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {urgentRenewals.map((c) => {
                          const daysLeft = getDaysRemaining(c.expiryDate);
                          return (
                            <tr key={c.id} className="hover:bg-slate-50/50 transition">
                              <td className="py-3 pl-2 font-semibold text-slate-900">
                                <div className="flex flex-col">
                                  <span>{c.title}</span>
                                  <span className="text-[10px] text-slate-400 font-normal">{c.counterparty}</span>
                                </div>
                              </td>
                              <td className="py-3 text-slate-600">{c.noticePeriodDays} days notice</td>
                              <td className="py-3 font-mono text-slate-700">{c.expiryDate}</td>
                              <td className="py-3">
                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                                  daysLeft <= 30 ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                                }`}>
                                  {daysLeft} days remaining
                                </span>
                              </td>
                              <td className="py-3 text-right pr-2">
                                <button
                                  onClick={() => onSelectContract(c)}
                                  className="text-blue-600 hover:text-blue-800 font-bold inline-flex items-center gap-1 hover:underline cursor-pointer"
                                >
                                  <span>Inspect</span>
                                  <ChevronRight className="h-3 w-3" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )
              )}

              {/* PAYMENTS DETAIL */}
              {activeKpiDetail === 'payments' && (
                payments30.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-6">No scheduled payment outlays due in the next 30 days.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                          <th className="pb-3 pl-2">Due Date</th>
                          <th className="pb-3">Obligation Description</th>
                          <th className="pb-3">Agreement Context</th>
                          <th className="pb-3">Amount</th>
                          <th className="pb-3">Status</th>
                          <th className="pb-3 text-right pr-2">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {payments30.map((p, idx) => {
                          const parentContract = contracts.find(c => c.id === p.contractId);
                          return (
                            <tr key={idx} className="hover:bg-slate-50/50 transition">
                              <td className="py-3 pl-2 font-mono text-slate-600 whitespace-nowrap">{p.dueDate}</td>
                              <td className="py-3 font-semibold text-slate-900 max-w-[180px] truncate">{p.description}</td>
                              <td className="py-3 text-slate-500">
                                <div className="flex flex-col max-w-[150px] truncate">
                                  <span>{p.contractTitle}</span>
                                  <span className="text-[10px] text-slate-400">{p.counterparty}</span>
                                </div>
                              </td>
                              <td className="py-3 font-mono text-slate-900 font-bold">
                                {formatCurrency(p.amount, p.currency)}
                              </td>
                              <td className="py-3">
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-bold text-[10px] ${
                                  p.status === 'Paid' 
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/50' 
                                    : 'bg-amber-50 text-amber-700 border border-amber-200/50 animate-pulse'
                                }`}>
                                  {p.status}
                                </span>
                              </td>
                              <td className="py-3 text-right pr-2">
                                {parentContract && (
                                  <button
                                    onClick={() => onSelectContract(parentContract)}
                                    className="text-blue-600 hover:text-blue-800 font-bold inline-flex items-center gap-1 hover:underline cursor-pointer"
                                  >
                                    <span>View</span>
                                    <ChevronRight className="h-3 w-3" />
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )
              )}

              {/* RISKS DETAIL */}
              {activeKpiDetail === 'risks' && (
                highRiskContracts.length === 0 ? (
                  <p className="text-sm text-emerald-600 text-center py-6 font-semibold flex items-center justify-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500 animate-bounce" />
                    All active contracts maintain healthy risk scores!
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                          <th className="pb-3 pl-2">Contract Title</th>
                          <th className="pb-3">Counterparty</th>
                          <th className="pb-3">Risk Rating</th>
                          <th className="pb-3">Executive Summary</th>
                          <th className="pb-3 text-right pr-2">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {highRiskContracts.map((c) => (
                          <tr key={c.id} className="hover:bg-slate-50/50 transition">
                            <td className="py-3 pl-2 font-semibold text-rose-900">
                              <div className="flex flex-col">
                                <span>{c.title}</span>
                                <span className="text-[10px] text-slate-400 font-normal">{c.contractType}</span>
                              </div>
                            </td>
                            <td className="py-3 text-slate-600">{c.counterparty}</td>
                            <td className="py-3">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 font-bold text-[10px] border border-rose-200">
                                {c.legalRating}★ Critical Risk
                              </span>
                            </td>
                            <td className="py-3 text-slate-500 max-w-[220px] truncate" title={c.summary}>
                              {c.summary}
                            </td>
                            <td className="py-3 text-right pr-2">
                              <button
                                onClick={() => onSelectContract(c)}
                                className="text-blue-600 hover:text-blue-800 font-bold inline-flex items-center gap-1 hover:underline cursor-pointer"
                              >
                                <span>Mitigate</span>
                                <ChevronRight className="h-3 w-3" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contract Status Registry Tabs: Active vs Inactive */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-slate-900 text-lg flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600 animate-pulse" />
              Contract Status Registry
            </h2>
            <p className="text-xs text-slate-500">Perform lifecycle management: audit active agreements or renew/terminate inactive files.</p>
          </div>
          
          {/* Tabs switch */}
          <div className="flex bg-slate-200 p-1 rounded-lg shrink-0">
            <button
              onClick={() => {
                setDashboardTab('active');
                setRenewConfirmId(null);
                setTerminateConfirmId(null);
              }}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                dashboardTab === 'active' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Play className="h-3.5 w-3.5 fill-current shrink-0" />
              <span>Active ({activeContracts.length})</span>
            </button>
            <button
              onClick={() => {
                setDashboardTab('inactive');
                setRenewConfirmId(null);
                setTerminateConfirmId(null);
              }}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                dashboardTab === 'inactive' 
                  ? 'bg-white text-rose-600 shadow-sm' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Pause className="h-3.5 w-3.5 fill-current shrink-0" />
              <span>Inactive ({inactiveContracts.length})</span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {dashboardTab === 'active' ? (
            activeContracts.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm space-y-2">
                <FileText className="h-10 w-10 mx-auto text-slate-300" />
                <p>No active contracts found in the workspace.</p>
                <p className="text-xs text-slate-500">Go to Audit Center to upload and parse contracts.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeContracts.map((c) => {
                  const daysLeft = getDaysRemaining(c.expiryDate);
                  return (
                    <div 
                      key={c.id} 
                      className="border border-slate-200 hover:border-blue-300 bg-white rounded-xl p-4 transition duration-150 flex flex-col justify-between hover:shadow-sm cursor-pointer group"
                      onClick={() => onSelectContract(c)}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full uppercase">
                            {c.contractType}
                          </span>
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                            Active
                          </span>
                        </div>
                        <div>
                          <h3 className="font-bold text-sm text-slate-950 group-hover:text-blue-600 transition truncate">{c.title}</h3>
                          <p className="text-xs text-slate-500 truncate mt-0.5">Counterparty: <span className="font-medium text-slate-700">{c.counterparty}</span></p>
                        </div>
                      </div>

                      <div className="pt-3 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                        <div>
                          <span className="block text-[10px] text-slate-400">EXPIRY DATE</span>
                          <span className="font-semibold font-mono text-slate-700 text-[10px]">{c.expiryDate}</span>
                        </div>
                        <div className="text-right">
                          <span className="block text-[10px] text-slate-400">REMAINING</span>
                          <span className={`font-bold text-[10px] ${daysLeft <= 30 ? 'text-rose-600' : daysLeft <= 90 ? 'text-amber-600' : 'text-slate-700'}`}>
                            {daysLeft === Infinity ? 'Perpetual' : `${daysLeft} days`}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            inactiveContracts.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm space-y-2">
                <FileClock className="h-10 w-10 mx-auto text-slate-300 animate-pulse" />
                <p className="font-semibold text-slate-600">No inactive contracts in your repository.</p>
                <p className="text-xs text-slate-400">When contracts terminate, expire, or are marked inactive, they'll display here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {inactiveContracts.map((c) => {
                  return (
                    <div 
                      key={c.id} 
                      className="border border-slate-200 bg-slate-50/50 rounded-xl p-4 flex flex-col justify-between relative overflow-hidden"
                    >
                      {/* Interactive Confirmation Overlay for RENEW */}
                      {renewConfirmId === c.id && (
                        <div className="absolute inset-0 bg-white/95 backdrop-blur-[1px] z-10 p-4 flex flex-col items-center justify-center text-center">
                          <AlertCircle className="h-6 w-6 text-blue-600 mb-1 animate-bounce" />
                          <h4 className="text-xs font-bold text-slate-900">Are you sure?</h4>
                          <p className="text-[10px] text-slate-500 mt-0.5">Move "{c.title}" to active status?</p>
                          <div className="flex gap-2 mt-3">
                            <button
                              onClick={() => {
                                onRenewContract?.(c.id);
                                setRenewConfirmId(null);
                              }}
                              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] rounded transition cursor-pointer"
                            >
                              Yes, Renew
                            </button>
                            <button
                              onClick={() => setRenewConfirmId(null)}
                              className="px-3 py-1 bg-slate-200 text-slate-700 font-bold text-[10px] rounded transition cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Interactive Confirmation Overlay for TERMINATE */}
                      {terminateConfirmId === c.id && (
                        <div className="absolute inset-0 bg-white/95 backdrop-blur-[1px] z-10 p-4 flex flex-col items-center justify-center text-center">
                          <AlertTriangle className="h-6 w-6 text-rose-500 mb-1 animate-pulse" />
                          <h4 className="text-xs font-bold text-slate-900">Are you sure?</h4>
                          <p className="text-[10px] text-slate-500 mt-0.5">This will permanently delete "{c.title}"</p>
                          <div className="flex gap-2 mt-3">
                            <button
                              onClick={() => {
                                onDeleteContract?.(c.id);
                                setTerminateConfirmId(null);
                              }}
                              className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] rounded transition cursor-pointer"
                            >
                              Yes, Terminate
                            </button>
                            <button
                              onClick={() => setTerminateConfirmId(null)}
                              className="px-3 py-1 bg-slate-200 text-slate-700 font-bold text-[10px] rounded transition cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full uppercase">
                            {c.contractType}
                          </span>
                          <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-rose-500 rounded-full"></span>
                            Inactive
                          </span>
                        </div>
                        <div>
                          <h3 className="font-bold text-sm text-slate-700 line-clamp-1">{c.title}</h3>
                          <p className="text-xs text-slate-500 truncate mt-0.5">Counterparty: <span className="font-medium text-slate-600">{c.counterparty}</span></p>
                        </div>
                      </div>

                      <div className="pt-3 mt-4 border-t border-slate-100 flex flex-col gap-3">
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <div>
                            <span className="block text-[9px] text-slate-400">EXPIRY DATE</span>
                            <span className="font-medium font-mono text-slate-600 text-[9px]">{c.expiryDate}</span>
                          </div>
                          <div className="text-right">
                            <span className="block text-[9px] text-slate-400">STATUS</span>
                            <span className="font-bold text-rose-500 uppercase">Suspended</span>
                          </div>
                        </div>

                        {/* Action buttons: one to renew and one to terminate */}
                        <div className="flex gap-2 pt-1">
                          <button
                            onClick={() => {
                              setRenewConfirmId(c.id);
                              setTerminateConfirmId(null);
                            }}
                            className="flex-1 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[10px] rounded-lg transition flex items-center justify-center gap-1 cursor-pointer border border-blue-100/50"
                          >
                            <RotateCw className="h-3 w-3 shrink-0" />
                            <span>Renew</span>
                          </button>
                          <button
                            onClick={() => {
                              setTerminateConfirmId(c.id);
                              setRenewConfirmId(null);
                            }}
                            className="flex-1 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[10px] rounded-lg transition flex items-center justify-center gap-1 cursor-pointer border border-rose-100/50"
                          >
                            <Trash2 className="h-3.5 w-3.5 shrink-0" />
                            <span>Terminate</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Alerts & Timelines */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section: Actionable Renewal Alerts */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-amber-500" />
                <h2 className="font-display font-semibold text-slate-900">Renewals Requiring Action</h2>
              </div>
              <button 
                onClick={() => onNavigate('contracts')} 
                className="text-xs font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                View Portfolio <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            {urgentRenewals.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-sm">
                No contracts require renewal action in the next 60 days.
              </div>
            ) : (
              <div className="space-y-3">
                {urgentRenewals.map((contract) => {
                  const daysToExpiry = getDaysRemaining(contract.expiryDate);
                  const daysToNotice = daysToExpiry - contract.noticePeriodDays;
                  const isOverdue = daysToNotice < 0;

                  return (
                    <div 
                      key={contract.id} 
                      className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition hover:bg-slate-50/50 cursor-pointer ${
                        isOverdue 
                          ? 'bg-rose-50/20 border-rose-100' 
                          : 'bg-amber-50/10 border-amber-100'
                      }`}
                      onClick={() => onSelectContract(contract)}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-slate-900">{contract.title}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                            contract.contractType === 'NDA' ? 'bg-blue-50 text-blue-600' :
                            contract.contractType === 'Lease' ? 'bg-cyan-50 text-cyan-600' :
                            'bg-violet-50 text-violet-600'
                          }`}>
                            {contract.contractType}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">Counterparty: <span className="font-medium text-slate-700">{contract.counterparty}</span></p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 font-mono">
                          <span>Expiry: <strong className="text-slate-700">{contract.expiryDate}</strong></span>
                          <span>•</span>
                          <span>Notice: <strong className="text-slate-700">{contract.noticePeriodDays} days</strong></span>
                        </div>
                      </div>

                      <div className="flex flex-col items-start sm:items-end justify-center min-w-[120px]">
                        {isOverdue ? (
                          <>
                            <span className="text-xs font-bold text-rose-600 flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" /> Notice Overlooked
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono mt-0.5">
                              Missed by {Math.abs(daysToNotice)} days
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="text-xs font-bold text-amber-600 flex items-center gap-1">
                              <Clock className="h-3 w-3" /> Notice Due
                            </span>
                            <span className="text-xs font-semibold text-slate-900 font-mono mt-0.5">
                              In {daysToNotice} days
                            </span>
                          </>
                        )}
                        <span className="text-[10px] text-slate-400 mt-1">
                          Expiry in {daysToExpiry} days
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Timeframe breakdown indicator */}
            <div className="grid grid-cols-3 gap-3 pt-2 text-center text-xs border-t border-slate-200">
              <div className="p-2 bg-slate-50 rounded-lg">
                <span className="block font-bold text-slate-900 font-mono">{renewals30.length}</span>
                <span className="text-[10px] text-slate-500">Next 30 Days</span>
              </div>
              <div className="p-2 bg-slate-50 rounded-lg">
                <span className="block font-bold text-slate-900 font-mono">{renewals60.length}</span>
                <span className="text-[10px] text-slate-500">31 - 60 Days</span>
              </div>
              <div className="p-2 bg-slate-50 rounded-lg">
                <span className="block font-bold text-slate-900 font-mono">{renewals90.length}</span>
                <span className="text-[10px] text-slate-500">61 - 90 Days</span>
              </div>
            </div>
          </div>

          {/* Section: Non-Payment Obligations (SLAs, Insurance, Milestones) */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-5 w-5 text-blue-500" />
                <h2 className="font-display font-semibold text-slate-900">Upcoming Non-Financial Obligations</h2>
              </div>
              <button 
                onClick={() => onNavigate('obligations')} 
                className="text-xs font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                Track All ({allObligations.length}) <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            {urgentObligations.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-sm">
                No pending compliance obligations due in the next 30 days.
              </div>
            ) : (
              <div className="space-y-3">
                {urgentObligations.slice(0, 3).map((ob, idx) => {
                  const days = getDaysRemaining(ob.dueDate);
                  return (
                    <div 
                      key={idx} 
                      className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-start justify-between gap-3 text-sm hover:bg-slate-100/50 transition cursor-pointer"
                      onClick={() => {
                        const target = contracts.find(c => c.id === ob.contractId);
                        if (target) onSelectContract(target);
                      }}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-900 line-clamp-1">{ob.description}</span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${
                            ob.category === 'Insurance' ? 'bg-orange-50 text-orange-600' :
                            ob.category === 'Compliance' ? 'bg-red-50 text-red-600' :
                            ob.category === 'Reporting' ? 'bg-blue-50 text-blue-600' :
                            'bg-slate-100 text-slate-600'
                          }`}>
                            {ob.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          Contract: <span className="font-medium text-slate-700">{ob.contractTitle}</span> • Owner: <span className="text-slate-700 font-medium">{ob.owner}</span>
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="block font-mono text-xs font-bold text-slate-800">{ob.dueDate}</span>
                        <span className="text-[10px] font-semibold text-blue-600">
                          In {days} days
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Payments due & Portfolio Health */}
        <div className="space-y-6">
          
          {/* Section: Upcoming Payments */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2">
                <Coins className="h-5 w-5 text-emerald-500" />
                <h2 className="font-display font-semibold text-slate-900">Upcoming Payments</h2>
              </div>
              <button 
                onClick={() => onNavigate('payments')} 
                className="text-xs font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                Cash Flow <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-200 pb-2">
                <span>Timeframe</span>
                <span>Payments Pending</span>
                <span className="text-right">Total Outlay</span>
              </div>
              
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-xs font-medium text-slate-700">Next 7 days</span>
                <span className="text-xs font-mono font-bold text-slate-900 bg-slate-50 px-2 py-0.5 rounded">
                  {payments7.length}
                </span>
                <span className="text-sm font-semibold text-slate-900 text-right">
                  {formatMultiCurrencySum(payments7)}
                </span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-xs font-medium text-slate-700">Next 15 days</span>
                <span className="text-xs font-mono font-bold text-slate-900 bg-slate-50 px-2 py-0.5 rounded">
                  {payments15.length}
                </span>
                <span className="text-sm font-semibold text-slate-900 text-right">
                  {formatMultiCurrencySum(payments15)}
                </span>
              </div>

              <div className="flex items-center justify-between py-1.5">
                <span className="text-xs font-medium text-slate-700">Next 30 days</span>
                <span className="text-xs font-mono font-bold text-slate-900 bg-slate-50 px-2 py-0.5 rounded">
                  {payments30.length}
                </span>
                <span className="text-sm font-semibold text-slate-900 text-right">
                  {formatMultiCurrencySum(payments30)}
                </span>
              </div>
            </div>

            {payments30.length > 0 && (
              <div className="pt-3 border-t border-slate-200 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Immediate Due</span>
                {payments30.slice(0, 2).map((pay, pIdx) => (
                  <div key={pIdx} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs hover:bg-slate-100/50 transition">
                     <div className="space-y-0.5 pr-2">
                      <span className="font-semibold text-slate-800 line-clamp-1">{pay.description}</span>
                      <span className="text-[10px] text-slate-500 font-medium truncate block">{pay.counterparty}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-bold text-emerald-600">{formatCurrency(pay.amount, pay.currency)}</span>
                      <span className="block text-[9px] text-slate-500 font-mono">{pay.dueDate}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section: Legal Risk Health Audit */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-rose-500" />
                <h2 className="font-display font-semibold text-slate-900">Legal Risk Audit Summary</h2>
              </div>
              <button 
                onClick={() => onNavigate('risks')} 
                className="text-xs font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                Analyze Risks <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="text-center space-y-1">
                <span className="block text-3xl font-display font-bold text-slate-900">{avgRating}</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Avg Quality</span>
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star 
                      key={i} 
                      className={`h-4 w-4 ${i < Math.round(Number(avgRating)) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} 
                    />
                  ))}
                </div>
                <p className="text-xs text-slate-500">
                  Rating of portfolio compliance and balance. 5.0 is risk-free, 1.0 is extremely dangerous.
                </p>
              </div>
            </div>

            {/* Risk Breakdown Counts */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Critical / High Severity Risks</span>
                <span className="font-mono font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                  {contracts.flatMap(c => c.risks.filter(r => r.severity === 'High')).length}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Medium Severity Risks</span>
                <span className="font-mono font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                  {contracts.flatMap(c => c.risks.filter(r => r.severity === 'Medium')).length}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Low Severity Risks</span>
                <span className="font-mono font-bold text-slate-600 bg-slate-50 px-2 py-0.5 rounded">
                  {contracts.flatMap(c => c.risks.filter(r => r.severity === 'Low')).length}
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
