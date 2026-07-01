import os
from pathlib import Path

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from kiteconnect.exceptions import TokenException, DataException, NetworkException
from db import Base, engine
from routers import auth, portfolio, positions, orders, journal, market, analysis, uploads
from kite import generate_session

Base.metadata.create_all(bind=engine)

app = FastAPI(title="baggot61 Finance API")

CORS_ORIGINS = os.getenv("CORS_ORIGIN", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    from kite import load_token_from_db
    load_token_from_db()


@app.exception_handler(TokenException)
async def token_exception_handler(request, exc):
    from kite import invalidate_auth_cache
    invalidate_auth_cache()
    return JSONResponse(status_code=401, content={"detail": "Token expired or invalid"})

@app.exception_handler(DataException)
async def data_exception_handler(request, exc):
    return JSONResponse(status_code=503, content={"detail": f"Zerodha API error: {exc}"})

@app.exception_handler(NetworkException)
async def network_exception_handler(request, exc):
    return JSONResponse(status_code=503, content={"detail": "Cannot reach Zerodha — check your connection"})


app.include_router(auth.router)
app.include_router(portfolio.router)
app.include_router(positions.router)
app.include_router(orders.router)
app.include_router(journal.router)
app.include_router(market.router)
app.include_router(analysis.router)
app.include_router(uploads.router)

# Only serve local uploads when not using Supabase Storage
if not os.getenv("SUPABASE_URL"):
    UPLOAD_DIR = Path(__file__).parent / "uploads"
    UPLOAD_DIR.mkdir(exist_ok=True)
    app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")


@app.get("/")
def kite_callback(
    request_token: str | None = Query(default=None),
    action: str | None = Query(default=None),
    status: str | None = Query(default=None),
):
    if request_token and status == "success":
        try:
            generate_session(request_token)
        except Exception:
            pass
        frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")
        return RedirectResponse(frontend_url)
    return {"status": "baggot61 finance api"}
