AI Knowledge Hub
AI Knowledge Hub is a full-stack application that lets users upload PDF and DOCX files, organize them into knowledge bases, and ask questions about their documents using AI.
Tech Stack
- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Python, FastAPI, SQLModel
- Database: PostgreSQL with pgvector
- AI answers: Google Gemini API
- Embeddings: Sentence Transformers (all-MiniLM-L6-v2)
Prerequisites
Install these before setting up the project:
- Git
- Python 3.12
- Node.js (LTS) and npm
- PostgreSQL
- pgvector extension for PostgreSQL
- A Google Gemini API key
Check that the tools are installed:
git --version
python3 --version
node --version
npm --version
psql --version
1. Clone the Repository
git clone <GITHUB_REPOSITORY_URL>
cd ai-knowledge-hub
Replace <GITHUB_REPOSITORY_URL> with the repository URL.
2. Set Up the Database
Create a PostgreSQL database:
CREATE DATABASE ai_knowledge_hub;
Connect to it:
psql -d ai_knowledge_hub
Enable pgvector inside the database:
CREATE EXTENSION IF NOT EXISTS vector;
If PostgreSQL says the vector extension is unavailable, install the pgvector package that matches your PostgreSQL version before running the command.
3. Set Up the Backend
From the project root:
cd backend
Create and activate a Python virtual environment.

macOS / Linux:
python3.12 -m venv .venv
source .venv/bin/activate
Windows PowerShell:
py -3.12 -m venv .venv
.venv\Scripts\Activate.ps1
Install the Python dependencies:
python -m pip install --upgrade pip
pip install -r requirements.txt
Create your local environment file:

macOS / Linux:
cp .env.example .env
Windows PowerShell:
Copy-Item .env.example .env
Open backend/.env and enter your own configuration:
SECRET_KEY=your_generated_secret_key
DATABASE_URL=postgresql+psycopg://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/ai_knowledge_hub
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash-lite
- Use your own PostgreSQL username and password.
- Generate a secret key with:
python -c "import secrets; print(secrets.token_urlsafe(32))"
- Get a Gemini API key from Google AI Studio.
- Keep .env private. Never commit it to GitHub.
Start the backend (from the backend directory):
uvicorn app.main:app --reload
Backend URL: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs
4. Set Up the Frontend
Open a second terminal from the project root:
cd frontend
npm install
npm run dev
Open the frontend URL shown in the terminal. Usually:

http://localhost:5173

The frontend currently connects to the backend at http://127.0.0.1:8000.
5. Run the Project
Keep both terminals running:
Part	Folder	Command
Backend	backend/	Activate .venv, then run uvicorn app.main:app --reload
Frontend	frontend/	Run npm run dev


Open http://localhost:5173, register an account, create a knowledge base, upload a PDF or DOCX file, and ask questions about its contents.
Notes
- The first embedding operation may take longer because the Sentence Transformers model may need to download.
- Supported uploads are PDF and DOCX files up to 10 MB.
- The application creates its database tables when the backend starts. Create the database and enable pgvector first.
- Each developer needs their own .env file and local database.
- Uploaded files and database records are local; they are not included when someone clones or pulls the Git repository.
- Do not commit .env, .venv, node_modules, or uploaded files.
Useful Commands
Update your local project:
git pull origin main
Frontend production build:
cd frontend
npm run build