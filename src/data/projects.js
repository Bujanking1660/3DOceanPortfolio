// Daftar project asli dari GitHub Bujanking1660
export const projects = [
  {
    id: 'urbanpulse',
    title: 'UrbanPulse',
    year: '2026',
    summary: 'AI geospatial slum detection & policy planner with XGBoost + SHAP.',
    description:
      'End-to-end decision-support system that detects slum areas from satellite imagery using XGBoost, explains predictions with SHAP, and provides AI-powered policy recommendations for urban planning. Built for the Datathon competition.',
    stack: ['Python', 'XGBoost', 'FastAPI', 'Leaflet', 'Google Earth Engine', 'SHAP'],
    link: 'https://github.com/Bujanking1660/urbanpulse',
    image: '/images/projects/project-1.svg',
  },
  {
    id: 'pluto-planner',
    title: 'Pluto Project Planner',
    year: '2026',
    summary: 'Multi-agent AI project planner powered by 4 sequential Gemini agents.',
    description:
      'AI-powered software project planner using 4 sequential Gemini agents (Analyst, Frontend, Backend, QA) to analyze requirements and generate structured development plans with real-time agent tracking and database visualization.',
    stack: ['Next.js', 'React', 'TypeScript', 'Supabase', 'Google Gemini AI', 'Tailwind CSS'],
    link: 'https://adlc-eosin.vercel.app',
    image: '/images/projects/project-2.svg',
  },
  {
    id: 'pak-resto',
    title: 'Pak Resto UNIKOM',
    year: '2026',
    summary: 'Real-time QR self-ordering & multi-role restaurant platform.',
    description:
      'Complete restaurant operations platform with QR-based self-ordering, multi-role portals (customer, waiter, cashier, chef), real-time updates via Supabase Postgres Changes, and automated receipt generation.',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Tailwind CSS'],
    link: 'https://github.com/Bujanking1660/rpl-1',
    image: '/images/projects/project-3.svg',
  },
  {
    id: 'rag-chatbot',
    title: 'RAG Document Assistant',
    year: '2026',
    summary: 'Multi-format document Q&A chatbot built with FastAPI, LlamaIndex & Gemini.',
    description:
      'Retrieval-Augmented Generation assistant that chunks PDF, TXT, and DOCX documents into persistent ChromaDB storage using multilingual embeddings and answers questions strictly grounded in retrieved document sources with citations.',
    stack: ['FastAPI', 'LlamaIndex', 'ChromaDB', 'Google Gemini', 'Python'],
    link: 'https://github.com/Bujanking1660/RAG-Chatbot',
    image: '/images/projects/project-4.svg',
  },
]
