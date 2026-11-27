# LogicForge AI
**Intelligent AI-Powered Programming Learning Platform**

LogicForge AI helps learners understand code instead of simply copying solutions. It provides code explanations, debugging guidance, algorithm hints, complexity discussions, and learning support using a local Ollama model with RAG retrieval from a ChromaDB knowledge base.

## Architecture
- Frontend: React + Vite
- Backend: FastAPI
- Local LLM: Ollama (`qwen2.5-coder:3b` by default)
- Vector database: ChromaDB (persistent local storage)
- Embeddings: Sentence Transformers (`all-MiniLM-L6-v2`)

## Requirements
- Python 3.10+
- Node.js 18+
- Ollama installed locally

## 1. Start Ollama
Install Ollama from https://ollama.com, then run:

```bash
ollama pull qwen2.5-coder:3b
ollama serve
```

If your computer has enough memory, you can use `qwen2.5-coder:7b` by changing `OLLAMA_MODEL` in `backend/.env`.

## 2. Start the backend

```bash
cd backend
python -m venv venv
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# If PowerShell blocks activation, use:
# Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```

Backend: http://localhost:8000  
API docs: http://localhost:8000/docs

The first startup may download the sentence-transformer embedding model.

## 3. Start the frontend (new terminal)

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally http://localhost:5173).

## Features
1. **Code analysis** – explains the submitted code in beginner-friendly steps.
2. **Debugging guidance** – identifies likely errors and explains how to investigate them.
3. **Algorithm hints** – offers progressive hints rather than immediately writing a full solution.
4. **Complexity analysis** – discusses time and auxiliary space complexity with reasoning.
5. **RAG knowledge retrieval** – retrieves relevant programming notes from `backend/knowledge/` before generating an answer.
6. **Local inference** – prompts are sent to Ollama on your machine; no hosted LLM API key is required.
7. **Monaco editor** – provides language-aware editing, syntax highlighting, and line navigation.
8. **Step visualizer** – walks through the current code line by line with generated state summaries.
9. **DSA algorithm studio** – step-through traces for sorting, searching, graph traversal, shortest paths, dynamic programming, tree traversals, stacks, queues, and linked lists.
10. **Custom DSA tutor** – asks the local model for a structured walkthrough, complexity analysis, data structures, and concrete state changes for other DSA questions.
11. **Accounts and history** – registers local accounts and stores analyses, tutor chats, and visualizations, including generated DSA walkthroughs.
12. **Expanded RAG knowledge** – includes notes on algorithms, data structures, complexity, recursion, search, sorting, and debugging.
13. **Multi-language support** – includes SQL, HTML, CSS, JavaScript, TypeScript, React/JSX, JSON, Java, C, C++, C#, PHP, Ruby, Go, Rust, and Python.
14. **Dynamic detection** – Monaco and the API detect the pasted language automatically while allowing manual language selection.

## Notes
- This is a student project starter implementation, not a production-secure service.
- Model responses can be incorrect. Verify suggestions by running tests.
- The complexity analysis is an AI-generated estimate, not a formal proof.
- The initial knowledge base is intentionally small. Add your own trusted notes as `.txt` or `.md` files in `backend/knowledge/`, then click **Rebuild knowledge base**.
- The deterministic DSA studio includes representative algorithms and fixed sample graphs/items/trees; the AI walkthrough endpoint (`POST /api/dsa/visualize`) handles other questions using the local model and available RAG notes. Model explanations are not guaranteed correct, so verify important solutions and edge cases.
- Code execution is intentionally not enabled. Do not execute untrusted code on the server.
