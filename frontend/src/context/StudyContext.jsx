import React, { createContext, useContext, useState, useEffect } from 'react';

const StudyContext = createContext();

const API_BASE_URL = 'http://localhost:5000/api';

export const StudyProvider = ({ children }) => {
  const [documents, setDocuments] = useState([]);
  const [activeDocumentId, setActiveDocumentId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(true); // Default to premium dark mode!
  
  // Analytics and Study session logs
  const [studySessions, setStudySessions] = useState([
    { date: 'Mon', hours: 1.5, score: 85 },
    { date: 'Tue', hours: 2.0, score: 90 },
    { date: 'Wed', hours: 0.8, score: 70 },
    { date: 'Thu', hours: 3.2, score: 95 },
    { date: 'Fri', hours: 1.2, score: 88 },
    { date: 'Sat', hours: 2.5, score: 92 },
    { date: 'Sun', hours: 0, score: 0 }
  ]);
  const [recentActivities, setRecentActivities] = useState([
    { id: '1', action: 'Uploaded notes', item: 'Quantum Physics Basics.txt', time: '2 hours ago', type: 'upload' },
    { id: '2', action: 'Completed quiz', item: 'Cell Biology (Hard)', time: '5 hours ago', type: 'quiz', detail: 'Score: 4/4' },
    { id: '3', action: 'Created flashcards', item: 'Organic Chemistry Definitions', time: 'Yesterday', type: 'flashcard' }
  ]);

  // Dark Mode side effects
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      setDarkMode(savedTheme === 'dark');
    }
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Initialize: Fetch documents from Flask API
  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/documents`);
      if (response.ok) {
        const data = await response.json();
        setDocuments(data);
        if (data.length > 0 && !activeDocumentId) {
          // Set the first document as active (prefer the preloaded demo if present)
          const demoDoc = data.find(doc => doc.id.includes('demo')) || data[0];
          setActiveDocumentId(demoDoc.id);
        }
      } else {
        console.error('Failed to fetch documents from server');
        useLocalFallbackDocs();
      }
    } catch (error) {
      console.warn('Backend server not reachable. Running in client-side mockup mode.', error);
      useLocalFallbackDocs();
    } finally {
      setLoading(false);
    }
  };

  const useLocalFallbackDocs = () => {
    // Elegant fallback data if Flask API is offline
    const fallbackDocs = [
      {
        id: "quantum-physics-demo",
        name: "Quantum Physics Basics.txt",
        upload_time: new Date().toISOString(),
        size: 1450,
        preview: "Quantum physics is the study of matter and energy at the most fundamental level..."
      },
      {
        id: "cell-biology-demo",
        name: "Cell Biology & Metabolism.txt",
        upload_time: new Date().toISOString(),
        size: 1780,
        preview: "Cell biology is the branch of biology that studies the structure, function, and behavior..."
      }
    ];
    setDocuments(fallbackDocs);
    if (!activeDocumentId) {
      setActiveDocumentId("quantum-physics-demo");
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const activeDocument = documents.find(doc => doc.id === activeDocumentId) || null;

  // API wrappers

  const uploadDocument = async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${API_BASE_URL}/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Upload failed');
      }

      const newDoc = await response.json();
      setDocuments(prev => [newDoc, ...prev]);
      setActiveDocumentId(newDoc.id);
      
      // Log activity
      logActivity('Uploaded notes', newDoc.name, 'upload');
      return newDoc;
    } catch (error) {
      console.error('Upload API error:', error);
      // Client-side local simulation upload if API is offline
      return new Promise((resolve, reject) => {
        if (!file.name.match(/\.(pdf|docx|txt)$/i)) {
          reject(new Error('Unsupported file format. Please upload PDF, DOCX, or TXT.'));
          return;
        }

        setTimeout(() => {
          const simulatedDoc = {
            id: 'simulated-' + Math.random().toString(36).substr(2, 9),
            name: file.name,
            upload_time: new Date().toISOString(),
            size: file.size,
            preview: 'Successfully parsed notes content from simulated file upload...'
          };
          setDocuments(prev => [simulatedDoc, ...prev]);
          setActiveDocumentId(simulatedDoc.id);
          logActivity('Uploaded notes (Local)', file.name, 'upload');
          resolve(simulatedDoc);
        }, 1500);
      });
    }
  };

  const deleteDocument = async (id) => {
    if (id.includes('demo')) {
      throw new Error('Preloaded demonstration notes cannot be deleted.');
    }

    try {
      const response = await fetch(`${API_BASE_URL}/documents/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setDocuments(prev => prev.filter(doc => doc.id !== id));
        if (activeDocumentId === id) {
          const remaining = documents.filter(doc => doc.id !== id);
          if (remaining.length > 0) {
            setActiveDocumentId(remaining[0].id);
          } else {
            setActiveDocumentId(null);
          }
        }
        logActivity('Deleted notes', 'Document removed', 'delete');
      } else {
        throw new Error('Server failed to delete document');
      }
    } catch (error) {
      console.warn('API connection failed. Deleting locally.', error);
      setDocuments(prev => prev.filter(doc => doc.id !== id));
      if (activeDocumentId === id) {
        const remaining = documents.filter(doc => doc.id !== id);
        setActiveDocumentId(remaining.length > 0 ? remaining[0].id : null);
      }
    }
  };

  const getSummary = async (docId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/summary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId: docId })
      });
      if (response.ok) {
        return await response.json();
      }
      throw new Error('Failed to fetch summary');
    } catch (error) {
      console.warn('API error. Simulating summary client-side.', error);
      return simulateSummary(docId);
    }
  };

  const getQuiz = async (docId, difficulty, questionType) => {
    try {
      const response = await fetch(`${API_BASE_URL}/quiz`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId: docId, difficulty, questionType })
      });
      if (response.ok) {
        return await response.json();
      }
      throw new Error('Failed to fetch quiz');
    } catch (error) {
      console.warn('API error. Simulating quiz client-side.', error);
      return simulateQuiz(docId, difficulty, questionType);
    }
  };

  const getFlashcards = async (docId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/flashcards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId: docId })
      });
      if (response.ok) {
        return await response.json();
      }
      throw new Error('Failed to fetch flashcards');
    } catch (error) {
      console.warn('API error. Simulating flashcards client-side.', error);
      return simulateFlashcards(docId);
    }
  };

  const sendChatMessage = async (docId, message, history) => {
    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId: docId, message, history })
      });
      if (response.ok) {
        const data = await response.json();
        return data.response;
      }
      throw new Error('Failed to send chat');
    } catch (error) {
      console.warn('API error. Simulating chat response client-side.', error);
      return simulateChat(docId, message);
    }
  };

  const getStudyPlan = async (docId, subject, examDate, studyHours) => {
    try {
      const response = await fetch(`${API_BASE_URL}/study-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId: docId, subject, examDate, studyHours })
      });
      if (response.ok) {
        return await response.json();
      }
      throw new Error('Failed to fetch study plan');
    } catch (error) {
      console.warn('API error. Simulating planner client-side.', error);
      return simulatePlanner(docId, subject, examDate, studyHours);
    }
  };

  // Helper loggers
  const logActivity = (action, item, type, detail = '') => {
    const newAct = {
      id: Math.random().toString(36).substr(2, 9),
      action,
      item,
      time: 'Just now',
      type,
      detail
    };
    setRecentActivities(prev => [newAct, ...prev]);
  };

  const addStudySession = (hours, score = 0) => {
    const today = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
    setStudySessions(prev => prev.map(s => {
      if (s.date === today) {
        return { ...s, hours: s.hours + hours, score: score > 0 ? Math.max(s.score, score) : s.score };
      }
      return s;
    }));
  };

  // Mock Simulators (Clientside Fallback if Flask API is Offline)
  
  const simulateSummary = (docId) => {
    const isQuantum = docId === 'quantum-physics-demo';
    return {
      executiveSummary: isQuantum 
        ? "This study note covers the fundamental concepts of Quantum Physics, outlining how matter and energy behave at the subatomic scale. It marks the transition from deterministic classical theories to probabilistic quantum models, focusing on atomic structure, electron behaviors, and light properties."
        : "This study note summarizes Eukaryotic Cell Biology and Cellular Respiration. It describes the structural functions of central organelles (nucleus, mitochondria, ribosomes, ER, Golgi) and details the catabolic pathways (Glycolysis, Krebs Cycle, and Electron Transport Chain) cells use to synthesize Adenosine Triphosphate (ATP) from glucose.",
      keyConcepts: isQuantum ? [
        { title: "Wave-Particle Duality", description: "Particles like electrons and photons display both wave characteristics (interference) and particle characteristics (discrete impact points) depending on how they are measured." },
        { title: "Quantum Superposition", description: "A system resides in all possible states simultaneously until an external measurement collapses the wavefunction into a single state, illustrated by Schrödinger's Cat." },
        { title: "Quantum Entanglement", description: "A phenomenon where particles share spatial proximity and state correlation instantly over any distance, which Einstein called 'spooky action at a distance.'" }
      ] : [
        { title: "Organelle Infrastructure", description: "Eukaryotic cells are compartmentalized into specialised structures (like the nucleus for DNA and mitochondria for ATP synthesis) to optimize metabolic efficiency." },
        { title: "Glycolysis", description: "The initial anaerobic stage of cellular respiration in the cytoplasm. It splits glucose into two pyruvates, netting 2 ATP and 2 NADH." },
        { title: "The Krebs Cycle", description: "An aerobic cycle in the mitochondrial matrix that processes Acetyl-CoA, yielding carbon dioxide waste, ATP, and high-energy electron carriers (NADH, FADH2)." }
      ],
      importantPoints: isQuantum ? [
        "Classical physics fails to explain subatomic phenomena, prompting the birth of quantum mechanics.",
        "Max Planck initiated quantum theory in 1900 by proposing that energy is released in discrete packets called quanta.",
        "Albert Einstein applied Planck's quantum theory to prove that light behaves like individual packets called photons."
      ] : [
        "Cells are the basic operational unit of all living organisms.",
        "Metabolism is subdivided into catabolism (energy release) and anabolism (molecule synthesis).",
        "Glycolysis is a universal pathway that requires no oxygen to produce basic cellular energy."
      ],
      quickRevisionNotes: isQuantum 
        ? "Memorize the four key quantum concepts. Ensure you can explain the double-slit experiment for Wave-Particle Duality. Remember Planck (1900) and Einstein (1905) as the primary historical pioneers."
        : "Sketch the mitochondria and label where Glycolysis (outside), Krebs (matrix), and ETC (membrane) occur. Make sure to memorize the ATP yields: Glycolysis (2 net), Krebs (2), and ETC (28-32)."
    };
  };

  const simulateQuiz = (docId, difficulty, questionType) => {
    const isQuantum = docId === 'quantum-physics-demo';
    
    if (questionType === 'short') {
      return {
        difficulty,
        questionType,
        questions: isQuantum ? [
          {
            id: 1,
            question: "Explain Wave-Particle Duality and cite an experiment that demonstrates it.",
            sampleAnswer: "Wave-particle duality states that matter and light behave as both waves and particles depending on measurement. The double-slit experiment demonstrates this: electrons pass through slits creating wave-like interference patterns but strike the detector screen at discrete, particle-like coordinates.",
            explanation: "The double-slit experiment demonstrates that individual particles have wave-like propagation behaviors when unobserved."
          },
          {
            id: 2,
            question: "What does Schrödinger's Cat thought experiment illustrate?",
            sampleAnswer: "Schrödinger's Cat illustrates quantum superposition. It demonstrates the conceptual difficulty of applying quantum mechanics to macroscopic objects, where a cat in a sealed box is considered both alive and dead simultaneously until an observer measures the system.",
            explanation: "Superposition asserts that a quantum system is in all potential states until observation forces a collapse."
          }
        ] : [
          {
            id: 1,
            question: "What is the primary role of the Mitochondria and what is the energy currency they synthesize?",
            sampleAnswer: "Mitochondria are the powerhouse organelles of eukaryotic cells. They perform cellular respiration, breaking down glucose through the Krebs Cycle and Electron Transport Chain to generate Adenosine Triphosphate (ATP), which acts as the cell's primary energy currency.",
            explanation: "Mitochondria utilize a proton-motive gradient inside their inner membrane to synthesize ATP from ADP."
          }
        ]
      };
    }

    return {
      difficulty,
      questionType,
      questions: isQuantum ? [
        {
          id: 1,
          question: "Who introduced the concept of the quantum (energy packets) in 1900?",
          options: ["Albert Einstein", "Max Planck", "Werner Heisenberg", "Erwin Schrödinger"],
          correctAnswer: 1,
          explanation: "Max Planck introduced the concept of the quantum in 1900 to explain blackbody radiation, which is widely considered the birth of quantum theory."
        },
        {
          id: 2,
          question: "Which quantum principle states that it is impossible to simultaneously measure a particle's exact position and momentum?",
          options: ["Wave-Particle Duality", "Quantum Entanglement", "Heisenberg's Uncertainty Principle", "Planck's Radiation Constant"],
          correctAnswer: 2,
          explanation: "Werner Heisenberg's Uncertainty Principle states that measuring a particle's position more precisely makes its momentum less knowable, and vice-versa."
        },
        {
          id: 3,
          question: "What did Albert Einstein call Quantum Entanglement?",
          options: ["Wave Mechanics", "Blackbody Radiation", "Photoelectric Packets", "Spooky action at a distance"],
          correctAnswer: 3,
          explanation: "Einstein was skeptical of the immediate interconnectedness of entangled particles and famously dubbed it 'spooky action at a distance.'"
        }
      ] : [
        {
          id: 1,
          question: "Which organelle serves as the cell's command center and houses DNA?",
          options: ["Mitochondria", "Ribosome", "Nucleus", "Golgi Apparatus"],
          correctAnswer: 2,
          explanation: "The nucleus is the eukaryotic cell's command center, enclosing chromosomes and coordinating transcription and replication."
        },
        {
          id: 2,
          question: "Where does Glycolysis take place in a cell?",
          options: ["Mitochondrial Matrix", "Cytoplasm", "Inner Membrane", "Rough Endoplasmic Reticulum"],
          correctAnswer: 1,
          explanation: "Glycolysis occurs entirely in the cytoplasm of the cell, splitting glucose without requiring oxygen."
        },
        {
          id: 3,
          question: "What is the net ATP yield of Glycolysis per molecule of glucose?",
          options: ["32 ATP", "2 ATP", "4 ATP", "0 ATP"],
          correctAnswer: 1,
          explanation: "Glycolysis uses 2 ATP and creates 4 ATP, leading to a net positive yield of 2 ATP molecules."
        }
      ]
    };
  };

  const simulateFlashcards = (docId) => {
    const isQuantum = docId === 'quantum-physics-demo';
    return isQuantum ? [
      { id: 1, term: "Wave-Particle Duality", definition: "The concept that elementary particles (electrons, photons) show properties of both physical particles and waves.", hint: "Double-slit experiment" },
      { id: 2, term: "Quantum Superposition", definition: "A principle stating that physical systems exist in multiple states simultaneously until measured by an observer.", hint: "Schrödinger's Cat" },
      { id: 3, term: "Quantum Entanglement", definition: "A condition where particles remain correlated across arbitrary space, such that measuring one instantly sets the state of the other.", hint: "Spooky action at a distance" },
      { id: 4, term: "Uncertainty Principle", definition: "Werner Heisenberg's theory that position and momentum cannot be measured simultaneously with infinite precision.", hint: "Positional and momentum limits" }
    ] : [
      { id: 1, term: "Mitochondria", definition: "Organelles in eukaryotic cells responsible for producing ATP energy through cellular respiration.", hint: "Cell powerhouse" },
      { id: 2, term: "ATP", definition: "Adenosine Triphosphate, the primary chemical energy carrier molecule used by cells to power operations.", hint: "Cellular energy currency" },
      { id: 3, term: "Glycolysis", definition: "The anaerobic metabolic process in the cytoplasm that splits 1 glucose molecule into 2 pyruvates, netting 2 ATP.", hint: "Anaerobic stage" },
      { id: 4, term: "Ribosome", definition: "The cell structure made of RNA and protein that acts as the site of protein translation.", hint: "Protein factory" }
    ];
  };

  const simulateChat = (docId, message) => {
    const msg = message.toLowerCase();
    const isQuantum = docId === 'quantum-physics-demo';
    
    if (isQuantum) {
      if (msg.includes('cat') || msg.includes('schrodinger')) {
        return "Schrödinger's Cat is a famous thought experiment illustrating quantum superposition. In a sealed box, a cat is linked to a quantum event. Because the atom is in a superposition of decayed/undecayed, the cat is both alive and dead until the observer opens the box, collapsing the wave function.";
      }
      return "That's an interesting question about quantum mechanics! According to your notes, wave-particle duality and the uncertainty principle define how energy behaves. What sub-concept can I expand on?";
    } else {
      if (msg.includes('glycolysis')) {
        return "Glycolysis is the anaerobic phase of respiration in the cytoplasm. It splits 1 glucose molecule into 2 pyruvates, using 2 ATP but generating 4, thus netting 2 ATP and 2 NADH. It does not require oxygen.";
      }
      return "Cell respiration involves glycolysis, the Krebs cycle, and the electron transport chain. Let me know which stage you'd like to dive deeper into!";
    }
  };

  const simulatePlanner = (docId, subject, examDate, studyHours) => {
    return {
      subject,
      daysRemaining: 12,
      dailyCommitment: `${studyHours} hours/day`,
      weeklyMilestones: [
        { week: "Week 1: Core Foundation", topic: `Deep study of primary subject materials in ${subject}.`, completed: false },
        { week: "Week 2: Practice Quizzes", topic: "Generate and answer MCQ quizzes and flashcards.", completed: false },
        { week: "Week 3: Advanced Topics", topic: "Ask chatbot clarifications and review complex points.", completed: false }
      ],
      dailySchedule: [
        { day: "Monday", task: "Read text and summarize core elements.", time: `${studyHours} hrs` },
        { day: "Tuesday", task: "Drill flashcards and test recall.", time: `${studyHours} hrs` },
        { day: "Wednesday", task: "Take multiple-choice practice test.", time: `${studyHours} hrs` },
        { day: "Thursday", task: "Identify weak points using Chatbot.", time: `${studyHours} hrs` },
        { day: "Friday", task: "Attempt mock short answer quiz.", time: `${studyHours} hrs` }
      ],
      milestones: [
        { title: "Read and Summary Mastery", status: "In Progress" },
        { title: "20+ Flashcards Reviewed", status: "Pending" }
      ],
      completionRate: 25
    };
  };

  return (
    <StudyContext.Provider value={{
      documents,
      activeDocumentId,
      activeDocument,
      setActiveDocumentId,
      loading,
      darkMode,
      setDarkMode,
      studySessions,
      recentActivities,
      uploadDocument,
      deleteDocument,
      getSummary,
      getQuiz,
      getFlashcards,
      sendChatMessage,
      getStudyPlan,
      logActivity,
      addStudySession
    }}>
      {children}
    </StudyContext.Provider>
  );
};

export const useStudy = () => {
  const context = useContext(StudyContext);
  if (!context) {
    throw new Error('useStudy must be used within a StudyProvider');
  }
  return context;
};
