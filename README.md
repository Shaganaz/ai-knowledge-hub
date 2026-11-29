AI Knowledge Hub
AI Knowledge Hub is a full-stack application for organizing documents into personal knowledge bases and asking questions about their contents. It extracts text from PDF and DOCX files, divides the text into chunks, creates vector embeddings, retrieves relevant passages, and uses Google Gemini to generate answers grounded in those passages.
Project status: Local development / QA handoff. This guide documents the code and setup included in this repository. It is not a production deployment guide.

Contents
- Features
- Technology stack
- How the application works
- Repository structure
- Prerequisites
- 1. Clone the repository
- 2. Set up PostgreSQL and pgvector
- 3. Configure the backend
- 4. Configure the frontend
- 5. Run the application
- 6. First-time QA workflow
- API documentation
- Database overview
- Supported document uploads
- Troubleshooting
- Git workflow
- Security and local data
Features
- User registration and login with password hashing and JWT-based authentication.
- User-owned knowledge bases.
- PDF and DOCX document upload (maximum 10 MB per file).
- Text extraction and chunking for uploaded documents.
- Vector embeddings generated with the all-MiniLM-L6-v2 Sentence Transformers model (384 dimensions).
- Similarity search over document chunks using PostgreSQL and pgvector.
- Gemini-powered question answering with retrieved document context and source references.
- Saved conversations and chat messages.
- Document preview/download and deletion.
- User profile and password settings.
- Light and dark themes.
Technology stack
Area	Technology
Frontend	React 19, TypeScript, Vite
Styling	Tailwind CSS v4
Routing	React Router
HTTP client	Axios
Backend API	Python, FastAPI
Data models / ORM	SQLModel and SQLAlchemy
Database	PostgreSQL
Vector search	pgvector
Embeddings	Sentence Transformers, all-MiniLM-L6-v2
Generative AI	Google Gemini API (google-genai)
Authentication	JWT and password hashing
Document processing	pypdf and python-docx


How the application works
1. A user registers and signs in.
2. The user creates a knowledge base.
3. The user uploads a PDF or DOCX file to that knowledge base.
4. The backend extracts the document text and splits it into chunks (currently configured with a chunk size of 1,000 and overlap of 200 in the upload route).
5. Sentence Transformers generates a 384-dimensional embedding for each chunk.
6. The document, chunks, and embeddings are stored in PostgreSQL.
7. When the user asks a question, the backend searches for relevant chunks and sends the question plus retrieved context to Gemini.
8. The answer and its source information are returned to the frontend. Conversations and messages are persisted.
The embedding model is downloaded by Sentence Transformers the first time it is initialized. The first backend startup or first embedding operation can therefore take longer and requires internet access.
Repository structure
ai-knowledge-hub/
├── backend/
│   ├── app/
│   │   ├── models/          # SQLModel database models
│   │   ├── routers/         # FastAPI endpoints
│   │   ├── schemas/         # Request and response schemas
│   │   ├── services/        # AI, embeddings, chunking, search, document processing
│   │   ├── config.py        # Environment-based settings
│   │   ├── database.py      # PostgreSQL engine and sessions
│   │   ├── dependencies.py  # Authentication and DB dependencies
│   │   ├── main.py          # FastAPI application
│   │   └── security.py      # Password hashing and JWT creation
│   ├── uploads/             # Created at runtime; uploaded originals are not in Git
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── README.md
├── docs/
│   ├── DATABASE_SETUP.md
│   └── QA_CHECKLIST.md
└── README.md
Prerequisites
Install the following before setting up the project:
Software	Recommended version / note	Purpose
Git	Recent version	Clone and pull the repository
Python	3.12	Backend runtime
pip	Included with Python	Install backend packages
Node.js	Current LTS	Frontend runtime
npm	Included with Node.js	Install frontend packages
PostgreSQL	16+ recommended	Relational database
pgvector	Compatible with installed PostgreSQL	Store and query embeddings
Google AI Studio API key	Gemini API key	Generate AI answers


