import os
import uuid
import json
import logging
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
import PyPDF2
import docx2txt
from dotenv import load_dotenv

# Setup logs
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app) # Enable CORS for frontend integration

# Configuration
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024 # 16MB max upload

# Setup Gemini API
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
gemini_active = False

if GEMINI_API_KEY and GEMINI_API_KEY.strip() != "" and "your_gemini_api_key" not in GEMINI_API_KEY:
    try:
        import google.generativeai as genai
        genai.configure(api_key=GEMINI_API_KEY)
        gemini_active = True
        logger.info("Google Gemini 2.5 Flash API successfully initialized.")
    except Exception as e:
        logger.error(f"Failed to initialize Google Gemini API: {e}")
else:
    logger.warning("GEMINI_API_KEY not found or default. Running in AI Fallback Demonstration Mode.")

# In-memory document database
DOCUMENTS = {}

# Database starts completely empty, waiting for user uploads!



# --- HELPER FUNCTIONS ---

def parse_pdf(file_path):
    text = ""
    try:
        with open(file_path, 'rb') as f:
            pdf_reader = PyPDF2.PdfReader(f)
            for page in pdf_reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
    except Exception as e:
        logger.error(f"Error parsing PDF: {e}")
        raise ValueError(f"Failed to parse PDF: {str(e)}")
    return text

def parse_docx(file_path):
    try:
        return docx2txt.process(file_path)
    except Exception as e:
        logger.error(f"Error parsing DOCX: {e}")
        raise ValueError(f"Failed to parse DOCX: {str(e)}")

def parse_txt(file_path):
    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            return f.read()
    except Exception as e:
        logger.error(f"Error parsing TXT: {e}")
        raise ValueError(f"Failed to parse TXT: {str(e)}")

def get_document_text(doc_id):
    if doc_id in DOCUMENTS:
        return DOCUMENTS[doc_id]['content']
    return None


# --- GEMINI INTEGRATION & MOCK FALLBACKS ---

def call_gemini_json(prompt, system_instruction=None):
    """
    Calls Gemini API with structured instructions, attempting to get clean JSON response.
    """
    if not gemini_active:
        return None

    try:
        import google.generativeai as genai
        # Initialize Gemini 2.5 Flash
        model = genai.GenerativeModel(
            model_name='gemini-2.5-flash',
            generation_config={"response_mime_type": "application/json"}
        )
        
        full_prompt = prompt
        if system_instruction:
            full_prompt = f"System Instruction: {system_instruction}\n\nUser Request: {prompt}"

        response = model.generate_content(full_prompt)
        text = response.text.strip()
        
        # Parse output to ensure it is valid JSON
        return json.loads(text)
    except Exception as e:
        logger.error(f"Gemini API call failed or failed to parse JSON: {e}")
        return None


# --- Mock AI Engine for Fallback Mode ---

