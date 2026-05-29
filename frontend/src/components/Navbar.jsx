import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Menu, 
  Sun, 
  Moon, 
  ChevronDown, 
  FileText,
  Plus,
  Sparkles,
  Trophy
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';

const Navbar = ({ setMobileOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { 
    documents, 
    activeDocumentId, 
    activeDocument, 
    setActiveDocumentId, 
    darkMode, 
    setDarkMode,
    studySessions
  } = useStudy();

  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Calculate pages titles dynamically
  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('dashboard')) return 'Scholar Dashboard';
    if (path.includes('upload')) return 'Upload Study Materials';
    if (path.includes('summary')) return 'AI Smart Summary';
    if (path.includes('quiz')) return 'AI Interactive Quiz';
    if (path.includes('flashcards')) return 'Interactive Flashcards';
    if (path.includes('chat')) return 'AI Scholar Assistant';
    if (path.includes('planner')) return 'AI Custom Study Planner';
    return 'StudyBuddy AI';
  };

  // Calculate total study time
  const totalHours = studySessions.reduce((acc, curr) => acc + curr.hours, 0).toFixed(1);
  // Calculate average score
  const activeScores = studySessions.filter(s => s.score > 0);
  const avgScore = activeScores.length > 0 
    ? Math.round(activeScores.reduce((acc, curr) => acc + curr.score, 0) / activeScores.length)
    : 88;

  return (
    <header className={`sticky top-0 z-20 w-full border-b backdrop-blur-md transition-colors ${
      darkMode 
        ? 'bg-slate-950/80 border-slate-900 text-slate-100' 
        : 'bg-white/80 border-slate-150 text-slate-800'
    }`}>
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        
        {/* Left Section: Mobile menu toggle and title */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileOpen(true)}
            className="md:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
          >
            <Menu size={20} />
          </button>
          
          <div className="hidden sm:block">
            <h1 className="font-extrabold text-lg tracking-tight font-display bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-350 bg-clip-text text-transparent">
              {getPageTitle()}
            </h1>
          </div>
        </div>

        {/* Middle Section: Active Document Switcher (Only visible if documents exist) */}
        {documents.length > 0 && (
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-all duration-200 shadow-sm ${
                darkMode
                  ? 'bg-slate-900/60 border-slate-850 hover:bg-slate-900 text-slate-200'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
              }`}
            >
              <FileText size={14} className="text-primary" />
              <span className="max-w-[120px] sm:max-w-[180px] truncate">
                {activeDocument ? activeDocument.name : 'Select Study Notes'}
              </span>
              <ChevronDown size={14} className="text-slate-400 group-hover:text-slate-600" />
            </button>

            {dropdownOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setDropdownOpen(false)} />
                <div className={`absolute right-0 mt-2 w-64 rounded-2xl border p-2 shadow-xl z-40 animate-in fade-in duration-200 ${
                  darkMode 
                    ? 'bg-slate-900 border-slate-800 text-slate-200' 
                    : 'bg-white border-slate-200 text-slate-800'
                }`}>
                  <div className="px-3 py-2 text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-200 dark:border-slate-800 mb-1">
                    Select Active Note
                  </div>
                  <div className="max-h-60 overflow-y-auto">
                    {documents.map((doc) => (
                      <button
                        key={doc.id}
                        onClick={() => {
                          setActiveDocumentId(doc.id);
                          setDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between text-left p-2.5 rounded-xl text-xs transition-colors mb-0.5 ${
                          activeDocumentId === doc.id
                            ? 'bg-primary/10 text-primary dark:text-primary-light font-semibold'
                            : 'hover:bg-slate-150 dark:hover:bg-slate-800/80 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <span className="truncate max-w-[190px]">{doc.name}</span>
                        {doc.id.includes('demo') && (
                          <span className="px-1.5 py-0.5 bg-primary/20 text-primary dark:text-primary-light text-[9px] font-bold rounded">
                            DEMO
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-slate-200 dark:border-slate-800 pt-2 mt-1">
                    <button
                      onClick={() => {
                        navigate('/upload');
                        setDropdownOpen(false);
                      }}
                      className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-gradient-to-r from-primary to-secondary text-white rounded-xl text-xs font-bold shadow-premium hover:opacity-90 transition-opacity"
                    >
                      <Plus size={12} />
                      Upload New Notes
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Right Section: Stats, Theme Toggle, Profiles */}
        <div className="flex items-center gap-4">
          
          {/* Quick study metrics badge */}
          <div className="hidden lg:flex items-center gap-3 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/60 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1">
              <Sparkles size={12} className="text-secondary" />
              <span>{totalHours} hrs studied</span>
            </div>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <div className="flex items-center gap-1">
              <Trophy size={12} className="text-accent" />
              <span>{avgScore}% Avg Quiz</span>
            </div>
          </div>

          {/* Theme Mode Switcher */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2.5 rounded-xl border transition-all duration-200 hover:scale-105 shadow-sm ${
              darkMode
                ? 'bg-slate-900/60 border-slate-850 hover:bg-slate-900 text-amber-400'
                : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-600'
            }`}
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* Avatar / Profile */}
          <div className="flex items-center gap-2 pl-1 border-l border-slate-200 dark:border-slate-800">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-primary to-secondary p-0.5 shadow-premium flex items-center justify-center text-white font-bold text-xs select-none">
              SB
            </div>
            <div className="hidden xl:flex flex-col text-left">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Scholar Buddy</span>
              <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Premium Student</span>
            </div>
          </div>

        </div>

      </div>
    </header>
  );
};

export default Navbar;
