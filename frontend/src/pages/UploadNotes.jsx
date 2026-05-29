import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle, 
  AlertTriangle, 
  Trash2, 
  ChevronRight,
  Loader2,
  Sparkles,
  ShieldCheck,
  Search
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';

const UploadNotes = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { 
    documents, 
    activeDocumentId, 
    setActiveDocumentId, 
    uploadDocument, 
    deleteDocument, 
    darkMode 
  } = useStudy();

  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  
  // Upload States: 'idle', 'uploading', 'analyzing', 'completing', 'success', 'error'
  const [uploadStatus, setUploadStatus] = useState('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [uploadedDocInfo, setUploadedDocInfo] = useState(null);

  // Drag and drop handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  const processSelectedFile = (selectedFile) => {
    // Validate format
    const name = selectedFile.name;
    const ext = name.split('.').pop().toLowerCase();
    
    if (!['pdf', 'docx', 'txt'].includes(ext)) {
      setErrorMessage('Unsupported file format. Please upload PDF, DOCX, or TXT.');
      setUploadStatus('error');
      return;
    }

    setFile(selectedFile);
    startSimulatedUpload(selectedFile);
  };

  // Dynamic uploader simulation with state shifts
  const startSimulatedUpload = async (uploadingFile) => {
    setUploadStatus('uploading');
    setUploadProgress(0);
    setErrorMessage('');
    
    // 1. Simulate Uploading raw bytes
    const uploadInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(uploadInterval);
          startAnalyzingPhase(uploadingFile);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  const startAnalyzingPhase = async (uploadingFile) => {
    setUploadStatus('analyzing');
    setUploadProgress(45);
    
    // 2. Perform text parsing and Gemini registration API call
    try {
      const doc = await uploadDocument(uploadingFile);
      setUploadedDocInfo(doc);
      
      // Simulate finishing animations
      setTimeout(() => {
        setUploadStatus('completing');
        setUploadProgress(90);
        
        setTimeout(() => {
          setUploadStatus('success');
          setUploadProgress(100);
        }, 1000);
      }, 1000);
      
    } catch (err) {
      console.error(err);
      setErrorMessage(err.message || 'Verification failed during file parsing.');
      setUploadStatus('error');
    }
  };

  const resetUploader = () => {
    setFile(null);
    setUploadStatus('idle');
    setUploadProgress(0);
    setErrorMessage('');
    setUploadedDocInfo(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="max-w-4xl mx-auto space-y-8 p-4 sm:p-6"
    >
      <div className="text-left">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display">Notes Ingestion Hub</h2>
        <p className={`text-xs sm:text-sm mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
          Upload new textbooks, handouts, or class summaries. Files are fully parsed by AI to build your interactive workspace.
        </p>
      </div>

      {/* Main Drag-Drop Upload Area Card */}
      <div className={`p-6 sm:p-8 rounded-3xl border transition-all ${
        darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
      }`}>
        <AnimatePresence mode="wait">
          
          {/* STATE 1: IDLE */}
          {uploadStatus === 'idle' && (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={triggerFileInput}
              className={`border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${
                dragActive
                  ? 'border-primary bg-primary/5 scale-99'
                  : 'border-slate-350 dark:border-slate-800 hover:border-primary dark:hover:border-primary/60 hover:bg-slate-50 dark:hover:bg-slate-850/30'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".pdf,.docx,.txt"
                onChange={handleFileChange}
              />
              <div className="p-4 bg-primary/10 rounded-2xl text-primary mb-6 animate-pulse-subtle">
                <UploadCloud className="h-8 w-8" />
              </div>
              <h3 className="font-bold text-lg font-display mb-2">Drag and drop your study notes</h3>
              <p className={`text-xs max-w-xs mx-auto mb-6 ${darkMode ? 'text-slate-450' : 'text-slate-500'}`}>
                Supports <span className="font-semibold text-primary">PDF, DOCX, and TXT</span> files up to 16MB.
              </p>
              <button 
                type="button"
                className="px-5 py-2.5 bg-gradient-to-r from-primary to-secondary text-white rounded-xl text-xs font-bold shadow-premium hover:opacity-90 transition-opacity"
              >
                Browse Files
              </button>
            </motion.div>
          )}

          {/* STATE 2: UPLOADING / ANALYZING / COMPLETING */}
          {['uploading', 'analyzing', 'completing'].includes(uploadStatus) && (
            <motion.div
              key="progress"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-10 text-center flex flex-col items-center max-w-md mx-auto"
            >
              {/* Spinner anim */}
              <div className="relative mb-6">
                <Loader2 className="h-12 w-12 text-primary animate-spin" />
                {uploadStatus === 'analyzing' && (
                  <Sparkles className="h-5 w-5 text-secondary absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                )}
              </div>

              <h3 className="font-bold text-base font-display mb-1.5 uppercase tracking-wide text-primary">
                {uploadStatus === 'uploading' && 'Uploading Raw Notes...'}
                {uploadStatus === 'analyzing' && 'AI Text Extraction & Mapping...'}
                {uploadStatus === 'completing' && 'Structuring Learning Pages...'}
              </h3>
              
              <p className={`text-xs mb-6 ${darkMode ? 'text-slate-400' : 'text-slate-550'}`}>
                {file?.name} ({(file?.size / 1024).toFixed(1)} KB)
              </p>

              {/* Progress gauge */}
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden mb-3">
                <motion.div
                  className="bg-gradient-to-r from-primary to-secondary h-full rounded-full"
                  animate={{ width: `${uploadProgress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              
              {/* Status details indicators */}
              <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                {uploadStatus === 'uploading' && <FileText size={10} />}
                {uploadStatus === 'analyzing' && <Search size={10} className="animate-pulse" />}
                {uploadStatus === 'completing' && <ShieldCheck size={10} className="text-green-500" />}
                <span className="font-medium">
                  {uploadStatus === 'uploading' && `Loaded bytes: ${uploadProgress}%`}
                  {uploadStatus === 'analyzing' && 'Google Gemini 2.5 Flash scanning text blocks...'}
                  {uploadStatus === 'completing' && 'Finalizing structured definitions and quiz setups.'}
                </span>
              </div>
            </motion.div>
          )}

          {/* STATE 3: SUCCESS */}
          {uploadStatus === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="py-6 text-center flex flex-col items-center max-w-sm mx-auto"
            >
              <div className="p-4 bg-emerald-500/10 text-emerald-500 rounded-full mb-6">
                <CheckCircle className="h-10 w-10 animate-bounce" />
              </div>
              <h3 className="font-black text-xl font-display mb-1.5">Note Fully Mastered!</h3>
              <p className={`text-xs mb-2 leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-550'}`}>
                <span className="font-bold text-slate-200 dark:text-slate-800 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded mr-1">
                  {uploadedDocInfo?.name}
                </span> 
                has been successfully uploaded, parsed, and logged as your active note.
              </p>
              
              <div className="flex gap-3 w-full mt-6">
                <button
                  onClick={resetUploader}
                  className={`flex-1 py-2.5 rounded-xl border text-xs font-bold transition-colors ${
                    darkMode
                      ? 'bg-slate-900 border-slate-800 hover:bg-slate-850'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Upload Another
                </button>
                <button
                  onClick={() => navigate('/summary')}
                  className="flex-1 py-2.5 bg-gradient-to-r from-primary to-secondary text-white rounded-xl text-xs font-bold shadow-premium hover:opacity-90 flex items-center justify-center gap-1"
                >
                  Start Studying
                  <ChevronRight size={12} />
                </button>
              </div>
            </motion.div>
          )}

          {/* STATE 4: ERROR */}
          {uploadStatus === 'error' && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-6 text-center flex flex-col items-center max-w-sm mx-auto"
            >
              <div className="p-4 bg-red-500/10 text-red-500 rounded-full mb-6">
                <AlertTriangle className="h-10 w-10" />
              </div>
              <h3 className="font-black text-lg font-display mb-2 text-red-500">Ingestion Failure</h3>
              <p className={`text-xs mb-6 leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-550'}`}>
                {errorMessage || 'An error occurred during note uploading. Please inspect file contents.'}
              </p>
              <button
                onClick={resetUploader}
                className="w-full py-2.5 bg-primary text-white rounded-xl text-xs font-bold shadow-md hover:bg-primary-dark"
              >
                Try Again
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Uploaded Documents List */}
      <div className={`p-6 rounded-3xl border ${
        darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150 shadow-sm'
      }`}>
        <h3 className="font-bold text-base font-display mb-6 text-left">Document Repository</h3>
        {documents.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">No uploaded materials yet.</p>
        ) : (
          <div className="space-y-3">
            {documents.map((doc) => {
              const isActive = doc.id === activeDocumentId;
              const sizeKB = (doc.size / 1024).toFixed(1);

              return (
                <div 
                  key={doc.id}
                  className={`p-4 rounded-2xl border transition-all flex items-center justify-between text-left ${
                    isActive
                      ? 'bg-primary/5 border-primary/30'
                      : 'border-slate-200/10 hover:bg-slate-150/20 dark:hover:bg-slate-850/20'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`p-2.5 rounded-xl ${
                      isActive ? 'bg-primary/10 text-primary' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                    }`}>
                      <FileText size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className={`text-xs font-bold truncate max-w-[200px] sm:max-w-xs ${isActive ? 'text-primary dark:text-primary-light' : ''}`}>
                        {doc.name}
                      </p>
                      <p className={`text-[10px] truncate ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                        {sizeKB} KB • {doc.id.includes('demo') ? 'Demo System Notes' : 'User Upload'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setActiveDocumentId(doc.id)}
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors ${
                        isActive
                          ? 'bg-primary text-white pointer-events-none'
                          : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-450'
                      }`}
                    >
                      {isActive ? 'Active' : 'Set Active'}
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
                      className={`p-2 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-500 transition-colors ${
                        doc.id.includes('demo') ? 'opacity-30 cursor-not-allowed' : ''
                      }`}
                      title={doc.id.includes('demo') ? 'Demo system note cannot be deleted' : 'Delete file'}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </motion.div>
  );
};

export default UploadNotes;