def generate_mock_summary(doc_title, content):
    """Generates highly customized summaries based on document text."""
    # Analyze text for key terms to make the mock incredibly realistic!
    words = content.lower()
    
    # 1. Default fallback if we can't extract specific theme
    executive = f"This document, titled '{doc_title}', provides a foundational overview of the subject material. It synthesizes important terms, frameworks, and core components into a structured format designed to accelerate student learning and support exam preparation."
    concepts = [
        {"title": "Core Definition", "description": "The fundamental definition and context of the primary subject matter explained in this text."},
        {"title": "Structural Components", "description": "The key elements, modules, or sub-processes that build the core framework of the document."},
        {"title": "Historical Context", "description": "The chronological milestones or foundational theories that led to the development of these principles."}
    ]
    points = [
        "Important definitions are established early to build core terminology.",
        "Concepts are structured hierarchically, allowing easier memorization.",
        "Practical and theoretical applications of the subject are detailed throughout.",
        "Crucial formulas, dates, or classifications are highlighted as core revision nodes."
    ]
    revision = "Focus on the primary definitions and structural lists first. Use the quiz questions to test active recall of names, terms, and processes. Focus on the core relationships between interconnected systems detailed in Section 2."

    # Custom mocks for pre-loaded documents and uploaded C files
    if "quantum" in words or "wave-particle" in words:
        executive = "This study note covers the fundamental concepts of Quantum Physics, outlining how matter and energy behave at the subatomic scale. It marks the transition from deterministic classical theories to probabilistic quantum models, focusing on atomic structure, electron behaviors, and light properties."
        concepts = [
            {"title": "Wave-Particle Duality", "description": "Particles like electrons and photons display both wave characteristics (interference) and particle characteristics (discrete impact points) depending on how they are measured."},
            {"title": "Quantum Superposition", "description": "A system resides in all possible states simultaneously until an external measurement collapses the wavefunction into a single state, illustrated by Schrödinger's Cat."},
            {"title": "Quantum Entanglement", "description": "A phenomenon where particles share spatial proximity and state correlation instantly over any distance, which Einstein called 'spooky action at a distance.'"},
            {"title": "Heisenberg's Uncertainty Principle", "description": "A fundamental physical limit that prevents simultaneous, precise knowledge of a particle's exact position and momentum."}
        ]
        points = [
            "Classical physics fails to explain subatomic phenomena, prompting the birth of quantum mechanics.",
            "Max Planck initiated quantum theory in 1900 by proposing that energy is released in discrete packets called quanta.",
            "Albert Einstein applied Planck's quantum theory to prove that light behaves like individual packets called photons.",
            "Schrödinger (wave mechanics) and Heisenberg (matrix mechanics) built the formal mathematical descriptions in the mid-1920s."
        ]
        revision = "Memorize the four key quantum concepts. Ensure you can explain the double-slit experiment for Wave-Particle Duality. Remember Planck (1900) and Einstein (1905) as the primary historical pioneers."
        
    elif "cell" in words or "mitochondria" in words or "respiration" in words:
        executive = "This study note summarizes Eukaryotic Cell Biology and Cellular Respiration. It describes the structural functions of central organelles (nucleus, mitochondria, ribosomes, ER, Golgi) and details the catabolic pathways (Glycolysis, Krebs Cycle, and Electron Transport Chain) cells use to synthesize Adenosine Triphosphate (ATP) from glucose."
        concepts = [
            {"title": "Organelle Infrastructure", "description": "Eukaryotic cells are compartmentalized into specialised structures (like the nucleus for DNA and mitochondria for ATP synthesis) to optimize metabolic efficiency."},
            {"title": "Glycolysis", "description": "The initial anaerobic stage of cellular respiration in the cytoplasm. It splits glucose into two pyruvates, netting 2 ATP and 2 NADH."},
            {"title": "The Krebs Cycle", "description": "An aerobic cycle in the mitochondrial matrix that processes Acetyl-CoA, yielding carbon dioxide waste, ATP, and high-energy electron carriers (NADH, FADH2)."},
            {"title": "Electron Transport Chain & ATP Synthase", "description": "Located in the inner mitochondrial membrane. It utilizes an electron-driven proton gradient to power ATP Synthase, generating 28 to 32 ATP molecules."}
        ]
        points = [
            "Cells are the basic operational unit of all living organisms.",
            "Metabolism is subdivided into catabolism (energy release) and anabolism (molecule synthesis).",
            "Glycolysis is a universal pathway that requires no oxygen to produce basic cellular energy.",
            "The Electron Transport Chain is the primary source of ATP, requiring oxygen as the final electron acceptor."
        ]
        revision = "Sketch the mitochondria and label where Glycolysis (outside), Krebs (matrix), and ETC (membrane) occur. Make sure to memorize the ATP yields: Glycolysis (2 net), Krebs (2), and ETC (28-32)."

    elif any(kw in words or kw in doc_title.lower() for kw in ["pointer", "printf", "stdio", "struct", "malloc", "compiler", "programming", "c language"]) or doc_title.lower().endswith('.c') or "#include" in content:
        executive = "This study note covers the fundamentals of the C Programming Language. It outlines structural syntax, core data types, control flow operations, compilation phases (preprocessing, compiling, assembling, linking), and advanced memory mechanics including pointers, structures, and dynamic memory allocation using malloc/free."
        concepts = [
            {"title": "Pointers & Memory Addresses", "description": "Pointers are variables that store the memory address of another variable. They are declared using the '*' operator and dereferenced to retrieve or modify values directly in memory, which is essential for efficient array handling and dynamic allocations."},
            {"title": "The Compilation Pipeline", "description": "C is a compiled language that converts source code (.c) into machine code through four distinct stages: Preprocessing (macro expansion and header inclusion), Compilation (translating to assembly code), Assembly (converting assembly to machine code object files), and Linking (combining object files with library files into an executable)."},
            {"title": "Dynamic Memory Allocation", "description": "Managed via stdlib.h utilities. Functions like malloc() allocate a specified block of bytes on the heap, calloc() allocates and clears, realloc() resizes existing heap blocks, and free() releases heap memory to prevent memory leaks."},
            {"title": "Structures and Unions", "description": "Structures (struct) allow grouping variables of different data types under a single custom type. Unions share the same memory location among their members to optimize storage, meaning only one member can be active at a time."}
        ]
        points = [
            "C is a low-level, high-performance procedural language created by Dennis Ritchie at Bell Labs.",
            "Variables are statically typed, and array bounds are not checked automatically, making careful pointer arithmetic critical.",
            "The preprocessor performs macro substitutions (#define) and headers inclusions (#include) before actual compilation.",
            "Dynamic memory must always be explicitly released using free() to avoid system memory leaks."
        ]
        revision = "Focus on pointer declaration and dereferencing syntax first. Practice drawing memory layouts showing pointers and values. Memorize the four compilation stages in order. Understand the difference between stack and heap memory allocation."

    return {
        "executiveSummary": executive,
        "keyConcepts": concepts,
        "importantPoints": points,
        "quickRevisionNotes": revision
    }


