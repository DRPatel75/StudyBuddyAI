import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { StudyProvider, useStudy } from './context/StudyContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import UploadNotes from './pages/UploadNotes';
import AISummary from './pages/AISummary';
import QuizGenerator from './pages/QuizGenerator';
import Flashcards from './pages/Flashcards';
import AIChat from './pages/AIChat';
import StudyPlanner from './pages/StudyPlanner';

// AppLayout houses the responsive viewport shell, matching context-locked styles
const AppLayout = () => {
  const location = useLocation();
  const { darkMode } = useStudy();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // If viewing the Landing Page, hide Sidebar/Navbar headers to render a gorgeous full-bleed screen
  const isLandingPage = location.pathname === '/';

  if (isLandingPage) {
    return (
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<LandingPage />} />
        </Routes>
      </AnimatePresence>
    );
  }

  return (
    <div className={`min-h-screen flex transition-colors duration-300 overflow-hidden ${
      darkMode ? 'bg-[#0F172A] text-slate-100' : 'bg-slate-55 text-slate-800'
    }`}>
      {/* Collapsible Sidebar Navigation */}
      <Sidebar mobileOpen={mobileSidebarOpen} setMobileOpen={setMobileSidebarOpen} />

      {/* Internal Workspace panels */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Navbar */}
        <Navbar setMobileOpen={setMobileSidebarOpen} />
        
        {/* Interactive Page Viewport */}
        <main className="flex-1 overflow-y-auto relative bg-transparent">
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/upload" element={<UploadNotes />} />
              <Route path="/summary" element={<AISummary />} />
              <Route path="/quiz" element={<QuizGenerator />} />
              <Route path="/flashcards" element={<Flashcards />} />
              <Route path="/chat" element={<AIChat />} />
              <Route path="/planner" element={<StudyPlanner />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <StudyProvider>
        <AppLayout />
      </StudyProvider>
    </Router>
  );
}

export default App;
