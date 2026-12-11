/**
 * Central Portfolio Data Configuration
 * ------------------------------------
 * Single source of truth for Ranjeet Kumar's personal website.
 * Synced with LinkedIn (https://www.linkedin.com/in/ranjeet-kumar-vishwakarma/).
 * Update any field here (bio, skills, projects, experience, education,
 * certificates, or contact links) and the entire site updates automatically.
 */

export type GreetingLanguage = "en" | "es" | "fr" | "hi";

export interface HeroGalleryImage {
  src: string;
  title: string;
  subtitle: string;
}

export interface StatItem {
  label: string;
  value: string;
  icon: "globe" | "code" | "cpu";
}

export interface LanguageProficiency {
  name: string;
  level: string;
}

export interface SkillGroup {
  category: string;
  icon: "code" | "cpu" | "sparkles" | "wrench" | "layers";
  accent: "rose" | "blue" | "purple" | "amber" | "emerald";
  items: string[];
}

export type ProjectCategory = "AI/ML" | "GenAI" | "Data Analysis";

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  tags: string[];
  category: ProjectCategory;
  image?: string;
  date: string;
  links: {
    live?: string;
    github?: string;
    demo?: string;
    extra?: string;
  };
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  year: string;
  grade?: string;
  description: string;
}

export type CertificateCategory = "AI & LLMs" | "Google & Cloud" | "Hackathons & Data" | "Leadership & Courses";

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  issuedDate?: string;
  expiryDate?: string;
  credentialId?: string;
  category: CertificateCategory;
  src?: string;
  description?: string;
  verificationUrl?: string;
  featured?: boolean;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  certificateId?: string;
  description: string;
  achievements: string[];
}

export interface SocialLinkItem {
  id: "github" | "linkedin" | "unstop" | "twitter" | "instagram" | "facebook" | "codepen";
  label: string;
  href: string;
}

export interface PortfolioData {
  profile: {
    name: string;
    brandName: string;
    roleHeadline: string;
    availabilityBadge: string;
    summary: string;
    locationShort: string;
    locationFull: string;
    email: string;
    phone: string;
    phoneHref: string;
    resumeUrl: string;
    featuredAppUrl: string;
    featuredAppLabel: string;
    siteUrl: string;
    seoTitle: string;
    seoDescription: string;
    keywords: string[];
  };
  greetings: Record<GreetingLanguage, string>;
  topSkills: string[];
  heroGallery: HeroGalleryImage[];
  about: {
    subtitle: string;
    paragraphs: string[];
    philosophy: string;
    stats: StatItem[];
    languages: LanguageProficiency[];
  };
  skills: SkillGroup[];
  projectCategories: Array<"All" | ProjectCategory>;
  projects: ProjectItem[];
  education: EducationItem[];
  certificateCategories: Array<"All" | CertificateCategory>;
  certificates: CertificateItem[];
  experiences: ExperienceItem[];
  contact: {
    heading: string;
    subtitle: string;
    formTitle: string;
    formSubtitle: string;
  };
  socials: SocialLinkItem[];
  footer: {
    copyrightYear: string;
    tagline: string;
  };
}

