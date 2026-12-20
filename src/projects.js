export const github = 'https://github.com/o-m-s-h'
export const email = 'omkar.shewalkar936@gmail.com'

export const projects = [
  {
    id: 'rag',
    title: 'AI-RAG',
    category: 'AI & ML',
    repo: 'ai-rag-chatbot',
    summary: 'A chatbot that searches across documents using both keywords and meaning, then cites the files behind each answer.',
    implementation: [
      ['Document ingestion', 'I extract text from PDF, DOCX, PPTX and TXT files and split it into passages by meaning. SentenceTransformers turns each passage into a vector for ChromaDB to index.'],
      ['Hybrid retrieval', 'BM25 finds exact terms while vector search finds paraphrases. A CrossEncoder reranks the combined matches before the language model receives them. Redis caches the BM25 corpus so each question doesn’t require a rebuild.'],
      ['Conversation and sources', 'Follow-up questions carry context across files. Each response includes the relevant filenames so the reader can check the original sources.'],
      ['API and storage', 'A React client calls FastAPI REST endpoints with JWT authentication. MongoDB stores conversations and messages between sessions.'],
    ],
    results: [
      ['~93%', 'retrieval accuracy across 100+ evaluation queries'],
      ['~35%', 'higher retrieval precision than vector search alone'],
      ['2,000+', 'retrieved context tokens supported per query'],
    ],
    stack: 'Python, FastAPI, RAG, LLMs, SentenceTransformers, ChromaDB, BM25, CrossEncoder, MongoDB, Redis, React, JWT',
  },
  {
    id: 'analyst',
    title: 'Autonomous Data Analyst',
    category: 'AI & ML',
    repo: 'autonomous-data-analyst',
    summary: 'A LangGraph agent that turns questions into SQL, investigates trends in uploaded data and generates downloadable charts.',
    implementation: [
      ['From question to SQL', 'The agent inspects the schema of an uploaded dataset, translates a natural language question into SQL and runs it in DuckDB.'],
      ['Multi-step investigation', 'LangGraph coordinates the tools and tracks intermediate results. The agent uses those results to form hypotheses and decide which queries to run next.'],
      ['Statistical analysis', 'Python tools check correlations, compare categories and investigate numerical trends. The agent can follow a question across multiple tables.'],
      ['Inspecting the evidence', 'FastAPI exposes the analysis to an interface where users can check each SQL query, its results and the conclusions, then download the generated charts.'],
    ],
    results: [
      ['86%', 'SQL execution accuracy across 100+ evaluation queries'],
      ['83%', 'final answer accuracy on the same evaluation'],
      ['15%', 'fewer SQL generation errors after refining the pipeline'],
      ['5+', 'tables supported in multi-step queries'],
    ],
    stack: 'Python, FastAPI, LangGraph, LangChain, LLMs, DuckDB, SQL, Pandas, NumPy',
  },
  {
    id: 'scheduler',
    title: 'Distributed Task Scheduler',
    category: 'Systems',
    repo: 'distributed-task-scheduler',
    summary: 'Redis queues route jobs by priority and let another worker recover unfinished tasks after a crash.',
    implementation: [
      ['Scheduling', 'Independent workers process one-time, delayed and recurring jobs. Redis queues separate high, medium and low priorities so critical work runs first.'],
      ['Task ownership', 'Idempotency keys prevent duplicate submissions. Each worker claims a job atomically with a unique queue token so two workers cannot claim it at once.'],
      ['Failure recovery', 'Workers renew their leases with heartbeats. When a worker crashes, another can take over the expired lease. Failed jobs retry with exponential backoff before moving to a dead letter queue.'],
      ['Monitoring', 'PostgreSQL stores task metadata, execution states and history. A React dashboard shows queue depth, worker health, task status and previous runs.'],
    ],
    results: [
      ['0', 'duplicate completions across 10 simulated worker crashes'],
      ['27.2–27.3 s', 'approximate time from worker crash to automatic recovery'],
      ['200', 'queued tasks in a load test with 10 concurrent workers'],
      ['216', 'tasks tested across concurrency, retries and failure recovery'],
    ],
    stack: 'Node.js, Express.js, PostgreSQL, Redis, REST APIs, React',
  },
  {
    id: 'chat',
    title: 'Chat App',
    category: 'Systems',
    repo: 'chat-app',
    summary: 'One-to-one messaging with Socket.IO, live presence across devices and encrypted chat history.',
    implementation: [
      ['Real-time conversations', 'Socket.IO sends messages in both directions over WebSockets. In the responsive React interface, people can find contacts by email, filter the list and resume previous conversations.'],
      ['Presence and sessions', 'Redis synchronizes online and offline status across socket connections. The server validates JWT sessions against Redis to reject outdated sessions.'],
      ['Message storage', 'The Node.js and Express backend separates messaging, authentication and contact management. It encrypts messages with AES-256-GCM before writing them to MongoDB.'],
      ['Traffic controls', 'Redis-backed rate limits cover HTTP requests and WebSocket events. I tested the two paths separately with simulated abuse.'],
    ],
    results: [
      ['52', 'concurrent WebSocket connections in load testing'],
      ['80%', 'of 150 simulated abusive WebSocket messages blocked'],
      ['80.8%', 'of 500 HTTP requests blocked during abuse testing'],
    ],
    stack: 'JavaScript, React, Node.js, Express.js, Socket.IO, WebSockets, MongoDB, Redis, JWT, AES-256-GCM, REST APIs',
  },
  {
    id: 'ppe',
    title: 'PPEGuard',
    category: 'AI & ML',
    repo: 'PPEGuard',
    summary: 'A YOLOv8 detector that flags missing hardhats, safety vests and masks in construction photos and videos.',
    implementation: [
      ['Training and validation', 'I prepared 2,801 annotated images for a custom YOLOv8 model. The split included 2,605 training images, 114 validation images and 82 test images.'],
      ['Image and video detection', 'OpenCV preprocesses uploads, extracts video frames and draws bounding boxes. The model detects people, protective equipment and other site objects across ten classes.'],
      ['Incident tracking', 'I group consecutive detections by timestamp so a single violation spanning many frames appears once. The system assigns a severity level to each incident to help prioritize review.'],
      ['Reporting', 'Users can download annotated images or videos along with CSV and JSON reports listing the violations, timestamps and severity levels.'],
    ],
    results: [
      ['89.3%', 'precision across 10 detection classes'],
      ['70.1%', 'recall in model evaluation'],
      ['77.8%', 'mean average precision at 0.50 IoU (mAP@50)'],
    ],
    stack: 'Python, YOLOv8, OpenCV, PyTorch, Ultralytics, FastAPI',
  },
]
