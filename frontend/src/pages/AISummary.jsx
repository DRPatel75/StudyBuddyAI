import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, 
  Sparkles, 
  Copy, 
  Check, 
  Download, 
  RefreshCw, 
  AlertCircle,
  ArrowRight,
  HelpCircle,
  FileText,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';

const AISummary = () => {
  const navigate = useNavigate();
  const { activeDocumentId, activeDocument, getSummary, darkMode, logActivity } = useStudy();

  const [activeTab, setActiveTab] = useState('executive'); // 'executive', 'concepts', 'points', 'revision'
  const [summaryData, setSummaryData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [expandedConceptIdx, setExpandedConceptIdx] = useState(null);

  // Fetch summary when document changes
  const fetchSummary = async (docId, forceRegenerate = false) => {
    setLoading(true);
    setError('');
    try {
      const data = await getSummary(docId);
      setSummaryData(data);
    } catch (err) {
      setError('Could not fetch summary data. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeDocumentId) {
      fetchSummary(activeDocumentId);
    }
  }, [activeDocumentId]);

  const handleCopy = () => {
    if (!summaryData) return;
    
    let textToCopy = `=== STUDY GUIDE: ${activeDocument?.name} ===\n\n`;
    textToCopy += `EXECUTIVE SUMMARY:\n${summaryData.executiveSummary}\n\n`;
    textToCopy += `KEY CONCEPTS:\n`;
    summaryData.keyConcepts.forEach(c => {
      textToCopy += `- ${c.title}: ${c.description}\n`;
    });
    textToCopy += `\nIMPORTANT POINTS:\n`;
    summaryData.importantPoints.forEach(p => {
      textToCopy += `- ${p}\n`;
    });
    textToCopy += `\nSTUDY STRATEGY:\n${summaryData.quickRevisionNotes}\n`;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    logActivity('Copied summary', activeDocument?.name, 'action');
    setTimeout(() => setCopied(false), 2000);
  };

  // Premium PDF simulation download
  const handleExportPDF = () => {
    if (!summaryData) return;

    const element = document.createElement("a");
    let fileContent = `=== StudyBuddy AI Scholarship Guide ===\n\nNote: ${activeDocument?.name}\nDate: ${new Date().toLocaleDateString()}\n\n`;
    fileContent += `=========================================\nEXECUTIVE SUMMARY\n=========================================\n${summaryData.executiveSummary}\n\n`;
    fileContent += `=========================================\nKEY CONCEPTS\n=========================================\n`;
    summaryData.keyConcepts.forEach(c => {
      fileContent += `[ ] ${c.title}\n    ${c.description}\n\n`;
    });
    fileContent += `=========================================\nIMPORTANT CHECKS\n=========================================\n`;
    summaryData.importantPoints.forEach(p => {
      fileContent += `- ${p}\n`;
    });
    fileContent += `\n=========================================\nREVISION STRATEGY\n=========================================\n${summaryData.quickRevisionNotes}\n`;

    const file = new Blob([fileContent], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${activeDocument?.name.split('.')[0]}_Study_Guide.txt`;
    document.body.appendChild(element);
    element.click();
    logActivity('Exported summary txt', activeDocument?.name, 'action');
    document.body.removeChild(element);
  };

  const handleRegenerate = () => {
    if (activeDocumentId) {
      fetchSummary(activeDocumentId, true);
    }
  };

  // --- RENDERS ---

  if (!activeDocumentId) {
    return (
      <div className="max-w-md mx-auto py-16 text-center flex flex-col items-center justify-center p-4">
        <div className="p-4 bg-primary/10 rounded-full text-primary mb-6 animate-pulse-subtle">
          <BookOpen className="h-10 w-10" />
        </div>
        <h3 className="font-black text-xl font-display mb-2">No Active Note Selected</h3>
        <p className={`text-xs mb-8 leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-550'}`}>
          Select an existing note from the top navigation dropdown, or upload fresh study slides to initialize your AI Summary.
        </p>
        <button
          onClick={() => navigate('/upload')}
          className="w-full py-3 bg-gradient-to-r from-primary to-secondary text-white rounded-2xl text-xs font-bold shadow-premium hover:opacity-90 flex items-center justify-center gap-1.5 hover:scale-102 transition-transform"
        >
          Go Upload Notes
          <ArrowRight size={14} />
        </button>
      </div>
    );
  }

  const tabs = [
    { id: 'executive', name: 'Executive Summary', color: 'from-blue-500 to-indigo-500' },
    { id: 'concepts', name: 'Key Concepts', color: 'from-purple-500 to-pink-500' },
    { id: 'points', name: 'Important Points', color: 'from-orange-500 to-red-500' },
    { id: 'revision', name: 'Study Advice', color: 'from-green-500 to-emerald-500' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="max-w-5xl mx-auto space-y-6 p-4 sm:p-6"
    >
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 text-left">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display">AI Summary Workspace</h2>
            <div className="p-1 rounded bg-secondary/10 text-secondary"><Sparkles size={14} className="animate-spin-slow" /></div>
          </div>
          <p className="text-[11px] font-semibold text-slate-400 mt-1 flex items-center gap-1">
            <FileText size={10} className="text-primary" />
            Active Note: <span className="text-primary dark:text-primary-light font-bold truncate max-w-[200px]">{activeDocument?.name}</span>
          </p>
        </div>

        {/* Buttons Controls */}
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={handleCopy}
            disabled={loading || !summaryData}
            className={`flex items-center gap-1.5 px-3 py-2 border rounded-xl text-xs font-bold transition-all hover:scale-102 active:scale-98 ${
              darkMode 
                ? 'bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-850' 
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm'
            }`}
          >
            {copied ? <Check size={13} className="text-green-500" /> : <Copy size={13} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
          
          <button
            onClick={handleExportPDF}
            disabled={loading || !summaryData}
            className={`flex items-center gap-1.5 px-3 py-2 border rounded-xl text-xs font-bold transition-all hover:scale-102 active:scale-98 ${
              darkMode 
                ? 'bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-850' 
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm'
            }`}
          >
            <Download size={13} />
            Export Guide
          </button>

          <button
            onClick={handleRegenerate}
            disabled={loading}
            className={`flex items-center gap-1.5 px-3 py-2 border rounded-xl text-xs font-bold transition-all hover:scale-102 active:scale-98 ${
              darkMode 
                ? 'bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-850' 
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm'
            }`}
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            Regenerate
          </button>
        </div>
      </div>

      {/* Tabs list slider container */}
      <div className="flex border-b border-slate-200/10 pb-px overflow-x-auto gap-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-3 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-all duration-200 ${
                isActive 
                  ? 'border-primary text-primary dark:text-primary-light font-extrabold'
                  : 'border-transparent text-slate-500 dark:text-slate-450 hover:text-slate-950 dark:hover:text-slate-200'
              }`}
            >
              {tab.name}
            </button>
          );
        })}
      </div>

      {/* Primary Card Viewport */}
      <div className={`rounded-3xl border p-6 min-h-60 transition-all ${
        darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
      }`}>
        <AnimatePresence mode="wait">
          
          {loading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-12 flex flex-col items-center justify-center space-y-4"
            >
              <Loader2 size={36} className="text-primary animate-spin" />
              <div className="space-y-1 text-center">
                <p className="text-xs font-bold text-slate-550 dark:text-slate-400">Synthesizing Notes Content...</p>
                <p className="text-[10px] text-slate-500">Google Gemini API mapping topics structure</p>
              </div>
            </motion.div>
          )}

          {error && !loading && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-12 flex flex-col items-center justify-center text-red-500 space-y-2 text-center"
            >
              <AlertCircle size={28} />
              <p className="text-xs font-bold">{error}</p>
            </motion.div>
          )}

          {!loading && !error && summaryData && (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="text-left text-sm"
            >
              
              {/* TAB 1: EXECUTIVE */}
              {activeTab === 'executive' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-gradient-to-tr from-primary/5 to-transparent border border-primary/10 mb-4">
                    <p className={`text-xs sm:text-sm leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                      {summaryData.executiveSummary}
                    </p>
                  </div>
                  <div className="flex gap-2 items-center text-[10px] text-slate-500 dark:text-slate-400 font-semibold pl-1 select-none">
                    <Sparkles size={10} className="text-secondary" />
                    <span>Executive guides are automatically context-locked to active study modules.</span>
                  </div>
                </div>
              )}

              {/* TAB 2: KEY CONCEPTS */}
              {activeTab === 'concepts' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {summaryData.keyConcepts.map((concept, index) => {
                    const isExpanded = expandedConceptIdx === index;
                    return (
                      <div 
                        key={index}
                        onClick={() => setExpandedConceptIdx(isExpanded ? null : index)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer select-none ${
                          isExpanded 
                            ? 'bg-gradient-to-tr from-secondary/10 to-transparent border-secondary/30'
                            : 'border-slate-200/10 hover:bg-slate-150/20 dark:hover:bg-slate-850/20'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-xs sm:text-sm font-display flex items-center gap-1.5">
                            <span className="h-2 w-2 bg-secondary rounded-full"></span>
                            {concept.title}
                          </span>
                          {isExpanded ? <ChevronUp size={14} className="text-slate-450" /> : <ChevronDown size={14} className="text-slate-450" />}
                        </div>
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.p
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className={`text-xs leading-relaxed mt-2.5 border-t border-slate-200/5 pt-2.5 ${
                                darkMode ? 'text-slate-350' : 'text-slate-600'
                              }`}
                            >
                              {concept.description}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB 3: IMPORTANT POINTS */}
              {activeTab === 'points' && (
                <div className="space-y-3">
                  {summaryData.importantPoints.map((point, index) => (
                    <div 
                      key={index}
                      className={`p-3.5 rounded-2xl border flex gap-3 text-left ${
                        darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200 shadow-sm'
                      }`}
                    >
                      <div className="h-5 w-5 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold text-xs mt-0.5 select-none">
                        ✓
                      </div>
                      <p className={`text-xs sm:text-sm leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        {point}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 4: REVISION */}
              {activeTab === 'revision' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-gradient-to-tr from-accent/5 to-transparent border border-accent/10 mb-4">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-accent mb-2.5">Expert Study Advice</h4>
                    <p className={`text-xs sm:text-sm leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                      {summaryData.quickRevisionNotes}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                    <button
                      onClick={() => navigate('/quiz')}
                      className="p-3 bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 text-primary dark:text-primary-light rounded-xl font-bold text-xs hover:opacity-90 flex items-center justify-center gap-1 transition-opacity"
                    >
                      Quiz yourself on notes
                      <ArrowRight size={12} />
                    </button>
                    <button
                      onClick={() => navigate('/chat')}
                      className="p-3 bg-slate-100 dark:bg-slate-850 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-bold text-xs flex items-center justify-center gap-1 transition-colors"
                    >
                      Chat with AI Scholar
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              )}

            </motion.div>
          )}

        </AnimatePresence>
      </div>

    </motion.div>
  );
};

// Simple spinning loader helper
const Loader2 = ({ size = 20, ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

export default AISummary;
