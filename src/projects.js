export const github = 'https://github.com/o-m-s-h'
export const email = 'omkar.shewalkar936@gmail.com'
export const resume = './Omkar-Shewalkar-Resume.pdf'

const rag = {
  id: 'rag',
  title: 'AI RAG Chatbot',
  category: 'AI & ML',
  repo: 'ai-rag-chatbot',
  intro: 'Ask a question across a collection of documents and trace the answer back to its sources.',
  metric: 'About 93% retrieval accuracy across 100+ test queries.',
  tools: 'FastAPI · ChromaDB · BM25 · Redis',
  summary: 'A question can share the meaning of a passage without using any of its words. A product code, on the other hand, needs an exact match. I combined vector search with BM25 keyword search, then used a CrossEncoder to rank the passages before sending them to the language model.',
  implementation: [
    'Built an ingestion pipeline to extract text from PDF, DOCX, PPTX and TXT files and split it into semantically related passages.',
    'Generated dense vector embeddings with SentenceTransformers and indexed the passages in ChromaDB for semantic similarity search.',
    'Combined semantic vector search with BM25 keyword retrieval to find passages relevant to the question.',
    'Reranked retrieved passages with a CrossEncoder before sending the most relevant ones to the language model.',
    'Added conversational memory to preserve context across follow-up questions about multiple documents.',
    'Displayed the source filenames alongside each generated answer so users could verify the supporting documents.',
    'Cached the BM25 corpus in Redis to avoid rebuilding it for repeated searches and improve retrieval efficiency.',
    'Built REST APIs with FastAPI, secured them with JWT authentication and stored conversations and messages in MongoDB.',
  ],
  results: [
    'Achieved approximately 93% retrieval accuracy across 100+ evaluation queries.',
    'Improved contextual retrieval precision by approximately 35% compared with vector search alone.',
    'Supported 2,000+ retrieved context tokens per query to ground responses in the source documents.',
  ],
  stack: 'Python, FastAPI, RAG, LLMs, SentenceTransformers, ChromaDB, BM25, CrossEncoder, MongoDB, Redis, React, JWT',
  skills: 'Large language models (LLMs), natural language processing (NLP)',
}

const analyst = {
  id: 'analyst',
  title: 'Autonomous Data Analyst',
  category: 'AI & ML',
  repo: 'autonomous-data-analyst',
  intro: 'An agent that inspects unfamiliar datasets, turns questions into SQL and explains the results with charts.',
  metric: '86% SQL execution accuracy across 100+ questions.',
  tools: 'Python · LangGraph · DuckDB · Pandas',
  summary: 'To answer a question about an unfamiliar dataset, the agent first has to discover which tables and columns matter. I used LangGraph to coordinate schema inspection, SQL generation and execution in DuckDB. The agent keeps intermediate results so it can test a follow-up hypothesis.',
  implementation: [
    'Designed a LangGraph workflow to coordinate multi-step investigations and run the tools required at each step.',
    'Built a pipeline to translate natural language questions into executable SQL queries.',
    'Integrated DuckDB to run analytical SQL queries on uploaded datasets.',
    'Automated schema inspection, SQL generation and repeated query execution based on intermediate findings.',
    'Designed a hypothesis-driven workflow to test relationships in the data and refine the analysis as evidence emerged.',
    'Used Python for statistical analysis to identify correlations, compare categorical variables and investigate numerical trends.',
    'Tracked intermediate results to preserve analytical context across investigation steps.',
    'Automated data visualization and generated downloadable charts to communicate findings.',
    'Built FastAPI endpoints and an interactive interface for reviewing generated SQL, query results and analytical conclusions.',
  ],
  results: [
    'Evaluated the analysis pipeline on 100+ natural language questions.',
    'Achieved 86% SQL execution accuracy and 83% final answer accuracy.',
    'Reduced SQL generation errors by 15% through successive refinements to the pipeline.',
    'Enabled multi-step analytical queries across 5+ tables.',
  ],
  stack: 'Python, FastAPI, LangGraph, LangChain, LLMs, DuckDB, SQL, Pandas, NumPy',
  skills: 'Statistical analysis, agentic AI development with LangGraph, data visualization',
}