def generate_mock_quiz(doc_title, content, difficulty, question_type):
    """Generates highly customized quizzes based on document text."""
    words = content.lower()
    
    # 1. Default Quiz
    questions = [
        {
            "id": 1,
            "question": f"What is the main objective of the document '{doc_title}'?",
            "options": [
                "To explain classical laboratory techniques",
                "To summarize fundamental principles, concepts, and terminologies of the subject",
                "To compile mathematical tables and data",
                "To debate historical political timelines"
            ],
            "correctAnswer": 1,
            "explanation": "The text focuses on presenting, explaining, and summarizing the core definitions, processes, and concepts related to this subject area."
        },
        {
            "id": 2,
            "question": "Which of the following is a primary sub-element or concept highlighted in the text?",
            "options": [
                "Superfluid dynamics",
                "A core structural component or theoretical principle described in the notes",
                "Industrial manufacturing guidelines",
                "Macroeconomic trade policies"
            ],
            "correctAnswer": 1,
            "explanation": "The notes emphasize structural frameworks and theoretical principles that define the subject's baseline understanding."
        },
        {
            "id": 3,
            "question": "According to the notes, how are structural components grouped?",
            "options": [
                "Randomly and without organization",
                "Hierarchically to facilitate easier study and memorization",
                "Chronologically based solely on discovery dates",
                "By alphabetical order of researchers"
            ],
            "correctAnswer": 1,
            "explanation": "The content divides information into clear, thematic subdivisions (like concepts, history, and applications) to support active learning."
        }
    ]

    # Custom Quiz for Quantum
    if "quantum" in words or "wave-particle" in words:
        if question_type == "short":
            questions = [
                {
                    "id": 1,
                    "question": "Explain Wave-Particle Duality and cite an experiment that demonstrates it.",
                    "sampleAnswer": "Wave-particle duality states that matter and light behave as both waves and particles depending on measurement. The double-slit experiment demonstrates this: electrons pass through slits creating wave-like interference patterns but strike the detector screen at discrete, particle-like coordinates.",
                    "explanation": "The double-slit experiment demonstrates that individual particles have wave-like propagation behaviors when unobserved."
                },
                {
                    "id": 2,
                    "question": "What does Schrödinger's Cat thought experiment illustrate?",
                    "sampleAnswer": "Schrödinger's Cat illustrates quantum superposition. It demonstrates the conceptual difficulty of applying quantum mechanics to macroscopic objects, where a cat in a sealed box is considered both alive and dead simultaneously until an observer measures the system.",
                    "explanation": "Superposition asserts that a quantum system is in all potential states until observation forces a collapse."
                }
            ]
        else: # MCQ
            questions = [
                {
                    "id": 1,
                    "question": "Who introduced the concept of the quantum (energy packets) in 1900?",
                    "options": ["Albert Einstein", "Max Planck", "Werner Heisenberg", "Erwin Schrödinger"],
                    "correctAnswer": 1,
                    "explanation": "Max Planck introduced the concept of the quantum in 1900 to explain blackbody radiation, which is widely considered the birth of quantum theory."
                },
                {
                    "id": 2,
                    "question": "Which quantum principle states that it is impossible to simultaneously measure a particle's exact position and momentum?",
                    "options": ["Wave-Particle Duality", "Quantum Entanglement", "Heisenberg's Uncertainty Principle", "Planck's Radiation Constant"],
                    "correctAnswer": 2,
                    "explanation": "Werner Heisenberg's Uncertainty Principle states that measuring a particle's position more precisely makes its momentum less knowable, and vice-versa."
                },
                {
                    "id": 3,
                    "question": "What did Albert Einstein call Quantum Entanglement?",
                    "options": ["Wave Mechanics", "Blackbody Radiation", "Photoelectric Packets", "Spooky action at a distance"],
                    "correctAnswer": 3,
                    "explanation": "Einstein was skeptical of the immediate interconnectedness of entangled particles and famously dubbed it 'spooky action at a distance.'"
                },
                {
                    "id": 4,
                    "question": "Which of the following is true about Schrödinger's Cat thought experiment?",
                    "options": [
                        "It was an actual laboratory experiment using a cat.",
                        "It illustrates wave-particle duality.",
                        "It demonstrates that systems exist in superposition until measured.",
                        "It was proposed by Werner Heisenberg."
                    ],
                    "correctAnswer": 2,
                    "explanation": "Proposed by Erwin Schrödinger, this thought experiment demonstrates quantum superposition at a macroscopic scale."
                }
            ]

    # Custom Quiz for Cell Biology
    elif "cell" in words or "mitochondria" in words or "respiration" in words:
        if question_type == "short":
            questions = [
                {
                    "id": 1,
                    "question": "What is the primary role of the Mitochondria and what is the energy currency they synthesize?",
                    "sampleAnswer": "Mitochondria are the powerhouse organelles of eukaryotic cells. They perform cellular respiration, breaking down glucose through the Krebs Cycle and Electron Transport Chain to generate Adenosine Triphosphate (ATP), which acts as the cell's primary energy currency.",
                    "explanation": "Mitochondria utilize a proton-motive gradient inside their inner membrane to synthesize ATP from ADP."
                },
                {
                    "id": 2,
                    "question": "Contrast Glycolysis and the Electron Transport Chain in terms of oxygen requirement and ATP yield.",
                    "sampleAnswer": "Glycolysis is anaerobic (does not require oxygen), occurs in the cytoplasm, and nets only 2 ATP per glucose molecule. The Electron Transport Chain is aerobic (requires oxygen as the final electron acceptor), occurs in the inner mitochondrial membrane, and yields approximately 28 to 32 ATP.",
                    "explanation": "Glycolysis is the ancient anaerobic pathway, whereas oxidative phosphorylation in the ETC is highly efficient and oxygen-dependent."
                }
            ]
        else: # MCQ
            questions = [
                {
                    "id": 1,
                    "question": "Which organelle serves as the cell's command center and houses DNA?",
                    "options": ["Mitochondria", "Ribosome", "Nucleus", "Golgi Apparatus"],
                    "correctAnswer": 2,
                    "explanation": "The nucleus is the eukaryotic cell's command center, enclosing chromosomes and coordinating transcription and replication."
                },
                {
                    "id": 2,
                    "question": "Where does Glycolysis take place in a cell?",
                    "options": ["Mitochondrial Matrix", "Cytoplasm", "Inner Membrane", "Rough Endoplasmic Reticulum"],
                    "correctAnswer": 1,
                    "explanation": "Glycolysis occurs entirely in the cytoplasm of the cell, splitting glucose without requiring oxygen."
                },
                {
                    "id": 3,
                    "question": "What molecules act as high-energy electron carriers to feed the Electron Transport Chain?",
                    "options": ["Glucose and Pyruvate", "NADH and FADH2", "ADP and ATP Synthase", "Carbon Dioxide and Water"],
                    "correctAnswer": 1,
                    "explanation": "NADH (produced in glycolysis and Krebs) and FADH2 (produced in Krebs) carry electrons to the electron transport chain complex."
                },
                {
                    "id": 4,
                    "question": "What is the net ATP yield of Glycolysis per molecule of glucose?",
                    "options": ["32 ATP", "2 ATP", "4 ATP", "0 ATP"],
                    "correctAnswer": 1,
                    "explanation": "Glycolysis uses 2 ATP and creates 4 ATP, leading to a net positive yield of 2 ATP molecules."
                }
            ]

    # Custom Quiz for C Language & Coding
    elif any(kw in words or kw in doc_title.lower() for kw in ["pointer", "printf", "stdio", "struct", "malloc", "compiler", "programming", "c language"]) or doc_title.lower().endswith('.c') or "#include" in content:
        if question_type == "short":
            questions = [
                {
                    "id": 1,
                    "question": "Explain what a pointer is in C, how to declare it, and how to dereference it.",
                    "sampleAnswer": "A pointer is a variable that stores the memory address of another variable. You declare it using the '*' symbol, e.g., 'int *ptr;'. You store an address in it using the address-of operator '&', e.g., 'ptr = &x;'. To retrieve or modify the value stored at that address, you dereference the pointer using the '*' operator, e.g., '*ptr = 10;'.",
                    "explanation": "Pointers directly access physical memory locations, making them highly efficient but requiring careful manual safety checks."
                },
                {
                    "id": 2,
                    "question": "Name the four stages of the C compilation pipeline in chronological order and briefly explain what the first stage does.",
                    "sampleAnswer": "The four stages are: 1. Preprocessing, 2. Compilation, 3. Assembly, 4. Linking. The first stage, Preprocessing, handles preprocessor directives starting with '#'. It expands macros defined by '#define', includes header files specified by '#include', and strips out all comments from the source file.",
                    "explanation": "Preprocessing occurs before actual translation to machine instructions, transforming the source text based on macro instructions."
                }
            ]
        else: # MCQ
            questions = [
                {
                    "id": 1,
                    "question": "Which of the following holds the address of a variable in C?",
                    "options": ["Pointer", "Array", "Structure", "Integer"],
                    "correctAnswer": 0,
                    "explanation": "A pointer is specifically designed to store memory addresses, allowing direct access to variable storage locations."
                },
                {
                    "id": 2,
                    "question": "What function is used to dynamically allocate memory on the heap in C?",
                    "options": ["alloc()", "malloc()", "create()", "free()"],
                    "correctAnswer": 1,
                    "explanation": "The 'malloc' function (memory allocation) is imported from 'stdlib.h' and reserves a contiguous block of heap memory of a specified size in bytes."
                },
                {
                    "id": 3,
                    "question": "Which compilation stage expands macros and handles header inclusions?",
                    "options": ["Compiler", "Assembler", "Linker", "Preprocessor"],
                    "correctAnswer": 3,
                    "explanation": "The Preprocessor parses directives beginning with '#' before code translation, performing macro expansions and direct text inclusions."
                },
                {
                    "id": 4,
                    "question": "What is a memory leak in C?",
                    "options": [
                        "A syntax error caused by double declarations.",
                        "Heap memory that is allocated but never released using free().",
                        "Stack overflow from infinite recursive calls.",
                        "Dereferencing a pointer that points to NULL."
                    ],
                    "correctAnswer": 1,
                    "explanation": "Failing to release heap memory using the 'free()' function creates an active memory leak, slowly consuming system resources."
                }
            ]

    # Handle difficulties by truncating/adding explanation details
    return {
        "difficulty": difficulty,
        "questionType": question_type,
        "questions": questions
    }