export const portfolioData: PortfolioData = {
  profile: {
    name: "Ranjeet Kumar",
    brandName: "Ranjeet Kumar",
    roleHeadline: "AI/ML Engineer & LLM Specialist | Odin - Writer at Mercor",
    availabilityBadge: "Available for AI & Software Roles",
    summary:
      "Passionate about science, technology, and building practical AI systems. Experienced in LLM evaluation, prompt engineering, computer vision (91.8% aerial detection accuracy), and full-stack Generative AI applications—with credentials from IIT Roorkee, Harvard Aspire Leaders Program, Anthropic, OpenAI, and Google Cloud.",
    locationShort: "Dhanbad, Jharkhand, India",
    locationFull: "Nunudih, Dhanbad, Jharkhand, India",
    email: "rajranjeet7680@gmail.com",
    phone: "+91 7992313898",
    phoneHref: "tel:+917992313898",
    resumeUrl: "https://drive.google.com/drive/folders/1eatGBMHe-mXW_Ygnbc1ME_RjdvC5TAVR?usp=drive_link",
    featuredAppUrl: "https://nexora-financial-intelligence-reima.vercel.app/",
    featuredAppLabel: "Hackathon Team App",
    siteUrl: "https://ranjeet-kumar.runs-on.dev",
    seoTitle: "Ranjeet Kumar | AI/ML Engineer, LLM Specialist & Writer at Mercor",
    seoDescription:
      "Personal portfolio of Ranjeet Kumar — AI/ML Engineer, LLM Specialist, and Odin Writer at Mercor, specializing in Generative AI, Multimodal Evaluation, Computer Vision, and Data Analytics.",
    keywords: [
      "Ranjeet Kumar",
      "Ranjeet Kumar Vishwakarma",
      "AI Engineer",
      "Machine Learning",
      "Generative AI",
      "LLM Specialist",
      "Mercor",
      "IIT Roorkee",
      "Harvard Aspire Leaders Program",
      "RAG",
      "Computer Vision",
      "Data Analytics",
    ],
  },

  greetings: {
    en: "Hi",
    es: "Hola",
    fr: "Bonjour",
    hi: "Namaste",
  },

  topSkills: ["Python", "LLMs & Agents", "RAG", "TensorFlow", "OpenCV", "FastAPI"],

  heroGallery: [
    { src: "/assets/profile.jpg", title: "Ranjeet Kumar", subtitle: "AI/ML Engineer & Odin Writer at Mercor" },
    { src: "/assets/i_hub_cert1.jpg", title: "IIT Roorkee Certification", subtitle: "AI, ML & Drone Tech Track" },
    { src: "/assets/i_hub_group.jpg", title: "Drone Tech Innovation Team", subtitle: "i-HUB DivyaSampark IIT Roorkee" },
    { src: "/assets/i_hub_iit_roorkee.jpg", title: "IIT Roorkee Campus", subtitle: "James Thomason Building" },
    { src: "/assets/i_hub_building.jpg", title: "DivyaSampark i-HUB", subtitle: "Technology Innovation Center" },
    { src: "/assets/i_hub_cert2.jpg", title: "Certificate Award Ceremony", subtitle: "IIT Roorkee Innovation Track" },
  ],

  about: {
    subtitle:
      "Passionate learner exploring science, AI engineering, data science, and entrepreneurship—focused on building solutions that create real-world impact.",
    paragraphs: [
      "Hello, my name is Ranjeet Kumar. I am an AI/ML engineer and freelance Odin Writer at Mercor with hands-on experience across LLM evaluation, prompt engineering, multimodal data annotation, machine learning, and full-stack web development.",
      "I completed a specialized Professional Certification in Artificial Intelligence, Machine Learning & Drone Tech at IIT Roorkee and was selected for Harvard Business School faculty-founded Aspire Leaders Program (ALP Cohort 4, 2026). My work spans aerial object detection, crime analytics, governed voice AI, and intelligent enterprise workflows.",
    ],
    philosophy:
      "I believe in continuous growth, teamwork, and practical application of knowledge to build solutions that make a positive impact.",
    stats: [
      { label: "Projects Built", value: "14+", icon: "globe" },
      { label: "Verified Credentials", value: "35+", icon: "cpu" },
      { label: "IIT Roorkee CGPA", value: "7.6", icon: "code" },
    ],
    languages: [
      { name: "English", level: "Professional Working" },
      { name: "Hindi", level: "Full Professional" },
      { name: "Sanskrit", level: "Limited Working" },
    ],
  },

  skills: [
    {
      category: "Programming & Web",
      icon: "code",
      accent: "rose",
      items: ["Python", "JavaScript", "Java", "C++", "SQL", "HTML & CSS", "React / Next.js", "FastAPI", "Laravel"],
    },
    {
      category: "AI / ML & Data Science",
      icon: "cpu",
      accent: "blue",
      items: [
        "Machine Learning",
        "Deep Learning",
        "CNNs & RNNs",
        "Transfer Learning",
        "Reinforcement Learning",
        "Computer Vision",
        "Object Detection",
        "Scikit-learn",
        "TensorFlow",
        "Pandas & NumPy",
        "Matplotlib",
        "Exploratory Data Analysis",
        "Predictive Analytics",
      ],
    },
    {
      category: "Generative AI & LLMs",
      icon: "sparkles",
      accent: "purple",
      items: [
        "Large Language Models (LLM)",
        "AI Agents & ADK",
        "LangChain & LangGraph",
        "RAG (Retrieval-Augmented)",
        "Prompt Engineering",
        "LLM Evaluation & Alignment",
        "Calibration & Rubric Design",
        "AI Testing & Validation",
        "Multimodal Data Annotation",
        "Amazon Bedrock",
        "Vertex AI",
      ],
    },
    {
      category: "Cloud, Tools & Analytics",
      icon: "wrench",
      accent: "amber",
      items: [
        "Google Cloud",
        "AWS",
        "Docker",
        "Git & GitHub",
        "Microsoft Power BI",
        "Google Analytics",
        "SQLite",
        "REST APIs",
        "Streamlit",
        "SEO",
      ],
    },
    {
      category: "Leadership & Core",
      icon: "layers",
      accent: "emerald",
      items: [
        "Technical Writing",
        "Team Leadership",
        "People Management",
        "Data-Driven Decision Making",
        "System Design",
        "OOP & DSA",
        "SDLC",
        "Quality Assurance",
      ],
    },
  ],

  projectCategories: ["All", "AI/ML", "GenAI", "Data Analysis"],

  projects: [
    {
      id: "crimescope-analytics",
      title: "CrimeScope — AI-Driven Crime Analytics & Visualization",
      description:
        "AI-powered platform transforming crime data into actionable intelligence through Machine Learning, Predictive Analytics, and Geospatial Visualization.",
      tags: ["Machine Learning", "Predictive Analytics", "Geospatial Visualization", "Python"],
      category: "AI/ML",
      date: "MAY 2026 - OCT 2026",
      links: {
        demo: "https://www.youtube.com/watch?v=5akWEipi7Hk",
        github: "https://github.com/Ranjeet7680",
      },
    },
    {
      id: "aura-cricket-intelligence",
      title: "AURA — AI-Powered Cricket Experience & Tactical Intelligence",
      description:
        "Enables fans to watch, understand, and participate in cricket matches through immersive visualization, AI storytelling, tactical intelligence, analytics, and athlete engagement.",
      tags: ["Tactical Intelligence", "AI Storytelling", "Sports Analytics", "GenAI"],
      category: "GenAI",
      date: "SEP 2026",
      links: {
        demo: "https://www.youtube.com/watch?v=v3-2XVfCxI4",
        github: "https://github.com/Ranjeet7680",
      },
    },
    {
      id: "finvoice-guard",
      title: "FinVoice Guard — Governed Voice AI for Financial Services",
      description:
        "Multilingual AI voice platform for fraud intervention, collections, and customer servicing—combining deterministic policy controls, human escalation, fraud detection, and complete auditability.",
      tags: ["Voice AI", "FinTech", "Fraud Detection", "Policy Guardrails"],
      category: "GenAI",
      date: "SEP 2026",
      links: {
        github: "https://github.com/Ranjeet7680",
      },
    },
    {
      id: "subsurface-ai",
      title: "SubsurfaceAI — AI-Powered Subsurface Intelligence",
      description:
        "Subsurface intelligence platform combining seismic denoising, 3D visualization, and exploration workflows with full-stack AI orchestration.",
      tags: ["Seismic Denoising", "3D Visualization", "Full-Stack AI", "Python"],
      category: "AI/ML",
      date: "SEP 2026",
      links: {
        demo: "https://www.youtube.com/watch?v=6z4pZ8qeOts",
        github: "https://github.com/Ranjeet7680",
      },
    },
    {
      id: "nexora-financial-intelligence",
      title: "Nexora Financial Intelligence (Hackathon Team Winner)",
      description:
        "Award-winning Hackathon project: Next-gen AI financial intelligence platform empowering teams with automated risk assessment, portfolio insights, and real-time market data analytics.",
      tags: ["Hackathon Winner", "Financial Intelligence", "AI Agents", "Next.js", "Python"],
      category: "GenAI",
      image: "/assets/nexora_financial.jpg",
      links: {
        live: "https://nexora-financial-intelligence-reima.vercel.app/",
        github: "https://github.com/Ranjeet7680",
      },
      date: "2026",
    },
    {
      id: "financefit-ai",
      title: "FinanceFit AI",
      description:
        "AI-powered personal finance intelligence platform for automated budget tracking, expense optimization, and smart financial health forecasting.",
      tags: ["Finance AI", "LLM", "Next.js", "Python", "Vercel"],
      category: "GenAI",
      image: "/assets/financefit_ai.jpg",
      links: {
        live: "https://financefit-ai.vercel.app/",
        github: "https://github.com/Ranjeet7680/FinanceFit-AI.git",
      },
      date: "2026",
    },
    {
      id: "communitypulse-ai",
      title: "CommunityPulse AI",
      description:
        "Decision Intelligence Platform harnessing NLP and sentiment analytics to evaluate community feedback, public opinion, and strategic insights.",
      tags: ["Decision Intelligence", "NLP", "Sentiment Analysis", "React"],
      category: "GenAI",
      image: "/assets/communitypulse_ai.jpg",
      links: {
        live: "https://communitypulse-static-prototype.vercel.app/",
        github: "https://github.com/Ranjeet7680/CommunityPulse-AI-Decision-Intelligence-Platform.git",
      },
      date: "2026",
    },
    {
      id: "voyage-analytics-cvrp",
      title: "Voyage Analytics & CVRP Engine",
      description:
        "Advanced logistics and Capacitated Vehicle Routing Problem (CVRP) analytics engine optimizing complex transportation routes and fleet efficiency.",
      tags: ["Logistics Analytics", "CVRP", "Route Optimization", "Python"],
      category: "AI/ML",
      image: "/assets/voyage_analytics.jpg",
      links: {
        live: "https://voyage-analytics.vercel.app/",
        github: "https://github.com/Ranjeet7680/Voyage-Analytics.git",
        extra: "https://voyage-analytics-cvrp.vercel.app/",
      },
      date: "2026",
    },
    {
      id: "enterpriseflow-ai-snowflake",
      title: "EnterpriseFlow AI – Snowflake Edition",
      description:
        "Next-gen enterprise workflow automation platform integrating Snowflake Data Cloud analytics with Generative AI agent orchestrations.",
      tags: ["Snowflake", "Enterprise Flow", "Data Cloud", "GenAI"],
      category: "Data Analysis",
      image: "/assets/enterpriseflow_ai.jpg",
      links: {
        live: "https://enterprise-flow-ai-snowflake-editio.vercel.app/",
        github: "https://github.com/Ranjeet7680",
      },
      date: "2026",
    },
    {
      id: "recruit-ai-enterprise",
      title: "Recruit-AI Enterprise Intelligence",
      description:
        "Enterprise AI Recruiter Intelligence System streamlining candidate screening, resume evaluation, and automated talent matching.",
      tags: ["Enterprise AI", "Recruiter Intelligence", "LLM", "Python"],
      category: "GenAI",
      image: "/assets/recruit_ai.jpg",
      links: {
        live: "https://github.com/Ranjeet7680/Recruit-AI-Enterprise-AI-Recruiter-Intelligence-System.git",
        github: "https://github.com/Ranjeet7680/Recruit-AI-Enterprise-AI-Recruiter-Intelligence-System.git",
      },
      date: "2026",
    },
    {
      id: "aerial-object-detection",
      title: "Aerial Object Classification Detection",
      description:
        "Built CNN + YOLO-based computer vision model achieving 91.8% accuracy with real-time OpenCV detection and end-to-end aerial object classification.",
      tags: ["CNN", "YOLO", "OpenCV", "Drone Tech", "Deep Learning"],
      category: "AI/ML",
      image: "/assets/Project 3.png",
      links: {
        live: "https://github.com/Ranjeet7680/Aerial-Object-Classification-Detection.git",
        github: "https://github.com/Ranjeet7680/Aerial-Object-Classification-Detection.git",
      },
      date: "MAR 2026 - APR 2026",
    },
    {
      id: "smartsummarizer-ai",
      title: "SmartSummarizer AI",
      description:
        "AI-powered document summarization tool converting long documents and articles into concise, context-aware summaries using NLP and deep learning.",
      tags: ["NLP", "Generative AI", "Python", "Summarization"],
      category: "GenAI",
      image: "/assets/smart_summarizer.jpg",
      links: {
        github: "https://github.com/Ranjeet7680",
      },
      date: "APR 2026 - MAY 2026",
    },
    {
      id: "traffic-congestion-detection",
      title: "AI Based Traffic Congestion Incident Detection",
      description:
        "IIT Roorkee capstone project analyzing traffic data using EDA to identify congestion patterns, peak hours, and potential incidents for smarter traffic management.",
      tags: ["Python", "EDA", "IIT Roorkee Capstone", "Traffic Analytics"],
      category: "AI/ML",
      image: "/assets/traffic_incident.jpg",
      links: {
        github: "https://github.com/Ranjeet7680",
      },
      date: "JUN 2026 - JUL 2026",
    },
    {
      id: "amazon-prime-eda",
      title: "AMAZON Prime EDA",
      description:
        "Exploratory data analysis identifying trends across genres, ratings, countries, and release years using Python (Pandas, NumPy, Matplotlib, Seaborn).",
      tags: ["Python", "EDA", "Pandas", "Matplotlib", "Seaborn"],
      category: "Data Analysis",
      image: "/assets/amazon_prime_eda.jpg",
      links: {
        live: "https://github.com/Ranjeet7680/AMAZON-Prime-EDA.git",
        github: "https://github.com/Ranjeet7680/AMAZON-Prime-EDA.git",
      },
      date: "DEC 2025",
    },
  ],

  experiences: [
    {
      id: "mercor-odin-writer",
      role: "Odin - Writer",
      company: "Mercor",
      period: "OCT 2026 - Present",
      location: "Dhanbad, Jharkhand, India • Remote • Freelance",
      description:
        "Contribute to AI and language-focused projects by creating, reviewing, and refining high-quality technical and analytical content while collaborating with AI evaluation teams.",
      achievements: [
        "Support data annotation, prompt writing, and language improvement initiatives",
        "Ensure clarity, accuracy, and consistency across strict AI quality rubrics",
        "Strengthened technical writing, research, and AI evaluation workflows",
      ],
    },
    {
      id: "handshake-llm-dev",
      role: "LLM Developer",
      company: "Handshake",
      period: "SEP 2026 - OCT 2026",
      location: "Dhanbad, Jharkhand, India • Remote • Part-time",
      description:
        "Developed and calibrated Large Language Model prompts, evaluated AI-generated outputs, and analyzed failure cases for generative AI applications.",
      achievements: [
        "Optimized LLM prompts to improve response accuracy, relevance, and reliability",
        "Performed structured QA, model calibration, and failure-case analysis",
        "Collaborated remotely with cross-functional AI teams to validate model outputs",
      ],
    },
    {
      id: "handshake-multimodal",
      role: "LLM Multimodal Annotation & Evaluation Specialist",
      company: "Handshake",
      period: "JUL 2026 - SEP 2026",
      location: "Dhanbad, Jharkhand, India • Remote • Freelance",
      description:
        "Performed high-quality multimodal data annotation and evaluation across text, image, and multimodal inputs according to strict accuracy and safety standards.",
      achievements: [
        "Reviewed and labeled multimodal AI outputs for relevance, accuracy, and safety",
        "Identified inconsistencies and edge cases to improve dataset & model quality",
        "Delivered structured evaluation feedback for LLM fine-tuning workflows",
      ],
    },
    {
      id: "labmentix-aiml",
      role: "AI/ML Intern",
      company: "Labmentix",
      period: "DEC 2025 - JUL 2026",
      location: "Bengaluru, Karnataka, India • Remote • Internship",
      description:
        "Worked on AI projects involving NLP, predictive analytics, and exploratory data analysis. Built ML models with Python & Scikit-learn improving accuracy by ~18% and optimized backend data processing.",
      achievements: [
        "Offer Letter | Letter of Recommendation | Experience Letter",
        "Improved predictive model accuracy by ~18%",
        "Reduced backend data processing response time by ~25%",
      ],
    },
    {
      id: "bluestock-sde",
      role: "Software Engineer Intern",
      company: "Bluestock™",
      period: "OCT 2025 - DEC 2025",
      location: "Hyderabad, Telangana, India • Remote • Internship",
      certificateId: "BFSD144255",
      description:
        "Developed and maintained scalable web applications and backend services using Python and SQL. Improved data processing efficiency by ~25% across 5,000+ financial records.",
      achievements: [
        "Developed & maintained scalable web applications & FinTech backend services",
        "Improved processing efficiency by ~25% via SQL query optimization",
        "Processed and analyzed 5,000+ financial records",
      ],
    },
  ],

  education: [
    {
      id: "harvard-alp",
      degree: "Aspire Leaders Program (ALP Cohort 4)",
      institution: "Harvard University (Aspire Institute)",
      year: "OCT 2026 - NOV 2026",
      description:
        "Global leadership development program founded by Harvard Business School faculty. Completed Personal & Professional Development, Aspire Horizons, and live faculty masterclasses focused on critical thinking and cross-cultural leadership.",
    },
    {
      id: "iit-roorkee",
      degree: "Professional Certification — AI, Machine Learning & Drone Tech",
      institution: "IIT Roorkee (iHUB DivyaSampark & Masai)",
      year: "NOV 2025 - AUG 2026",
      grade: "7.6 CGPA",
      description:
        "Hands-on specialization in Machine Learning (EDA, Statistical Hypothesis Testing, GridSearchCV, SHAP), Deep Learning (CNNs, RNNs, Transfer Learning, BERT, Q-Learning), and Drone Computer Vision with on-campus immersion at IIT Roorkee.",
    },
    {
      id: "mimo-fullstack",
      degree: "Full-Stack Developer & Web Development",
      institution: "Mimo",
      year: "MAR 2023 - JUL 2025",
      description:
        "Completed interactive coding tracks covering Full-Stack Web Development (HTML, CSS, JavaScript, React, Node.js, Express, REST APIs), Python AI Development, and SQL database querying.",
    },
    {
      id: "cbse-class-12",
      degree: "CBSE Class XII (Senior Secondary — PCM & Computer Science)",
      institution: "DAV Model School, CFRI • Dhanbad, Jharkhand",
      year: "APR 2024 - MAR 2025",
      description:
        "Completed All India Senior School Certificate Examination with Physics, Chemistry, Mathematics, English, and Computer Science.",
    },
    {
      id: "cbse-class-10",
      degree: "CBSE Class X (Secondary)",
      institution: "DAV Model School, CFRI • Dhanbad, Jharkhand",
      year: "APR 2022 - MAR 2023",
      grade: "76%",
      description:
        "Completed All India Secondary School Examination under CBSE with Mathematics, Science, Computer Applications, Social Science, and English.",
    },
  ],

  certificateCategories: ["All", "AI & LLMs", "Google & Cloud", "Hackathons & Data", "Leadership & Courses"],

  certificates: [
    // Featured certificates with local visual previews
    {
      id: "tata-genai",
      title: "Tata - GenAI Powered Data Analytics Job Simulation",
      issuer: "Tata / Forage",
      issuedDate: "Jan 2026",
      credentialId: "DWyePJHqRGsQaNSMc",
      category: "Hackathons & Data",
      src: "/assets/cert_tata_genai.jpg",
      description:
        "Completed practical tasks in exploratory data analysis, risk profiling, delinquency AI prediction, and AI-driven collections strategy.",
      verificationUrl:
        "https://www.theforage.com/completion-certificates/ifobHAoMjQs9s6bKS/gMTdCXwDdLYoXZ3wG_ifobHAoMjQs9s6bKS_695f3b5e487d6ae0f5d877ac_1767854467716_completion_certificate.pdf",
      featured: true,
    },
    {
      id: "google-ai-agents",
      title: "5-Day AI Agents Intensive Course with Google",
      issuer: "Google & Kaggle",
      issuedDate: "Dec 2025",
      category: "AI & LLMs",
      src: "/assets/cert_google_kaggle_ai_agents.png",
      description: "Certified by Kaggle & Google for completing the 5-Day AI Agents Intensive Course.",
      verificationUrl: "https://www.kaggle.com/certification/badges/ranjeetkumar6787/105",
      featured: true,
    },
    {
      id: "mckinsey-forward",
      title: "McKinsey.org Forward Program",
      issuer: "McKinsey.org",
      issuedDate: "Jun 2026",
      credentialId: "Ranjeet7680",
      category: "Leadership & Courses",
      src: "/assets/cert_mckinsey_forward.jpg",
      description:
        "Completed the McKinsey.org Forward online learning program for problem-solving and digital leadership.",
      verificationUrl: "https://www.credly.com/badges/90ff97bd-bbff-4ab9-a574-1dd80e6ba93f/linked_in_profile",
      featured: true,
    },
    {
      id: "google-cloud-analytics",
      title: "Google Cloud Data Analytics Certificate",
      issuer: "Google Cloud",
      issuedDate: "Oct 2025",
      expiryDate: "Oct 2028",
      credentialId: "Ranjeet Kumar",
      category: "Google & Cloud",
      src: "/assets/cert_google_cloud_data_analytics.png",
      description:
        "Certified by Google Cloud in SQL, data cleaning, BigQuery analysis, visualization, and cloud business intelligence.",
      verificationUrl: "https://www.credly.com/badges/b57ff9d4-5d6a-4539-b0a4-201e940c84d5/linked_in_profile",
      featured: true,
    },
    {
      id: "google-cloud-foundations",
      title: "Google Cloud Computing Foundations: Cloud Computing Fundamentals",
      issuer: "Google Cloud",
      issuedDate: "Nov 2025",
      credentialId: "20223575",
      category: "Google & Cloud",
      src: "/assets/cert_google_cloud_foundations.png",
      description:
        "Earned Google Cloud Completion Badge in Cloud Computing Fundamentals and Infrastructure Architecture.",
      verificationUrl:
        "https://www.skills.google/public_profiles/ce981bce-64f6-428d-9f10-264c4c9ec6cf/badges/20223575",
      featured: true,
    },
    {
      id: "genai-masterclass-local",
      title: "GenAI Masterclass Certificate",
      issuer: "Generative AI Workshop",
      category: "AI & LLMs",
      src: "/certificates/GenAI_Masterclass_Certificate (1).png",
      description: "Completed hands-on Generative AI Masterclass covering practical LLM workflows and prompting.",
      verificationUrl: "https://www.linkedin.com/in/ranjeet-kumar-vishwakarma/details/certifications/",
      featured: true,
    },

    // Remaining LinkedIn verified credentials
    {
      id: "openai-build-codex",
      title: "Build with Codex",
      issuer: "OpenAI",
      issuedDate: "Dec 2026",
      expiryDate: "Dec 2036",
      category: "AI & LLMs",
      verificationUrl: "https://media.geeksforgeeks.org/auth-certificates/1796841000/0ac2d673d1063afb99f00bf9fa4cc300.png",
    },
    {
      id: "mercor-intro-agents",
      title: "Introduction to Agents",
      issuer: "Mercor",
      issuedDate: "Dec 2026",
      expiryDate: "Dec 2036",
      credentialId: "MRC-2026-E84YB2FK",
      category: "AI & LLMs",
      verificationUrl: "https://work.mercor.com/learn/verify/MRC-2026-E84YB2FK",
    },
    {
      id: "mercor-model-mechanics",
      title: "Mastering Model Mechanics",
      issuer: "Mercor",
      issuedDate: "Dec 2026",
      expiryDate: "Dec 2036",
      credentialId: "MRC-2026-GAS4UT6N",
      category: "AI & LLMs",
      verificationUrl: "https://work.mercor.com/learn/verify/MRC-2026-GAS4UT6N",
    },
    {
      id: "anthropic-ai-fluency",
      title: "Claude Academy: AI Fluency — Framework and Foundations",
      issuer: "Anthropic",
      issuedDate: "Dec 2026",
      expiryDate: "Dec 2036",
      credentialId: "093ca6c5fe24f977bb1fe23522fc3eef",
      category: "AI & LLMs",
      verificationUrl: "https://academy.claude.com/verify/093ca6c5fe24f977bb1fe23522fc3eef",
    },
    {
      id: "anthropic-claude-code",
      title: "Claude Academy: Claude Code in Action",
      issuer: "Anthropic",
      issuedDate: "Dec 2026",
      expiryDate: "May 2036",
      credentialId: "47ea479d527e25c9a0a53fe2c35cc1ed",
      category: "AI & LLMs",
      verificationUrl: "https://academy.claude.com/verify/47ea479d527e25c9a0a53fe2c35cc1ed",
    },
    {
      id: "anthropic-claude-101",
      title: "Claude 101",
      issuer: "Anthropic",
      issuedDate: "Aug 2026",
      expiryDate: "Jul 2036",
      category: "AI & LLMs",
      verificationUrl: "https://verify.skilljar.com/c/wcya5n2oz5kjj",
    },
    {
      id: "google-adk-agents",
      title: "Engineer AI Agents with Agent Development Kit (ADK)",
      issuer: "Google",
      issuedDate: "Apr 2026",
      credentialId: "23805561",
      category: "Google & Cloud",
      verificationUrl:
        "https://www.skills.google/public_profiles/ce981bce-64f6-428d-9f10-264c4c9ec6cf/badges/23805561",
    },
    {
      id: "google-gemini-imagen",
      title: "Build Real World AI Applications with Gemini and Imagen Skill Badge",
      issuer: "Google",
      issuedDate: "May 2026",
      category: "Google & Cloud",
      verificationUrl: "https://www.credly.com/badges/7caab972-8a47-40f3-bd3e-8fbd126b9a0b/linked_in_profile",
    },
    {
      id: "google-load-balancing",
      title: "Implement Load Balancing on Compute Engine Skill Badge",
      issuer: "Google",
      issuedDate: "Aug 2025",
      credentialId: "Ranjeet Kumar",
      category: "Google & Cloud",
      verificationUrl: "https://www.credly.com/badges/d7122bf5-eee3-4fa4-8f0f-43548475e256/linked_in_profile",
    },
    {
      id: "google-prompt-vertex",
      title: "Prompt Design in Vertex AI Skill Badge",
      issuer: "Google",
      issuedDate: "Aug 2024",
      expiryDate: "Jul 2035",
      credentialId: "Ranjeet Kumar",
      category: "Google & Cloud",
      verificationUrl: "https://www.credly.com/badges/a919074e-133d-4937-9872-e87fe48971f6/linked_in_profile",
    },
    {
      id: "google-genai-apac-builder",
      title: "Google Gen AI APAC Builder 2026",
      issuer: "Hack2skill",
      issuedDate: "Oct 2026",
      category: "Hackathons & Data",
    },
    {
      id: "google-cloud-genai-apac",
      title: "Google Cloud Gen AI Academy APAC Edition",
      issuer: "Hack2skill",
      issuedDate: "May 2026",
      expiryDate: "Dec 2026",
      credentialId: "2026H2S08GCGENAIAPACC2H-P00513",
      category: "Google & Cloud",
      verificationUrl: "https://certificate.hack2skill.com/verify/2026H2S08GCGENAIAPACC2H-P00513",
    },
    {
      id: "ibm-z-datathon",
      title: "IBM Z Datathon 2026!",
      issuer: "IBM",
      issuedDate: "Nov 2026",
      expiryDate: "Nov 2036",
      category: "Hackathons & Data",
    },
    {
      id: "ksp-datathon-winner",
      title: "KSP Datathon 2026 (Winner)",
      issuer: "Hack2skill",
      issuedDate: "May 2026",
      category: "Hackathons & Data",
    },
    {
      id: "unilog-unihack",
      title: "UniHack — eCommerce Solutions",
      issuer: "Unilog / Hack2skill",
      issuedDate: "Jul 2026",
      credentialId: "2026H2S11UHPC-P00435",
      category: "Hackathons & Data",
      verificationUrl: "https://certificate.hack2skill.com/verify/2026H2S11UHPC-P00435",
    },
    {
      id: "isro-bah-2026",
      title: "Bharatiya Antariksh Hackathon 2026",
      issuer: "ISRO",
      issuedDate: "Jun 2026",
      credentialId: "2026H2S06BAH-P00009",
      category: "Hackathons & Data",
      verificationUrl: "https://certificate.hack2skill.com/verify/2026H2S06BAH-P00009",
    },
    {
      id: "promptwar-google-dev",
      title: "PromptWar Virtual × Google for Developers",
      issuer: "Hack2skill",
      issuedDate: "Aug 2026",
      expiryDate: "Dec 2026",
      credentialId: "2026H2S05PWVCHL2-A00843",
      category: "Hackathons & Data",
      verificationUrl: "https://certificate.hack2skill.com/verify/2026H2S05PWVCHL2-A00843",
    },
    {
      id: "solution-challenge-gdev",
      title: "Solution Challenge — Google Developer Program",
      issuer: "Hack2skill",
      issuedDate: "May 2026",
      credentialId: "2026H2S07SCBWAI-PS01697",
      category: "Hackathons & Data",
      verificationUrl: "https://certificate.hack2skill.com/verify/2026H2S07SCBWAI-PS01697",
    },
    {
      id: "luminix-26-hackathon",
      title: "LUMINIX'26 National Level Hackathon",
      issuer: "Lumora Growth Spike",
      issuedDate: "Aug 2026",
      credentialId: "LUMX26-P-031",
      category: "Hackathons & Data",
    },
    {
      id: "codeaxis-pre-hackathon",
      title: "CodeAxis Pre-Hackathon",
      issuer: "inkloom.art",
      issuedDate: "Sep 2026",
      expiryDate: "Dec 2036",
      credentialId: "CAX-NDBVJW",
      category: "Hackathons & Data",
      verificationUrl: "https://wecodecoders.in/verify/CAX-NDBVJW/print",
    },
    {
      id: "unstop-finagent-hackathon",
      title: "FinAgent Hackathon — Certificate of Participation",
      issuer: "Unstop",
      issuedDate: "Dec 2025",
      credentialId: "aec16bb2-7a29-42c1-bd67-5fb135124c53",
      category: "Hackathons & Data",
      verificationUrl: "https://unstop.com/certificate-preview/aec16bb2-7a29-42c1-bd67-5fb135124c53",
    },
    {
      id: "dubai-one-million-prompter",
      title: "One Million Prompters — Dubai",
      issuer: "Dubai Future Foundation",
      issuedDate: "Jan 2026",
      expiryDate: "Nov 2036",
      credentialId: "Ranjeet Kumar",
      category: "AI & LLMs",
      verificationUrl: "https://omp.dub.ai/certificate/IjYUJHeCFA7q",
    },
    {
      id: "udemy-ai-agents",
      title: "AI Agents",
      issuer: "Udemy",
      issuedDate: "Sep 2026",
      expiryDate: "Dec 2036",
      credentialId: "UC-3dc707bc-63b4-4fea-b940-bdeb0587d3e3",
      category: "AI & LLMs",
      verificationUrl: "https://www.udemy.com/certificate/UC-3dc707bc-63b4-4fea-b940-bdeb0587d3e3/",
    },
    {
      id: "udemy-amazon-bedrock",
      title: "Introduction to Generative AI with Amazon Bedrock",
      issuer: "Udemy",
      issuedDate: "Sep 2026",
      expiryDate: "Dec 2036",
      credentialId: "UC-b5f3c840-dfba-4493-ad60-c929e09dd24d",
      category: "AI & LLMs",
      verificationUrl: "https://ude.my/UC-b5f3c840-dfba-4493-ad60-c929e09dd24d",
    },
    {
      id: "udemy-chatgpt-python",
      title: "Building Apps with ChatGPT and Python",
      issuer: "Udemy",
      issuedDate: "Sep 2026",
      expiryDate: "Oct 2036",
      credentialId: "UC-fe269bcb-f28d-4f12-abf4-0a201448f190",
      category: "AI & LLMs",
      verificationUrl: "https://ude.my/UC-fe269bcb-f28d-4f12-abf4-0a201448f190",
    },
    {
      id: "udemy-intro-ai-ml-dl",
      title: "Introduction to AI — Machine Learning and Deep Learning",
      issuer: "Udemy",
      issuedDate: "Oct 2026",
      expiryDate: "Oct 2036",
      credentialId: "UC-fb865c5f-7ff5-4335-bc42-b152da42e80b",
      category: "Leadership & Courses",
      verificationUrl: "https://ude.my/UC-fb865c5f-7ff5-4335-bc42-b152da42e80b",
    },
    {
      id: "jio-ai-foundation",
      title: "AI Foundation Course",
      issuer: "Jio Institute",
      category: "Leadership & Courses",
      verificationUrl: "https://jiopc.embibe.com/verify/credential/nc0a9H5UfynN",
    },
    {
      id: "acmegrade-iit-delhi-ds",
      title: "Data Science Training × IIT Delhi",
      issuer: "Acmegrade",
      issuedDate: "Jan 2026",
      credentialId: "Ranjeet Kumar",
      category: "Leadership & Courses",
    },
    {
      id: "codealpha-ml",
      title: "Machine Learning Certification",
      issuer: "CodeAlpha",
      issuedDate: "Jan 2025",
      category: "Leadership & Courses",
    },
    {
      id: "cbse-intel-ai-for-all",
      title: "AI Appreciate Badge — AI For All",
      issuer: "CBSE & Intel",
      issuedDate: "Aug 2025",
      credentialId: "U2FsdGVkX1s1L2a3S4h260w86s1L2a3S4h2OeHuAdhvnkfy2IjmSkAiNEjnjadDqV7XPbwg8rInifoXL",
      category: "Leadership & Courses",
      verificationUrl:
        "https://ai-for-all.in/#/badge?id=U2FsdGVkX1s1L2a3S4h260w86s1L2a3S4h2OeHuAdhvnkfy2IjmSkAiNEjnjadDqV7XPbwg8rInifoXL",
    },
  ],

  contact: {
    heading: "Let's Connect",
    subtitle:
      "Have a project, research collaboration, or opportunity in mind? I'm always open to discussing AI innovations, LLM evaluation, and engineering roles.",
    formTitle: "Send a Message",
    formSubtitle: "Fill out the form below or email me directly and I will get back to you promptly.",
  },

  socials: [
    { id: "github", label: "GitHub", href: "https://github.com/Ranjeet7680" },
    { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/ranjeet-kumar-vishwakarma/" },
    { id: "unstop", label: "Unstop", href: "https://unstop.com/u/ranjekum1789" },
    { id: "twitter", label: "X (Twitter)", href: "https://x.com/Ranjeet21653458" },
    { id: "instagram", label: "Instagram", href: "https://www.instagram.com/ranjeet_kumar_tech/" },
    { id: "facebook", label: "Facebook", href: "https://www.facebook.com/raj.ranjeet.5817" },
    { id: "codepen", label: "CodePen", href: "https://codepen.io/hafbiolu-the-lessful" },
  ],

  footer: {
    copyrightYear: "2026",
    tagline: "AI/ML Engineer & Odin Writer at Mercor",
  },
};
