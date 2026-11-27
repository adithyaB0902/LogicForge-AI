from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
import json
import re

from .schemas import (
    AnalyzeRequest,
    AnalyzeResponse,
    ChatRequest,
    VisualizeRequest,
    VisualizeResponse,
    RegisterRequest,
    LoginRequest,
    HistoryRequest,
    DetectLanguageRequest,
    DetectLanguageResponse,
    DsaWalkthroughRequest,
    DsaWalkthroughResponse,
)
from .rag import KnowledgeBase
from .llm import generate
from .config import OLLAMA_MODEL
from .database import (
    init_db,
    create_user,
    authenticate,
    get_user_by_token,
    logout,
    add_history,
    list_history,
)

kb = None

init_db()

def current_user(authorization: str | None = Header(default=None)):
    if not authorization or not authorization.startswith("Bearer "):
        return None
    return get_user_by_token(authorization.removeprefix("Bearer ").strip())

def require_user(authorization: str | None = Header(default=None)):
    user = current_user(authorization)
    if not user:
        raise HTTPException(status_code=401, detail="Please sign in again.")
    return user

@asynccontextmanager
async def lifespan(app: FastAPI):
    global kb
    try:
        kb = KnowledgeBase()
        kb.rebuild()
    except Exception as exc:
        # Keep API startup available; /health reports the retrieval problem.
        app.state.kb_error = str(exc)
    yield

