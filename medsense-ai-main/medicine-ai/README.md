# Medicine AI (Local, Groq + FastAPI + Next.js)

AI-powered medicine information explorer that runs locally. Backend uses FastAPI, DuckDuckGo search, BeautifulSoup scraping, and Groq model `openai/gpt-oss-120b`. Frontend is a responsive Next.js app.

## Project structure

```
medicine-ai/
  backend/
    main.py
    requirements.txt
    .env.example
  frontend/
    app/
      layout.tsx
      page.tsx
      globals.css
    next.config.js
    package.json
    tsconfig.json
    next-env.d.ts
    .env.example
```

## Prerequisites
- Python 3.10+
- Node.js 18+
- Groq API key (export as `GROQ_API_KEY`)

## Backend setup
```bash
cd medicine-ai/backend
cp .env.example .env  # add your GROQ_API_KEY
python -m venv .venv
. .venv/Scripts/activate  # Windows
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## Frontend setup
```bash
cd medicine-ai/frontend
cp .env.example .env
npm install
npm run dev -- --hostname 0.0.0.0 --port 3000
```

## API example
```
POST http://localhost:8000/api/medicine
Body: { "name": "ibuprofen" }
```

## Notes
- Uses DuckDuckGo for source discovery; no paid APIs required.
- The frontend calls the backend at `NEXT_PUBLIC_API_BASE_URL`.
- Medical disclaimer is displayed in the UI.