Useful version checks:
git --version
python3 --version
node --version
npm --version
psql --version
On macOS, Homebrew can be used to install common prerequisites. Follow the official installation instructions for your operating system if you are not using macOS.
1. Clone the repository
git clone <GITHUB_REPOSITORY_URL>
cd ai-knowledge-hub
Replace <GITHUB_REPOSITORY_URL> with the repository URL shared by the project owner.
2. Set up PostgreSQL and pgvector
Create a PostgreSQL database for the project. For example:
CREATE DATABASE ai_knowledge_hub;
Connect to it:
psql -d ai_knowledge_hub
Enable the vector extension inside that database:
CREATE EXTENSION IF NOT EXISTS vector;
Verify that it is installed:
SELECT extname
FROM pg_extension
WHERE extname = 'vector';
You should see vector in the result.

If PostgreSQL reports that the vector extension is unavailable, install the pgvector package that matches your PostgreSQL version and operating system, then restart PostgreSQL and retry the extension command. See [DATABASE_SETUP.md](docs/DATABASE_SETUP.md) for more detail.
The application creates its tables at startup using SQLModel.metadata.create_all(). The database itself and the pgvector extension must exist first. This project does not currently include Alembic migrations or a database seed script.

3. Configure the backend
Open a terminal at the repository root:
cd backend
Create and activate a virtual environment.

