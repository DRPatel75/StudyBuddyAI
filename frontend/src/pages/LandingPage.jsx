import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  ArrowRight, 
  Play, 
  UploadCloud, 
  BookOpen, 
  HelpCircle, 
  Layers, 
  MessageSquare, 
  Calendar,
  CheckCircle,
  GraduationCap,
  Users,
  Award,
  BookMarked
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';

const LandingPage = () => {
  const navigate = useNavigate();
  const { darkMode } = useStudy();
  const [showDemoModal, setShowDemoModal] = useState(false);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: 'spring', damping: 20, stiffness: 100 }
    }
  };

  const features = [
    { 
      title: 'AI Summaries', 
      desc: 'Get concise executive summaries, core concepts, and key points from long textbooks in seconds.', 
      icon: BookOpen,
      color: 'from-blue-500 to-indigo-500'
    },
    { 
      title: 'Quiz Generator', 
      desc: 'Practice active recall with custom multiple-choice and short-answer questions tailored to your materials.', 
      icon: HelpCircle,
      color: 'from-purple-500 to-pink-500'
    },
    { 
      title: 'Interactive Flashcards', 
      desc: 'Flip, shuffle, and master essential terminologies through fluid 3D card decks.', 
      icon: Layers,
      color: 'from-orange-500 to-red-500'
    },
    { 
      title: 'AI Chat Assistant', 
      desc: 'Ask complex contextual questions about your notes and get explanations like you are 10.', 
      icon: MessageSquare,
      color: 'from-green-500 to-emerald-500'
    },
    { 
      title: 'Study Planner', 
      desc: 'Enter your exam date and study hours to auto-build weekly topics, checklists, and calendar views.', 
      icon: Calendar,
      color: 'from-cyan-500 to-teal-500'
    }
  ];

  const steps = [
    { 
      num: '01', 
      title: 'Upload Notes', 
      desc: 'Drag & drop your lecture notes, PDFs, DOCX slides, or TXT study materials into the secure uploader.',
      icon: UploadCloud
    },
    { 
      num: '02', 
      title: 'AI Analyzes Content', 
      desc: 'Google Gemini 2.5 Flash scans the text structure to map concepts, generate definitions, and construct practice sets.',
      icon: Sparkles
    },
    { 
      num: '03', 
      title: 'Learn Faster', 
      desc: 'Study interactive modules, run time-pressured quizzes, and conquer your exams with absolute confidence.',
      icon: Award
    }
  ];

  return (
    <div className={`min-h-screen overflow-x-hidden font-sans ${
      darkMode ? 'bg-[#0F172A] text-slate-100' : 'bg-slate-50 text-slate-800'
    }`}>
      
      {/* Decorative background glows (Dark Mode only) */}
      {darkMode && (
        <div className="absolute top-0 w-full overflow-hidden h-[1000px] pointer-events-none select-none z-0">
          <div className="absolute top-[-30%] left-[-20%] w-[70vw] h-[70vw] rounded-full bg-primary/10 blur-[150px]" />
          <div className="absolute top-[-10%] right-[-10%] w-[60vw] h-[60vw] rounded-full bg-secondary/10 blur-[150px]" />
          <div className="absolute top-[40%] left-[30%] w-[50vw] h-[50vw] rounded-full bg-accent/5 blur-[120px]" />
        </div>
      )}

      {/* Header / Navbar */}
      <nav className="relative max-w-7xl mx-auto px-6 h-20 flex items-center justify-between z-10 border-b border-slate-200/10">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-primary to-secondary p-2.5 rounded-xl text-white shadow-premium">
            <GraduationCap className="h-6 w-6" />
          </div>
          <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent font-display">
            StudyBuddy AI
          </span>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard')}
            className={`hidden sm:block text-sm font-semibold hover:text-primary transition-colors ${
              darkMode ? 'text-slate-350' : 'text-slate-600'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-primary to-secondary text-white rounded-xl text-sm font-bold shadow-premium hover:opacity-90 transition-all hover:scale-102"
          >
            Get Started
            <ArrowRight size={14} />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-6 pt-16 sm:pt-24 pb-20 z-10">
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="text-center max-w-4xl mx-auto"
        >
          {/* Badge */}
          <motion.div 
            variants={itemVariants}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary dark:text-primary-light text-xs font-bold mb-6"
          >
            <Sparkles size={12} />
            <span>Google Gemini 2.5 Flash Integrated</span>
          </motion.div>

          {/* Heading */}
          <motion.h1 
            variants={itemVariants}
            className="text-4xl sm:text-6xl font-extrabold leading-none tracking-tight font-display mb-6"
          >
            Transform Your Notes into{' '}
            <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent animate-gradient">
              Knowledge
            </span>{' '}
            with AI
          </motion.h1>

          {/* Subheading */}
          <motion.p 
            variants={itemVariants}
            className={`text-base sm:text-lg max-w-2xl mx-auto mb-10 leading-relaxed ${
              darkMode ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            Upload your lecture slides, notes, or textbook chapters and instantly generate summaries, interactive quizzes, fluid 3D flashcards, and calendar study plans. Learn smarter, test faster.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div 
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-primary to-secondary text-white rounded-2xl text-base font-extrabold shadow-premium hover:opacity-95 hover:scale-102 transition-all active:scale-98"
            >
              Get Started Free
              <ArrowRight size={16} />
            </button>
            <button
              onClick={() => setShowDemoModal(true)}
              className={`w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-2xl text-base font-extrabold border transition-all ${
                darkMode 
                  ? 'bg-slate-900/60 border-slate-800 hover:bg-slate-900 text-slate-200' 
                  : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700'
              }`}
            >
              <Play size={16} className="text-secondary fill-secondary" />
              Watch Demo
            </button>
          </motion.div>

          {/* Simulated App Dashboard Widget Mockup */}
          <motion.div
            variants={itemVariants}
            className={`rounded-3xl border p-4 sm:p-6 shadow-2xl relative select-none ${
              darkMode 
                ? 'bg-slate-900/40 border-slate-800/80 backdrop-blur-md shadow-black/40' 
                : 'bg-white border-slate-200 shadow-slate-200/50'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-200/10 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className={`text-[10px] font-semibold tracking-wider uppercase ml-2 ${
                  darkMode ? 'text-slate-500' : 'text-slate-400'
                }`}>StudyBuddy AI Workspace</span>
              </div>
              <div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
              <div className="p-4 rounded-2xl bg-gradient-to-tr from-primary/10 to-transparent border border-primary/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-primary">Summary Engine</span>
                  <BookMarked size={14} className="text-primary" />
                </div>
                <div className="h-2 w-3/4 bg-slate-300 dark:bg-slate-700 rounded mb-1.5" />
                <div className="h-2 w-1/2 bg-slate-300 dark:bg-slate-700 rounded mb-1.5" />
                <div className="h-2 w-5/6 bg-slate-300 dark:bg-slate-700 rounded" />
              </div>
              <div className="p-4 rounded-2xl bg-gradient-to-tr from-secondary/10 to-transparent border border-secondary/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-secondary">Active Recall Deck</span>
                  <Layers size={14} className="text-secondary" />
                </div>
                <div className="h-2 w-2/3 bg-slate-300 dark:bg-slate-700 rounded mb-1.5" />
                <div className="h-2 w-5/6 bg-slate-300 dark:bg-slate-700 rounded mb-1.5" />
                <div className="h-2 w-1/3 bg-slate-300 dark:bg-slate-700 rounded" />
              </div>
              <div className="p-4 rounded-2xl bg-gradient-to-tr from-accent/10 to-transparent border border-accent/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-accent">Smart Quizzer</span>
                  <HelpCircle size={14} className="text-accent" />
                </div>
                <div className="h-2.5 w-1/2 bg-slate-300 dark:bg-slate-700 rounded mb-2" />
                <div className="flex gap-1.5">
                  <div className="h-5 w-14 bg-primary/20 rounded-md" />
                  <div className="h-5 w-14 bg-slate-200 dark:bg-slate-800 rounded-md" />
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Features Grid Section */}
      <section className={`py-20 sm:py-28 relative ${
        darkMode ? 'bg-slate-900/30' : 'bg-slate-100/50'
      }`}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display mb-4">
              Equipped with Everything You Need
            </h2>
            <p className={`text-sm sm:text-base leading-relaxed ${
              darkMode ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Our comprehensive study tools are fully integrated, using state-of-the-art AI to dynamically scan your uploaded notes and feed every interactive page.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {features.map((feat, idx) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -8, transition: { duration: 0.2 } }}
                className={`p-6 sm:p-8 rounded-3xl border transition-all hover:shadow-xl group ${
                  darkMode 
                    ? 'bg-slate-900 border-slate-800 hover:border-slate-750 shadow-black/20' 
                    : 'bg-white border-slate-200 hover:border-slate-300 shadow-slate-100'
                }`}
              >
                <div className={`bg-gradient-to-tr ${feat.color} p-3 rounded-2xl w-fit text-white mb-6 shadow-md`}>
                  <feat.icon size={22} />
                </div>
                <h3 className="text-xl font-bold font-display mb-3 group-hover:text-primary transition-colors">
                  {feat.title}
                </h3>
                <p className={`text-xs sm:text-sm leading-relaxed ${
                  darkMode ? 'text-slate-450' : 'text-slate-500'
                }`}>
                  {feat.desc}
                </p>
              </motion.div>
            ))}

            {/* Micro FAQ Card to fill grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 5 * 0.1 }}
              className={`p-6 sm:p-8 rounded-3xl border text-center flex flex-col justify-center items-center ${
                darkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <Users className="text-primary h-8 w-8 mb-4 animate-pulse-subtle" />
              <h4 className="font-bold text-sm mb-1.5">For Students of All Fields</h4>
              <p className={`text-xs max-w-xs mx-auto mb-4 ${
                darkMode ? 'text-slate-450' : 'text-slate-500'
              }`}>
                Perfect for engineering, biology, humanities, chemistry, law, and history notes.
              </p>
              <button 
                onClick={() => navigate('/dashboard')}
                className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
              >
                Try the dashboard
                <ArrowRight size={10} />
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works (Steps) Section */}
      <section className="py-20 sm:py-28 max-w-7xl mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display mb-4">
            Master Any Course in 3 Simple Steps
          </h2>
          <p className={`text-sm sm:text-base leading-relaxed ${
            darkMode ? 'text-slate-400' : 'text-slate-600'
          }`}>
            We bridge the gap between lecture slides and active recall, saving you dozens of study hours.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 relative">
          {/* Decorative connector line (Desktop only) */}
          <div className="hidden lg:block absolute top-[40px] left-[15%] right-[15%] h-[2px] bg-slate-250 dark:bg-slate-800 z-0" />
          
          {steps.map((step, idx) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.15 }}
              className="flex flex-col items-center text-center relative z-10"
            >
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 border border-primary/20 flex items-center justify-center text-primary font-extrabold text-2xl shadow-inner mb-6 relative">
                <step.icon size={22} className="text-primary dark:text-primary-light" />
                <span className="absolute -bottom-2 -right-2 bg-slate-900 border border-slate-700 dark:bg-white dark:border-slate-200 text-white dark:text-slate-900 rounded-full h-6 w-6 flex items-center justify-center text-[10px] font-bold">
                  {step.num}
                </span>
              </div>
              <h3 className="text-lg font-bold font-display mb-2">{step.title}</h3>
              <p className={`text-xs sm:text-sm max-w-xs leading-relaxed ${
                darkMode ? 'text-slate-400' : 'text-slate-500'
              }`}>
                {step.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Brand CTA Callout */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <div className="rounded-3xl bg-gradient-to-r from-primary to-secondary p-8 sm:p-12 relative overflow-hidden shadow-2xl text-white text-center">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-white/5 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-3xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-extrabold font-display mb-4">
              Ready to Accelerate Your Learning?
            </h2>
            <p className="text-slate-100 max-w-xl mx-auto text-sm sm:text-base leading-relaxed mb-8">
              Join thousands of students turning complex lecture PDF slides into structured knowledge nodes. Get started for free today.
            </p>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-8 py-4 bg-white text-primary rounded-2xl text-base font-extrabold shadow-lg hover:bg-slate-50 active:scale-98 transition-all hover:scale-102"
            >
              Open Active Workspace
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={`border-t py-12 ${
        darkMode ? 'border-slate-900 bg-slate-950/30' : 'border-slate-200 bg-slate-100/30'
      }`}>
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="text-primary h-6 w-6" />
            <span className="font-extrabold text-sm tracking-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              StudyBuddy AI
            </span>
          </div>
          <div className="flex items-center gap-6 text-xs text-slate-500">
            <button onClick={() => navigate('/dashboard')} className="hover:underline">Dashboard</button>
            <span>•</span>
            <span className="select-none">"Learn Smarter with AI"</span>
            <span>•</span>
            <span>SkillsBuild Demo</span>
          </div>
          <p className="text-xs text-slate-500">
            © 2026 StudyBuddy AI. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Watch Demo Modal */}
      <AnimatePresence>
        {showDemoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6"
            onClick={() => setShowDemoModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className={`max-w-2xl w-full rounded-3xl p-6 sm:p-8 relative border shadow-2xl ${
                darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-2xl font-bold font-display mb-2 flex items-center gap-2">
                <Sparkles className="text-primary" />
                StudyBuddy AI Demonstration
              </h3>
              <p className={`text-xs sm:text-sm mb-6 leading-relaxed ${
                darkMode ? 'text-slate-400' : 'text-slate-600'
              }`}>
                This application acts as a completely active study companion. We use Google Gemini 2.5 Flash on the backend to parse textbook PDFs/DOCXs, generate formatted summaries, create flashcard items, build custom interactive study schedules, and fuel a full context-locked chat assistant!
              </p>
              
              <div className="rounded-2xl bg-slate-950 p-6 border border-slate-900 text-left font-mono text-xs text-slate-400 space-y-3 mb-6 select-none max-h-48 overflow-y-auto">
                <p className="text-primary font-bold">// Initializing backend configurations...</p>
                <p className="text-green-500">✔ Loaded Google Gemini 2.5 Flash API connector</p>
                <p className="text-green-500">✔ Structured JSON formats mapping online</p>
                <p className="text-indigo-400">✔ Ready to study: Quantum Physics & Biology preloaded</p>
                <p className="text-slate-500">$ python app.py --port 5000</p>
                <p className="text-slate-500">&gt; Backend server listening on http://localhost:5000</p>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setShowDemoModal(false);
                    navigate('/dashboard');
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-primary to-secondary text-white rounded-xl text-xs font-bold shadow-premium hover:opacity-90 transition-all hover:scale-102"
                >
                  Enter Workspace
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default LandingPage;