app = FastAPI(title="LogicForge AI API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

TASK_GUIDANCE = {
    "explain": "Explain the code in beginner-friendly language. Describe its purpose, flow, important variables, and a small example if useful.",
    "debug": "Review the code for syntax, runtime, and logical errors. Identify likely issues, explain why they occur, and give focused fixes. Do not rewrite the entire program unless necessary.",
    "complexity": "Analyze time and auxiliary space complexity. Explain the loops, recursion, and data structures that determine the estimate. State assumptions and distinguish best/average/worst case where relevant.",
    "optimize": "Suggest practical improvements to readability and efficiency. Explain trade-offs. Show only small illustrative changes, not an entire replacement solution.",
    "hints": "Act as a programming tutor. Give three progressive hints from gentle to more specific. Do not reveal the complete solution."
}

@app.get("/")
def root():
    return {"name": "LogicForge AI", "status": "running"}

@app.get("/api/health")
def health():
    return {
        "api": "ok",
        "ollama_model": OLLAMA_MODEL,
        "knowledge_base": "ready" if kb is not None else "unavailable",
        "knowledge_error": getattr(app.state, "kb_error", None),
    }

@app.post("/api/detect-language", response_model=DetectLanguageResponse)
def detect_language(request: DetectLanguageRequest):
    code = request.code.strip()
    lower = code.lower()
    first = lower[:500]

    if re.search(r"^\s*(<!doctype html|<html|<head|<body|<div|<section|<main)\b", first, re.I | re.M):
        return DetectLanguageResponse(language="HTML", confidence="high")
    if re.search(r"(</?[A-Za-z][A-Za-z0-9_.-]*[\s/>])", code):
        return DetectLanguageResponse(language="React/JSX", confidence="high")
    if re.search(r"^\s*(CREATE|ALTER|DROP|SELECT|INSERT|UPDATE|DELETE|WITH|SHOW|USE)\b", first, re.I | re.M):
        return DetectLanguageResponse(language="SQL", confidence="high")
    if re.search(r"\b(interface|type|enum)\s+\w+\b|:\s*(string|number|boolean|unknown|void)\b", code):
        return DetectLanguageResponse(language="TypeScript", confidence="high")
    if re.search(r"\b(def\s+\w+\s*\(|from\s+\w+\s+import|import\s+\w+|print\s*\(|self\.)", code):
        return DetectLanguageResponse(language="Python", confidence="high")
    if re.search(r"\b(using\s+System|namespace\s+\w+|public\s+(sealed\s+)?class|Console\.Write(Line)?\s*)", code):
        return DetectLanguageResponse(language="C#", confidence="high")
    if re.search(r"(?:^|\n)\s*(?:@media\b|:root\b)|\b(?:color|display|margin|padding|position|font-size)\s*:", code, re.I):
        return DetectLanguageResponse(language="CSS", confidence="high")
    if re.search(r"\b(package\s+\w+|public\s+class|System\.out\.print|import\s+java\.)", code):
        return DetectLanguageResponse(language="Java", confidence="high")
    if re.search(r"^\s*(fn\s+\w+|use\s+\w+::|impl\s+\w+|let\s+mut\s+)", first, re.I | re.M):
        return DetectLanguageResponse(language="Rust", confidence="high")
    if re.search(r"^\s*(package\s+\w+|import\s+\([\s\S]|func\s+\w+\s*\()", first, re.I | re.M):
        return DetectLanguageResponse(language="Go", confidence="high")
    if re.search(r"<\?php|\bnamespace\s+\w+|echo\s+", code, re.I):
        return DetectLanguageResponse(language="PHP", confidence="high")
    if re.search(r"^\s*(puts|require\s+['\"]|def\s+\w+.*$)", first, re.I | re.M):
        return DetectLanguageResponse(language="Ruby", confidence="high")
    if re.search(r"\b(def\s+\w+\s*\(|from\s+\w+\s+import|import\s+\w+|print\s*\(|self\.)", code):
        return DetectLanguageResponse(language="Python", confidence="high")
    if re.search(r"#include\s*[<\"]|std::|int\s+main\s*\(|cout\s*<<", code):
        return DetectLanguageResponse(language="C++", confidence="high")
    if re.search(r"#include\s*<\w+\.h>|int\s+main\s*\(|printf\s*\(", code):
        return DetectLanguageResponse(language="C", confidence="high")
    if re.search(r"(const|let|var)\s+\w+\s*=|=>|console\.(log|warn)|function\s+\w+\s*\(", code):
        return DetectLanguageResponse(language="JavaScript", confidence="high")
    if re.search(r"^\s*\{[\s\S]*\}\s*$|^\s*\[[\s\S]*\]\s*$", code):
        try:
            json.loads(code)
            return DetectLanguageResponse(language="JSON", confidence="high")
        except json.JSONDecodeError:
            pass
    return DetectLanguageResponse(language="Plain Text", confidence="low")

@app.post("/api/auth/register")
def register(request: RegisterRequest):
    try:
        create_user(request.name, request.email, request.password)
    except Exception as exc:
        if "UNIQUE" in str(exc).upper():
            raise HTTPException(status_code=409, detail="An account with this email already exists.")
        raise HTTPException(status_code=500, detail="Could not create account.")
    result = authenticate(request.email, request.password)
    if not result:
        raise HTTPException(status_code=401, detail="Account created, but sign-in failed.")
    return result

@app.post("/api/auth/login")
def login(request: LoginRequest):
    result = authenticate(request.email, request.password)
    if not result:
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    return result

@app.post("/api/auth/logout")
def auth_logout(authorization: str | None = Header(default=None)):
    user = require_user(authorization)
    logout(authorization.removeprefix("Bearer ").strip())
    return {"status": "signed_out", "user": user}

@app.get("/api/auth/me")
def auth_me(authorization: str | None = Header(default=None)):
    user = require_user(authorization)
    return {"user": user}

@app.get("/api/history")
def history(authorization: str | None = Header(default=None)):
    user = require_user(authorization)
    return {"items": list_history(user["id"])}

@app.post("/api/history")
def save_history(request: HistoryRequest, authorization: str | None = Header(default=None)):
    user = require_user(authorization)
    item_id = add_history(
        user["id"], request.kind, request.title, request.language,
        request.code, request.result, ",".join(request.sources),
    )
    return {"id": item_id, "status": "saved"}

@app.post("/api/analyze", response_model=AnalyzeResponse)
def analyze(request: AnalyzeRequest, authorization: str | None = Header(default=None)):
    if kb is None:
        raise HTTPException(status_code=503, detail="Knowledge base is not initialized. Check backend logs.")
    query = f"{request.language} {request.task} {request.question} {request.code}"
    try:
        retrieved = kb.retrieve(query)
        context = "\n\n".join(
            f"[Source: {item['source']}]\n{item['text']}" for item in retrieved
        ) or "No matching local notes were found. Use general programming knowledge and say when uncertain."
        prompt = f"""You are LogicForge AI, a patient programming tutor.
Your goal is to teach the learner, not simply provide a finished answer.
Never claim code was executed. Do not invent compiler output.
Use clear headings and concise explanations. If uncertain, say so.

Task: {TASK_GUIDANCE[request.task]}
Language: {request.language}
Learner's question: {request.question or "Please review the code."}

Retrieved learning context:
{context}

Submitted code:
```{request.language.lower()}
{request.code}
```

Respond with:
1. What the code does / main finding
2. Step-by-step reasoning
3. Relevant error, hint, or complexity details for the selected task
4. One thing the learner should try next
Keep the answer focused and educational."""
        answer = generate(prompt)
        user = current_user(authorization)
        if user:
            add_history(
                user["id"], "analysis",
                f"{TASK_GUIDANCE[request.task].split('.')[0][:55]}",
                request.language, request.code, answer,
                ",".join(dict.fromkeys(x["source"] for x in retrieved)),
            )
        return AnalyzeResponse(answer=answer, retrieved_sources=list(dict.fromkeys(x["source"] for x in retrieved)), model=OLLAMA_MODEL)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {exc}")

@app.post("/api/chat", response_model=AnalyzeResponse)
def chat(request: ChatRequest, authorization: str | None = Header(default=None)):
    if kb is None:
        raise HTTPException(status_code=503, detail="Knowledge base is not initialized.")
    try:
        retrieved = kb.retrieve(request.question)
        context = "\n".join(x["text"] for x in retrieved)
        prompt = f"""You are LogicForge AI, a friendly programming tutor.
Answer the learner's question clearly and accurately. Prefer hints and explanations over complete solutions.
Use this retrieved context when relevant; do not pretend it contains facts it does not.

Retrieved context:
{context}

Additional learner context:
{request.context}

Question: {request.question}"""
        answer = generate(prompt)
        user = current_user(authorization)
        if user:
            add_history(user["id"], "chat", "Tutor follow-up", "Text",
                        request.context, answer,
                        ",".join(dict.fromkeys(x["source"] for x in retrieved)))
        return AnalyzeResponse(answer=answer,
            retrieved_sources=list(dict.fromkeys(x["source"] for x in retrieved)), model=OLLAMA_MODEL)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))

