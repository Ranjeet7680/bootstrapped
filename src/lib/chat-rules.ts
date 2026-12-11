
export const chatRules: Record<string, string[]> = {
    // Greetings & Basics
    "hi": ["Hello! How can I help you today?", "Hi there! Welcome to Ranjeet's portfolio.", "Greetings! Ask me anything about Ranjeet."],
    "hello": ["Hello! How can I help you today?", "Hi there! Welcome to Ranjeet's portfolio.", "Greetings! Ask me anything about Ranjeet."],
    "hey": ["Hey! What's up?", "Hello! Looking for something specific?", "Hi!"],
    "how are you": ["I'm functioning perfectly! How about you?", "I'm great! Ready to answer your questions about Ranjeet."],
    "who are you": ["I am Ranjeet's AI Assistant. I can tell you about his skills, experience, projects, and contact info.", "I'm a virtual assistant created for Ranjeet Kumar."],
    "what is this": ["This is the personal portfolio website of Ranjeet Kumar, an AI/ML Enthusiast & Developer.", "You are viewing Ranjeet Kumar's portfolio."],

    // About Ranjeet
    "who is ranjeet": ["Ranjeet Kumar is an AI/ML enthusiast with hands-on experience in machine learning, deep learning, data analytics, and Generative AI.", "Ranjeet is an AI/ML specialist based in Dhanbad, Jharkhand, pursuing studies at IIT Roorkee."],
    "about ranjeet": ["Ranjeet Kumar is an AI/ML enthusiast with hands-on experience in machine learning, deep learning, data analytics, and Generative AI.", "Ranjeet builds real-world AI solutions including aerial object detection systems and NLP summarization tools."],
    "tell me about ranjeet": ["Ranjeet is skilled in Python, TensorFlow, Generative AI (LangChain, LangGraph, RAG), and Machine Learning, with freelance & intern experience at Handshake, Labmentix, and Bluestock."],
    "location": ["Ranjeet is based in Nunudih, Dhanbad, Jharkhand, India.", "He lives in Dhanbad, Jharkhand."],
    "address": ["Nunudih, Dhanbad, Jharkhand, India."],

    // Skills
    "skills": ["Ranjeet is skilled in Python, Java, SQL, Scikit-learn, TensorFlow, LangChain, LangGraph, RAG, Prompt Engineering, Docker, and OpenCV.", "His technical stack spans AI/ML, Generative AI (RAG, Agents, LLM Evaluation), Data Analytics, and Software Engineering."],
    "tech stack": ["For AI/ML & GenAI: Python, TensorFlow, Scikit-learn, LangChain, LangGraph, RAG, Vector Databases.", "For Tools: Git, GitHub, VS Code, Jupyter, Google Colab, REST APIs, Streamlit, Docker."],
    "programming languages": ["Python, Java, and SQL."],
    "genai": ["Ranjeet specializes in LangChain, LangGraph, RAG (Retrieval-Augmented Generation), Prompt Engineering, LLM Applications, AI Agents, and Vector Databases."],
    "ai": ["Specialized in Machine Learning, Deep Learning, NLP, Computer Vision, and Generative AI."],
    "ml": ["Experienced with Scikit-learn, TensorFlow, Pandas, NumPy, Predictive Analytics, and Feature Engineering."],

    // Projects
    "projects": ["Ranjeet's featured projects include CrimeScope, AURA Cricket Intelligence, FinVoice Guard, SubsurfaceAI, Nexora Financial Intelligence, Aerial Object Classification Detection (91.8% accuracy), SmartSummarizer AI, Traffic Congestion Incident Detection, and Amazon Prime EDA.", "Check out the Projects section on this page to view his work, demos, and live links!"],
    "aerial": ["Aerial Object Classification Detection is a CNN + YOLO-based model achieving 91.8% accuracy with real-time OpenCV detection."],
    "drone": ["Ranjeet worked on a drone-based Aerial Object Classification Detection system using CNN + YOLO achieving 91.8% accuracy."],
    "summarizer": ["SmartSummarizer AI converts long documents and articles into concise summaries using NLP and AI."],
    "traffic": ["AI Based Traffic Congestion Incident Detection analyzes traffic data using EDA to identify congestion patterns and detect incidents."],
    "amazon": ["Amazon Prime EDA is an in-depth exploratory data analysis project extracting content trends and viewer preferences using Python."],
    "paper2code": ["Paper2Code Prediction is an AI-powered project that converts research paper algorithms into executable code structures."],

    // Experience & Education
    "experience": ["Ranjeet works as an Odin - Writer at Mercor (Oct 2026 - Present), previously served as an LLM Developer & Multimodal Evaluation Specialist at Handshake, AI/ML Intern at Labmentix, and Software Engineer Intern at Bluestock."],
    "mercor": ["At Mercor (Odin - Writer, Oct 2026 - Present), Ranjeet contributes to AI and language-focused projects, prompt writing, data annotation, and AI evaluation workflows."],
    "handshake": ["At Handshake, Ranjeet worked as an LLM Developer and Multimodal Annotation & Evaluation Specialist focusing on prompt calibration, QA, and multimodal model evaluation."],
    "labmentix": ["At Labmentix (AI/ML Intern), Ranjeet improved ML model accuracy by ~18% and reduced backend response time by ~25%."],
    "bluestock": ["At Bluestock (Software Engineer Intern), Ranjeet optimized database queries for 5,000+ records and improved data processing efficiency by ~25% (Certificate ID: BFSD144255)."],
    "education": ["Ranjeet completed the Harvard University Aspire Leaders Program (ALP Cohort 4, 2026), AI/ML & Drone Tech at IIT Roorkee (7.6 CGPA), Full-Stack Development at Mimo, and CBSE Class X & XII at DAV Model School CFRI."],
    "harvard": ["Ranjeet completed the Aspire Leaders Program (ALP Cohort 4, 2026) founded by Harvard Business School faculty through Aspire Institute."],
    "iit": ["Ranjeet studied Artificial Intelligence, Machine Learning and Drone Tech at IIT Roorkee (NOV 2025 - AUG 2026) achieving 7.6 CGPA."],
    "school": ["DAV Model School, CFRI, Dhanbad (CBSE Class X & Class XII)."],

    // Certifications
    "certifications": ["Ranjeet holds 35+ verified credentials across OpenAI (Build with Codex), Anthropic (Claude 101, Claude Code in Action, AI Fluency), Mercor, Google Cloud, IBM, ISRO, McKinsey.org Forward, and Kaggle."],
    "google": ["Google Cloud Computing Foundations, Google Cloud Data Analytics, ADK AI Agents, Vertex AI Prompt Design, Gemini & Imagen Skill Badges, and 5-Day AI Agents Intensive."],

    // Contact
    "contact": ["Email: rajranjeet7680@gmail.com | Phone: +91 7992313898 | Location: Nunudih, Dhanbad, Jharkhand."],
    "email": ["rajranjeet7680@gmail.com"],
    "phone": ["+91 7992313898"],
    "linkedin": ["LinkedIn: linkedin.com/in/ranjeet-kumar-vishwakarma"],
    "github": ["GitHub: github.com/Ranjeet7680"],

    // Fun & default
    "joke": ["Why do programmers prefer dark mode? Because light attracts bugs!", "How many programmers does it take to change a light bulb? None, that's a hardware problem."],
    "cool": ["Thanks! Ranjeet likes to keep things sharp and innovation-driven.", "Glad you think so!"],
    "bye": ["Goodbye! Have a great day.", "See you later!", "Thanks for visiting Ranjeet's portfolio."],
};

export function getFallbackResponse(prompt: string): string {
    const lowerPrompt = prompt.toLowerCase();

    // Check for exact keyword matches in the rules
    for (const key in chatRules) {
        if (lowerPrompt.includes(key)) {
            const responses = chatRules[key];
            // Return a random response from the array
            return responses[Math.floor(Math.random() * responses.length)];
        }
    }

    // Default fallback if no keywords catch
    return "I'm currently running in offline mode and didn't quite catch that. You can ask me about Ranjeet's skills, projects, contact info, or background!";
}