def generate_mock_flashcards(doc_title, content):
    """Generates highly customized flashcards based on document text."""
    words = content.lower()
    
    cards = [
        {"id": 1, "term": "Primary Subject", "definition": f"The main academic focus of the uploaded file '{doc_title}'.", "hint": "Look at the title."},
        {"id": 2, "term": "Core Framework", "definition": "The structural layout and classification rules detailed in the textbook note.", "hint": "Structured layout."},
        {"id": 3, "term": "Key Milestones", "definition": "Crucial discoveries, names, and breakthrough dates that established these theories.", "hint": "Dates and people."}
    ]

    if "quantum" in words or "wave-particle" in words:
        cards = [
            {"id": 1, "term": "Wave-Particle Duality", "definition": "The concept that elementary particles (electrons, photons) show properties of both physical particles and waves.", "hint": "Double-slit experiment"},
            {"id": 2, "term": "Quantum Superposition", "definition": "A principle stating that physical systems exist in multiple states simultaneously until measured by an observer.", "hint": "Schrödinger's Cat"},
            {"id": 3, "term": "Quantum Entanglement", "definition": "A condition where particles remain correlated across arbitrary space, such that measuring one instantly sets the state of the other.", "hint": "Spooky action at a distance"},
            {"id": 4, "term": "Uncertainty Principle", "definition": "Werner Heisenberg's theory that position and momentum cannot be measured simultaneously with infinite precision.", "hint": "Positional and momentum limits"},
            {"id": 5, "term": "Photon", "definition": "A quantum packet of light energy, proposed by Einstein in 1905 to explain the photoelectric effect.", "hint": "Light packet"}
        ]
    elif "cell" in words or "mitochondria" in words or "respiration" in words:
        cards = [
            {"id": 1, "term": "Mitochondria", "definition": "Organelles in eukaryotic cells responsible for producing ATP energy through cellular respiration.", "hint": "Cell powerhouse"},
            {"id": 2, "term": "ATP", "definition": "Adenosine Triphosphate, the primary chemical energy carrier molecule used by cells to power operations.", "hint": "Cellular energy currency"},
            {"id": 3, "term": "Glycolysis", "definition": "The anaerobic metabolic process in the cytoplasm that splits 1 glucose molecule into 2 pyruvates, netting 2 ATP.", "hint": "Anaerobic stage"},
            {"id": 4, "term": "Krebs Cycle", "definition": "The Citric Acid Cycle in the mitochondrial matrix that processes Acetyl-CoA to release CO2 and yield NADH/FADH2.", "hint": "Mitochondrial matrix cycle"},
            {"id": 5, "term": "Ribosome", "definition": "The cell structure made of RNA and protein that acts as the site of protein translation.", "hint": "Protein factory"}
        ]
    elif any(kw in words or kw in doc_title.lower() for kw in ["pointer", "printf", "stdio", "struct", "malloc", "compiler", "programming", "c language"]) or doc_title.lower().endswith('.c') or "#include" in content:
        cards = [
            {"id": 1, "term": "Pointer", "definition": "A special variable in C that stores the memory address of another variable rather than a data value.", "hint": "Address holder"},
            {"id": 2, "term": "Dereferencing", "definition": "Using the '*' operator on a pointer to access or modify the value residing at the stored memory address.", "hint": "Follow the address"},
            {"id": 3, "term": "malloc", "definition": "A standard library function that allocates a specified block of heap memory and returns a void pointer to it.", "hint": "Dynamic allocation"},
            {"id": 4, "term": "Preprocessor", "definition": "The first phase of the C compilation pipeline that handles macros, header files, and strips comments.", "hint": "#include and #define"},
            {"id": 5, "term": "struct", "definition": "A keyword used to define a custom, user-defined data structure that groups variables of different data types together.", "hint": "Heterogeneous collection"}
        ]

    return cards