@app.post("/api/visualize", response_model=VisualizeResponse)
def visualize(request: VisualizeRequest, authorization: str | None = Header(default=None)):
    prompt = f"""Create a step-by-step logic trace for the following {request.language} code.
Do not execute or invent compiler output. Include meaningful execution steps, not every blank line.
For each step, identify a 1-based source line number, a short title, an explanation, and a state summary.

Return only valid JSON in this exact shape:
{{"steps":[{{"line":1,"title":"...","description":"...","state":"..."}}]}}

Code:
```{request.language.lower()}
{request.code}
```"""
    try:
        raw = generate(prompt)
        match = re.search(r"\{.*\}", raw, flags=re.DOTALL)
        data = json.loads(match.group(0) if match else raw)
        if not isinstance(data, dict):
            raise ValueError("Visualization response must be a JSON object")
        steps = []
        line_count = len(request.code.splitlines())
        for item in data.get("steps", [])[:40]:
            if not isinstance(item, dict):
                continue
            try:
                line = int(item.get("line", 1))
            except (TypeError, ValueError):
                continue
            line = max(1, min(line_count, line))
            title = str(item.get("title", "Execution step")).strip()
            description = str(item.get("description", "")).strip()
            if title and description:
                steps.append({
                    "line": line,
                    "title": title,
                    "description": description,
                    "state": str(item.get("state", "")).strip(),
                })
        if not steps:
            raise ValueError("Ollama returned no usable visualization steps")
        user = current_user(authorization)
        if user:
            add_history(user["id"], "visualization", "Logic step trace",
                        request.language, request.code, json.dumps({"steps": steps}))
        return VisualizeResponse(steps=steps, model=OLLAMA_MODEL)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except (json.JSONDecodeError, ValueError):
        steps = []
        for index, source_line in enumerate(request.code.splitlines(), start=1):
            stripped = source_line.strip()
            if not stripped or stripped.startswith("#"):
                continue
            steps.append({
                "line": index,
                "title": "Execute this line",
                "description": stripped,
                "state": "Source line ready for step-by-step reasoning",
            })
        if not steps:
            raise HTTPException(status_code=400, detail="No executable source lines were found.")
        user = current_user(authorization)
        if user:
            add_history(user["id"], "visualization", "Logic step trace",
                        request.language, request.code, json.dumps({"steps": steps}))
        return VisualizeResponse(steps=steps, model="local-line-trace")

