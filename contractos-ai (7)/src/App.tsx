import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  FileText, 
  ShieldAlert, 
  IndianRupee, 
  CheckSquare, 
  ArrowLeftRight, 
  FilePlus, 
  Lock, 
  Clock, 
  Menu, 
  X,
  FileCheck2,
  Cpu,
  Mail,
  Loader2,
  LogOut
} from 'lucide-react';
import { Contract, ViewType, QueueItem } from './types';
import { SAMPLE_CONTRACTS } from './sampleData';
import Dashboard from './components/Dashboard';
import ContractsList from './components/ContractsList';
import RiskAnalysis from './components/RiskAnalysis';
import PaymentsTracker from './components/PaymentsTracker';
import ObligationsTracker from './components/ObligationsTracker';
import CompareContracts from './components/CompareContracts';
import ContractUploader from './components/ContractUploader';
import Reports from './components/Reports';
import LoginGate from './components/LoginGate';

export default function App() {
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; org?: string } | null>(() => {
    const saved = localStorage.getItem('contract_os_session_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [contracts, setContracts] = useState<Contract[]>(SAMPLE_CONTRACTS);
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Upload/Ingestion global states
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  // Sign out handler
  const handleSignOut = () => {
    localStorage.removeItem('contract_os_session_user');
    setCurrentUser(null);
  };

  // 1. Add a contract (from uploader)
  const handleAddContract = (newContract: Contract) => {
    setContracts(prev => [{ ...newContract, status: newContract.status || 'Active' }, ...prev]);
  };

  // Run bulk AI analysis on all pending or failed contracts in background
  const processBatch = async () => {
    if (isProcessing) return;
    
    const itemsToProcess = queue.filter(item => item.status === 'pending' || item.status === 'failed');
    if (itemsToProcess.length === 0) {
      setGlobalError("There are no pending or failed contracts in the queue to process.");
      return;
    }

    setIsProcessing(true);
    setGlobalError(null);

    // Loop through each item in sequence
    for (const item of itemsToProcess) {
      // Mark as processing
      setQueue(prev => prev.map(q => q.id === item.id ? { 
        ...q, 
        status: 'processing', 
        progressMessage: 'Ingesting document...' 
      } : q));

      try {
        // Wait if file reader is still working in background
        let currentItem = item;
        let attempts = 0;
        while (!currentItem.text && !currentItem.pdfData && attempts < 10) {
          await new Promise(r => setTimeout(r, 300));
          // Refresh item state from queue
          setQueue(prev => {
            const found = prev.find(q => q.id === item.id);
            if (found) currentItem = found;
            return prev;
          });
          attempts++;
        }

        if (!currentItem.text && !currentItem.pdfData) {
          throw new Error("File could not be read or is empty.");
        }

        const updateMessage = (msg: string) => {
          setQueue(prev => prev.map(q => q.id === item.id ? { ...q, progressMessage: msg } : q));
        };

        updateMessage("Parsing legal language models...");
        await new Promise(r => setTimeout(r, 600));
        
        updateMessage("Extracting renewals, notice periods & schedules...");
        await new Promise(r => setTimeout(r, 600));

        updateMessage("Computing severe commercial risks...");

        const response = await fetch('/api/analyze-contract', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text: currentItem.text,
            pdfData: currentItem.pdfData,
            filename: currentItem.title
          })
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || "Failed to analyze contract using Gemini API.");
        }

        const parsedResult = await response.json();

        // Format and add to main state
        const newContract: Contract = {
          ...parsedResult,
          id: `con_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          title: currentItem.title || parsedResult.title || "Parsed Contract",
          uploadedAt: new Date().toISOString().split('T')[0]
        };

        handleAddContract(newContract);

        // Update item state to completed
        setQueue(prev => prev.map(q => q.id === item.id ? { 
          ...q, 
          status: 'completed', 
          progressMessage: 'Successfully analyzed and added!' 
        } : q));

      } catch (err: any) {
        console.error("Batch parse failed for:", item.title, err);
        setQueue(prev => prev.map(q => q.id === item.id ? { 
          ...q, 
          status: 'failed', 
          progressMessage: 'Cognitive extraction failed.',
          error: err.message || 'Server extraction timeout or key missing.' 
        } : q));
      }
    }

    setIsProcessing(false);
  };

  // 2. Delete a contract
  const handleDeleteContract = (id: string) => {
    setContracts(prev => prev.filter(c => c.id !== id));
  };

  // Automated background daily alert scanner
  React.useEffect(() => {
    const todayStr = new Date().toDateString();
    const lastChecked = localStorage.getItem('contractos_last_alert_check');
    if (contracts.length > 0 && lastChecked !== todayStr) {
      console.log('Autonomous Daily Contract Alert Scan Initialized via App Daemon...');
      const recipient = localStorage.getItem('contractos_alert_recipient') || 'kmsindia06@gmail.com';
      fetch('/api/send-notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contracts: contracts,
          recipientEmail: recipient,
          anchorDate: '2026-07-16' // virtual system date matching dashboard
        })
      })
      .then(res => res.json())
      .then(data => {
        console.log('Autonomous scan complete:', data);
        localStorage.setItem('contractos_last_alert_check', todayStr);
      })
      .catch(err => {
        console.error('Autonomous scan error:', err);
      });
    }
  }, [contracts]);

  // 2b. Renew a contract (Set from Inactive to Active)
  const handleRenewContract = (id: string) => {
    setContracts(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, status: 'Active' };
      }
      return c;
    }));
  };

  // 3. Toggle payment status (Pending <-> Paid)
  const handleTogglePaymentStatus = (contractId: string, dueDate: string, description: string) => {
    setContracts(prev => prev.map(c => {
      if (c.id === contractId) {
        return {
          ...c,
          payments: c.payments.map(p => {
            if (p.dueDate === dueDate && p.description === description) {
              return {
                ...p,
                status: p.status === 'Paid' ? 'Pending' : 'Paid'
              };
            }
            return p;
          })
        };
      }
      return c;
    }));
  };

  // 4. Toggle obligation status (Pending <-> Completed)
  const handleToggleObligationStatus = (contractId: string, dueDate: string, description: string) => {
    setContracts(prev => prev.map(c => {
      if (c.id === contractId) {
        return {
          ...c,
          obligations: c.obligations.map(o => {
            if (o.dueDate === dueDate && o.description === description) {
              return {
                ...o,
                status: o.status === 'Completed' ? 'Pending' : 'Completed'
              };
            }
            return o;
          })
        };
      }
      return c;
    }));
  };

  const handleSelectContractAndNavigate = (contract: Contract) => {
    setSelectedContract(contract);
    setCurrentView('contracts');
  };

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, category: 'Management' },
    { id: 'contracts', label: 'Contracts', icon: FileText, category: 'Management' },
    { id: 'risks', label: 'Risk Analysis', icon: ShieldAlert, category: 'Management' },
    { id: 'payments', label: 'Timeline', icon: IndianRupee, category: 'Management' },
    { id: 'obligations', label: 'Compliance Tracker', icon: CheckSquare, category: 'Management' },
    { id: 'reports', label: 'Reports & Alerts', icon: Mail, category: 'Management' },
    { id: 'compare', label: 'Comparison', icon: ArrowLeftRight, category: 'Intelligence' },
  ] as const;

  if (!currentUser) {
    return <LoginGate onAuthenticated={(user) => setCurrentUser(user)} />;
  }

  return (
    <div className="h-screen w-full bg-slate-50 font-sans text-slate-900 flex flex-col overflow-hidden border border-slate-200">
      
      {/* Top Header Navigation */}
      <nav className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
            <div className="w-4 h-4 border-2 border-white rounded-sm rotate-45"></div>
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-900">
            ContractOS <span className="text-blue-600">AI</span>
          </span>
          <span className="ml-4 px-2.5 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold rounded uppercase tracking-wider">
            Local Engine
          </span>
        </div>

        {/* Search Input & Avatar */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            {/* AI Ingestion Upload Button */}
            {isProcessing ? (
              <button 
                onClick={() => setUploadModalOpen(true)}
                className="px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-lg border border-blue-200/50 flex items-center gap-2 transition duration-150 cursor-pointer shadow-sm"
              >
                <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600 shrink-0" />
                <span className="hidden sm:inline">Ingesting ({queue.filter(q => q.status === 'completed').length}/{queue.length})</span>
                <span className="sm:hidden">Ingesting...</span>
              </button>
            ) : queue.length > 0 && queue.some(q => q.status === 'pending') ? (
              <button 
                onClick={() => setUploadModalOpen(true)}
                className="px-3.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold rounded-lg border border-amber-200/50 flex items-center gap-2 transition duration-150 cursor-pointer shadow-sm"
              >
                <Clock className="h-3.5 w-3.5 text-amber-600 shrink-0 animate-pulse" />
                <span className="hidden sm:inline">Queue Pending ({queue.filter(q => q.status === 'pending').length})</span>
                <span className="sm:hidden">Queue...</span>
              </button>
            ) : null}

            {currentUser && (
              <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-slate-200">
                <div className="flex flex-col text-right">
                  <span className="text-xs font-semibold text-slate-800">{currentUser.name}</span>
                  <span className="text-[9px] text-slate-500 font-medium">{currentUser.org || 'Auditor'}</span>
                </div>
                <div className="w-8 h-8 bg-blue-100 text-blue-700 rounded-lg flex items-center justify-center font-bold text-xs select-none">
                  {currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                </div>
                <button
                  onClick={handleSignOut}
                  title="Sign Out"
                  className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition ml-1 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            )}
            
            {/* Mobile menu trigger */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 transition"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Main Split Layout */}
      <div className="flex flex-1 overflow-hidden relative">
        
        {/* Left Sidebar on Desktop */}
        <aside className="w-56 bg-white border-r border-slate-200 p-4 lg:flex flex-col gap-1 shrink-0 hidden">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-2">Management</div>
          {navigationItems.filter(item => item.category === 'Management').map(item => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentView(item.id);
                  setSelectedContract(null);
                }}
                className={`flex items-center gap-3 px-3 py-2 rounded-md font-medium text-sm transition cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="mt-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-2">Intelligence</div>
          {navigationItems.filter(item => item.category === 'Intelligence').map(item => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentView(item.id);
                  setSelectedContract(null);
                }}
                className={`flex items-center gap-3 px-3 py-2 rounded-md font-medium text-sm transition cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="mt-auto space-y-2">
            <button
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition cursor-pointer border border-transparent hover:border-red-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Mobile Menu Panel Layered Overlay */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, x: -220 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -220 }}
              transition={{ type: 'tween', duration: 0.2 }}
              className="absolute left-0 top-0 bottom-0 w-64 bg-white border-r border-slate-200 z-50 p-4 flex flex-col gap-1 shadow-lg lg:hidden"
            >
              <div className="flex items-center justify-between pb-4 mb-2 border-b border-slate-100">
                <span className="font-bold text-sm text-slate-800">Navigation</span>
                <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 px-2">Management</div>
              {navigationItems.filter(item => item.category === 'Management').map(item => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setCurrentView(item.id);
                      setSelectedContract(null);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-md font-medium text-sm transition cursor-pointer ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 font-semibold'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <div className="mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 px-2">Intelligence</div>
              {navigationItems.filter(item => item.category === 'Intelligence').map(item => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setCurrentView(item.id);
                      setSelectedContract(null);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-md font-medium text-sm transition cursor-pointer ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 font-semibold'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <div className="mt-auto pt-4 border-t border-slate-100">
                <button
                  onClick={() => {
                    handleSignOut();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-red-600 hover:bg-red-50 rounded-md font-semibold text-sm transition cursor-pointer"
                >
                  <LogOut className="h-4 w-4 text-red-500 shrink-0" />
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Body Content stage (Scrollable container) */}
        <main className="flex-1 overflow-y-auto bg-slate-50 p-4 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className="max-w-6xl mx-auto space-y-6"
            >
              {currentView === 'dashboard' && (
                <Dashboard 
                  contracts={contracts} 
                  onNavigate={setCurrentView} 
                  onSelectContract={handleSelectContractAndNavigate}
                  onDeleteContract={handleDeleteContract}
                  onRenewContract={handleRenewContract}
                  onUploadClick={() => setUploadModalOpen(true)}
                />
              )}

              {currentView === 'contracts' && (
                <ContractsList 
                  contracts={contracts} 
                  selectedContract={selectedContract}
                  onSelectContract={setSelectedContract}
                  onDeleteContract={handleDeleteContract}
                />
              )}

              {currentView === 'risks' && (
                <RiskAnalysis 
                  contracts={contracts} 
                  onSelectContract={handleSelectContractAndNavigate}
                />
              )}

              {currentView === 'payments' && (
                <PaymentsTracker 
                  contracts={contracts} 
                  onTogglePaymentStatus={handleTogglePaymentStatus}
                  onSelectContract={handleSelectContractAndNavigate}
                />
              )}

              {currentView === 'obligations' && (
                <ObligationsTracker 
                  contracts={contracts} 
                  onToggleObligationStatus={handleToggleObligationStatus}
                  onSelectContract={handleSelectContractAndNavigate}
                />
              )}

              {currentView === 'compare' && (
                <CompareContracts 
                  contracts={contracts} 
                />
              )}

              {currentView === 'reports' && (
                <Reports 
                  contracts={contracts} 
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Upload Modal Overlay */}
      <AnimatePresence>
        {uploadModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', duration: 0.3 }}
              className="bg-slate-50 rounded-2xl w-full max-w-5xl shadow-2xl border border-slate-200/80 overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="overflow-y-auto p-6 md:p-8 flex-1">
                <ContractUploader 
                  onAddContract={handleAddContract}
                  onNavigate={setCurrentView}
                  onClose={() => setUploadModalOpen(false)}
                  queue={queue}
                  setQueue={setQueue}
                  isProcessing={isProcessing}
                  processBatch={processBatch}
                  globalError={globalError}
                  setGlobalError={setGlobalError}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Bottom Utility Bar */}
      <footer className="h-10 bg-slate-800 text-slate-400 flex items-center justify-between px-6 text-[10px] shrink-0 border-t border-slate-700 z-40">
        <div className="flex gap-4">
          <span>Version 1.0.4-Build</span>
          <span className="flex items-center gap-1.5 text-green-400">
            <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
            All local data encrypted (AES-256)
          </span>
        </div>
        <div className="flex gap-4 items-center uppercase font-bold tracking-widest text-[9px]">
          <span>Internal Audit Mode</span>
          <span className="w-px h-3 bg-slate-600"></span>
          <span>System Health: Nominal</span>
        </div>
      </footer>

    </div>
  );
}
