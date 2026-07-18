import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Filter, 
  Calendar, 
  Banknote, 
  Star, 
  X, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  FileText,
  User,
  Info,
  ChevronRight,
  ArrowUpDown,
  Trash2
} from 'lucide-react';
import { Contract, ContractClause, ContractRisk, PaymentObligation, GeneralObligation } from '../types';
import { formatCurrency } from '../utils';

interface ContractsListProps {
  contracts: Contract[];
  selectedContract: Contract | null;
  onSelectContract: (contract: Contract | null) => void;
  onDeleteContract?: (id: string) => void;
}

export default function ContractsList({ contracts, selectedContract, onSelectContract, onDeleteContract }: ContractsListProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [ratingFilter, setRatingFilter] = useState('All');
  const [activeTab, setActiveTab] = useState<'overview' | 'clauses' | 'risks' | 'payments' | 'obligations'>('overview');
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    setIsConfirmingDelete(false);
  }, [selectedContract?.id]);

  // Filter logic
  const filteredContracts = contracts.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase()) || 
                          c.counterparty.toLowerCase().includes(search.toLowerCase()) ||
                          c.summary.toLowerCase().includes(search.toLowerCase());
    
    const matchesType = typeFilter === 'All' || c.contractType === typeFilter;
    const matchesRating = ratingFilter === 'All' || c.legalRating.toString() === ratingFilter;

    return matchesSearch && matchesType && matchesRating;
  });

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'text-emerald-500 bg-emerald-50 border-emerald-100';
    if (rating === 3) return 'text-amber-500 bg-amber-50 border-amber-100';
    return 'text-rose-500 bg-rose-50 border-rose-100';
  };

  const getStatusColor = (status: string) => {
    if (status === 'High Risk') return 'bg-rose-50 text-rose-700 border-rose-100';
    if (status === 'Medium Risk') return 'bg-amber-50 text-amber-700 border-amber-100';
    return 'bg-emerald-50 text-emerald-700 border-emerald-100';
  };

  const getDaysRemaining = (dateStr: string) => {
    if (dateStr === 'Perpetual') return Infinity;
    const TODAY = new Date('2026-07-16');
    const date = new Date(dateStr);
    const diffTime = date.getTime() - TODAY.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const uniqueTypes = Array.from(new Set(contracts.map(c => c.contractType)));

  return (
    <div className="space-y-6">
      {/* Filtering Section */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search contracts, counterparties, summaries..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-slate-50/50"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
            <Filter className="h-4 w-4 text-slate-400" />
            <span className="text-xs font-semibold text-slate-600">Type:</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-transparent text-xs text-slate-800 font-medium focus:outline-none cursor-pointer"
            >
              <option value="All">All Types</option>
              {uniqueTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
            <Star className="h-4 w-4 text-slate-400" />
            <span className="text-xs font-semibold text-slate-600">Rating:</span>
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="bg-transparent text-xs text-slate-800 font-medium focus:outline-none cursor-pointer"
            >
              <option value="All">All Ratings</option>
              <option value="5">5 Stars (Safe)</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars (Medium)</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star (Critical Risk)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid of Contracts */}
      {filteredContracts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 py-16 text-center">
          <FileText className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-slate-700 font-semibold text-sm">No Contracts Found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Try adjusting your search filters or upload a new agreement to start monitoring.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredContracts.map((contract) => {
            const daysLeft = getDaysRemaining(contract.expiryDate);
            const isExpiringSoon = daysLeft > 0 && daysLeft <= 90;
            const isExpired = daysLeft <= 0;

            return (
              <motion.div
                layout
                key={contract.id}
                onClick={() => {
                  onSelectContract(contract);
                  setActiveTab('overview');
                }}
                className="bg-white border border-slate-200 rounded-xl p-5 hover:border-blue-300 shadow-sm transition flex flex-col justify-between cursor-pointer group relative overflow-hidden"
              >
                {deleteConfirmId === contract.id && (
                  <div 
                    className="absolute inset-0 bg-white/95 backdrop-blur-[1px] rounded-xl z-20 flex flex-col items-center justify-center p-4 text-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <AlertTriangle className="h-7 w-7 text-rose-500 mb-2 animate-bounce" />
                    <h4 className="text-xs font-bold text-slate-900">Delete this agreement?</h4>
                    <p className="text-[10px] text-slate-500 mt-1 max-w-[180px]">
                      This action cannot be undone. All compliance schedules will be removed.
                    </p>
                    <div className="flex items-center gap-2 mt-4">
                      <button
                        onClick={() => {
                          onDeleteContract?.(contract.id);
                          setDeleteConfirmId(null);
                        }}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-bold text-[10px] rounded-lg shadow-sm transition cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(null)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px] rounded-lg transition cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2">
                    <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${
                      contract.contractType === 'NDA' ? 'bg-blue-50 text-blue-600' :
                      contract.contractType === 'Lease' ? 'bg-cyan-50 text-cyan-600' :
                      'bg-violet-50 text-violet-600'
                    }`}>
                      {contract.contractType}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className={`flex items-center gap-1 border px-2 py-0.5 rounded-lg text-xs font-semibold ${getRatingColor(contract.legalRating)}`}>
                        <span>{contract.legalRating}</span>
                        <Star className="h-3 w-3 fill-current" />
                      </div>
                      {onDeleteContract && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteConfirmId(contract.id);
                          }}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition duration-150 cursor-pointer"
                          title="Delete Contract"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Title & Counterparty */}
                  <div className="space-y-1">
                    <h3 className="font-display font-bold text-slate-900 group-hover:text-blue-600 transition line-clamp-1">
                      {contract.title}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <User className="h-3 w-3 text-slate-400" />
                      <span>{contract.counterparty}</span>
                    </div>
                  </div>

                  {/* Description Summary snippet */}
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {contract.summary}
                  </p>
                </div>

                {/* Footer details */}
                <div className="border-t border-slate-100 pt-4 mt-4 space-y-2 text-xs">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      Expires:
                    </span>
                    <span className={`font-medium font-mono ${
                      isExpired ? 'text-rose-600 font-bold' :
                      isExpiringSoon ? 'text-amber-600 font-bold' : 'text-slate-700'
                    }`}>
                      {contract.expiryDate === 'Perpetual' ? 'Perpetual' : `${contract.expiryDate} (${isExpired ? 'Expired' : `${daysLeft}d left`})`}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-slate-400">
                    <span className="flex items-center gap-1">
                      <Banknote className="h-3.5 w-3.5 text-slate-400" />
                      Value:
                    </span>
                    <span className="font-semibold text-slate-800 font-mono">
                      {contract.value > 0 ? formatCurrency(contract.value, contract.currency) : 'Non-Monetary'}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Contract Detail Modal / Side Drawer */}
      <AnimatePresence>
        {selectedContract && (
          <div className="fixed inset-0 z-50 flex justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => onSelectContract(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />

            {/* Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 180 }}
              className="relative w-full max-w-2xl h-full bg-white shadow-2xl flex flex-col z-10"
            >
              {/* Drawer Header */}
              <div className="p-6 border-b border-slate-200 flex items-start justify-between bg-slate-50/50">
                <div className="space-y-1.5 pr-8">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600 px-2.5 py-0.5 rounded-full">
                      {selectedContract.contractType}
                    </span>
                    <div className={`flex items-center gap-1 border px-2 py-0.5 rounded-lg text-xs font-semibold ${getRatingColor(selectedContract.legalRating)}`}>
                      <span>{selectedContract.legalRating} / 5</span>
                      <Star className="h-3 w-3 fill-current" />
                    </div>
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900 leading-tight">
                    {selectedContract.title}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Counterparty: <span className="font-semibold text-slate-800">{selectedContract.counterparty}</span>
                  </p>
                </div>
                <button
                  onClick={() => onSelectContract(null)}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Drawer Sub Navigation Tabs */}
              <div className="flex border-b border-slate-200 text-xs px-6 font-medium overflow-x-auto bg-white shrink-0">
                {(['overview', 'clauses', 'risks', 'payments', 'obligations'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`py-3.5 px-3 border-b-2 capitalize transition font-semibold shrink-0 ${
                      activeTab === tab
                        ? 'border-blue-600 text-blue-600 font-bold'
                        : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-200'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* 1. OVERVIEW TAB */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Executive Summary</h3>
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-sm text-slate-700 leading-relaxed">
                        {selectedContract.summary}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Effective Date</span>
                        <p className="text-sm font-semibold font-mono text-slate-800">{selectedContract.effectiveDate}</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Expiry Date</span>
                        <p className="text-sm font-semibold font-mono text-slate-800">{selectedContract.expiryDate}</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Renewal Notice Period</span>
                        <p className="text-sm font-semibold font-mono text-slate-800">{selectedContract.noticePeriodDays} Days</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Renewal Type</span>
                        <p className="text-sm font-semibold font-mono text-slate-800">{selectedContract.renewalType}</p>
                      </div>
                    </div>

                    <div className="p-4 bg-blue-50/20 border border-blue-100 rounded-xl flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Contract Value</span>
                        <p className="text-lg font-bold font-mono text-blue-700">
                          {selectedContract.value > 0 ? formatCurrency(selectedContract.value, selectedContract.currency) : 'Non-Monetary'}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">
                        {selectedContract.value > 0 ? 'Financial Covenants' : 'Service Covenant'}
                      </span>
                    </div>

                    {onDeleteContract && (
                      <div className="pt-4 border-t border-slate-200 flex justify-end">
                        {isConfirmingDelete ? (
                          <div className="bg-rose-50/50 border border-rose-100 rounded-xl p-4 w-full flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
                            <div className="flex items-center gap-2.5 text-left">
                              <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0" />
                              <div>
                                <span className="text-xs font-bold text-slate-900 block">Confirm Deletion?</span>
                                <span className="text-[10px] text-slate-500">This will permanently delete this contract and all tracked metrics.</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                onClick={() => {
                                  onDeleteContract(selectedContract.id);
                                  onSelectContract(null);
                                  setIsConfirmingDelete(false);
                                }}
                                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-bold text-xs rounded-lg shadow-sm transition cursor-pointer"
                              >
                                Yes, Delete
                              </button>
                              <button
                                onClick={() => setIsConfirmingDelete(false)}
                                className="px-3.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-lg transition cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setIsConfirmingDelete(true);
                            }}
                            className="text-xs text-rose-600 hover:text-rose-800 font-medium border border-rose-100 hover:bg-rose-50 px-4 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete Agreement
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 2. CLAUSES TAB */}
                {activeTab === 'clauses' && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Extracted Clauses ({selectedContract.clauses.length})</h3>
                    <div className="space-y-3">
                      {selectedContract.clauses.map((clause, idx) => (
                        <div key={idx} className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-800">{clause.title}</span>
                            <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border ${getStatusColor(clause.status)}`}>
                              {clause.status}
                            </span>
                          </div>
                          
                          <div className="p-3 bg-slate-50 rounded-lg text-xs font-mono text-slate-600 border-l-2 border-blue-500 whitespace-pre-wrap leading-relaxed">
                            {clause.text}
                          </div>

                          <div className="flex items-start gap-1.5 text-xs text-slate-500 bg-blue-50/10 p-2.5 rounded-lg border border-blue-50/30">
                            <Info className="h-3.5 w-3.5 text-blue-500 shrink-0 mt-0.5" />
                            <p><span className="font-semibold text-slate-700">Plain English Summary: </span>{clause.summary}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. RISKS TAB */}
                {activeTab === 'risks' && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Identified Compliance & Financial Risks ({selectedContract.risks.length})</h3>
                    {selectedContract.risks.length === 0 ? (
                      <div className="p-6 text-center text-slate-400 text-xs">No significant risks identified in this agreement. Standard legal standing.</div>
                    ) : (
                      <div className="space-y-4">
                        {selectedContract.risks.map((risk, rIdx) => (
                          <div key={rIdx} className="border border-rose-100 rounded-xl p-4 bg-rose-50/10 space-y-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <ShieldAlert className="h-4 w-4 text-rose-500" />
                                <span className="font-semibold text-sm text-slate-900">{risk.title}</span>
                              </div>
                              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                                risk.severity === 'High' ? 'bg-rose-100 text-rose-800' :
                                risk.severity === 'Medium' ? 'bg-amber-100 text-amber-800' :
                                'bg-slate-100 text-slate-700'
                              }`}>
                                {risk.severity} Severity
                              </span>
                            </div>

                            <p className="text-xs text-slate-600 leading-relaxed">
                              {risk.description}
                            </p>

                            <div className="text-xs font-medium text-slate-400">
                              Reference: <span className="font-mono text-slate-600">{risk.clauseReference}</span>
                            </div>

                            {/* Mitigation */}
                            <div className="bg-white border border-rose-100/50 p-3 rounded-lg text-xs space-y-1">
                              <span className="font-bold text-slate-800 block">Recommended Action / Mitigation:</span>
                              <p className="text-slate-600 leading-relaxed">{risk.mitigation}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 4. PAYMENTS TAB */}
                {activeTab === 'payments' && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Payment Schedules & Commitments ({selectedContract.payments.length})</h3>
                    {selectedContract.payments.length === 0 ? (
                      <div className="p-6 text-center text-slate-400 text-xs">No financial payment commitments explicitly declared.</div>
                    ) : (
                      <div className="space-y-2">
                        {selectedContract.payments.map((p, pIdx) => (
                          <div key={pIdx} className="p-3 border border-slate-200 rounded-xl flex items-center justify-between bg-white text-xs">
                            <div className="space-y-0.5">
                              <span className="font-bold text-slate-800">{p.description}</span>
                              <span className="block text-[10px] text-slate-500 font-mono">Due date: {p.dueDate}</span>
                            </div>
                            <div className="text-right space-y-1">
                              <span className="font-mono font-bold text-sm text-slate-900 block">{formatCurrency(p.amount, selectedContract.currency)}</span>
                              <span className={`inline-block text-[9px] font-bold uppercase px-1.5 py-0.2 rounded ${
                                p.status === 'Paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                              }`}>
                                {p.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 5. OBLIGATIONS TAB */}
                {activeTab === 'obligations' && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Key Compliance Obligations ({selectedContract.obligations.length})</h3>
                    {selectedContract.obligations.length === 0 ? (
                      <div className="p-6 text-center text-slate-400 text-xs">No additional non-financial covenants extracted.</div>
                    ) : (
                      <div className="space-y-2">
                        {selectedContract.obligations.map((ob, oIdx) => (
                          <div key={oIdx} className="p-3 border border-slate-200 rounded-xl bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-slate-800">{ob.description}</span>
                                <span className="text-[9px] px-1.5 py-0.2 rounded font-mono bg-blue-50 text-blue-600">
                                  {ob.category}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-500">
                                Responsibility: <span className="font-medium text-slate-700">{ob.owner}</span>
                              </div>
                            </div>
                            <div className="shrink-0 text-left sm:text-right">
                              <span className="block font-mono font-bold text-slate-700">{ob.dueDate}</span>
                              <span className={`inline-block text-[9px] font-bold uppercase px-1.5 py-0.2 rounded ${
                                ob.status === 'Completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                              }`}>
                                {ob.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
