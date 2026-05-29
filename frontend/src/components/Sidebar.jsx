import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  UploadCloud, 
  BookOpen, 
  HelpCircle, 
  Layers, 
  MessageSquare, 
  Calendar,
  ChevronLeft,
  ChevronRight,
  GraduationCap
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';

const Sidebar = ({ mobileOpen, setMobileOpen }) => {
  const { darkMode } = useStudy();
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Upload Notes', path: '/upload', icon: UploadCloud },
    { name: 'Summary', path: '/summary', icon: BookOpen },
    { name: 'Quiz Generator', path: '/quiz', icon: HelpCircle },
    { name: 'Flashcards', path: '/flashcards', icon: Layers },
    { name: 'AI Chat', path: '/chat', icon: MessageSquare },
    { name: 'Study Planner', path: '/planner', icon: Calendar },
  ];

  const sidebarVariants = {
    expanded: { width: 260 },
    collapsed: { width: 80 }
  };

  const navItemVariants = {
    hover: { scale: 1.02, x: 4 },
    tap: { scale: 0.98 }
  };

  const SidebarContent = () => (
    <div className="h-full flex flex-col justify-between py-6">
      <div>
        {/* Logo and header */}
        <div className={`px-6 flex items-center justify-between mb-8 ${collapsed ? 'justify-center' : ''}`}>
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-primary to-secondary p-2.5 rounded-xl shadow-premium text-white flex items-center justify-center">
              <GraduationCap className="h-6 w-6" />
            </div>
            {!collapsed && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col"
              >
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent font-display">
                  StudyBuddy
                </span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                  AI Scholar
                </span>
              </motion.div>
            )}
          </div>

          {/* Collapse toggle (Desktop only) */}
          {!mobileOpen && (
            <button 
              onClick={() => setCollapsed(!collapsed)}
              className="hidden md:flex p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
            >
              {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
          )}
        </div>

        {/* Navigation list */}
        <nav className="px-3 space-y-1.5">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen && setMobileOpen(false)}
              className={({ isActive }) => 
                `flex items-center gap-4 py-3 px-4 rounded-xl font-medium transition-all duration-200 group ${
                  isActive 
                    ? 'bg-gradient-to-r from-primary/10 to-secondary/10 text-primary dark:text-primary-light border-l-4 border-primary' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
                } ${collapsed ? 'justify-center px-0' : ''}`
              }
            >
              <item.icon className="h-5 w-5 flex-shrink-0" />
              {!collapsed && (
                <motion.span 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm font-sans"
                >
                  {item.name}
                </motion.span>
              )}
              {collapsed && (
                <div className="absolute left-20 bg-slate-900 text-white text-xs px-2.5 py-1.5 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 shadow-md font-sans whitespace-nowrap z-50">
                  {item.name}
                </div>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Footer / Brand tagline */}
      {!collapsed && (
        <div className="px-6 py-4 mx-4 rounded-2xl bg-gradient-to-tr from-primary/5 to-secondary/5 border border-primary/10">
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center font-medium leading-relaxed">
            "Learn Smarter with AI"
          </p>
          <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-gradient-to-r from-primary to-accent h-full w-[45%] rounded-full animate-pulse-subtle"></div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={`fixed top-0 bottom-0 left-0 w-[260px] z-50 md:hidden border-r shadow-2xl ${
              darkMode ? 'glass-panel-dark' : 'glass-panel-light'
            }`}
          >
            <SidebarContent />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <motion.aside
        animate={collapsed ? 'collapsed' : 'expanded'}
        variants={sidebarVariants}
        transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1.0] }}
        className={`hidden md:block sticky top-0 h-screen border-r flex-shrink-0 z-30 transition-colors ${
          darkMode ? 'glass-panel-dark' : 'glass-panel-light'
        }`}
      >
        <SidebarContent />
      </motion.aside>
    </>
  );
};

export default Sidebar;
