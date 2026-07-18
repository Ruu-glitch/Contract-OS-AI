import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  FileCheck2, 
  Calendar, 
  User, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Filter,
  ShieldAlert,
  ChevronRight,
  BookmarkCheck
} from 'lucide-react';
import { Contract, GeneralObligation } from '../types';

interface ObligationsTrackerProps {
  contracts: Contract[];
  onToggleObligationStatus: (contractId: string, dueDate: string, description: string) => void;
  onSelectContract: (contract: Contract) => void;
}

export default function ObligationsTracker({ contracts, onToggleObligationStatus, onSelectContract }: ObligationsTrackerProps) {
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'Insurance' | 'Compliance' | 'Reporting' | 'Milestone' | 'Other'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Completed'>('Pending');

  // Today is fixed to 2026-07-16
  const TODAY = new Date('2026-07-16');

  const getDaysRemaining = (dateStr: string) => {
    const date = new Date(dateStr);
    const diffTime = date.getTime() - TODAY.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Flatten obligations with source contract details
  const allObligations = contracts.flatMap(c => 
    c.obligations.map(o => ({
      ...o,
      contractId: c.id,
      contractTitle: c.title,
      counterparty: c.counterparty,
      fullContract: c
    }))
  );

  // Filter obligations
  const filteredObligations = allObligations.filter(o => {
    const matchesCategory = categoryFilter === 'All' || o.category === categoryFilter;
    const matchesStatus = statusFilter === 'All' || o.status === statusFilter;
    return matchesCategory && matchesStatus;
  }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  // Calculations
  const pendingCount = allObligations.filter(o => o.status === 'Pending').length;
  const completedCount = allObligations.filter(o => o.status === 'Completed').length;
  const overdueCount = allObligations.filter(o => {
    const days = getDaysRemaining(o.dueDate);
    return o.status === 'Pending' && days < 0;
  }).length;

  return (
    <div className="space-y-6">
      {/* Metrics Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-amber-50 text-amber-600 rounded-lg">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Unresolved Covenants</span>
            <span className="text-2xl font-display font-extrabold text-slate-900 font-mono">{pendingCount}</span>
            <span className="text-xs text-slate-400 block mt-0.5">Awaiting validation</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-lg">
            <CheckCircle className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Completed Tasks</span>
            <span className="text-2xl font-display font-extrabold text-slate-900 font-mono">{completedCount}</span>
            <span className="text-xs text-slate-400 block mt-0.5">Audits verified</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3.5 bg-rose-50 text-rose-600 rounded-lg">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Overdue Milestones</span>
            <span className="text-2xl font-display font-extrabold text-slate-900 font-mono">{overdueCount}</span>
            <span className="text-xs text-slate-400 block mt-0.5">Breaches identified</span>
          </div>
        </div>
      </div>

      {/* Main List panel */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        
        {/* Controls Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-blue-500" />
            <h2 className="font-display font-semibold text-slate-900">Compliance & Operational Tasks</h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Category Select */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <span className="text-xs font-semibold text-slate-600">Category:</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as any)}
                className="bg-transparent text-xs text-slate-800 font-medium focus:outline-none cursor-pointer"
              >
                <option value="All">All Categories</option>
                <option value="Insurance">Insurance</option>
                <option value="Compliance">Compliance</option>
                <option value="Reporting">Reporting</option>
                <option value="Milestone">Milestone</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Status Select */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
              <BookmarkCheck className="h-3.5 w-3.5 text-slate-400" />
              <span className="text-xs font-semibold text-slate-600">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="bg-transparent text-xs text-slate-800 font-medium focus:outline-none cursor-pointer"
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
        </div>

        {/* List representation */}
        {filteredObligations.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            No obligations found for the selected filter combination.
          </div>
        ) : (
          <div className="divide-y divide-slate-150">
            {filteredObligations.map((ob, idx) => {
              const daysLeft = getDaysRemaining(ob.dueDate);
              const isOverdue = daysLeft < 0 && ob.status === 'Pending';

              return (
                <div key={idx} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 first:pt-0 last:pb-0">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{ob.description}</span>
                      <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full ${
                        ob.status === 'Completed' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                        isOverdue ? 'bg-rose-50 text-rose-600 border border-rose-100' :
                        'bg-amber-50 text-amber-600 border border-amber-100'
                      }`}>
                        {ob.status === 'Completed' ? 'Completed' : isOverdue ? 'Overdue' : 'Pending'}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded font-medium bg-slate-100 text-slate-600 border border-slate-200/50">
                        {ob.category}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500">
                      Agreement: 
                      <button 
                        onClick={() => onSelectContract(ob.fullContract)}
                        className="font-semibold text-blue-600 hover:text-blue-800 pl-1 inline-flex items-center gap-0.5 hover:underline"
                      >
                        {ob.contractTitle} <ChevronRight className="h-3 w-3" />
                      </button> 
                      • Responsible Party: <strong className="text-slate-700 font-medium">{ob.owner}</strong>
                    </p>

                    <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Due Date: <strong className="text-slate-700">{ob.dueDate}</strong></span>
                      <span>•</span>
                      {ob.status === 'Pending' ? (
                        <span className={isOverdue ? 'text-rose-600 font-bold' : 'text-slate-500'}>
                          {isOverdue ? `Overdue by ${Math.abs(daysLeft)} days` : `Required in ${daysLeft} days`}
                        </span>
                      ) : (
                        <span className="text-emerald-600 font-semibold">Verified</span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => onToggleObligationStatus(ob.contractId, ob.dueDate, ob.description)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition border cursor-pointer shrink-0 self-start sm:self-center ${
                      ob.status === 'Completed'
                        ? 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                        : 'bg-blue-600 hover:bg-blue-700 text-white border-transparent shadow-sm'
                    }`}
                  >
                    {ob.status === 'Completed' ? 'Mark Pending' : 'Mark Completed'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
