import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Coins, 
  Calendar, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Filter, 
  FileText,
  TrendingDown,
  ChevronRight
} from 'lucide-react';
import { Contract, PaymentObligation } from '../types';
import { formatCurrency, formatMultiCurrencySum } from '../utils';

interface PaymentsTrackerProps {
  contracts: Contract[];
  onTogglePaymentStatus: (contractId: string, dueDate: string, description: string) => void;
  onSelectContract: (contract: Contract) => void;
}

export default function PaymentsTracker({ contracts, onTogglePaymentStatus, onSelectContract }: PaymentsTrackerProps) {
  const [timeFilter, setTimeFilter] = useState<'7' | '15' | '30' | 'All'>('30');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Paid'>('Pending');

  // Today is fixed to 2026-07-16
  const TODAY = new Date('2026-07-16');

  const getDaysRemaining = (dateStr: string) => {
    const date = new Date(dateStr);
    const diffTime = date.getTime() - TODAY.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Flatten payments with source contract information
  const allPayments = contracts.flatMap(c => 
    c.payments.map(p => ({
      ...p,
      contractId: c.id,
      contractTitle: c.title,
      counterparty: c.counterparty,
      fullContract: c,
      currency: c.currency
    }))
  );

  // Filter payments
  const filteredPayments = allPayments.filter(p => {
    const daysLeft = getDaysRemaining(p.dueDate);
    
    // Time filter
    let matchesTime = true;
    if (timeFilter === '7') matchesTime = daysLeft >= -30 && daysLeft <= 7;
    else if (timeFilter === '15') matchesTime = daysLeft >= -30 && daysLeft <= 15;
    else if (timeFilter === '30') matchesTime = daysLeft >= -30 && daysLeft <= 30;

    // Status filter
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;

    return matchesTime && matchesStatus;
  }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  // Metrics calculations
  const pendingTotal = allPayments
    .filter(p => p.status === 'Pending')
    .reduce((sum, p) => sum + p.amount, 0);

  const paidTotal = allPayments
    .filter(p => p.status === 'Paid')
    .reduce((sum, p) => sum + p.amount, 0);

  const overduePayments = allPayments.filter(p => {
    const days = getDaysRemaining(p.dueDate);
    return p.status === 'Pending' && days < 0;
  });

  // Projection values for visual bar chart
  const months = ['Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026'];
  const monthSums = months.map(m => {
    const filterYearMonth = m === 'Jul 2026' ? '2026-07' :
                            m === 'Aug 2026' ? '2026-08' :
                            m === 'Sep 2026' ? '2026-09' : '2026-10';
    
    return allPayments
      .filter(p => p.dueDate.startsWith(filterYearMonth))
      .reduce((sum, p) => sum + p.amount, 0);
  });

  const maxMonthSum = Math.max(...monthSums, 1000);

  // Determine a primary currency for the chart max-scale label
  const activeCurrencies = Array.from(new Set(allPayments.map(p => p.currency && p.currency.toUpperCase() !== 'NONE' ? p.currency : 'INR')));
  const primaryCurrency = activeCurrencies.length === 1 ? activeCurrencies[0] : 'USD';

  return (
    <div className="space-y-6">
      {/* Cash Flow Summary & Mini-chart banner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Statistics Widgets */}
        <div className="space-y-4 lg:col-span-1">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-display font-semibold text-slate-900 text-sm border-b border-slate-200 pb-3">
              Payment Outlays Summary
            </h3>

            <div className="space-y-3.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Total Pending Outlay</span>
                <span className="font-mono font-bold text-slate-800 text-sm">
                  {formatMultiCurrencySum(allPayments.filter(p => p.status === 'Pending'))}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Total Settled Outlay</span>
                <span className="font-mono font-medium text-slate-500 text-sm">
                  {formatMultiCurrencySum(allPayments.filter(p => p.status === 'Paid'))}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs pt-2 border-t border-slate-200">
                <span className="text-slate-500 font-semibold">Overdue Accounts</span>
                <span className={`font-mono font-bold px-2 py-0.5 rounded text-xs ${
                  overduePayments.length > 0 ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-600'
                }`}>
                  {overduePayments.length} overdue
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Cash Projection Bar Visualizer (Using standard Tailwind for precise visuals) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-display font-semibold text-slate-900 text-sm">
              Upcoming Cash Flow Commitments (Monthly Projection)
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">Max scale: {formatCurrency(maxMonthSum, primaryCurrency)}</span>
          </div>

          <div className="flex justify-around items-end h-28 pt-4">
            {months.map((m, idx) => {
              const filterYearMonth = m === 'Jul 2026' ? '2026-07' :
                                      m === 'Aug 2026' ? '2026-08' :
                                      m === 'Sep 2026' ? '2026-09' : '2026-10';
              const monthPayments = allPayments.filter(p => p.dueDate.startsWith(filterYearMonth));
              const amount = monthSums[idx];
              const pct = (amount / maxMonthSum) * 100;

              return (
                <div key={idx} className="flex flex-col items-center gap-2 group w-1/5">
                  <div className="w-full bg-slate-50 rounded-lg h-20 flex items-end relative overflow-hidden">
                    <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: `${pct}%` }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                      className="w-full bg-blue-500 rounded-b-lg hover:bg-blue-600 transition"
                    />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-slate-900/80 transition rounded-lg text-[9px] text-white font-mono font-bold px-1 text-center">
                      {formatMultiCurrencySum(monthPayments)}
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-600">{m}</span>
                  <span className="text-[9px] font-mono text-slate-400 text-center">{formatMultiCurrencySum(monthPayments)}</span>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Main List Section */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        
        {/* Controls Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2">
            <Coins className="h-5 w-5 text-emerald-500" />
            <h2 className="font-display font-semibold text-slate-900">Scheduled Invoices & Installments</h2>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-lg">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pr-1">Days:</span>
              {(['7', '15', '30', 'All'] as const).map(d => (
                <button
                  key={d}
                  onClick={() => setTimeFilter(d)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
                    timeFilter === d 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {d === 'All' ? 'All' : `≤${d}`}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-lg">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pr-1">Status:</span>
              {(['All', 'Pending', 'Paid'] as const).map(s => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
                    statusFilter === s 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Payments List Output */}
        {filteredPayments.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            No payments match your current filter selections.
          </div>
        ) : (
          <div className="divide-y divide-slate-150">
            {filteredPayments.map((p, pIdx) => {
              const daysLeft = getDaysRemaining(p.dueDate);
              const isOverdue = daysLeft < 0 && p.status === 'Pending';
              
              return (
                <div key={pIdx} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 first:pt-0 last:pb-0">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{p.description}</span>
                      <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full ${
                        p.status === 'Paid' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                        isOverdue ? 'bg-rose-50 text-rose-600 border border-rose-100 animate-pulse' :
                        'bg-amber-50 text-amber-600 border border-amber-100'
                      }`}>
                        {p.status === 'Paid' ? 'Paid' : isOverdue ? 'Overdue' : 'Pending'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500">
                      Contract: 
                      <button 
                        onClick={() => onSelectContract(p.fullContract)}
                        className="font-semibold text-blue-600 hover:text-blue-800 pl-1 inline-flex items-center gap-0.5 hover:underline"
                      >
                        {p.contractTitle} <ChevronRight className="h-3 w-3" />
                      </button> 
                      • Counterparty: <strong className="text-slate-700 font-medium">{p.counterparty}</strong>
                    </p>

                    <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Due Date: <strong className="text-slate-700">{p.dueDate}</strong></span>
                      <span>•</span>
                      {p.status === 'Pending' ? (
                        <span className={isOverdue ? 'text-rose-600 font-bold' : 'text-slate-500'}>
                          {isOverdue ? `Overdue by ${Math.abs(daysLeft)} days` : `Due in ${daysLeft} days`}
                        </span>
                      ) : (
                        <span className="text-emerald-600 font-medium">Settled</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 self-start sm:self-center">
                    <div className="text-right pr-2">
                      <span className="font-mono font-bold text-base text-slate-900 block">{formatCurrency(p.amount, p.currency)}</span>
                    </div>

                    <button
                      onClick={() => onTogglePaymentStatus(p.contractId, p.dueDate, p.description)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border cursor-pointer ${
                        p.status === 'Paid'
                          ? 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                          : 'bg-emerald-500 hover:bg-emerald-600 text-white border-transparent shadow-sm shadow-emerald-500/10'
                      }`}
                    >
                      {p.status === 'Paid' ? 'Mark Pending' : 'Mark Paid'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
