import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Layers, 
  Sparkles, 
  ArrowLeft, 
  ArrowRight, 
  Shuffle, 
  Play, 
  Pause, 
  HelpCircle, 
  CheckCircle,
  AlertCircle,
  FileText,
  Bookmark
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';

const Flashcards = () => {
  const navigate = useNavigate();
  const { activeDocumentId, activeDocument, getFlashcards, darkMode, addStudySession, logActivity } = useStudy();

  const [cards, setCards] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Study states: mastered cards tracker
  const [masteredIds, setMasteredIds] = useState(new Set());
  const [studyFilter, setStudyFilter] = useState('all'); // 'all', 'review'

  // Auto-play States
  const [isPlaying, setIsPlaying] = useState(false);
  const playIntervalRef = useRef(null);

  // Fetch flashcards
  const fetchFlashcards = async (docId) => {
    setLoading(true);
    setError('');
    try {
      const data = await getFlashcards(docId);
      setCards(data || []);
      setCurrentIdx(0);
      setIsFlipped(false);
      setMasteredIds(new Set());
    } catch (err) {
      setError('Could not compile flashcards. Verify document text.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeDocumentId) {
      fetchFlashcards(activeDocumentId);
    }
  }, [activeDocumentId]);

  // Clean play loop on unmount
  useEffect(() => {
    return () => {
      if (playIntervalRef.current) clearInterval(playIntervalRef.current);
    };
  }, []);

  // Auto-play loop
  useEffect(() => {
    if (isPlaying) {
      playIntervalRef.current = setInterval(() => {
        // Automatically slide card
        setIsFlipped(false);
        setTimeout(() => {
          handleNext();
        }, 300);
      }, 4000); // 4 seconds per card
    } else {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
      }
    }

    return () => {
      if (playIntervalRef.current) clearInterval(playIntervalRef.current);
    };
  }, [isPlaying, currentIdx, cards]);

  const handleNext = () => {
    const filteredCards = getFilteredCards();
    if (filteredCards.length === 0) return;
    
    setIsFlipped(false);
    setCurrentIdx(prev => (prev + 1) % filteredCards.length);
  };

  const handlePrev = () => {
    const filteredCards = getFilteredCards();
    if (filteredCards.length === 0) return;
    
    setIsFlipped(false);
    setCurrentIdx(prev => (prev - 1 + filteredCards.length) % filteredCards.length);
  };

  const handleShuffle = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCards(prev => {
        const copy = [...prev];
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
      });
      setCurrentIdx(0);
      logActivity('Shuffled flashcards', activeDocument?.name, 'action');
    }, 200);
  };

  // Mastering toggles
  const toggleMastery = (cardId) => {
    const nextMastered = new Set(masteredIds);
    if (nextMastered.has(cardId)) {
      nextMastered.delete(cardId);
    } else {
      nextMastered.add(cardId);
      
      // Log incremental study log
      addStudySession(0.1); // add 6 minutes study time
    }
    setMasteredIds(nextMastered);

    // If all cards mastered, log milestone activity!
    if (nextMastered.size === cards.length && cards.length > 0) {
      logActivity('Mastered entire deck', activeDocument?.name, 'flashcard', '100% Mastered');
    }
  };

  const getFilteredCards = () => {
    if (studyFilter === 'review') {
      return cards.filter(c => !masteredIds.has(c.id));
    }
    return cards;
  };

  // --- RENDERS ---

  if (!activeDocumentId) {
    return (
      <div className="max-w-md mx-auto py-16 text-center flex flex-col items-center justify-center p-4">
        <div className="p-4 bg-primary/10 rounded-full text-primary mb-6 animate-pulse-subtle">
          <Layers className="h-10 w-10" />
        </div>
        <h3 className="font-black text-xl font-display mb-2">No Active Note Selected</h3>
        <p className={`text-xs mb-8 leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-550'}`}>
          Select an active study note to generate interactive active recall cards and practice definitions.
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

  const activeDeck = getFilteredCards();
  const currentCard = activeDeck[currentIdx] || null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="max-w-3xl mx-auto space-y-6 p-4 sm:p-6 text-left"
    >
      {/* Header and filters */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display">Active Recall Cards</h2>
            <div className="p-1 rounded bg-emerald-500/10 text-emerald-500"><Sparkles size={14} /></div>
          </div>
          <p className="text-[11px] font-semibold text-slate-455 mt-1 flex items-center gap-1">
            <FileText size={10} className="text-primary" />
            Context Note: <span className="text-primary dark:text-primary-light font-bold truncate max-w-[200px]">{activeDocument?.name}</span>
          </p>
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          {['all', 'review'].map((f) => (
            <button
              key={f}
              onClick={() => {
                setStudyFilter(f);
                setCurrentIdx(0);
                setIsFlipped(false);
              }}
              className={`px-3.5 py-1.5 rounded-xl border text-[10px] uppercase font-bold tracking-wider transition-colors ${
                studyFilter === f
                  ? 'bg-primary/10 border-primary text-primary font-extrabold shadow-sm'
                  : 'bg-transparent border-slate-205 hover:bg-slate-150/10 dark:hover:bg-slate-850/35 text-slate-500'
              }`}
            >
              {f === 'all' ? 'All Cards' : 'Needs Practice'}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        
        {loading && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="py-24 text-center flex flex-col items-center justify-center space-y-4"
          >
            <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
            <h3 className="font-extrabold text-sm font-display">Compiling vocabulary cards...</h3>
            <p className="text-[10px] text-slate-500 font-semibold">Gemini AI parsing terms and structural summaries</p>
          </motion.div>
        )}

        {error && !loading && (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-16 text-center text-red-500 flex flex-col items-center justify-center space-y-2"
          >
            <AlertCircle size={28} />
            <p className="text-xs font-bold">{error}</p>
          </motion.div>
        )}

        {!loading && !error && cards.length === 0 && (
          <motion.div
            key="empty"
            className="py-16 text-center flex flex-col items-center justify-center"
          >
            <HelpCircle size={32} className="text-slate-500 mb-2" />
            <p className="text-xs text-slate-500 font-bold">No active recall flashcards available.</p>
          </motion.div>
        )}

        {/* STUDY PORTAL */}
        {!loading && !error && cards.length > 0 && (
          <motion.div
            key="study"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            
            {/* Cards statistics display */}
            <div className="flex justify-between items-center bg-slate-100 dark:bg-slate-900 border border-slate-205/30 p-4 rounded-2xl text-xs font-bold">
              <span className="text-slate-550 dark:text-slate-400">
                Card <span className="text-primary font-mono">{activeDeck.length > 0 ? currentIdx + 1 : 0}</span> of <span className="font-mono">{activeDeck.length}</span>
              </span>
              
              <div className="flex items-center gap-1.5 text-emerald-500">
                <CheckCircle size={14} />
                <span>{masteredIds.size} / {cards.length} Mastered</span>
              </div>
            </div>

            {/* Mastery progress gauge */}
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-full rounded-full transition-all duration-300"
                style={{ width: `${(masteredIds.size / cards.length) * 100}%` }}
              />
            </div>

            {activeDeck.length === 0 ? (
              <div className={`p-12 text-center rounded-3xl border ${
                darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150'
              }`}>
                <CheckCircle size={36} className="text-emerald-500 mx-auto mb-4 animate-bounce" />
                <h3 className="font-black text-xl font-display mb-1.5">You've mastered this deck!</h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto mb-6 leading-relaxed">
                  Every card has been checked off. Toggle 'All Cards' above or upload fresh slides to learn more!
                </p>
                <button
                  onClick={() => setStudyFilter('all')}
                  className="px-6 py-2.5 bg-primary text-white rounded-xl text-xs font-bold shadow-md hover:bg-primary-dark"
                >
                  Restart Study
                </button>
              </div>
            ) : (
              currentCard && (
                /* 3D PERSPECTIVE FLIP CARD WIDGET */
                <div 
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="w-full h-80 sm:h-96 cursor-pointer perspective-1000 select-none group"
                >
                  <div 
                    className={`w-full h-full relative duration-500 transform-style-3d transition-transform ${
                      isFlipped ? 'rotate-y-180' : ''
                    }`}
                  >
                    
                    {/* FRONT OF THE CARD (Term) */}
                    <div className={`absolute inset-0 w-full h-full p-6 sm:p-8 rounded-3xl border backface-hidden flex flex-col justify-between transition-all ${
                      darkMode 
                        ? 'bg-slate-900 border-slate-800 text-white shadow-black/40 group-hover:border-primary/20' 
                        : 'bg-white border-slate-200 text-slate-800 shadow-slate-100 group-hover:border-primary/20'
                    }`}>
                      <div className="flex justify-between items-center text-slate-400">
                        <span className="text-[10px] font-bold uppercase tracking-widest font-mono">Click to Flip</span>
                        <Layers size={16} className="text-primary animate-pulse-subtle" />
                      </div>
                      <div className="text-center py-10">
                        <h3 className="text-2xl sm:text-4xl font-extrabold font-display leading-tight">
                          {currentCard.term}
                        </h3>
                      </div>
                      <div className="flex justify-center text-[10px] text-slate-400 bg-slate-100 dark:bg-slate-850 p-2 rounded-xl border border-slate-200/5">
                        💡 Click anywhere on the card to reveal explanation
                      </div>
                    </div>

                    {/* BACK OF THE CARD (Definition) */}
                    <div className={`absolute inset-0 w-full h-full p-6 sm:p-8 rounded-3xl border backface-hidden rotate-y-180 flex flex-col justify-between transition-all ${
                      darkMode 
                        ? 'bg-slate-900 border-slate-800 text-white' 
                        : 'bg-white border-slate-200 text-slate-800 shadow-sm'
                    }`}>
                      <div className="flex justify-between items-center text-slate-400 border-b border-slate-200/5 pb-2.5">
                        <span className="text-[10px] font-bold uppercase tracking-widest font-mono text-secondary">Correct definition</span>
                        <Bookmark size={15} className="text-secondary" />
                      </div>
                      
                      <div className="flex-1 flex flex-col justify-center text-left py-4 space-y-4">
                        <p className={`text-sm sm:text-base leading-relaxed ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                          {currentCard.definition}
                        </p>
                        
                        {currentCard.hint && (
                          <div className="p-3 bg-secondary/5 border border-secondary/15 rounded-xl text-[11px] text-secondary font-medium flex gap-2">
                            <Sparkles size={11} className="flex-shrink-0 mt-0.5" />
                            <span><strong className="font-bold">Hint:</strong> {currentCard.hint}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-center text-[10px] text-slate-400">
                        ↩ Click card again to see the main term
                      </div>
                    </div>

                  </div>
                </div>
              )
            )}

            {/* Study controls & Navigation bar */}
            {activeDeck.length > 0 && currentCard && (
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-100 dark:bg-slate-900 border border-slate-205/30 p-4 rounded-3xl">
                
                {/* Auto Play & Shuffle */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className={`p-2.5 rounded-xl border transition-all text-xs font-bold flex items-center gap-1.5 ${
                      isPlaying 
                        ? 'bg-secondary text-white border-secondary animate-pulse' 
                        : darkMode 
                          ? 'bg-slate-950 border-slate-850 hover:bg-slate-850 text-slate-200' 
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                    title={isPlaying ? 'Pause Auto Play' : 'Auto Play Deck'}
                  >
                    {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                    {isPlaying ? 'Playing' : 'Auto Play'}
                  </button>
                  
                  <button
                    onClick={handleShuffle}
                    className={`p-2.5 rounded-xl border transition-all text-xs font-bold flex items-center gap-1.5 ${
                      darkMode 
                        ? 'bg-slate-950 border-slate-850 hover:bg-slate-850 text-slate-250' 
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                    title="Shuffle Cards"
                  >
                    <Shuffle size={14} />
                    Shuffle
                  </button>
                </div>

                {/* Mastery Toggles */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMastery(currentCard.id);
                  }}
                  className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
                    masteredIds.has(currentCard.id)
                      ? 'bg-emerald-500/10 border-emerald-500 text-emerald-500 font-extrabold shadow-sm'
                      : 'bg-transparent border-slate-200/15 hover:bg-slate-150/10 dark:hover:bg-slate-850/35 text-slate-455'
                  }`}
                >
                  <CheckCircle size={14} />
                  {masteredIds.has(currentCard.id) ? 'Mastered!' : 'Mark Mastered'}
                </button>

                {/* Arrows Navigation */}
                <div className="flex gap-2">
                  <button
                    onClick={handlePrev}
                    className={`p-2.5 rounded-xl border transition-colors ${
                      darkMode 
                        ? 'bg-slate-950 border-slate-850 hover:bg-slate-850 text-slate-200' 
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs'
                    }`}
                  >
                    <ArrowLeft size={14} />
                  </button>
                  <button
                    onClick={handleNext}
                    className={`p-2.5 rounded-xl border transition-colors ${
                      darkMode 
                        ? 'bg-slate-950 border-slate-850 hover:bg-slate-850 text-slate-200' 
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs'
                    }`}
                  >
                    <ArrowRight size={14} />
                  </button>
                </div>

              </div>
            )}

          </motion.div>
        )}

      </AnimatePresence>
    </motion.div>
  );
};

export default Flashcards;
