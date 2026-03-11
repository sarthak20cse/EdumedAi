# MediFind

MediFind is an AI-powered medical intelligence platform that helps you instantly find information on any medicine using real-time AI. Get clear explanations, price comparisons, and important safety alerts in seconds.

## Features

*   **AI Search:** Instantly find information on any brand or generic name using real-time AI.
*   **Price Tracking:** Find the best deals across pharmacies to help you save money on your health.
*   **Safety Reports:** Automated insights into side effects, warnings, and dangerous drug interactions.
*   **Simple Mode:** Translate complex medical jargon into plain English that anyone can understand.
*   **Body Impact:** Visualize how different medications affect your vital organs and systems.
*   **Smart Alternatives:** Discover similar medicines or cheaper generic versions with comparable effectiveness.

## Getting Started

### Prerequisites

*   Node.js & npm
*   Python 3.10+

### Setup

1.  **Frontend Setup:**
    ```sh
    npm install
    npm run dev
    ```

2.  **Backend Setup:**
    ```sh
    cd medicine-ai
    python -m venv .venv
    source .venv/bin/activate  # On Windows use: .venv\Scripts\activate
    pip install -r backend/requirements.txt
    ```

3.  **Environment Variables:**
    Create a `.env` file in the `medicine-ai/backend` directory and add your Groq API key:
    ```env
    GROQ_API_KEY=your_api_key_here
    ```

4.  **Run Backend:**
    ```sh
    python -m uvicorn backend.main:app --port 8002
    ```

## Tech Stack

*   **Frontend:** Vite, React, TypeScript, Tailwind CSS, Framer Motion
*   **Backend:** FastAPI, Python, SQLAlchemy, Groq (LLM)
