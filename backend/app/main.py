
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.database import supabase
from app.validation import router as validation_router
from app.links import router as links_router
from app.tiktok import router as tiktok_router

app = FastAPI(
    title="Hackstage API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(validation_router)
app.include_router(links_router)
app.include_router(tiktok_router)


@app.get("/")
def root():
    return {"message": "Backend is running!"}


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.get("/api/leaderboard")
def leaderboard(limit: int = 50):
    """Fans with their points, highest XP first (table leaderboard_fans, database/06_*.sql)."""
    if supabase is None:
        raise HTTPException(status_code=503, detail="Database not configured")
    try:
        response = (
            supabase.table("leaderboard_fans")
            .select("id, username, xp, coins")
            .order("xp", desc=True)
            .limit(max(1, min(limit, 200)))
            .execute()
        )
    except Exception as e:
        print(f"[leaderboard] {e}")
        raise HTTPException(status_code=503, detail="Could not read the leaderboard")
    return {
        "source": "supabase",
        "fans": [
            {"id": r["id"], "name": r["username"], "xp": r["xp"], "coins": r["coins"]}
            for r in response.data
        ],
    }


@app.get("/artists")
def get_artists():
    try:
        response = (
            supabase.table("artists")
            .select("*")
            .execute()
        )

        return response.data

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Could not retrieve artists"
        )
