export const github = 'https://github.com/o-m-s-h'
export const email = 'omkar.shewalkar936@gmail.com'

export const projects = [
  {
    id: 'rag',
    title: 'AI-RAG',
    category: 'AI & ML',
    repo: 'ai-rag-chatbot',
    summary: 'A chatbot that answers questions across multiple documents and cites the files it used.',
    implementation: [
      'I split PDF, Word, PowerPoint and text files into passages, then indexed SentenceTransformers embeddings in ChromaDB.',
      'I combined semantic search with BM25 keyword matches so exact terms and paraphrases could both surface. A CrossEncoder reranks the passages before the language model sees them.',
      'Redis caches the BM25 corpus. MongoDB stores conversations so follow-up questions retain context, and answers include the source filenames.',
    ],
    results: [
      ['~93%', 'retrieval accuracy across 100+ evaluation queries'],
      ['~35%', 'higher retrieval precision than vector search alone'],
      ['2,000+', 'retrieved context tokens supported per query'],
    ],
    stack: 'Python, FastAPI, SentenceTransformers, ChromaDB, BM25, CrossEncoder, MongoDB, Redis, React, JWT',
  },
  {
    id: 'analyst',
    title: 'Autonomous Data Analyst',
    category: 'AI & ML',
    repo: 'autonomous-data-analyst',
    summary: 'An agent that explores datasets, runs SQL and shows the evidence behind its answers.',
    implementation: [
      'I built a LangGraph workflow that inspects uploaded tables, translates a question into SQL and runs it in DuckDB.',
      'The agent keeps intermediate results and uses them to decide what to query next. Python tools test correlations, compare groups and investigate trends across five or more tables.',
      'Users can inspect the generated SQL and results alongside the conclusions, then download the charts.',
    ],
    results: [
      ['86%', 'SQL execution accuracy across 100+ evaluation queries'],
      ['83%', 'final answer accuracy on the same evaluation'],
      ['15%', 'fewer SQL generation errors after refining the pipeline'],
    ],
    stack: 'Python, FastAPI, LangGraph, LangChain, DuckDB, SQL, Pandas, NumPy',
  },
  {
    id: 'scheduler',
    title: 'Distributed Task Scheduler',
    category: 'Systems',
    repo: 'distributed-task-scheduler',
    summary: 'A priority queue that recovers unfinished jobs when a worker goes offline.',
    implementation: [
      'I built three Redis priority queues for one-time, delayed and recurring jobs. Idempotency keys guard against duplicate submissions, and each worker claims its task atomically.',
      'A worker renews its lease with heartbeats. If it crashes, another worker can take over the unfinished job. Retries use exponential backoff, with a dead letter queue for persistent failures.',
      'PostgreSQL stores task history. A React dashboard shows queue depth, worker health and the progress of individual jobs. I tested concurrency, retries and recovery across 216 tasks.',
    ],
    results: [
      ['27.2–27.3 s', 'from worker crash to recovery in simulations'],
      ['0', 'duplicate completions across 10 simulated crashes'],
      ['200', 'queued tasks in a load test with 10 concurrent workers'],
    ],
    stack: 'Node.js, Express, PostgreSQL, Redis, REST APIs, React',
  },
  {
    id: 'chat',
    title: 'Chat App',
    category: 'Systems',
    repo: 'chat-app',
    summary: 'Real-time messaging with live presence, encrypted storage and shared session controls.',
    implementation: [
      'I built one-to-one messaging with Socket.IO. People can find contacts by email, filter conversations and pick up where they left off.',
      'Redis keeps presence in sync across connections and checks JWT sessions so outdated sessions lose access. Messages are encrypted with AES-256-GCM before storage in MongoDB.',
      'I added distributed rate limits to HTTP routes and WebSocket events, then tested each with simulated abuse.',
    ],
    results: [
      ['52', 'concurrent WebSocket connections in load testing'],
      ['80%', 'of 150 simulated abusive WebSocket messages blocked'],
      ['80.8%', 'of 500 HTTP requests blocked during abuse testing'],
    ],
    stack: 'JavaScript, React, Node.js, Express, Socket.IO, WebSockets, MongoDB, Redis, JWT, AES-256-GCM',
  },
  {
    id: 'ppe',
    title: 'PPEGuard',
    category: 'AI & ML',
    repo: 'PPEGuard',
    summary: 'A computer vision tool that flags missing protective equipment in construction footage.',
    implementation: [
      'I trained YOLOv8 on a dataset of 2,801 annotated images, with 2,605 for training, 114 for validation and 82 for testing.',
      'The model detects ten object classes. OpenCV processes frames and annotates missing hardhats, safety vests and masks.',
      'I grouped consecutive detections into timestamped incidents so a single violation spanning many frames appears once. Users can download annotated media and CSV or JSON reports with severity levels.',
    ],
    results: [
      ['89.3%', 'precision in model evaluation'],
      ['70.1%', 'recall in model evaluation'],
      ['77.8%', 'mean average precision at 0.50 IoU across 10 classes'],
    ],
    stack: 'Python, YOLOv8, OpenCV, PyTorch, Ultralytics, FastAPI',
  },
]