const chat = {
  id: 'chat',
  title: 'Real-Time Chat Application',
  category: 'Systems',
  repo: 'chat-app',
  intro: 'One-to-one messaging with encrypted chat history and online status that stays in sync across connections.',
  metric: 'Load-tested with 52 concurrent WebSocket connections.',
  tools: 'React · Socket.IO · Redis · MongoDB',
  summary: 'Closing a browser tab should only mark someone offline if it was their last open connection. I used Redis to track multiple Socket.IO connections per user. The backend validates sessions, limits message rates and encrypts messages before saving them to MongoDB.',
  implementation: [
    'Established bidirectional communication over WebSockets with Socket.IO for instant message delivery.',
    'Built contact management with email-based discovery, one-to-one conversations and persistent chat history.',
    'Synchronized online and offline status across multiple socket connections using Redis.',
    'Combined JWT authentication with Redis session validation to invalidate outdated sessions and prevent unauthorized access.',
    'Encrypted message content with AES-256-GCM before storing it in MongoDB.',
    'Implemented distributed rate limits for HTTP requests and WebSocket events to control excessive traffic and abuse.',
    'Separated the Node.js and Express.js backend into modules to isolate responsibilities and simplify maintenance.',
    'Built a responsive React interface for live conversations, contact filtering and real-time presence updates.',
  ],
  results: [
    'Load-tested the application with 52 concurrent WebSocket connections.',
    'Blocked 80% of 150 simulated abusive WebSocket message attempts using Redis rate limits.',
    'Blocked 80.8% of 500 simulated HTTP requests during abuse testing.',
  ],
  stack: 'JavaScript, React, Node.js, Express.js, Socket.IO, WebSockets, MongoDB, Redis, JWT, AES-256-GCM, REST APIs',
  skills: 'Node.js backend development, WebSocket communication',
}

const scheduler = {
  id: 'scheduler',
  title: 'Distributed Task Scheduler',
  category: 'Systems',
  repo: 'distributed-task-scheduler',
  intro: 'A job scheduler that prioritizes work across concurrent workers and recovers unfinished tasks after a crash.',
  metric: 'Zero duplicate completions across 10 simulated crashes.',
  tools: 'Node.js · Redis · PostgreSQL · Express',
  summary: 'When a worker crashes after taking a task, the scheduler needs to reclaim the work without completing it twice. I combined atomic task claims with renewable leases. A worker keeps its lease alive with heartbeats, and an expired lease lets another worker take over.',
  implementation: [
    'Designed a distributed worker architecture to run scheduled tasks independently and concurrently.',
    'Implemented Redis priority queues with high, medium and low priority levels to run critical workloads first.',
    'Supported delayed execution, one-time jobs and recurring schedules.',
    'Combined atomic task claims with unique queue tokens to prevent multiple workers from claiming the same task concurrently.',
    'Used task ownership leases and worker heartbeats to detect worker failures and recover unfinished tasks automatically.',
    'Retried failed tasks with exponential backoff and routed repeated failures to a dead letter queue (DLQ).',
    'Introduced idempotency keys to prevent duplicate task submissions.',
    'Stored task metadata, execution states and historical records in PostgreSQL and handled queue operations in Redis.',
    'Built a monitoring dashboard showing queue depth, worker health, task status and execution history.',
  ],
  results: [
    'Load-tested 10 concurrent workers processing 200 queued tasks.',
    'Measured approximately 27.2–27.3 seconds from a simulated worker crash to automatic recovery.',
    'Recorded zero duplicate task completions across 10 simulated worker crashes.',
    'Validated reliability across 216 tasks covering concurrent execution, retries and failure recovery.',
  ],
  stack: 'Node.js, Express.js, PostgreSQL, Redis, REST APIs, React',
  skills: 'Distributed systems, systems design, priority queues, fault tolerance',
}

const ppe = {
  id: 'ppe',
  title: 'PPEGuard',
  category: 'AI & ML',
  repo: 'PPEGuard',
  intro: 'A computer vision system that flags missing protective equipment and groups video detections into incidents.',
  metric: '89.3% precision and 70.1% recall during evaluation.',
  tools: 'Python · YOLOv8 · OpenCV · PyTorch',
  summary: 'A single missing hardhat can generate hundreds of detections in a video. I trained a YOLOv8 model to identify safety equipment on construction sites, then grouped consecutive detections into timestamped incidents so a reviewer can go straight to the relevant footage.',
  implementation: [
    'Trained a custom YOLOv8 object detector to identify protective equipment and construction-site safety violations.',
    'Built a computer vision pipeline covering dataset preparation, model training, validation, inference and performance evaluation.',
    'Implemented detection across 10 object classes, including personnel, protective equipment and other safety-related objects.',
    'Integrated OpenCV to preprocess images, extract video frames, annotate bounding boxes and process video.',
    'Automated detection of three PPE violations involving missing hardhats, safety vests and protective masks.',
    'Grouped consecutive video detections by timestamp to count each violation as a single event.',
    'Classified violations by severity to prioritize incidents for review.',
    'Built an interactive interface for image and video uploads, annotated media downloads and structured compliance reports.',
    'Generated CSV and JSON reports listing violations, timestamps and severity levels.',
  ],
  results: [
    'Trained and validated the detector using a dataset of 2,801 annotated images.',
    'Split the dataset into 2,605 training images, 114 validation images and 82 test images.',
    'Achieved 89.3% precision and 70.1% recall during model evaluation.',
    'Recorded 77.8% mean average precision (mAP@50) across 10 object detection classes.',
  ],
  stack: 'Python, YOLOv8, OpenCV, PyTorch, Ultralytics, FastAPI',
  skills: 'Computer vision, deep learning, object detection',
}

export const projects = [rag, analyst, scheduler, chat, ppe]
