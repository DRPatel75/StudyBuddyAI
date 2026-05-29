import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FileText, 
  Clock, 
  Trophy, 
  Layers, 
  ArrowRight,
  Upload, 
  BookOpen, 
  HelpCircle, 
  MessageSquare, 
  Calendar,
  Trash2,
  AlertCircle
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const { 
    documents, 
    activeDocumentId, 
    setActiveDocumentId, 
    deleteDocument, 
    darkMode, 
    studySessions, 
    recentActivities 
  } = useStudy();

  // Metrics
  const docCount = documents.length;
  const studyHours = studySessions.reduce((acc, curr) => acc + curr.hours, 0).toFixed(1);
  const activeScores = studySessions.filter(s => s.score > 0);
  const avgScore = activeScores.length > 0 
    ? Math.round(activeScores.reduce((acc, curr) => acc + curr.score, 0) / activeScores.length)
    : 85;

  const cardHover = {
    hover: { y: -4, transition: { duration: 0.2 } }
  };

  const quickActions = [
    { title: 'Upload Notes', path: '/upload', icon: Upload, color: 'text-primary bg-primary/10 border-primary/20' },
    { title: 'Study Summary', path: '/summary', icon: BookOpen, color: 'text-secondary bg-secondary/10 border-secondary/20' },
    { title: 'Interactive Quiz', path: '/quiz', icon: HelpCircle, color: 'text-accent bg-accent/10 border-accent/20' },
    { title: 'Practice Chat', path: '/chat', icon: MessageSquare, color: 'text-emerald-500 bg-emerald-500/10 border-emerald-550' },
    { title: 'Create Schedule', path: '/planner', icon: Calendar, color: 'text-orange-500 bg-orange-500/10 border-orange-550' },
  ];

  // Helper to format date strings beautifully
  const formatTime = (isoString) => {
    try {
      const dt = new Date(isoString);
      return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return 'Recent';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-8 max-w-7xl mx-auto p-4 sm:p-6"
    >
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display">
            Welcome back, Scholar!
          </h2>
          <p className={`text-xs sm:text-sm mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            Analyze notes, test recall, and create personalized calendar routines.
          </p>
        </div>
        
        {docCount === 0 && (
          <button
            onClick={() => navigate('/upload')}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-primary to-secondary text-white rounded-xl text-xs font-bold shadow-premium hover:opacity-90 transition-all hover:scale-102"
          >
            <Upload size={14} />
            Upload First Document
          </button>
        )}
      </div>

      {/* Analytics widgets row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <motion.div 
          whileHover="hover" variants={cardHover}
          className={`p-5 rounded-3xl border transition-all ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
          }`}
        >
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Documents</span>
            <div className="p-2 rounded-xl bg-primary/10 text-primary"><FileText size={16} /></div>
          </div>
          <p className="text-2xl sm:text-3xl font-black">{docCount}</p>
          <span className="text-[10px] text-slate-500 mt-1 block">Active notes files</span>
        </motion.div>

        <motion.div 
          whileHover="hover" variants={cardHover}
          className={`p-5 rounded-3xl border transition-all ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
          }`}
        >
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Study Session</span>
            <div className="p-2 rounded-xl bg-secondary/10 text-secondary"><Clock size={16} /></div>
          </div>
          <p className="text-2xl sm:text-3xl font-black">{studyHours} <span className="text-xs font-medium text-slate-455">hrs</span></p>
          <span className="text-[10px] text-slate-500 mt-1 block">Accumulated study time</span>
        </motion.div>

        <motion.div 
          whileHover="hover" variants={cardHover}
          className={`p-5 rounded-3xl border transition-all ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
          }`}
        >
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Avg Recall Score</span>
            <div className="p-2 rounded-xl bg-accent/10 text-accent"><Trophy size={16} /></div>
          </div>
          <p className="text-2xl sm:text-3xl font-black">{avgScore}<span className="text-xs font-medium text-slate-455">%</span></p>
          <span className="text-[10px] text-slate-500 mt-1 block">Performance index</span>
        </motion.div>

        <motion.div 
          whileHover="hover" variants={cardHover}
          className={`p-5 rounded-3xl border transition-all ${
            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
          }`}
        >
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Flashcards</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500"><Layers size={16} /></div>
          </div>
          <p className="text-2xl sm:text-3xl font-black">{docCount * 5}</p>
          <span className="text-[10px] text-slate-500 mt-1 block">Active recall card items</span>
        </motion.div>

      </div>

      {/* Main content grid: Charts & Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* SVG Activity Chart */}
        <div className={`p-6 rounded-3xl border lg:col-span-2 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
        }`}>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-base font-display">Weekly Study Metrics</h3>
              <p className="text-[10px] text-slate-500">Daily hours logged this week</p>
            </div>
            <div className="flex gap-2">
              <span className="flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                <span className="h-2 w-2 rounded-full bg-primary inline-block"></span>
                Hours
              </span>
            </div>
          </div>
          
          {/* Custom SVG Column Chart */}
          <div className="relative w-full h-56 pt-4 flex items-end justify-between select-none">
            {studySessions.map((session, index) => {
              const maxHours = Math.max(...studySessions.map(s => s.hours), 1);
              const heightPercent = (session.hours / maxHours) * 80; // Scale to fit nicely
              
              return (
                <div key={index} className="flex flex-col items-center group w-full">
                  <div className="text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity mb-2 text-primary font-mono">
                    {session.hours}h
                  </div>
                  <div 
                    className="w-8 sm:w-10 bg-gradient-to-t from-primary/70 to-secondary/90 hover:from-primary hover:to-secondary rounded-t-xl transition-all duration-300 relative overflow-hidden cursor-pointer"
                    style={{ height: `${Math.max(heightPercent, 5)}%` }}
                  >
                    <div className="absolute inset-0 bg-white/10 w-full h-full" />
                  </div>
                  <span className="text-[10px] font-semibold mt-3 text-slate-500 dark:text-slate-400 font-display">
                    {session.date}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Activities */}
        <div className={`p-6 rounded-3xl border ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
        }`}>
          <h3 className="font-bold text-base font-display mb-6">Scholar logs</h3>
          
          <div className="space-y-4">
            {recentActivities.map((act) => (
              <div key={act.id} className="flex gap-3 items-start text-left text-xs">
                <div className={`p-2 rounded-xl mt-0.5 ${
                  act.type === 'upload' ? 'bg-primary/10 text-primary' :
                  act.type === 'quiz' ? 'bg-secondary/10 text-secondary' :
                  'bg-emerald-500/10 text-emerald-500'
                }`}>
                  {act.type === 'upload' ? <FileText size={12} /> :
                   act.type === 'quiz' ? <Trophy size={12} /> :
                   <Layers size={12} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{act.action}</p>
                  <p className="text-[10px] text-slate-455 truncate leading-relaxed">{act.item}</p>
                  {act.detail && <p className="text-[9px] text-accent font-bold mt-0.5">{act.detail}</p>}
                </div>
                <span className="text-[9px] text-slate-500 whitespace-nowrap">{act.time}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Quick Action Pathways */}
      <div>
        <h3 className="font-bold text-base font-display mb-4 text-left">Quick Study Actions</h3>
        <div className="flex flex-wrap gap-3">
          {quickActions.map((action) => (
            <button
              key={action.title}
              onClick={() => navigate(action.path)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-xs font-bold transition-all hover:scale-102 active:scale-98 shadow-sm ${
                darkMode 
                  ? 'bg-slate-900 hover:bg-slate-850' 
                  : 'bg-white hover:bg-slate-50'
              } ${action.color}`}
            >
              <action.icon size={14} />
              {action.title}
            </button>
          ))}
        </div>
      </div>

      {/* Uploaded Documents List */}
      <div className={`p-6 rounded-3xl border ${
        darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
      }`}>
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="font-bold text-base font-display">Notes Database</h3>
            <p className="text-[10px] text-slate-500">Toggle active notes and enter learning sessions</p>
          </div>
          <button
            onClick={() => navigate('/upload')}
            className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
          >
            Manage Files
            <ArrowRight size={12} />
          </button>
        </div>

        {docCount === 0 ? (
          <div className="py-10 text-center flex flex-col items-center">
            <AlertCircle className="text-slate-400 h-10 w-10 mb-2 animate-bounce" />
            <p className="text-xs font-bold text-slate-500">No notes found. Go upload some lecture slides!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200/10 text-slate-400 dark:text-slate-500 font-bold">
                  <th className="pb-3 font-semibold">Note Name</th>
                  <th className="pb-3 font-semibold hidden md:table-cell">Uploaded Date</th>
                  <th className="pb-3 font-semibold hidden sm:table-cell">File Size</th>
                  <th className="pb-3 font-semibold text-center">Status</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/10">
                {documents.map((doc) => {
                  const sizeKB = (doc.size / 1024).toFixed(1);
                  const isActive = doc.id === activeDocumentId;

                  return (
                    <tr key={doc.id} className="hover:bg-slate-150/40 dark:hover:bg-slate-850/40 transition-colors">
                      <td className="py-3.5 pr-3 font-semibold truncate max-w-[180px] sm:max-w-xs">
                        <div className="flex items-center gap-2">
                          <FileText className={`h-4 w-4 ${isActive ? 'text-primary' : 'text-slate-400'}`} />
                          <span className="truncate">{doc.name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 text-slate-455 hidden md:table-cell">
                        {formatTime(doc.upload_time)}
                      </td>
                      <td className="py-3.5 text-slate-455 hidden sm:table-cell">
                        {sizeKB} KB
                      </td>
                      <td className="py-3.5 text-center">
                        <button
                          onClick={() => setActiveDocumentId(doc.id)}
                          className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all select-none ${
                            isActive
                              ? 'bg-primary/20 text-primary dark:text-primary-light border border-primary/30 font-extrabold shadow-sm'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border border-transparent hover:bg-slate-200 dark:hover:bg-slate-700'
                          }`}
                        >
                          {isActive ? 'Active' : 'Study'}
                        </button>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setActiveDocumentId(doc.id);
                              navigate('/summary');
                            }}
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-850 hover:bg-primary/10 hover:text-primary transition-colors"
                            title="Summarize Note"
                          >
                            <BookOpen size={13} />
                          </button>
                          <button
                            onClick={() => {
                              setActiveDocumentId(doc.id);
                              navigate('/quiz');
                            }}
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-850 hover:bg-secondary/10 hover:text-secondary transition-colors"
                            title="Generate Quiz"
                          >
                            <HelpCircle size={13} />
                          </button>
                          <button
                            onClick={async () => {
                              try {
                                await deleteDocument(doc.id);
                              } catch (err) {
                                alert(err.message);
                              }
                            }}
                            disabled={doc.id.includes('demo')}
                            className={`p-1.5 rounded-lg bg-slate-100 dark:bg-slate-850 hover:bg-red-500/10 hover:text-red-500 transition-colors ${
                              doc.id.includes('demo') ? 'opacity-40 cursor-not-allowed' : ''
                            }`}
                            title={doc.id.includes('demo') ? 'Demo document cannot be deleted' : 'Delete Document'}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </motion.div>
  );
};

export default Dashboard;
