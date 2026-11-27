from pathlib import Path
import chromadb
from sentence_transformers import SentenceTransformer
from .config import CHROMA_PATH, KNOWLEDGE_PATH

class KnowledgeBase:
    def __init__(self):
        Path(CHROMA_PATH).mkdir(parents=True, exist_ok=True)
        self.client = chromadb.PersistentClient(path=CHROMA_PATH)
        self.collection = self.client.get_or_create_collection(
            name="programming_knowledge",
            metadata={"hnsw:space": "cosine"}
        )
        self.embedder = SentenceTransformer("all-MiniLM-L6-v2")

    def rebuild(self) -> int:
        knowledge_dir = Path(KNOWLEDGE_PATH)
        knowledge_dir.mkdir(parents=True, exist_ok=True)
        docs, ids, metas = [], [], []
        for path in sorted(knowledge_dir.rglob("*")):
            if path.is_file() and path.suffix.lower() in {".txt", ".md"}:
                content = path.read_text(encoding="utf-8", errors="ignore")
                # Small overlapping chunks improve retrieval for longer notes.
                words = content.split()
                for i in range(0, len(words), 180):
                    chunk = " ".join(words[max(0, i-25):i+180])
                    if chunk.strip():
                        ids.append(f"{path.name}-{i}")
                        docs.append(chunk)
                        metas.append({"source": path.name})
        existing = self.collection.get()
        if existing.get("ids"):
            self.collection.delete(ids=existing["ids"])
        if docs:
            embeddings = self.embedder.encode(docs).tolist()
            self.collection.add(ids=ids, documents=docs, metadatas=metas, embeddings=embeddings)
        return len(docs)

    def retrieve(self, query: str, limit: int = 4) -> list[dict]:
        if self.collection.count() == 0:
            return []
        vector = self.embedder.encode([query]).tolist()
        result = self.collection.query(query_embeddings=vector, n_results=min(limit, self.collection.count()))
        docs = result.get("documents", [[]])[0]
        metas = result.get("metadatas", [[]])[0]
        return [{"text": d, "source": m.get("source", "knowledge base")} for d, m in zip(docs, metas)]
