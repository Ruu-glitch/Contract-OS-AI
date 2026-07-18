import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  CheckCircle2,
  AlertCircle, 
  Loader2, 
  ArrowRight,
  Layers,
  Zap,
  BookOpen,
  File,
  X,
  Trash2,
  Play,
  ListOrdered,
  AlertTriangle
} from 'lucide-react';
import { CONTRACT_TEMPLATES } from '../sampleData';
import { Contract, QueueItem } from '../types';

interface ContractUploaderProps {
  onAddContract: (contract: Contract) => void;
  onNavigate: (view: any) => void;
  onClose: () => void;
  queue: QueueItem[];
  setQueue: React.Dispatch<React.SetStateAction<QueueItem[]>>;
  isProcessing: boolean;
  processBatch: () => Promise<void>;
  globalError: string | null;
  setGlobalError: (err: string | null) => void;
}

export default function ContractUploader({ 
  onAddContract, 
  onNavigate, 
  onClose,
  queue,
  setQueue,
  isProcessing,
  processBatch,
  globalError,
  setGlobalError
}: ContractUploaderProps) {
  const [inputText, setInputText] = useState('');
  const [contractTitle, setContractTitle] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Drag and Drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  // Convert files to text or base64 data and enqueue them
  const handleFiles = (files: FileList) => {
    setGlobalError(null);
    const newItems: QueueItem[] = [];
    const filesArray = Array.from(files);

    for (const file of filesArray) {
      const isTxt = file.type === "text/plain" || file.name.toLowerCase().endsWith(".txt") || file.name.toLowerCase().endsWith(".md");
      const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

      if (!isTxt && !isPdf) {
        setGlobalError("Some files were skipped. Only plain text (.txt), markdown (.md), or PDF (.pdf) are supported.");
        continue;
      }

      const itemId = `qi_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
      const title = file.name.replace(/\.[^/.]+$/, "");

      const newItem: QueueItem = {
        id: itemId,
        fileName: file.name,
        file: file,
        text: '',
        pdfData: null,
        title: title,
        status: 'pending',
        progressMessage: 'File loaded. Ready for AI scanning.',
        error: null
      };

      newItems.push(newItem);

      // Read file asynchronously
      if (isTxt) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const txt = e.target?.result as string;
          setQueue(prev => prev.map(item => item.id === itemId ? { ...item, text: txt } : item));
        };
        reader.readAsText(file);
      } else if (isPdf) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const base64 = e.target?.result as string;
          setQueue(prev => prev.map(item => item.id === itemId ? { ...item, pdfData: base64 } : item));
        };
        reader.readAsDataURL(file);
      }
    }

    setQueue(prev => [...prev, ...newItems]);

    // Reset file input value to allow uploading same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Add pasted text to queue
  const handleAddPastedToQueue = () => {
    setGlobalError(null);
    if (!inputText.trim()) {
      setGlobalError("Please paste contract text before adding to the queue.");
      return;
    }

    const itemId = `qi_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const title = contractTitle.trim() || `Pasted Contract Document #${queue.length + 1}`;

    const newItem: QueueItem = {
      id: itemId,
      fileName: 'Pasted Raw Text',
      file: null,
      text: inputText,
      pdfData: null,
      title: title,
      status: 'pending',
      progressMessage: 'Ready for AI scanning.',
      error: null
    };

    setQueue(prev => [...prev, newItem]);
    setInputText('');
    setContractTitle('');
  };

  // Add a simulation template to queue
  const handleTemplateClick = (template: typeof CONTRACT_TEMPLATES[0]) => {
    setGlobalError(null);
    const itemId = `qi_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

    const newItem: QueueItem = {
      id: itemId,
      fileName: `Simulation: ${template.name}`,
      file: null,
      text: template.content,
      pdfData: null,
      title: template.name,
      status: 'pending',
      progressMessage: 'Template ready. Click "Process Queue" to scan.',
      error: null
    };

    setQueue(prev => [...prev, newItem]);
  };

  // Remove individual item from queue
  const handleRemoveItem = (id: string) => {
    if (isProcessing) return;
    setQueue(prev => prev.filter(item => item.id !== id));
  };

  // Clear entire queue
  const handleClearQueue = () => {
    if (isProcessing) return;
    setQueue([]);
    setGlobalError(null);
  };

  // Bulk processing is managed externally by the parent component

  // Compute aggregate stats of current queue
  const totalInQueue = queue.length;
  const completedCount = queue.filter(q => q.status === 'completed').length;
  const failedCount = queue.filter(q => q.status === 'failed').length;
  const pendingCount = queue.filter(q => q.status === 'pending').length;
  const processingCount = queue.filter(q => q.status === 'processing').length;

  return (
    <div className="space-y-6">
      
      {/* Title Header Block */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-blue-600">
            <Zap className="h-5 w-5 fill-blue-100" />
            <span className="text-xs font-bold uppercase tracking-wider">AI Multi-Uploader</span>
          </div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900">
            Bulk Contract Ingestion Hub
          </h1>
          <p className="text-slate-500 text-xs">
            Upload multiple scanned PDFs, text covenants, or markdown documents simultaneously to parse them with Gemini.
          </p>
        </div>

        <div className="flex items-center gap-3 self-stretch md:self-auto justify-between md:justify-end">
          {completedCount > 0 && (
            <button
              onClick={() => {
                onNavigate('contracts');
                onClose();
              }}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg hover:shadow-emerald-100 transition flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="h-4.5 w-4.5" />
              <span>View {completedCount} Extracted Contracts</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-2.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-xl transition cursor-pointer border border-slate-200 bg-white"
            title="Close Uploader"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {globalError && (
        <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-800 text-xs flex items-start gap-3 animate-shake">
          <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-bold">Queue Notice</span>
            <p className="text-slate-600">{globalError}</p>
          </div>
        </div>
      )}

      {/* Main Grid Structure */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (Span 2): Loading and Input Interfaces */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* File Drag and Drop Box */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="font-display font-bold text-slate-900 text-sm flex items-center gap-2 uppercase tracking-wider">
                <Upload className="h-4.5 w-4.5 text-blue-600" />
                Ingest Scanned or Digital Documents
              </h2>
            </div>

            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => !isProcessing && fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center transition ${
                isProcessing 
                  ? 'border-slate-100 bg-slate-50/50 cursor-not-allowed' 
                  : dragActive 
                    ? 'border-blue-500 bg-blue-50/20 cursor-pointer' 
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50/30 cursor-pointer'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.pdf"
                onChange={handleFileChange}
                className="hidden"
                multiple
                disabled={isProcessing}
              />
              <Upload className={`h-10 w-10 mx-auto mb-3 transition ${dragActive ? 'text-blue-500 animate-bounce' : 'text-slate-400'}`} />
              <span className="block text-xs font-bold text-slate-800">
                Drag and drop multiple contract files here, or click to browse
              </span>
              <span className="text-[10px] text-slate-400 block mt-1.5 leading-relaxed max-w-md mx-auto">
                Supports bulk uploads of native and scanned PDFs, plain text files (.txt), and markdown documents (.md). Items are queued instantly for execution.
              </span>
            </div>
          </div>

          {/* Pasted Raw text uploader */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="font-display font-bold text-slate-900 text-sm flex items-center gap-2 uppercase tracking-wider">
                <FileText className="h-4.5 w-4.5 text-blue-600" />
                Or Paste Specific Legal Clauses
              </h2>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Contract Reference Title</label>
                  <input
                    type="text"
                    value={contractTitle}
                    onChange={(e) => setContractTitle(e.target.value)}
                    disabled={isProcessing}
                    placeholder="e.g. Master Service Agreement Addendum B"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 bg-slate-50/50 disabled:opacity-60"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={handleAddPastedToQueue}
                    disabled={isProcessing || !inputText.trim()}
                    className="w-full px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer h-[38px]"
                  >
                    <Layers className="h-4 w-4" />
                    <span>Add to Multi-Queue</span>
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Raw Agreement Content</label>
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  disabled={isProcessing}
                  placeholder="Paste raw agreement terms, covenants, indemnities, or payment milestones here..."
                  rows={8}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 bg-slate-50/10 leading-relaxed disabled:opacity-60"
                />
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Active Queue Dashboard & Pre-baked templates */}
        <div className="space-y-6">
          
          {/* Active queue board */}
          <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 flex flex-col justify-between shadow-xl min-h-[420px] relative overflow-hidden">
            <div className="absolute top-0 right-0 h-40 w-40 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

            <div className="space-y-4 z-10 relative flex-1 flex flex-col">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-1.5 text-blue-400">
                  <ListOrdered className="h-4 w-4" />
                  <span className="text-xs font-bold uppercase tracking-widest font-mono">
                    Ingestion Queue
                  </span>
                </div>
                <span className="bg-blue-500/20 border border-blue-500/30 text-blue-300 font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                  {totalInQueue} {totalInQueue === 1 ? 'Contract' : 'Contracts'}
                </span>
              </div>

              {/* Status breakdown pill bar */}
              {totalInQueue > 0 && (
                <div className="grid grid-cols-4 gap-1 text-[9px] font-bold uppercase tracking-wider text-center border-b border-slate-800/50 pb-2.5">
                  <div className="text-slate-400">
                    Pending <span className="block text-slate-200 font-mono text-xs">{pendingCount}</span>
                  </div>
                  <div className="text-blue-400">
                    Active <span className="block text-blue-300 font-mono text-xs">{processingCount}</span>
                  </div>
                  <div className="text-emerald-400">
                    Done <span className="block text-emerald-300 font-mono text-xs">{completedCount}</span>
                  </div>
                  <div className="text-rose-400">
                    Failed <span className="block text-rose-300 font-mono text-xs">{failedCount}</span>
                  </div>
                </div>
              )}

              {/* Queue Items Container */}
              <div className="flex-1 overflow-y-auto max-h-[300px] space-y-2 pr-1 custom-scrollbar">
                {queue.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-2">
                    <Layers className="h-8 w-8 text-slate-700 animate-pulse" />
                    <span className="text-xs font-bold text-slate-400">No contracts in queue</span>
                    <p className="text-[10px] text-slate-500 max-w-[200px]">
                      Upload files or click simulation templates to populate your queue.
                    </p>
                  </div>
                ) : (
                  queue.map((item) => (
                    <div 
                      key={item.id}
                      className={`p-3 rounded-xl border transition flex items-start justify-between gap-3 ${
                        item.status === 'processing' 
                          ? 'bg-blue-950/40 border-blue-800/80' 
                          : item.status === 'completed' 
                            ? 'bg-emerald-950/20 border-emerald-900/40' 
                            : item.status === 'failed' 
                              ? 'bg-rose-950/20 border-rose-900/40' 
                              : 'bg-slate-950/60 border-slate-800'
                      }`}
                    >
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {item.file ? (
                            <File className={`h-3.5 w-3.5 shrink-0 ${item.status === 'completed' ? 'text-emerald-400' : 'text-slate-400'}`} />
                          ) : (
                            <FileText className={`h-3.5 w-3.5 shrink-0 ${item.status === 'completed' ? 'text-emerald-400' : 'text-slate-400'}`} />
                          )}
                          <span className="text-xs font-bold font-display truncate text-slate-100 block">
                            {item.title}
                          </span>
                        </div>

                        {/* Progress Status Message */}
                        {item.status === 'processing' ? (
                          <div className="flex items-center gap-1.5 text-[10px] text-blue-400 font-semibold">
                            <Loader2 className="h-3 w-3 animate-spin shrink-0" />
                            <span className="truncate">{item.progressMessage}</span>
                          </div>
                        ) : item.status === 'completed' ? (
                          <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-semibold">
                            <CheckCircle className="h-3 w-3 shrink-0" />
                            <span>Parsed successfully</span>
                          </div>
                        ) : item.status === 'failed' ? (
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1 text-[10px] text-rose-400 font-semibold">
                              <AlertCircle className="h-3 w-3 shrink-0" />
                              <span>AI Ingestion failed</span>
                            </div>
                            <p className="text-[9px] text-rose-300/80 leading-normal line-clamp-2">
                              {item.error}
                            </p>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400 block font-semibold">
                            Queued • {item.fileName}
                          </span>
                        )}
                      </div>

                      {/* Remove Button */}
                      {!isProcessing && item.status !== 'completed' && (
                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          className="text-slate-500 hover:text-rose-400 p-1 rounded-md hover:bg-slate-800 transition cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Queue Control Buttons */}
            {queue.length > 0 && (
              <div className="space-y-2 pt-4 border-t border-slate-800 z-10 relative">
                <button
                  onClick={processBatch}
                  disabled={isProcessing || (pendingCount === 0 && failedCount === 0)}
                  className={`w-full bg-blue-600 hover:bg-blue-500 active:bg-blue-700 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-xs py-3 rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer ${
                    isProcessing ? 'opacity-80 cursor-not-allowed' : ''
                  }`}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Parsing Batch... ({completedCount}/{totalInQueue})</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Process Queue with Gemini AI</span>
                    </>
                  )}
                </button>

                {!isProcessing && (
                  <button
                    onClick={handleClearQueue}
                    className="w-full bg-transparent hover:bg-slate-800 text-slate-400 hover:text-white font-bold text-xs py-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear Queue</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Quick Simulation Templates */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-display font-bold text-slate-900 text-xs flex items-center gap-1.5 border-b border-slate-100 pb-3 uppercase tracking-wider">
              <BookOpen className="h-4.5 w-4.5 text-blue-600" />
              Quick Simulation Templates
            </h3>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Click any of these standard corporate templates to instantly pre-load them as pending items in the bulk queue for testing.
            </p>

            <div className="space-y-2 pt-1">
              {CONTRACT_TEMPLATES.map((tmpl, idx) => (
                <div
                  key={idx}
                  onClick={() => !isProcessing && handleTemplateClick(tmpl)}
                  className={`p-3 border border-slate-200 rounded-xl transition flex items-start gap-3 group ${
                    isProcessing ? 'opacity-50 cursor-not-allowed' : 'hover:border-blue-200 hover:bg-blue-50/10 cursor-pointer'
                  }`}
                >
                  <FileText className="h-4 w-4 text-slate-400 group-hover:text-blue-500 transition mt-0.5 shrink-0" />
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <span className="font-bold text-xs text-slate-800 group-hover:text-blue-600 transition block leading-tight truncate">
                      {tmpl.name}
                    </span>
                    <span className="text-[9px] text-blue-600 font-bold bg-blue-50 px-1.5 py-0.2 rounded uppercase">
                      {tmpl.type}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
