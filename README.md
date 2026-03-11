# EdumedAi - Medical Intelligence Platform

An AI-powered medicine search and analysis platform built with FastAPI and React.

## Project Structure

- **`backend/`**: FastAPI application providing the REST API, AI integration (Groq/OpenRouter), and authentication.
- **`frontend/`**: Vite + React + TypeScript + Shadcn UI frontend.
- **`database/`**: SQL schemas (PostgreSQL/SQLite) and database utility scripts.

## Getting Started

### Backend
1. Navigate to `backend/`
2. Create a virtual environment: `python -m venv venv`
3. Install dependencies: `pip install -r requirements.txt`
4. Set up `.env` with your API keys (GROQ, OPENROUTER)
5. Run the server: `python main.py` (runs on http://localhost:8001)

### Frontend
1. Navigate to `frontend/`
2. Install dependencies: `npm install`
3. Start development server: `npm run dev` (runs on http://localhost:8080)
4. Build for production: `npm run build`

## Deployment
The backend is configured to serve the built frontend from `frontend/dist`. Run `npm run build` in the `frontend/` directory, and then start the backend server to serve the full application.