def generate_mock_chat(doc_title, content, message, history):
    """Generates highly customized chat replies based on document text."""
    msg = message.lower()
    words = content.lower()

    if "quantum" in words or "wave-particle" in words:
        if "cat" in msg or "schrodinger" in msg:
            return "Schrödinger's Cat is a famous thought experiment designed to show the absurdity of quantum mechanics if applied to macroscopic objects. In a sealed box, a cat is linked to a quantum event (a decaying atom that may or may not trigger poison). Because the atom is in a superposition of decayed and undecayed states, the cat must be in a superposition of both alive and dead until the box is opened and measured. It beautifully explains Superposition!"
        elif "duality" in msg or "double-slit" in msg:
            return "Wave-Particle Duality states that small entities like electrons aren't just solid balls or simple ripples—they are both. When you don't watch them, they act like waves (interfering with themselves in the double-slit setup). When you measure them at the screen, they collapse into solid, localized points (acting like particles). It is one of the most striking paradoxes in physics!"
        elif "exam" in msg or "test" in msg or "tips" in msg:
            return "For exams on Quantum Basics, focus heavily on describing: 1. Max Planck (1900) introducing energy 'quanta' to fix blackbody calculations, 2. Albert Einstein (1905) explaining the Photoelectric Effect with photons, and 3. Heisenberg's Uncertainty Principle (you can't know position and momentum at the same time!). Be ready to write out definitions for superposition and entanglement!"
        else:
            return "Based on your Quantum Physics notes, this field represents a massive shift from classical mechanics. The text outlines Wave-Particle Duality, Superposition, Entanglement, and Heisenberg's Uncertainty Principle. Is there a specific concept among these you would like me to explain or write custom quiz questions for?"

    elif "cell" in words or "mitochondria" in words or "respiration" in words:
        if "glycolysis" in msg:
            return "Glycolysis is the absolute starting point of respiration. It happens right in the cytoplasm and doesn't need any oxygen (anaerobic). It takes a 6-carbon glucose molecule and splits it into two 3-carbon pyruvates. The chemical pathway consumes 2 ATP to get started but yields 4 ATP, leading to a net gain of 2 ATP and 2 NADH. It's fast, universal, and works in both aerobic and anaerobic settings!"
        elif "krebs" in msg or "citric" in msg:
            return "The Krebs Cycle (or Citric Acid Cycle) takes place in the mitochondrial matrix. It takes Pyruvate (which has been converted to Acetyl-CoA) and runs it through a wheel of enzymatic reactions. As it turns, it breaks down the carbon chains, releasing carbon dioxide as waste, and charges up electron carriers like NADH and FADH2, plus generating a small amount of ATP. It's essentially a generator charging batteries for the Electron Transport Chain!"
        elif "etc" in msg or "electron" in msg or "synthase" in msg:
            return "The Electron Transport Chain (ETC) is where the real ATP payout happens. Located in the inner mitochondrial membrane, high-energy electrons from NADH and FADH2 act like a current, powering protein pumps that force protons (H+) into the intermembrane space. This creates a dense proton grid. These protons can only escape by rushing through a rotary turbine called ATP Synthase, which spins to create 28 to 32 ATP molecules! Oxygen is vital here; it grabs the spent electrons and forms water."
        elif "exam" in msg or "test" in msg or "tips" in msg:
            return "For your Cell Biology and Metabolism exam, draw a flowchart! Make sure you can trace where each phase happens: Glycolysis in cytoplasm, Krebs in matrix, and ETC on the inner membrane. Focus on energy counts (2 net ATP for Glycolysis, 2 for Krebs, 28-32 for ETC) and understand that oxygen is only directly used in the final step (ETC) as the final electron acceptor!"
        else:
            return "In your Cell Biology notes, we cover eukaryotic organelle structure (mitochondria, nucleus, ER, Golgi) and the aerobic/anaerobic pathways of cellular metabolism. Let me know if you want to drill into glycolysis details, Krebs cycle intermediates, or how ATP Synthase works!"

    # Default general chat answers
    if "summar" in msg:
        return "I can certainly compile a concise summary for you! In short, this note introduces the core operational structures, history, and applications of the subject. You can check the complete dashboard tabs on the 'Summary' page for a deep dive."
    elif "explain" in msg:
        return "Of course. The document discusses a series of systems and structures. Each part works together. Section 1 outlines terms, Section 2 details processes, and Section 3 links them to practical study tips. Let me know what specific line you want me to expand!"
    else:
        return f"Hello StudyBuddy! I am ready to help you learn '{doc_title}'. I can explain complex paragraphs, generate custom quizzes, create study checklists, or offer quick test tips. What would you like to review next?"


