import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle, 
  Info, 
  FileText, 
  Lightbulb, 
  HelpCircle, 
  TrendingUp,
  User,
  ExternalLink
} from 'lucide-react';
import { Contract, ContractRisk } from '../types';

interface RiskAnalysisProps {
  contracts: Contract[];
  onSelectContract: (contract: Contract) => void;
}

export default function RiskAnalysis({ contracts, onSelectContract }: RiskAnalysisProps) {
  const [severityFilter, setSeverityFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');

  // Flatten all risks and append contract source details
  const allRisks = contracts.flatMap(c => 
    c.risks.map(r => ({
      ...r,
      contractId: c.id,
      contractTitle: c.title,
      contractType: c.contractType,
      counterparty: c.counterparty,
      fullContract: c
    }))
  );

  const filteredRisks = allRisks.filter(r => severityFilter === 'All' || r.severity === severityFilter);

  const highCount = allRisks.filter(r => r.severity === 'High').length;
  const mediumCount = allRisks.filter(r => r.severity === 'Medium').length;
  const lowCount = allRisks.filter(r => r.severity === 'Low').length;

  return (
    <div className="space-y-6">
      {/* Risk Audit Header Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Identified Risks</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-4xl font-display font-extrabold text-slate-900">{allRisks.length}</span>
            <span className="text-xs text-slate-500 font-medium">total issues</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Scanned from all active covenants</p>
        </div>

        <div className="bg-rose-50/30 p-5 rounded-xl border border-rose-100/50 flex flex-col justify-between">
          <span className="text-xs font-bold text-rose-500 uppercase tracking-wider">High Severity</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-4xl font-display font-extrabold text-rose-600">{highCount}</span>
            <span className="text-xs text-rose-500 font-medium">unhedged</span>
          </div>
          <p className="text-[10px] text-rose-500 mt-2">Requires immediate corporate review</p>
        </div>

        <div className="bg-amber-50/20 p-5 rounded-xl border border-amber-100/50 flex flex-col justify-between">
          <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">Medium Severity</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-4xl font-display font-extrabold text-amber-600">{mediumCount}</span>
            <span className="text-xs text-slate-500 font-medium">monitored</span>
          </div>
          <p className="text-[10px] text-amber-500 mt-2">Deviation from baseline standards</p>
        </div>

        <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col justify-between">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Low Severity</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-4xl font-display font-extrabold text-slate-700">{lowCount}</span>
            <span className="text-xs text-slate-500 font-medium">covenants</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Standard transactional notes</p>
        </div>
      </div>

      {/* Main Grid: Filters & Risk Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Interactive Risk Audit List */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Controls */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <h2 className="font-display font-bold text-slate-950 text-base flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-rose-500" />
              Risk Logs & Mitigations
            </h2>
            
            <div className="flex gap-1.5 bg-slate-50 p-1 rounded-lg border border-slate-200">
              {(['All', 'High', 'Medium', 'Low'] as const).map(sev => (
                <button
                  key={sev}
                  onClick={() => setSeverityFilter(sev)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                    severityFilter === sev
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>

          {/* List */}
          {filteredRisks.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-xl border border-slate-200 shadow-sm">
              <CheckCircle className="h-10 w-10 text-emerald-400 mx-auto mb-2" />
              <h3 className="font-semibold text-slate-800 text-sm">No Risks Found</h3>
              <p className="text-xs text-slate-400 mt-1">This filter has zero flagged contractual liabilities. Excellent!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRisks.map((risk, index) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  key={index}
                  className={`p-5 rounded-xl border border-slate-200 bg-white shadow-sm space-y-4 transition hover:border-blue-300`}
                >
                  {/* Top line info */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">SOURCE CONTRACT</span>
                      <div 
                        onClick={() => onSelectContract(risk.fullContract)}
                        className="font-display font-bold text-sm text-slate-900 hover:text-blue-600 transition cursor-pointer flex items-center gap-1 group"
                      >
                        {risk.contractTitle}
                        <ExternalLink className="h-3 w-3 text-slate-300 group-hover:text-blue-500 transition" />
                      </div>
                      <span className="text-xs text-slate-500">Counterparty: <strong className="text-slate-700 font-medium">{risk.counterparty}</strong></span>
                    </div>

                    <span className={`self-start sm:self-center text-[10px] font-mono font-bold px-3 py-1 rounded border uppercase ${
                      risk.severity === 'High' ? 'bg-rose-50 border-rose-100 text-rose-700' :
                      risk.severity === 'Medium' ? 'bg-amber-50 border-amber-100 text-amber-700' :
                      'bg-slate-50 border-slate-200 text-slate-700'
                    }`}>
                      {risk.severity} Severity
                    </span>
                  </div>

                  {/* Risk Title & Explanation */}
                  <div className="space-y-1.5">
                    <h4 className="font-display font-semibold text-slate-900 text-base flex items-start gap-2">
                      <AlertTriangle className={`h-4 w-4 mt-1 shrink-0 ${risk.severity === 'High' ? 'text-rose-500' : 'text-amber-500'}`} />
                      {risk.title}
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {risk.description}
                    </p>
                  </div>

                  {/* Reference Clause */}
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-500 font-mono">
                    <span className="font-bold text-slate-700">Contractual Reference: </span>
                    {risk.clauseReference}
                  </div>

                  {/* Actionable Mitigation */}
                  <div className="p-4 bg-blue-50/10 border border-blue-100 rounded-lg space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700 uppercase tracking-wider">
                      <Lightbulb className="h-3.5 w-3.5 text-blue-500" />
                      Legal Guidance & Negotiation Strategy
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {risk.mitigation}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

        </div>

        {/* Right 1 Col: Educational Sidebar explaining scanned clauses */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-display font-bold text-slate-900 text-sm flex items-center gap-1.5 border-b border-slate-200 pb-3">
              <Info className="h-4.5 w-4.5 text-blue-500" />
              Scanned Risk Covenants
            </h3>

            <p className="text-xs text-slate-500 leading-relaxed">
              ContractOS AI scans full-text legal agreements to isolate non-compliant or high-risk commercial legal clauses.
            </p>

            <div className="space-y-4 pt-2">
              
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-800 block">1. Unlimited Liability</span>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Standard procurement restricts liabilities to 1x-2x contract value. Unlimited liability clauses expose the enterprise to unlimited damages in litigation.
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-800 block">2. Strict Auto-Renewals</span>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Covenants locking the business into next-year terms unless cancelation notice is delivered exactly 30, 60, or 90 days prior. ContractOS tracks these timeline milestones automatically.
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-800 block">3. One-Sided Indemnity</span>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Requirements to defend the second party against all third-party lawsuits without mutual reciprocity for intellectual property breaches or software bugs.
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-800 block">4. Broad Non-Solicitation</span>
                <p className="text-[11px] text-slate-500 leading-normal">
                  General hiring prohibitions banning the recruitment of any contractor or engineer, blocking normal open market hiring practices and operations.
                </p>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
