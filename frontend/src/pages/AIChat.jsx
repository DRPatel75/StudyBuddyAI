import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageSquare, 
  Sparkles, 
  Send, 
  Trash2, 
  Compass, 
  ArrowRight,
  FileText,
  User,
  GraduationCap
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';

const AIChat = () => {
  const navigate = useNavigate();
  const { activeDocumentId, activeDocument, sendChatMessage, darkMode, logActivity } = useStudy();

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  
  const messagesEndRef = useRef(null);

  const samplePrompts = [
    'Explain this chapter simply',
    'Give exam tips for this notes topic',
    'Create concise revision notes',
    'Generate important conceptual questions'
  ];

  // Auto scroll
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Set initial welcome message
  useEffect(() => {
    if (activeDocumentId) {
      setMessages([
        {
          id: 'welcome',
          sender: 'ai',
          text: `Hello! I'm your StudyBuddy AI scholar. I've successfully mapped the context of your notes: **"${activeDocument?.name}"**.\n\nAsk me details about equations, historic timelines, definitions, or click one of the suggested prompts below to jumpstart your active revision!`,
          time: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  }, [activeDocumentId]);

  const handleSend = async (textToSend = inputText) => {
    const text = textToSend.trim();
    if (!text) return;

    // Add User Message
    const userMsg = {
      id: Math.random().toString(36).substr(2, 9),
      sender: 'user',
      text: text,
      time: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      // Call Gemini backend via our Context wrapper
      const aiReply = await sendChatMessage(activeDocumentId, text, messages);
      
      const aiMsg = {
        id: Math.random().toString(36).substr(2, 9),
        sender: 'ai',
        text: aiReply,
        time: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
      };
      
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      const errMsg = {
        id: Math.random().toString(36).substr(2, 9),
        sender: 'ai',
        text: 'Sorry, I hit a brief communication lag connecting to the Gemini server. Please check your network or try again.',
        time: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
        error: true
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = () => {
    if (activeDocumentId) {
      setMessages([
        {
          id: 'welcome-reset',
          sender: 'ai',
          text: `Workspace chat cleared. Ready to study: **"${activeDocument?.name}"**. Ask me anything!`,
          time: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      logActivity('Cleared chat history', activeDocument?.name, 'action');
    }
  };

  // --- RENDERS ---

  if (!activeDocumentId) {
    return (
      <div className="max-w-md mx-auto py-16 text-center flex flex-col items-center justify-center p-4">
        <div className="p-4 bg-primary/10 rounded-full text-primary mb-6 animate-pulse-subtle">
          <MessageSquare className="h-10 w-10" />
        </div>
        <h3 className="font-black text-xl font-display mb-2">No Active Note Selected</h3>
        <p className={`text-xs mb-8 leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-550'}`}>
          Select an active study note to feed context into the ChatGPT conversational AI study buddy.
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="max-w-5xl mx-auto h-[calc(100vh-140px)] flex flex-col lg:flex-row gap-6 p-2 sm:p-4 text-left"
    >
      
      {/* LEFT PANEL: Context widget, quick filters (Desktop only) */}
      <div className={`hidden lg:flex flex-col justify-between w-64 p-5 rounded-3xl border flex-shrink-0 ${
        darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
      }`}>
        <div className="space-y-6">
          <div className="space-y-2">
            <h3 className="font-bold text-sm font-display uppercase tracking-wider text-slate-400">Context Lock</h3>
            <div className="p-3.5 bg-primary/5 border border-primary/20 rounded-2xl flex items-center gap-3">
              <FileText size={16} className="text-primary flex-shrink-0" />
              <span className="text-xs font-bold truncate text-primary dark:text-primary-light">
                {activeDocument?.name}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-bold text-sm font-display uppercase tracking-wider text-slate-400">Study Starters</h3>
            <div className="space-y-2">
              {samplePrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(p)}
                  className={`w-full p-2.5 rounded-xl border text-left text-[11px] font-semibold transition-all hover:scale-102 hover:border-primary/30 leading-normal ${
                    darkMode 
                      ? 'bg-slate-950 border-slate-850 hover:bg-slate-850 text-slate-300' 
                      : 'bg-slate-50 border-slate-205 hover:bg-slate-100 text-slate-600 shadow-xs'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={handleClearHistory}
          className="w-full py-2 bg-red-500/10 hover:bg-red-500/15 border border-red-500/20 text-red-500 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
        >
          <Trash2 size={12} />
          Clear Chat Logs
        </button>
      </div>

      {/* RIGHT PANEL: Chat box and bubble stream */}
      <div className={`flex-1 flex flex-col justify-between rounded-3xl border overflow-hidden ${
        darkMode ? 'bg-slate-900 border-slate-800 shadow-black/20' : 'bg-white border-slate-150 shadow-sm'
      }`}>
        {/* HUD Subtitle header for mobile screens */}
        <div className="lg:hidden flex justify-between items-center px-4 py-3 bg-slate-100 dark:bg-slate-950/60 border-b border-slate-200/10">
          <div className="flex items-center gap-2 text-xs truncate max-w-[200px]">
            <FileText size={13} className="text-primary" />
            <span className="font-bold truncate">{activeDocument?.name}</span>
          </div>
          <button
            onClick={handleClearHistory}
            className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-500"
            title="Clear Chat Logs"
          >
            <Trash2 size={13} />
          </button>
        </div>

        {/* Bubble stream panel container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            
            return (
              <div 
                key={msg.id}
                className={`flex gap-3 text-xs sm:text-sm text-left ${
                  isUser ? 'justify-end' : 'justify-start'
                }`}
              >
                {/* Robot Avatar (Left side only) */}
                {!isUser && (
                  <div className="h-8.5 w-8.5 rounded-xl bg-gradient-to-tr from-primary to-secondary p-0.5 text-white flex items-center justify-center flex-shrink-0 mt-1 select-none shadow-md">
                    <GraduationCap className="h-4.5 w-4.5" />
                  </div>
                )}

                {/* Message Body Bubble */}
                <div className={`max-w-[75%] rounded-2xl p-3.5 shadow-sm leading-relaxed border ${
                  isUser
                    ? 'bg-primary text-white border-primary-dark rounded-tr-none'
                    : darkMode
                      ? 'bg-slate-950 border-slate-850 text-slate-200 rounded-tl-none'
                      : 'bg-slate-100 border-slate-200 text-slate-800 rounded-tl-none'
                }`}>
                  <p className="whitespace-pre-wrap leading-relaxed font-semibold">
                    {msg.text}
                  </p>
                  
                  {/* Bubble timestamp */}
                  <span className={`text-[8.5px] mt-1.5 block text-right font-mono select-none ${
                    isUser ? 'text-slate-150' : 'text-slate-500'
                  }`}>
                    {msg.time}
                  </span>
                </div>

                {/* User Avatar (Right side only) */}
                {isUser && (
                  <div className="h-8.5 w-8.5 rounded-xl bg-slate-200 dark:bg-slate-850 p-2 text-slate-500 flex items-center justify-center flex-shrink-0 mt-1 select-none border border-slate-200/5">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            );
          })}

          {/* Dynamic typing dots loading indicator */}
          {loading && (
            <div className="flex gap-3 text-left">
              <div className="h-8.5 w-8.5 rounded-xl bg-gradient-to-tr from-primary to-secondary p-0.5 text-white flex items-center justify-center flex-shrink-0 mt-1 shadow-sm">
                <GraduationCap className="h-4.5 w-4.5 animate-pulse" />
              </div>
              
              <div className={`rounded-2xl p-4 border rounded-tl-none flex items-center ${
                darkMode ? 'bg-slate-950 border-slate-850 text-slate-200' : 'bg-slate-150 border-slate-200 text-slate-800'
              }`}>
                {/* Visual dots pulsing */}
                <div className="flex gap-1.5">
                  <div className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested prompts line for small screen displays */}
        <div className="lg:hidden flex gap-2 overflow-x-auto px-4 py-2 border-t border-slate-250/10">
          {samplePrompts.slice(0, 2).map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(p)}
              className="py-1.5 px-3 rounded-full border text-[10px] whitespace-nowrap bg-slate-950 border-slate-850 text-slate-300"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Input box field panel */}
        <div className="p-4 border-t border-slate-200/10 bg-slate-100/40 dark:bg-slate-950/20">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-3 relative"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={loading}
              placeholder="Ask a question about this active notes chapter..."
              className="w-full py-3.5 pl-4 pr-12 rounded-2xl border bg-transparent text-xs sm:text-sm font-semibold outline-none focus:border-primary border-slate-200/10 placeholder-slate-500 leading-normal transition-all"
            />
            
            <button
              type="submit"
              disabled={loading || !inputText.trim()}
              className="absolute right-2 p-2 bg-gradient-to-r from-primary to-secondary text-white rounded-xl shadow-md hover:opacity-90 disabled:opacity-40 transition-opacity flex items-center justify-center"
            >
              <Send size={14} />
            </button>
          </form>
        </div>

      </div>

    </motion.div>
  );
};

export default AIChat;