def generate_mock_planner(doc_title, subject, exam_date, daily_hours):
    """Generates customized calendar checklists based on input criteria."""
    try:
        exam_dt = datetime.fromisoformat(exam_date.replace("Z", ""))
        days_left = (exam_dt - datetime.now()).days
        if days_left < 1:
            days_left = 7
    except:
        days_left = 7

    # Build beautiful timeline
    weekly_plan = [
        {"week": "Week 1: Core Foundation", "topic": f"Deep dive into the primary definitions and foundational chapters of {subject}.", "completed": False},
        {"week": "Week 2: Advanced Mechanics", "topic": "Detailing complex workflows, structural relationships, and diagrams.", "completed": False},
        {"week": "Week 3: Active Recall Drill", "topic": "Generating multiple quizzes, running flashcard reviews, and writing brief synthesis drafts.", "completed": False},
        {"week": "Week 4: Exam Readiness", "topic": "Simulating high-speed timer quizzes and revision notes summary review.", "completed": False}
    ]

    # Adjust weeks based on actual time left
    if days_left <= 7:
        weekly_plan = [
            {"week": "Days 1-2: Core Theory", "topic": f"Revise all core definitions in {subject} using the Summary Panel.", "completed": False},
            {"week": "Days 3-4: Flashcard Recall", "topic": "Review all flashcard definitions twice and mark mastered cards.", "completed": False},
            {"week": "Days 5-6: Quiz Simulation", "topic": "Take 3 Hard Difficulty quizzes under strict timers.", "completed": False},
            {"week": "Day 7: Final Revision", "topic": "Quick read-through of Revision notes. Rest well before the exam!", "completed": False}
        ]

    daily_plan = [
        {"day": "Monday", "task": "Read notes and generate comprehensive Executive Summary.", "time": f"{daily_hours} hrs"},
        {"day": "Tuesday", "task": "Study key concepts and answer 5 chatbot practice queries.", "time": f"{daily_hours} hrs"},
        {"day": "Wednesday", "task": "Run through 20 flashcard iterations.", "time": f"{daily_hours} hrs"},
        {"day": "Thursday", "task": "Generate 10 multiple-choice questions (Medium difficulty).", "time": f"{daily_hours} hrs"},
        {"day": "Friday", "task": "Complete a full exam-simulated short answer quiz.", "time": f"{daily_hours} hrs"},
        {"day": "Saturday", "task": "Synthesize weak topics with chatbot help.", "time": f"{daily_hours} hrs"},
        {"day": "Sunday", "task": "Rest, review quick revision checklist.", "time": "1 hr"}
    ]

    milestones = [
        {"title": "Summary Mastery", "status": "Completed" if len(DOCUMENTS) > 0 else "In Progress"},
        {"title": "Flashcards Completed", "status": "In Progress"},
        {"title": "Mock Quiz Score > 80%", "status": "Pending"}
    ]

    return {
        "subject": subject,
        "daysRemaining": days_left,
        "dailyCommitment": f"{daily_hours} hours/day",
        "weeklyMilestones": weekly_plan,
        "dailySchedule": daily_plan,
        "milestones": milestones,
        "completionRate": 33
    }


# --- FLASK ENDPOINTS ---

@app.route('/api/documents', methods=['GET'])
def get_documents():
    """Lists all uploaded documents with metadata."""
    docs_list = []
    for doc_id, doc in DOCUMENTS.items():
        docs_list.append({
            "id": doc["id"],
            "name": doc["name"],
            "upload_time": doc["upload_time"],
            "size": doc["size"],
            "preview": doc["preview"]
        })
    # Sort by upload time descending
    docs_list.sort(key=lambda x: x["upload_time"], reverse=True)
    return jsonify(docs_list)


