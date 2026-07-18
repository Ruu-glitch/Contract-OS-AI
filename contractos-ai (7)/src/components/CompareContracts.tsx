import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeftRight, 
  Check, 
  X, 
  AlertTriangle, 
  Star, 
  FileText, 
  ShieldAlert,
  Compass
} from 'lucide-react';
import { Contract } from '../types';
import { formatCurrency } from '../utils';

interface CompareContractsProps {
  contracts: Contract[];
}

export default function CompareContracts({ contracts }: CompareContractsProps) {
  const [selectedIdA, setSelectedIdA] = useState<string>('');
  const [selectedIdB, setSelectedIdB] = useState<string>('');

  const contractA = contracts.find(c => c.id === selectedIdA);
  const contractB = contracts.find(c => c.id === selectedIdB);

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'text-emerald-500 bg-emerald-50';
    if (rating === 3) return 'text-amber-500 bg-amber-50';
    return 'text-rose-500 bg-rose-50';
  };

  return (
    <div className="space-y-6">
      {/* Contract selector panel */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="font-display font-bold text-slate-950 text-base flex items-center gap-2">
          <ArrowLeftRight className="h-5 w-5 text-blue-600" />
          Side-by-Side Contract Comparison
        </h2>
        <p className="text-xs text-slate-500 leading-normal">
          Select any two agreements in your portfolio to contrast legal rating, financial outlays, termination notice requirements, and risk distributions.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Contract A (Baseline)</label>
            <select
              value={selectedIdA}
              onChange={(e) => setSelectedIdA(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-slate-50/50 cursor-pointer font-medium"
            >
              <option value="">-- Select First Contract --</option>
              {contracts.map(c => (
                <option key={c.id} value={c.id}>{c.title} ({c.counterparty})</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Contract B (Comparison)</label>
            <select
              value={selectedIdB}
              onChange={(e) => setSelectedIdB(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-slate-50/50 cursor-pointer font-medium"
            >
              <option value="">-- Select Second Contract --</option>
              {contracts.filter(c => c.id !== selectedIdA).map(c => (
                <option key={c.id} value={c.id}>{c.title} ({c.counterparty})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Comparison Grid Output */}
      {!contractA || !contractB ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-200 py-16 text-center">
          <ArrowLeftRight className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-slate-700 font-semibold text-sm">Select Agreements to Compare</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Choose both a Baseline (Contract A) and a Comparison (Contract B) agreement to view comprehensive differences.
          </p>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {/* Contract A Panel */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
            <div className="border-b border-slate-200 pb-4 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50 border border-slate-200 px-2 py-0.5 rounded">Contract A (Baseline)</span>
              <h3 className="font-display font-bold text-slate-900 text-lg leading-snug">{contractA.title}</h3>
              <p className="text-xs text-slate-500">Counterparty: <strong className="text-slate-700 font-medium">{contractA.counterparty}</strong></p>
            </div>

            {/* Core comparison properties */}
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-105">
                <span className="text-slate-400">Legal Balance Score</span>
                <div className={`flex items-center gap-1 border px-2.5 py-0.5 rounded-lg text-xs font-semibold ${getRatingColor(contractA.legalRating)}`}>
                  <span>{contractA.legalRating}/5</span>
                  <Star className="h-3.5 w-3.5 fill-current" />
                </div>
              </div>

              <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-105">
                <span className="text-slate-400">Total Contract Outlay</span>
                <span className="font-mono font-bold text-slate-900">
                  {contractA.value > 0 ? formatCurrency(contractA.value, contractA.currency) : 'Non-Monetary'}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-105">
                <span className="text-slate-400">Renewal Notice Period</span>
                <span className="font-mono font-semibold text-slate-800">{contractA.noticePeriodDays} Days</span>
              </div>

              <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-105">
                <span className="text-slate-400">Renewal Framework</span>
                <span className="font-semibold text-slate-800">{contractA.renewalType}</span>
              </div>

              <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-105">
                <span className="text-slate-400">Total Flagged Legal Risks</span>
                <span className={`font-mono font-bold px-2 py-0.2 rounded ${
                  contractA.risks.length > 0 ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-600'
                }`}>
                  {contractA.risks.length} Issues
                </span>
              </div>
            </div>

            {/* Summary details */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Scope Summary</span>
              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
                {contractA.summary}
              </p>
            </div>

            {/* Core Covenants clauses review */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Key Clause Statuses</span>
              <div className="grid grid-cols-2 gap-2">
                {contractA.clauses.slice(0, 4).map((cl, idx) => (
                  <div key={idx} className="p-2.5 border border-slate-200 rounded-lg text-[11px] space-y-1 bg-white shadow-sm">
                    <span className="font-bold text-slate-700 block line-clamp-1">{cl.category}</span>
                    <span className={`inline-block font-bold text-[9px] px-1.5 py-0.2 rounded uppercase ${
                      cl.status === 'High Risk' ? 'bg-rose-50 text-rose-600' :
                      cl.status === 'Medium Risk' ? 'bg-amber-50 text-amber-600' :
                      'bg-emerald-50 text-emerald-600'
                    }`}>
                      {cl.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Contract B Panel */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
            <div className="border-b border-slate-200 pb-4 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50 border border-slate-200 px-2 py-0.5 rounded">Contract B (Comparison)</span>
              <h3 className="font-display font-bold text-slate-900 text-lg leading-snug">{contractB.title}</h3>
              <p className="text-xs text-slate-500">Counterparty: <strong className="text-slate-700 font-medium">{contractB.counterparty}</strong></p>
            </div>

            {/* Core comparison properties */}
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-105">
                <span className="text-slate-400">Legal Balance Score</span>
                <div className={`flex items-center gap-1 border px-2.5 py-0.5 rounded-lg text-xs font-semibold ${getRatingColor(contractB.legalRating)}`}>
                  <span>{contractB.legalRating}/5</span>
                  <Star className="h-3.5 w-3.5 fill-current" />
                </div>
              </div>

              <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-105">
                <span className="text-slate-400">Total Contract Outlay</span>
                <span className="font-mono font-bold text-slate-900">
                  {contractB.value > 0 ? formatCurrency(contractB.value, contractB.currency) : 'Non-Monetary'}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-105">
                <span className="text-slate-400">Renewal Notice Period</span>
                <span className="font-mono font-semibold text-slate-800">{contractB.noticePeriodDays} Days</span>
              </div>

              <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-105">
                <span className="text-slate-400">Renewal Framework</span>
                <span className="font-semibold text-slate-800">{contractB.renewalType}</span>
              </div>

              <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-105">
                <span className="text-slate-400">Total Flagged Legal Risks</span>
                <span className={`font-mono font-bold px-2 py-0.2 rounded ${
                  contractB.risks.length > 0 ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-600'
                }`}>
                  {contractB.risks.length} Issues
                </span>
              </div>
            </div>

            {/* Summary details */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Scope Summary</span>
              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
                {contractB.summary}
              </p>
            </div>

            {/* Core Covenants clauses review */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Key Clause Statuses</span>
              <div className="grid grid-cols-2 gap-2">
                {contractB.clauses.slice(0, 4).map((cl, idx) => (
                  <div key={idx} className="p-2.5 border border-slate-200 rounded-lg text-[11px] space-y-1 bg-white shadow-sm">
                    <span className="font-bold text-slate-700 block line-clamp-1">{cl.category}</span>
                    <span className={`inline-block font-bold text-[9px] px-1.5 py-0.2 rounded uppercase ${
                      cl.status === 'High Risk' ? 'bg-rose-50 text-rose-600' :
                      cl.status === 'Medium Risk' ? 'bg-amber-50 text-amber-600' :
                      'bg-emerald-50 text-emerald-600'
                    }`}>
                      {cl.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Combined AI Advisory Panel */}
          <div className="md:col-span-2 bg-slate-900 text-slate-50 p-6 rounded-xl border border-slate-800 space-y-4 shadow-md">
            <h3 className="font-display font-semibold text-white text-base flex items-center gap-2">
              <Compass className="h-5 w-5 text-blue-400" />
              ContractOS AI Negotiation Alignment Advisory
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed">
              Based on the side-by-side analysis, Contract {contractA.legalRating < contractB.legalRating ? 'A' : 'B'} represents higher operational risk. 
              The most significant deviation resides in {
                contractA.noticePeriodDays !== contractB.noticePeriodDays 
                  ? `renewal notice windows (${contractA.noticePeriodDays} days vs ${contractB.noticePeriodDays} days)` 
                  : `risk distributions (Rating scores of ${contractA.legalRating}★ vs ${contractB.legalRating}★)`
              }.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs">
              <div className="p-4 bg-slate-800/55 border border-slate-700/60 rounded-lg space-y-1">
                <span className="font-bold text-blue-400 block">Baseline Standard Goal</span>
                <p className="text-slate-300">
                  Target a legal rating of ≥ 4.0, a minimum of Net-30 payment terms, 1x annual liability cap, and manual options for any renewal processes.
                </p>
              </div>

              <div className="p-4 bg-slate-800/55 border border-slate-700/60 rounded-lg space-y-1">
                <span className="font-bold text-blue-400 block">Recommended Negotiation Path</span>
                <p className="text-slate-300">
                  If negotiating terms similar to Contract {contractA.legalRating < contractB.legalRating ? 'A' : 'B'}, aggressively demand the removal of uncapped liability clauses and extend non-renewal notices to a comfortable 60 days.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
