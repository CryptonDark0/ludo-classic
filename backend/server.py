from fastapi import FastAPI, APIRouter, Request, Response, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os, logging, uuid, httpx
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# --- Models ---
class MatchPlayer(BaseModel):
    user_id: Optional[str] = None
    name: str
    color: str
    is_ai: bool
    finished_position: int = 0

class MatchCreate(BaseModel):
    players: List[MatchPlayer]
    winner_color: str
    total_moves: int = 0
    duration_seconds: int = 0

# --- Auth Helpers ---
async def get_current_user(request: Request) -> Optional[dict]:
    token = request.cookies.get("session_token")
    if not token:
        auth_header = request.headers.get("authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        return None

    session = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
    if not session:
        return None

    expires_at = session.get("expires_at")
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at and expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at and expires_at < datetime.now(timezone.utc):
        return None

    user = await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0})
    return user

async def require_auth(request: Request) -> dict:
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user

# --- Auth Endpoints ---
@api_router.post("/auth/session")
async def exchange_session(request: Request, response: Response):
    body = await request.json()
    session_id = body.get("session_id")
    if not session_id:
        raise HTTPException(400, "Missing session_id")

    async with httpx.AsyncClient() as http_client:
        resp = await http_client.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        if resp.status_code != 200:
            raise HTTPException(400, "Invalid session")
        data = resp.json()

    email = data["email"]
    name = data.get("name", "")
    picture = data.get("picture", "")
    session_token = data["session_token"]

    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        user_id = existing["user_id"]
        await db.users.update_one({"email": email}, {"$set": {"name": name, "picture": picture}})
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        await db.users.insert_one({
            "user_id": user_id,
            "email": email,
            "name": name,
            "picture": picture,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "stats": {
                "total_games": 0, "wins": 0, "losses": 0,
                "tokens_captured": 0, "tokens_lost": 0, "sixes_rolled": 0
            }
        })

    await db.user_sessions.delete_many({"user_id": user_id})
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    })

    response.set_cookie(
        "session_token", session_token,
        max_age=7 * 24 * 3600, httponly=True, secure=True, samesite="none", path="/"
    )

    user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return {"user": user, "session_token": session_token}

@api_router.get("/auth/me")
async def get_me(request: Request):
    user = await require_auth(request)
    return user

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    token = request.cookies.get("session_token")
    if not token:
        auth_header = request.headers.get("authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if token:
        await db.user_sessions.delete_one({"session_token": token})
    response.delete_cookie("session_token", path="/")
    return {"message": "Logged out"}

# --- Profile ---
@api_router.get("/profile")
async def get_profile(request: Request):
    user = await require_auth(request)
    return user

# --- Matches ---
@api_router.post("/matches")
async def save_match(match: MatchCreate, request: Request):
    user = await get_current_user(request)
    match_id = f"match_{uuid.uuid4().hex[:12]}"

    match_doc = {
        "match_id": match_id,
        "players": [p.dict() for p in match.players],
        "winner_color": match.winner_color,
        "total_moves": match.total_moves,
        "duration_seconds": match.duration_seconds,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    if user:
        match_doc["user_id"] = user["user_id"]
        is_winner = any(
            p.color == match.winner_color and p.user_id == user.get("user_id")
            for p in match.players
        )
        inc_update = {"stats.total_games": 1}
        if is_winner:
            inc_update["stats.wins"] = 1
        else:
            inc_update["stats.losses"] = 1
        await db.users.update_one({"user_id": user["user_id"]}, {"$inc": inc_update})

    await db.matches.insert_one(match_doc)
    return {"match_id": match_id}

@api_router.get("/matches")
async def get_matches(request: Request):
    user = await require_auth(request)
    cursor = db.matches.find(
        {"user_id": user["user_id"]}, {"_id": 0}
    ).sort("created_at", -1).limit(20)
    return await cursor.to_list(20)

# --- Leaderboard ---
@api_router.get("/leaderboard")
async def get_leaderboard():
    cursor = db.users.find(
        {"stats.total_games": {"$gt": 0}},
        {"_id": 0, "user_id": 1, "name": 1, "picture": 1, "stats": 1}
    ).sort("stats.wins", -1).limit(50)
    users = await cursor.to_list(50)

    leaderboard = []
    for u in users:
        stats = u.get("stats", {})
        total = stats.get("total_games", 0)
        wins = stats.get("wins", 0)
        leaderboard.append({
            "user_id": u["user_id"],
            "name": u.get("name", "Unknown"),
            "picture": u.get("picture", ""),
            "wins": wins,
            "total_games": total,
            "win_rate": round(wins / max(total, 1) * 100, 1),
        })
    return leaderboard

# --- Health ---
@api_router.get("/")
async def root():
    return {"message": "Ludo Game API", "status": "running"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