@app.route('/api/upload', methods=['POST'])
def upload_file():
    """Handles file uploads, extracts text, and registers documents."""
    if 'file' not in request.files:
        return jsonify({"error": "No file part in request"}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    filename = secure_filename(file.filename)
    file_ext = os.path.splitext(filename)[1].lower()

    if file_ext not in ['.pdf', '.docx', '.txt']:
        return jsonify({"error": "Unsupported file format. Please upload PDF, DOCX, or TXT."}), 400

    file_path = os.path.join(app.config['UPLOAD_FOLDER'], f"{uuid.uuid4()}{file_ext}")
    
    try:
        # Save file to disk temporarily
        file.save(file_path)
        
        # Extract text based on extension
        if file_ext == '.pdf':
            content = parse_pdf(file_path)
        elif file_ext == '.docx':
            content = parse_docx(file_path)
        else: # .txt
            content = parse_txt(file_path)

        if not content.strip():
            return jsonify({"error": "Document appears to be empty or unscannable."}), 400

        # Create document entry
        doc_id = str(uuid.uuid4())
        DOCUMENTS[doc_id] = {
            "id": doc_id,
            "name": filename,
            "content": content,
            "upload_time": datetime.now().isoformat(),
            "size": os.path.getsize(file_path),
            "preview": content[:120].strip().replace("\n", " ") + "..."
        }

        # Delete physical file after extraction to keep server light
        if os.path.exists(file_path):
            os.remove(file_path)

        logger.info(f"Successfully processed and registered document: {filename} ({doc_id})")
        return jsonify({
            "id": doc_id,
            "name": filename,
            "upload_time": DOCUMENTS[doc_id]["upload_time"],
            "size": DOCUMENTS[doc_id]["size"],
            "preview": DOCUMENTS[doc_id]["preview"]
        }), 201

    except Exception as e:
        logger.error(f"Error during upload: {e}")
        if os.path.exists(file_path):
            os.remove(file_path)
        return jsonify({"error": f"Upload failed: {str(e)}"}), 500


@app.route('/api/documents/<doc_id>', methods=['DELETE'])
def delete_document(doc_id):
    """Allows deleting a study document."""
    if doc_id in DOCUMENTS:
        # Prevent deletion of preloaded demo files to ensure demo stability
        if "demo" in doc_id:
            return jsonify({"error": "Preloaded demonstration notes cannot be deleted."}), 403
        
        del DOCUMENTS[doc_id]
        return jsonify({"message": "Document deleted successfully"}), 200
    return jsonify({"error": "Document not found"}), 404


@app.route('/api/summary', methods=['POST'])
def get_summary():
    """Generates an executive summary and concept definitions from notes."""
    data = request.get_json() or {}
    doc_id = data.get("documentId")

    if not doc_id:
        return jsonify({"error": "Missing documentId parameter"}), 400

    content = get_document_text(doc_id)
    if not content:
        return jsonify({"error": "Document not found"}), 404

    doc_name = DOCUMENTS[doc_id]['name']

    # Try calling Gemini first
    if gemini_active:
        prompt = f"""Analyze the following study notes and generate a highly detailed, professional educational study guide.
Document Content:
{content}

Return a valid, parsed JSON object containing the exact keys shown below. Do not wrap the JSON in ```json blocks:
{{
  "executiveSummary": "A concise paragraph summarizing the entire note.",
  "keyConcepts": [
    {{ "title": "Concept Name", "description": "Definition/explanation of the concept." }}
  ],
  "importantPoints": [
    "Crucial point 1",
    "Crucial point 2"
  ],
  "quickRevisionNotes": "Detailed advice on how a student should study this note and what to focus on."
}}
"""
        result = call_gemini_json(prompt, "You are a professional academic study expert.")
        if result:
            return jsonify(result)

    # Mock Fallback
    logger.info(f"Generating mock summary for {doc_name}")
    mock_res = generate_mock_summary(doc_name, content)
    return jsonify(mock_res)


@app.route('/api/quiz', methods=['POST'])
def get_quiz():
    """Generates interactive quiz questions (MCQ or Short Answer) with timers."""
    data = request.get_json() or {}
    doc_id = data.get("documentId")
    difficulty = data.get("difficulty", "medium").lower()
    question_type = data.get("questionType", "mcq").lower()

    if not doc_id:
        return jsonify({"error": "Missing documentId parameter"}), 400

    content = get_document_text(doc_id)
    if not content:
        return jsonify({"error": "Document not found"}), 404

    doc_name = DOCUMENTS[doc_id]['name']

    # Try calling Gemini first
    if gemini_active:
        if question_type == "short":
            prompt = f"""Analyze these study notes and generate 4 difficult short-answer conceptual questions at a {difficulty} level.
Notes:
{content}

Return a JSON object containing the following structure:
{{
  "difficulty": "{difficulty}",
  "questionType": "short",
  "questions": [
    {{
      "id": 1,
      "question": "Question text here?",
      "sampleAnswer": "Comprehensive, clear model answer here.",
      "explanation": "Brief explanation of the core concept tested."
    }}
  ]
}}
"""
        else:
            prompt = f"""Analyze these study notes and generate 5 multiple-choice questions (MCQ) at a {difficulty} level.
Notes:
{content}

Return a JSON object containing the following structure:
{{
  "difficulty": "{difficulty}",
  "questionType": "mcq",
  "questions": [
    {{
      "id": 1,
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0, // 0-indexed correct option
      "explanation": "Clear explanation of why this answer is correct."
    }}
  ]
}}
"""
        result = call_gemini_json(prompt, "You are an expert exam builder.")
        if result:
            return jsonify(result)

    # Mock Fallback
    logger.info(f"Generating mock {question_type} quiz for {doc_name} (Difficulty: {difficulty})")
    mock_res = generate_mock_quiz(doc_name, content, difficulty, question_type)
    return jsonify(mock_res)


@app.route('/api/flashcards', methods=['POST'])
def get_flashcards():
    """Generates study flashcards from notes."""
    data = request.get_json() or {}
    doc_id = data.get("documentId")

    if not doc_id:
        return jsonify({"error": "Missing documentId parameter"}), 400

    content = get_document_text(doc_id)
    if not content:
        return jsonify({"error": "Document not found"}), 404

    doc_name = DOCUMENTS[doc_id]['name']

    # Try calling Gemini first
    if gemini_active:
        prompt = f"""Extract 5-8 primary terms and detailed flashcard definitions from these notes.
Notes:
{content}

Return a JSON array of objects with the exact structure below:
[
  {{
    "id": 1,
    "term": "Term Name",
    "definition": "Clear, concise definition of the term.",
    "hint": "A short, helpful clue for the term."
  }}
]
"""
        result = call_gemini_json(prompt, "You are an educational designer.")
        if result:
            return jsonify(result)

    # Mock Fallback
    logger.info(f"Generating mock flashcards for {doc_name}")
    mock_res = generate_mock_flashcards(doc_name, content)
    return jsonify(mock_res)


@app.route('/api/chat', methods=['POST'])
def chat_assistant():
    """Allows interacting with notes via natural conversational chat."""
    data = request.get_json() or {}
    doc_id = data.get("documentId")
    message = data.get("message", "").strip()
    history = data.get("history", [])

    if not doc_id:
        return jsonify({"error": "Missing documentId parameter"}), 400
    if not message:
        return jsonify({"error": "Missing message parameter"}), 400

    content = get_document_text(doc_id)
    if not content:
        return jsonify({"error": "Document not found"}), 404

    doc_name = DOCUMENTS[doc_id]['name']

    # Try calling Gemini first
    if gemini_active:
        try:
            import google.generativeai as genai
            
            # Construct rich context prompt
            chat_context = f"""You are 'StudyBuddy AI', a premium, highly knowledgeable academic tutor.
You are helping the student study their uploaded notes: '{doc_name}'.
Always answer accurately and comprehensively based on the notes content provided below.
If the answer is not in the notes, use your general academic knowledge but mention it is supplementary.

Student Notes Context:
=== START NOTES ===
{content}
=== END NOTES ===

Conversation History:
"""
            for msg in history[-6:]: # Include last 6 messages
                role = "Student" if msg.get("sender") == "user" else "StudyBuddy"
                chat_context += f"{role}: {msg.get('text')}\n"
                
            chat_context += f"Student: {message}\nStudyBuddy:"

            model = genai.GenerativeModel('gemini-2.5-flash')
            response = model.generate_content(chat_context)
            return jsonify({"response": response.text.strip()})
        except Exception as e:
            logger.error(f"Gemini Chat assistant failed: {e}")

    # Mock Fallback
    logger.info(f"Generating mock chat reply for {doc_name}")
    mock_reply = generate_mock_chat(doc_name, content, message, history)
    return jsonify({"response": mock_reply})


@app.route('/api/study-plan', methods=['POST'])
def get_study_plan():
    """Generates calendars, checklists, and timelines from inputs."""
    data = request.get_json() or {}
    doc_id = data.get("documentId")
    subject = data.get("subject", "General Study").strip()
    exam_date = data.get("examDate", "").strip()
    study_hours = data.get("studyHours", 2)

    if not doc_id:
        return jsonify({"error": "Missing documentId parameter"}), 400

    content = get_document_text(doc_id)
    if not content:
        return jsonify({"error": "Document not found"}), 404

    doc_name = DOCUMENTS[doc_id]['name']

    # Try calling Gemini first
    if gemini_active:
        prompt = f"""Create an detailed academic study plan for the subject '{subject}' using these notes.
Target Exam Date: {exam_date}
Available Daily Study Hours: {study_hours}
Notes:
{content}

Return a valid JSON object matching the following structure:
{{
  "subject": "{subject}",
  "daysRemaining": 14, // Calculate approximately based on today
  "dailyCommitment": "{study_hours} hours/day",
  "weeklyMilestones": [
    {{ "week": "Week 1: Core Foundation", "topic": "What to study", "completed": false }}
  ],
  "dailySchedule": [
    {{ "day": "Monday", "task": "Daily topic details", "time": "{study_hours} hrs" }}
  ],
  "milestones": [
    {{ "title": "Milestone title", "status": "In Progress" }}
  ],
  "completionRate": 15
}}
"""
        result = call_gemini_json(prompt, "You are a professional educational planner.")
        if result:
            return jsonify(result)

    # Mock Fallback
    logger.info(f"Generating mock study plan for {doc_name}")
    mock_res = generate_mock_planner(doc_name, subject, exam_date, study_hours)
    return jsonify(mock_res)


if __name__ == '__main__':
    port = int(os.getenv("PORT", 5000))
    logger.info(f"Starting StudyBuddy AI Backend on port {port}...")
    app.run(host='0.0.0.0', port=port, debug=True)
