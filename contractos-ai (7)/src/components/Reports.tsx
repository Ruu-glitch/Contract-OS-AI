import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  ExternalLink, 
  Send, 
  AlertTriangle, 
  CheckSquare, 
  Calendar,
  Sparkles,
  Info
} from 'lucide-react';
import { Contract } from '../types';

interface ReportsProps {
  contracts: Contract[];
}

export default function Reports({ contracts }: ReportsProps) {
  const [emailNotificationStatus, setEmailNotificationStatus] = useState<{
    loading: boolean;
    success: boolean;
    error: string | null;
    recipient: string;
    previewUrl: string | null;
    scanStats: any;
    lastChecked: string | null;
  }>({
    loading: false,
    success: false,
    error: null,
    recipient: localStorage.getItem('contractos_alert_recipient') || 'kmsindia06@gmail.com',
    previewUrl: null,
    scanStats: null,
    lastChecked: localStorage.getItem('contractos_last_alert_check') || null
  });

  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [emailInput, setEmailInput] = useState(emailNotificationStatus.recipient);

  const anchorDateStr = '2026-07-16'; // dashboard virtual date

  // Helper to compute date difference in days
  const getDaysDiff = (targetDateStr: string, anchorDateStr: string): number => {
    if (!targetDateStr || targetDateStr === "Perpetual") return Infinity;
    const target = new Date(targetDateStr);
    const anchor = new Date(anchorDateStr);
    target.setHours(0, 0, 0, 0);
    anchor.setHours(0, 0, 0, 0);
    const diffTime = target.getTime() - anchor.getTime();
    return Math.round(diffTime / (1000 * 60 * 60 * 24));
  };

  // Run calculation on active contracts to show preview inside the report tab
  const getActionItems = () => {
    const actionsToday: any[] = [];
    const actions15: any[] = [];
    const actions30: any[] = [];

    for (const c of contracts) {
      if (c.status === "Inactive") continue;

      // Expiry
      const expiryDiff = getDaysDiff(c.expiryDate, anchorDateStr);
      if (expiryDiff === 0 || expiryDiff < 0) {
        actionsToday.push({
          contractTitle: c.title,
          counterparty: c.counterparty,
          type: "Contract Expiry",
          detail: `Contract expires on ${c.expiryDate} (${expiryDiff === 0 ? "Today" : `${Math.abs(expiryDiff)} days overdue`}).`,
          badgeClass: "bg-red-100 text-red-800 border-red-200"
        });
      } else if (expiryDiff === 15) {
        actions15.push({
          contractTitle: c.title,
          counterparty: c.counterparty,
          type: "Contract Expiry",
          detail: `Contract expires in 15 days (on ${c.expiryDate}).`,
          badgeClass: "bg-amber-100 text-amber-800 border-amber-200"
        });
      } else if (expiryDiff === 30) {
        actions30.push({
          contractTitle: c.title,
          counterparty: c.counterparty,
          type: "Contract Expiry",
          detail: `Contract expires in 30 days (on ${c.expiryDate}).`,
          badgeClass: "bg-blue-100 text-blue-800 border-blue-200"
        });
      }

      // Notice period
      if (c.expiryDate && c.expiryDate !== "Perpetual" && c.noticePeriodDays > 0) {
        const expiryDateObj = new Date(c.expiryDate);
        expiryDateObj.setDate(expiryDateObj.getDate() - c.noticePeriodDays);
        const noticeDeadlineStr = expiryDateObj.toISOString().split("T")[0];
        const noticeDiff = getDaysDiff(noticeDeadlineStr, anchorDateStr);

        if (noticeDiff === 0 || noticeDiff < 0) {
          actionsToday.push({
            contractTitle: c.title,
            counterparty: c.counterparty,
            type: "Renewal Notice Deadline",
            detail: `Notice must be served by ${noticeDeadlineStr} (${noticeDiff === 0 ? "Today" : `${Math.abs(noticeDiff)} days overdue`}) to meet the ${c.noticePeriodDays}-day requirement.`,
            badgeClass: "bg-red-100 text-red-800 border-red-200"
          });
        } else if (noticeDiff === 15) {
          actions15.push({
            contractTitle: c.title,
            counterparty: c.counterparty,
            type: "Renewal Notice Deadline",
            detail: `Notice must be served in 15 days (by ${noticeDeadlineStr}) to meet the ${c.noticePeriodDays}-day requirement.`,
            badgeClass: "bg-amber-100 text-amber-800 border-amber-200"
          });
        } else if (noticeDiff === 30) {
          actions30.push({
            contractTitle: c.title,
            counterparty: c.counterparty,
            type: "Renewal Notice Deadline",
            detail: `Notice must be served in 30 days (by ${noticeDeadlineStr}) to meet the ${c.noticePeriodDays}-day requirement.`,
            badgeClass: "bg-blue-100 text-blue-800 border-blue-200"
          });
        }
      }

      // Payments
      if (c.payments && Array.isArray(c.payments)) {
        for (const p of c.payments) {
          if (p.status !== "Paid") {
            const payDiff = getDaysDiff(p.dueDate, anchorDateStr);
            if (payDiff === 0 || payDiff < 0) {
              actionsToday.push({
                contractTitle: c.title,
                counterparty: c.counterparty,
                type: "Pending Payment Due",
                detail: `Payment of ${c.currency} ${p.amount} ("${p.description}") is due on ${p.dueDate} (${payDiff === 0 ? "Today" : `${Math.abs(payDiff)} days overdue`}).`,
                badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200"
              });
            } else if (payDiff === 15) {
              actions15.push({
                contractTitle: c.title,
                counterparty: c.counterparty,
                type: "Pending Payment Due",
                detail: `Payment of ${c.currency} ${p.amount} ("${p.description}") is due in 15 days (on ${p.dueDate}).`,
                badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200"
              });
            } else if (payDiff === 30) {
              actions30.push({
                contractTitle: c.title,
                counterparty: c.counterparty,
                type: "Pending Payment Due",
                detail: `Payment of ${c.currency} ${p.amount} ("${p.description}") is due in 30 days (on ${p.dueDate}).`,
                badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200"
              });
            }
          }
        }
      }

      // Obligations
      if (c.obligations && Array.isArray(c.obligations)) {
        for (const o of c.obligations) {
          if (o.status !== "Completed") {
            const obDiff = getDaysDiff(o.dueDate, anchorDateStr);
            if (obDiff === 0 || obDiff < 0) {
              actionsToday.push({
                contractTitle: c.title,
                counterparty: c.counterparty,
                type: "Compliance Obligation",
                detail: `Obligation "${o.description}" (Owner: ${o.owner}) is due on ${o.dueDate} (${obDiff === 0 ? "Today" : `${Math.abs(obDiff)} days overdue`}).`,
                badgeClass: "bg-cyan-100 text-cyan-800 border-cyan-200"
              });
            } else if (obDiff === 15) {
              actions15.push({
                contractTitle: c.title,
                counterparty: c.counterparty,
                type: "Compliance Obligation",
                detail: `Obligation "${o.description}" (Owner: ${o.owner}) is due in 15 days (on ${o.dueDate}).`,
                badgeClass: "bg-cyan-100 text-cyan-800 border-cyan-200"
              });
            } else if (obDiff === 30) {
              actions30.push({
                contractTitle: c.title,
                counterparty: c.counterparty,
                type: "Compliance Obligation",
                detail: `Obligation "${o.description}" (Owner: ${o.owner}) is due in 30 days (on ${o.dueDate}).`,
                badgeClass: "bg-cyan-100 text-cyan-800 border-cyan-200"
              });
            }
          }
        }
      }
    }

    return { actionsToday, actions15, actions30 };
  };

  const { actionsToday, actions15, actions30 } = getActionItems();
  const hasActions = actionsToday.length > 0 || actions15.length > 0 || actions30.length > 0;

  const handleTriggerEmailAlerts = async (overrideRecipient?: string) => {
    setEmailNotificationStatus(prev => ({ ...prev, loading: true, error: null, success: false }));
    const targetEmail = overrideRecipient || emailNotificationStatus.recipient;
    try {
      const res = await fetch('/api/send-notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contracts: contracts,
          recipientEmail: targetEmail,
          anchorDate: anchorDateStr
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send alerts');

      const todayStr = new Date().toDateString();
      localStorage.setItem('contractos_last_alert_check', todayStr);

      setEmailNotificationStatus(prev => ({
        ...prev,
        loading: false,
        success: true,
        previewUrl: data.previewUrl,
        scanStats: data.scanStats,
        lastChecked: todayStr,
        recipient: data.recipient
      }));
    } catch (err: any) {
      setEmailNotificationStatus(prev => ({
        ...prev,
        loading: false,
        error: err.message || 'Server connection error.'
      }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Header block */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-blue-600">
            <Mail className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Automated Alerts & Reports</span>
          </div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900">
            Lifecycle Notification Center
          </h1>
          <p className="text-slate-500 text-xs">
            Configure, inspect, and trigger on-demand legal and operational email compliance reports.
          </p>
        </div>
        
        <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 px-4 py-2 rounded-xl text-xs font-mono text-slate-600">
          <Calendar className="h-4 w-4 text-slate-400" />
          <span>System Date Anchor:</span>
          <span className="font-bold text-slate-950">July 16, 2026</span>
        </div>
      </div>

      {/* Configuration Box */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Configuration Panel */}
        <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 h-40 w-40 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="space-y-4 z-10 relative">
            <div className="flex items-center justify-between">
              <span className="bg-blue-500/15 text-blue-400 border border-blue-500/30 font-bold text-[10px] px-2.5 py-1 rounded-full tracking-wider uppercase">
                System Config
              </span>
              <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse inline-block"></span>
                <span>Auto-Active</span>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 text-blue-400" />
                Autonomous Delivery
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                The local compliance daemon scans your portfolio every day automatically on dashboard load. If an action is required <strong>Today</strong>, in <strong>15 days</strong>, or in <strong>30 days</strong>, an automatic email report is instantaneously dispatched.
              </p>
            </div>

            <div className="pt-2">
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                Recipient Email Address
              </label>
              
              {isEditingEmail ? (
                <div className="space-y-2">
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full bg-slate-950 text-white text-xs rounded-xl border border-blue-500/80 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder="Enter email address"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        localStorage.setItem('contractos_alert_recipient', emailInput);
                        setEmailNotificationStatus(prev => ({ ...prev, recipient: emailInput }));
                        setIsEditingEmail(false);
                        handleTriggerEmailAlerts(emailInput);
                      }}
                      className="bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg transition cursor-pointer"
                    >
                      Save & Test
                    </button>
                    <button
                      onClick={() => {
                        setEmailInput(emailNotificationStatus.recipient);
                        setIsEditingEmail(false);
                      }}
                      className="text-slate-400 hover:text-white font-semibold text-xs px-2 py-1.5"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3">
                  <span className="font-mono text-xs text-blue-300 truncate mr-2">
                    {emailNotificationStatus.recipient}
                  </span>
                  <button
                    onClick={() => {
                      setEmailInput(emailNotificationStatus.recipient);
                      setIsEditingEmail(true);
                    }}
                    className="text-xs font-bold text-blue-400 hover:text-blue-300 hover:underline shrink-0"
                  >
                    Edit
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-800 z-10 relative">
            <button
              onClick={() => handleTriggerEmailAlerts()}
              disabled={emailNotificationStatus.loading}
              className={`w-full bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-bold text-xs py-3 rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer ${
                emailNotificationStatus.loading ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {emailNotificationStatus.loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                  <span>Scanning & Sending...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  <span>Run Manual Scan & Send</span>
                </>
              )}
            </button>

            {emailNotificationStatus.lastChecked && (
              <div className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5 font-mono">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                <span>Last Scan: {emailNotificationStatus.lastChecked}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right column: Report Live Inspection Statistics & Actions Summary */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-display font-bold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
                <Info className="h-4 w-4 text-slate-500" />
                Live Digest Summary ({contracts.length} Scanned)
              </h2>
              <span className="bg-slate-100 text-slate-700 font-mono text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                Active Contracts only
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-red-50 border border-red-100 rounded-xl p-3.5 text-center space-y-1">
                <span className="text-[10px] font-bold text-red-600 uppercase tracking-widest">Today</span>
                <div className="text-2xl font-bold text-red-700 font-display">{actionsToday.length}</div>
                <p className="text-[10px] text-slate-500">Actions due today</p>
              </div>

              <div className="bg-amber-50 border border-amber-100 rounded-xl p-3.5 text-center space-y-1">
                <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">15 Days Out</span>
                <div className="text-2xl font-bold text-amber-700 font-display">{actions15.length}</div>
                <p className="text-[10px] text-slate-500">Milestones reached</p>
              </div>

              <div className="bg-blue-50 border border-blue-100 rounded-xl p-3.5 text-center space-y-1">
                <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">30 Days Out</span>
                <div className="text-2xl font-bold text-blue-700 font-display">{actions30.length}</div>
                <p className="text-[10px] text-slate-500">Scheduled events</p>
              </div>
            </div>

            {/* Display message logs */}
            {emailNotificationStatus.success && emailNotificationStatus.scanStats && (
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-emerald-900">Email alert sent successfully!</p>
                    <p className="text-[11px] text-emerald-700">
                      Dispatched report containing {actionsToday.length + actions15.length + actions30.length} items to <span className="font-mono font-semibold">{emailNotificationStatus.recipient}</span>.
                    </p>
                  </div>
                </div>

                {emailNotificationStatus.previewUrl && (
                  <a
                    href={emailNotificationStatus.previewUrl}
                    target="_blank"
                    referrerPolicy="no-referrer"
                    className="shrink-0 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg transition inline-flex items-center gap-1.5 text-center justify-center cursor-pointer"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>View Sent Layout</span>
                  </a>
                )}
              </div>
            )}

            {emailNotificationStatus.error && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-rose-900">Failed to send alert</p>
                  <p className="text-[11px] text-rose-700">{emailNotificationStatus.error}</p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-4 text-[11px] text-slate-500 leading-relaxed flex items-start gap-2.5">
            <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
            <p>
              Notifications are generated based on active contract expiry, notice period deadlines (taking notice period days into account), pending payment installments, and pending compliance obligations. Mark items as paid or completed to remove them from future digests.
            </p>
          </div>
        </div>
      </div>

      {/* Live Inspection of specific action items */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
        <h2 className="text-base font-display font-bold text-slate-900 flex items-center gap-2 pb-3 border-b border-slate-100">
          <AlertTriangle className="h-4.5 w-4.5 text-slate-500" />
          Detailed Report Audit & Preview
        </h2>

        {!hasActions ? (
          <div className="text-center p-8 bg-emerald-50/50 border border-dashed border-emerald-200 rounded-xl space-y-2">
            <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto" />
            <h3 className="text-sm font-bold text-emerald-900">All Quiet & Monitored</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              No contracts have active expirations, notice period milestones, payments, or compliance obligations due today, in 15 days, or in 30 days. No email notifications are necessary.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Section: Today */}
            {actionsToday.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 border-b border-red-100 pb-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-500"></span>
                  <h3 className="text-xs font-bold text-red-700 uppercase tracking-widest">Action Required Today / Overdue ({actionsToday.length})</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {actionsToday.map((act, i) => (
                    <div key={i} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-2 text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 truncate">{act.contractTitle}</span>
                          <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${act.badgeClass} shrink-0`}>
                            {act.type}
                          </span>
                        </div>
                        <p className="text-slate-600 leading-relaxed text-[11.5px]">{act.detail}</p>
                      </div>
                      <div className="text-[10px] text-slate-400 font-semibold pt-1 border-t border-slate-100">
                        Counterparty: {act.counterparty}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Section: 15 Days */}
            {actions15.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 border-b border-amber-100 pb-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-500"></span>
                  <h3 className="text-xs font-bold text-amber-700 uppercase tracking-widest">Action Required in 15 Days ({actions15.length})</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {actions15.map((act, i) => (
                    <div key={i} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-2 text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 truncate">{act.contractTitle}</span>
                          <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${act.badgeClass} shrink-0`}>
                            {act.type}
                          </span>
                        </div>
                        <p className="text-slate-600 leading-relaxed text-[11.5px]">{act.detail}</p>
                      </div>
                      <div className="text-[10px] text-slate-400 font-semibold pt-1 border-t border-slate-100">
                        Counterparty: {act.counterparty}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Section: 30 Days */}
            {actions30.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 border-b border-blue-100 pb-1.5">
                  <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                  <h3 className="text-xs font-bold text-blue-700 uppercase tracking-widest">Action Required in 30 Days ({actions30.length})</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {actions30.map((act, i) => (
                    <div key={i} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-2 text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 truncate">{act.contractTitle}</span>
                          <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${act.badgeClass} shrink-0`}>
                            {act.type}
                          </span>
                        </div>
                        <p className="text-slate-600 leading-relaxed text-[11.5px]">{act.detail}</p>
                      </div>
                      <div className="text-[10px] text-slate-400 font-semibold pt-1 border-t border-slate-100">
                        Counterparty: {act.counterparty}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