@app.post("/api/dsa/visualize", response_model=DsaWalkthroughResponse)
def visualize_dsa(request: DsaWalkthroughRequest, authorization: str | None = Header(default=None)):
    try:
        retrieved = kb.retrieve(request.question) if kb is not None else []
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    context = "\n\n".join(
        f"[{item['source']}]\n{item['text']}" for item in retrieved
    ) or "No local notes matched; use established data structures and algorithms knowledge."
    prompt = f"""You are a precise data-structures-and-algorithms tutor.
Explain the learner's question at the right level, including assumptions and edge cases.
Do not claim code was run. Do not invent benchmark results.
Create a technically accurate, concise walkthrough that can be followed one step at a time.

Return ONLY valid JSON with exactly this shape:
{{"summary":"...","approach":"...","time_complexity":"...","space_complexity":"...","data_structures":["..."],"steps":[{{"title":"...","description":"...","state":"..."}}]}}

Include 4 to 12 ordered steps. The state field should show concrete values, pointers,
queue/stack contents, graph distances, or DP table progress when relevant.
Explain why the selected data structures and complexity apply. If the prompt omits
details, state a reasonable assumption rather than asking follow-up questions.

Retrieved reference notes:
{context}

Learner's DSA question:
{request.question}

Optional input, constraints, or example:
{request.input_data or "None provided"}"""
    try:
        raw = generate(prompt)
        match = re.search(r"\{.*\}", raw, flags=re.DOTALL)
        data = json.loads(match.group(0) if match else raw)
        if not isinstance(data, dict):
            raise ValueError("DSA walkthrough must be a JSON object")
        summary = str(data.get("summary", "")).strip()
        approach = str(data.get("approach", "")).strip()
        if not summary or not approach:
            raise ValueError("DSA walkthrough must include a summary and approach")
        raw_steps = data.get("steps")
        if not isinstance(raw_steps, list):
            raise ValueError("DSA walkthrough did not include a steps list")
        steps = []
        for item in raw_steps[:12]:
            if not isinstance(item, dict):
                continue
            title = str(item.get("title", "")).strip()
            description = str(item.get("description", "")).strip()
            if title and description:
                steps.append({
                    "title": title,
                    "description": description,
                    "state": str(item.get("state", "")).strip(),
                })
        if not steps:
            raise ValueError("DSA walkthrough contained no usable steps")
        raw_structures = data.get("data_structures", [])
        if not isinstance(raw_structures, list):
            raise ValueError("DSA walkthrough data_structures must be a list")
        result = DsaWalkthroughResponse(
            summary=summary,
            approach=approach,
            time_complexity=str(data.get("time_complexity", "State assumptions")).strip(),
            space_complexity=str(data.get("space_complexity", "State assumptions")).strip(),
            data_structures=[
                str(value).strip() for value in raw_structures
                if str(value).strip()
            ],
            steps=steps,
            model=OLLAMA_MODEL,
        )
        user = current_user(authorization)
        if user:
            add_history(
                user["id"], "dsa-walkthrough", request.question[:80], "DSA",
                request.input_data, json.dumps(result.model_dump(exclude={"model"})),
                ",".join(dict.fromkeys(item["source"] for item in retrieved)),
            )
        return result
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except (json.JSONDecodeError, ValueError) as exc:
        raise HTTPException(status_code=502, detail=f"Could not create a valid DSA walkthrough: {exc}") from exc

@app.post("/api/knowledge/rebuild")
def rebuild_knowledge():
    if kb is None:
        raise HTTPException(status_code=503, detail="Knowledge base is not initialized.")
    try:
        count = kb.rebuild()
        return {"status": "rebuilt", "chunks_indexed": count}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))
