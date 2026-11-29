# AI Knowledge Hub

AI Knowledge Hub is a full-stack web application for asking questions about your own documents.

Users can register, create knowledge bases, and upload **PDF** and **DOCX** files. The documents are processed into embeddings stored in PostgreSQL (pgvector). Questions are answered by **Google Gemini**, with references to the relevant document sources.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios |
| **Backend** | Python, FastAPI, Uvicorn, SQLModel / SQLAlchemy, Pydantic Settings |
| **Authentication** | JWT (PyJWT), Argon2 password hashing (pwdlib) |
| **Database** | PostgreSQL with the pgvector extension (`psycopg` 3 driver) |
| **Document processing** | pypdf, python-docx |
| **Embeddings** | `sentence-transformers` (`all-MiniLM-L6-v2`, 384 dimensions) |
| **AI answers** | Google Gemini via the `google-genai` SDK |

---

## Prerequisites

Install the following before you start:

| Software | Version | Notes |
| --- | --- | --- |
| **Git** | Any recent version | Used to clone the repository |
| **Python** | **3.11 or newer** | Includes `pip` and `venv` |
| **Node.js** | **20.19+ or 22.12+** | Required by Vite 8. npm is included |
| **PostgreSQL** | 14 or newer | The server and the `psql` command-line tool |
| **pgvector** | Matching your PostgreSQL version | PostgreSQL extension, installed in the Database Setup step |
| **Gemini API key** | – | Free key from Google AI Studio (see Backend Setup) |

Check your installed versions:

```bash
git --version
python3 --version
node --version
npm --version
psql --version
```

> **Windows:** use `python` instead of `python3`.

---

## Clone the Repository

```bash
git clone https://github.com/<your-username>/<your-repository>.git
cd <your-repository>
```

**Replace `<your-username>` and `<your-repository>` with your actual GitHub details.**

The project has two folders: `backend/` and `frontend/`.

---

## Database Setup

Complete these steps **once**, before starting the backend.

### 1. Install PostgreSQL and pgvector

**macOS (Homebrew):**

```bash
brew install postgresql@17 pgvector
brew services start postgresql@17
```

**Ubuntu / Debian:**

```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
```

Then install the pgvector package that matches your PostgreSQL version (replace `16` with your version):

```bash
sudo apt install postgresql-16-pgvector
```

**Windows:**