macOS / Linux
python3.12 -m venv .venv
source .venv/bin/activate
Windows PowerShell
py -3.12 -m venv .venv
.venv\Scripts\Activate.ps1
Upgrade pip and install the pinned dependencies:
python -m pip install --upgrade pip
pip install -r requirements.txt
Create your local environment file:
cp .env.example .env
On Windows PowerShell:
Copy-Item .env.example .env
Edit backend/.env and provide your own values:
SECRET_KEY=replace_with_a_long_random_secret
DATABASE_URL=postgresql+psycopg://YOUR_POSTGRES_USERNAME:YOUR_POSTGRES_PASSWORD@localhost:5432/ai_knowledge_hub
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash-lite
Notes:
- SECRET_KEY must be a long, random secret. Do not reuse the example value.
- DATABASE_URL must match your local PostgreSQL username, password, host, port, and database name.
- If your PostgreSQL user has no password, use the appropriate local connection URL for your PostgreSQL configuration.
- If the password contains URL-reserved characters (for example @, :, /, or #), URL-encode those characters in the connection URL.
- Obtain a Gemini API key from Google AI Studio. Keep it private.
- GEMINI_MODEL defaults to gemini-2.5-flash-lite in the current backend configuration. Use a model name enabled for your Gemini API key/account.
Generate a strong secret key on macOS/Linux with:
python -c "import secrets; print(secrets.token_urlsafe(32))"
Start the backend from the backend directory:
uvicorn app.main:app --reload
Expected local API address:
http://127.0.0.1:8000
The backend creates the application tables when it starts. Keep this terminal running.
4. Configure the frontend
Open a second terminal at the repository root:
cd frontend
npm install
The frontend API client currently points to:
http://127.0.0.1:8000
No frontend .env file is required for the current local setup.

Start the Vite development server:
npm run dev
Open the local address printed by Vite. The default is:
http://localhost:5173
Keep this terminal running too.
5. Run the application
You need two terminals:
Terminal	Directory	Command
Backend	ai-knowledge-hub/backend	source .venv/bin/activate then uvicorn app.main:app --reload
Frontend	ai-knowledge-hub/frontend	npm run dev


For a Windows backend terminal, activate with .venv\Scripts\Activate.ps1.

Open http://localhost:5173 in your browser and register a new account.
6. First-time QA workflow
1. Register a new test user.
2. Sign in.
3. Create a knowledge base.
4. Upload a small text-based PDF or DOCX file (10 MB or smaller).
5. Wait for upload processing to complete.
6. Open the chat for that knowledge base.
7. Ask a question whose answer is clearly present in the uploaded document.
8. Check that the response is relevant and displays source information.
9. Ask a question unrelated to the document and check that the response does not invent document facts.
10. Check conversation history, rename and delete conversation.
11. Check document preview/download and deletion.
12. Check profile update, password change, logout, and login again.
13. Check the UI in both light and dark themes.
A more detailed test checklist is in [QA_CHECKLIST.md](docs/QA_CHECKLIST.md).
API documentation
With the backend running, open:
- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc
- Health / root response: http://127.0.0.1:8000/
Most knowledge-base, document, search, question-answering, conversation, and profile endpoints require a valid bearer access token. Use the login endpoint in Swagger's Authorize flow or test through the frontend.
Database overview
The SQLModel definitions in backend/app/models/ create the following tables:
Table	Purpose
user	User account details and password hash
knowledge_bases	Knowledge bases owned by users
documents	Uploaded document metadata and extracted text
document_chunks	Text chunks and 384-dimensional vector embeddings
conversations	Chat conversation metadata and selected document IDs
chat_messages	User and assistant messages, including source metadata


The backend connects to PostgreSQL through DATABASE_URL. The vector column is configured for 384 dimensions to match all-MiniLM-L6-v2.
Supported document uploads
Format	Supported	Notes
PDF	Yes	Text extraction through pypdf
DOCX	Yes	Text extraction through python-docx
DOC	No	Legacy Word format is not accepted
TXT	No	Not enabled by the current upload route


The upload route accepts .pdf and .docx files up to 10 MB. Scanned PDFs that contain only images may not yield extractable text because OCR is not configured in the current document processor.
Troubleshooting
password authentication failed / database connection error
- Confirm PostgreSQL is running.
- Confirm the database exists.
- Check the username, password, host, port, and database name in backend/.env.
- Confirm that DATABASE_URL uses the postgresql+psycopg:// driver prefix.
extension "vector" is not available
Install the pgvector extension package compatible with your PostgreSQL installation. Then run CREATE EXTENSION vector; in the project database.
ModuleNotFoundError
Make sure the backend virtual environment is active and run:
pip install -r requirements.txt
Frontend cannot reach the backend
- Confirm Uvicorn is running on port 8000.
- Confirm the browser frontend is running on port 5173.
- Check the browser console and backend terminal for errors.
- The current Axios base URL is configured in frontend/src/services/api.ts.
Gemini API error
- Check that GEMINI_API_KEY is set correctly in backend/.env.
- Confirm that the key is active and the configured model is available to the account.
- Restart Uvicorn after changing environment variables.
First embedding takes a long time
The Sentence Transformers model may need to download the first time it is loaded. Allow the download to complete and ensure internet access is available.
Uploaded file cannot be previewed
Confirm that the upload completed and that the file still exists under backend/uploads/. Uploaded originals are stored locally and are not committed to Git.
Git workflow
Pull the latest code before starting work:
git pull origin main
Create a feature branch for changes:
git switch -c feature/short-description
After making changes:
git status
git add .
git commit -m "Describe your changes"
git push -u origin feature/short-description
Do not commit .env, virtual environments, node_modules, uploaded files, or generated build folders.
Security and local data
- Never commit real API keys, passwords, JWT secrets, or database credentials.
- Keep backend/.env local. The tracked backend/.env.example contains placeholders only.
- Each developer should create their own local PostgreSQL database and configure their own .env.
- Uploaded originals are stored under backend/uploads/ and are excluded from Git.
- A Git clone does not include database contents, uploaded files, or local environment configuration.
- Use test accounts and non-sensitive sample documents during QA.
- This project is intended for local development and QA. Review authentication, upload handling, configuration, logging, migrations, and deployment settings before exposing it publicly.