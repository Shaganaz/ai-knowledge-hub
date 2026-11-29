

























































AI Knowledge Hub
A web application where users can upload PDF/DOCX documents, organize them into knowledge bases, and ask AI questions about their documents.

1. What you need to install
Install these before starting:

Software	Version
Git	Latest
Python	3.12
Node.js and npm	Node.js LTS
PostgreSQL	Installed and running
pgvector	Compatible with your PostgreSQL version
You will also need a Google Gemini API key. Get one from Google AI Studio.

Important: PostgreSQL and pgvector are required for the database and document-vector search. Make sure pgvector is installed on the PostgreSQL server, not just in Python.

2. Download the project
Open Terminal (macOS/Linux) or PowerShell (Windows), then run:

git clone <GITHUB_REPOSITORY_URL>
cd ai-knowledge-hub
Replace <GITHUB_REPOSITORY_URL> with this repository's GitHub URL.

3. Create the database
Open PostgreSQL (for example, using psql or pgAdmin) and run:

CREATE DATABASE ai_knowledge_hub;
Connect to the new database:

psql -d ai_knowledge_hub
Then enable pgvector:

CREATE EXTENSION IF NOT EXISTS vector;
If PostgreSQL says that the vector extension is unavailable, install the pgvector package that matches your PostgreSQL version and operating system, then run the command again.

4. Set up the backend
Open a terminal in the project folder:

cd backend
Create a Python virtual environment.

macOS / Linux:

python3.12 -m venv .venv
source .venv/bin/activate
Windows PowerShell:

py -3.12 -m venv .venv
.venv\Scripts\Activate.ps1
Install the backend packages:

python -m pip install --upgrade pip
pip install -r requirements.txt
Create your environment file.

macOS / Linux:

cp .env.example .env
Windows PowerShell:

Copy-Item .env.example .env
Open backend/.env and fill in your own values:

SECRET_KEY=your_secret_key
DATABASE_URL=postgresql+psycopg://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/ai_knowledge_hub
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash-lite
Replace the database username and password with your PostgreSQL credentials.
Replace GEMINI_API_KEY with your own Gemini API key.
Generate a secret key by running:
python -c "import secrets; print(secrets.token_urlsafe(32))"
Save the .env file. Never upload it to GitHub.

Start the backend (make sure you are still inside backend/):

uvicorn app.main:app --reload
Backend: http://127.0.0.1:8000
API docs: http://127.0.0.1:8000/docs

5. Set up the frontend
Keep the backend terminal running. Open a second terminal in the project folder:

cd frontend
npm install
npm run dev
Open the frontend address shown in the terminal. It is usually:

http://localhost:5173

6. Start the application next time
After the first-time setup, you do not need to install the packages again.

Terminal 1 — Backend:

cd ai-knowledge-hub/backend
source .venv/bin/activate
uvicorn app.main:app --reload
On Windows PowerShell, activate the environment with:

cd ai-knowledge-hub\backend
.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload
Terminal 2 — Frontend:

cd ai-knowledge-hub/frontend
npm run dev
Open http://localhost:5173, register an account, create a knowledge base, and upload a PDF or DOCX document.

Notes
PDF and DOCX files up to 10 MB are supported.
The first document processing may take longer because the embedding model downloads the first time.
The backend creates the application tables automatically when it starts. You only need to create the database and enable pgvector first.
Every developer must create their own backend/.env file and local database.
Database records and uploaded documents are stored locally. They are not downloaded when you clone or pull the GitHub repository.
Never commit .env, .venv, node_modules, or uploaded files.