1. Download and run the installer from [postgresql.org/download/windows](https://www.postgresql.org/download/windows/). Remember the password you set for the `postgres` user.
2. Install pgvector by following the Windows instructions in the [official pgvector README](https://github.com/pgvector/pgvector#windows).

> **Windows alternative:** if pgvector is difficult to install, run PostgreSQL with pgvector in Docker instead:
>
> ```powershell
> docker run --name ai-knowledge-hub-db -e POSTGRES_PASSWORD=<your-password> -p 5432:5432 -d pgvector/pgvector:pg17
> ```
>
> With this option, the database user is `postgres` and PostgreSQL does not need to be installed locally.

### 2. Open the PostgreSQL shell

**macOS (Homebrew):**

```bash
psql postgres
```

**Ubuntu / Debian:**

```bash
sudo -u postgres psql
```

**Windows (PowerShell):**

```powershell
psql -U postgres
```

### 3. Create the database and enable pgvector

Run these commands inside the `psql` shell:

```sql
CREATE DATABASE ai_knowledge_hub;
\c ai_knowledge_hub
CREATE EXTENSION IF NOT EXISTS vector;
```

Verify the extension is active:

```sql
SELECT extname FROM pg_extension WHERE extname = 'vector';
```

The result should show one row named `vector`. Exit the shell:

```sql
\q
```

**The `vector` extension must be enabled before the first backend start.** The application does not enable it automatically.

The application creates all tables itself on startup. You do not need to create tables manually.

---

## Backend Setup

All commands in this section are run from the `backend/` folder.

### 1. Create and activate a virtual environment

**macOS / Linux:**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
```

**Windows (PowerShell):**

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
```

> If PowerShell blocks the activation script, run this once and try again:
>
> ```powershell
> Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
> ```

Your terminal prompt should now start with `(.venv)`.

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

**The first install is large** (it includes PyTorch) and can take several minutes.

### 3. Configure the database connection

The database connection string is set directly in `backend/app/database.py`. It is **not** read from `.env`.

Open the file and replace the `DATABASE_URL` value with your own credentials:

```python
DATABASE_URL = "postgresql+psycopg://<db-user>:<db-password>@localhost:5432/ai_knowledge_hub"
```

Guidelines:

- Keep the `postgresql+psycopg://` prefix. It matches the `psycopg` 3 driver in `requirements.txt`.
- Use the PostgreSQL username and password you set during installation. Common user names: `postgres`, or your operating-system username on macOS (Homebrew).
- If your local setup needs no password, omit it: `postgresql+psycopg://<db-user>@localhost:5432/ai_knowledge_hub`.
- If your password contains special characters (such as `@` or `/`), URL-encode them.

**Do not commit real database credentials to GitHub.**

### 4. Get a Gemini API key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey) and sign in with a Google account.
2. Click **Create API key**.
3. Copy the key. You will paste it into the `.env` file in the next step.

### 5. Create the `.env` file

Create a file named `.env` inside the `backend/` folder.

**macOS / Linux:**

```bash
touch .env
```

**Windows (PowerShell):**

```powershell
New-Item .env -ItemType File
```

Generate a random value for `SECRET_KEY`:

**macOS / Linux:**

```bash
python3 -c "import secrets; print(secrets.token_hex(32))"
```

**Windows (PowerShell):**

```powershell
python -c "import secrets; print(secrets.token_hex(32))"
```

Open `.env` in a text editor and add the following:

```env
SECRET_KEY=<paste-generated-random-string>
GEMINI_API_KEY=<paste-your-gemini-api-key>
```

Optional variables (the defaults shown are used if you leave them out):

```env
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
GEMINI_MODEL=gemini-2.5-flash-lite
```

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `SECRET_KEY` | **Yes** | – | Signs login (JWT) tokens |
| `GEMINI_API_KEY` | **Yes** | – | Authenticates requests to Google Gemini |
| `ALGORITHM` | No | `HS256` | JWT signing algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | No | `30` | Login session lifetime |
| `GEMINI_MODEL` | No | `gemini-2.5-flash-lite` | Gemini model used for answers |

**The backend will not start if `SECRET_KEY` or `GEMINI_API_KEY` is missing.**

---

## Frontend Setup

Open a **new terminal** and run these commands from the project root.

### 1. Install dependencies

```bash
cd frontend
npm install
```

**Requires Node.js 20.19+ or 22.12+.**

### 2. Environment configuration

**No frontend `.env` file is needed.** The frontend calls the backend at `http://127.0.0.1:8000` (set in `frontend/src/services/api.ts`).

---

## Run the Application

Use **two separate terminals**: one for the backend and one for the frontend.

### First-time start

Complete the Database, Backend, and Frontend setup sections above first.

**On the first backend start, the embedding model (`all-MiniLM-L6-v2`) is downloaded automatically.** This needs an internet connection and may take a minute.

### Terminal 1: Start the backend

**macOS / Linux:**

```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload
```

**Windows (PowerShell):**

```powershell
cd backend
.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload
```

**Run this command from inside the `backend/` folder.** The `.env` file is only found from there.

### Terminal 2: Start the frontend

```bash
cd frontend
npm run dev
```

The same command works on macOS, Linux, and Windows.

### Local URLs

| Service | URL |
| --- | --- |
| **Frontend (open this in your browser)** | http://localhost:5173 |
| Backend API | http://127.0.0.1:8000 |
| API documentation (Swagger UI) | http://127.0.0.1:8000/docs |

**Open the app at `http://localhost:5173`.** The backend only allows requests from that exact address, so `http://127.0.0.1:5173` will not work.

### Starting again later

After the first-time setup, you only need to repeat the two start commands above. Make sure PostgreSQL is running.

---

## Important Notes

- **Never commit `.env`.** It holds your `SECRET_KEY` and `GEMINI_API_KEY`. The repository's `.gitignore` already excludes it.
- **Never share or publish your Gemini API key.** If it leaks, delete it in Google AI Studio and create a new one.
- **Database credentials** are currently stored in `backend/app/database.py`. Do not push real passwords to a public repository.
- **Gemini API usage** is subject to Google's quotas and billing rules for your key.
- **Uploaded documents** are saved locally in `backend/uploads/`, which is created automatically. This folder is excluded by `.gitignore`. Do not commit it.
- **Uploaded document text and your questions are sent to Google Gemini** to generate answers. Do not upload confidential files unless you accept this.
- **The database is local to your machine.** Each developer needs their own PostgreSQL database with the `vector` extension enabled.