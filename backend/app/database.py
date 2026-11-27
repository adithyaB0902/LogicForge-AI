import hashlib
import secrets
import sqlite3
from datetime import datetime, timezone
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = BASE_DIR / "logicforge.db"


def connect():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    with connect() as db:
        db.executescript("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id)
            );
            CREATE TABLE IF NOT EXISTS history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                kind TEXT NOT NULL,
                title TEXT NOT NULL,
                language TEXT NOT NULL,
                code TEXT NOT NULL,
                result TEXT NOT NULL,
                sources TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id)
            );
        """)
        db.execute("PRAGMA foreign_keys = ON")


def hash_password(password, salt=None):
    salt = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 120000).hex()
    return f"{salt}${digest}"


def verify_password(password, stored_hash):
    try:
        salt, expected = stored_hash.split("$", 1)
    except ValueError:
        return False
    return secrets.compare_digest(hash_password(password, salt).split("$", 1)[1], expected)


def create_user(name, email, password):
    with connect() as db:
        cursor = db.execute(
            "INSERT INTO users(name,email,password_hash,created_at) VALUES(?,?,?,?)",
            (name.strip(), email.strip().lower(), hash_password(password),
             datetime.now(timezone.utc).isoformat()),
        )
        return cursor.lastrowid


def authenticate(email, password):
    with connect() as db:
        user = db.execute("SELECT * FROM users WHERE email=?", (email.strip().lower(),)).fetchone()
    if not user or not verify_password(password, user["password_hash"]):
        return None
    token = secrets.token_urlsafe(32)
    with connect() as db:
        db.execute(
            "INSERT INTO sessions(token,user_id,created_at) VALUES(?,?,?)",
            (token, user["id"], datetime.now(timezone.utc).isoformat()),
        )
    return {"token": token, "user": {"id": user["id"], "name": user["name"], "email": user["email"]}}


def get_user_by_token(token):
    if not token:
        return None
    with connect() as db:
        row = db.execute("""
            SELECT u.id,u.name,u.email FROM sessions s
            JOIN users u ON u.id=s.user_id WHERE s.token=?
        """, (token.strip(),)).fetchone()
    return dict(row) if row else None


def logout(token):
    with connect() as db:
        db.execute("DELETE FROM sessions WHERE token=?", (token.strip(),))


def add_history(user_id, kind, title, language, code, result, sources):
    with connect() as db:
        cursor = db.execute("""
            INSERT INTO history(user_id,kind,title,language,code,result,sources,created_at)
            VALUES(?,?,?,?,?,?,?,?)
        """, (user_id, kind, title, language, code, result, sources,
              datetime.now(timezone.utc).isoformat()))
        return cursor.lastrowid


def list_history(user_id, limit=50):
    with connect() as db:
        rows = db.execute("""
            SELECT id,kind,title,language,code,result,sources,created_at
            FROM history WHERE user_id=? ORDER BY id DESC LIMIT ?
        """, (user_id, limit)).fetchall()
    return [dict(row) for row in rows]
