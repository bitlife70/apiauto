from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import health, schema, project, chat, data
from app.core.config import settings
from app.db.database import create_tables

app = FastAPI(
    title="AutoAPI",
    description="AI-powered Database Ontology Builder & Natural Language Query Platform",
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(health.router, prefix="/api/v1", tags=["Health"])
app.include_router(schema.router, prefix="/api/v1/schema", tags=["Schema"])
app.include_router(project.router, prefix="/api/v1/projects", tags=["Projects"])
app.include_router(chat.router, prefix="/api/v1/chat", tags=["Chat"])
app.include_router(data.router, prefix="/api/v1", tags=["Data"])


@app.on_event("startup")
async def startup_event():
    """Initialize database tables on startup."""
    await create_tables()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=settings.DEBUG)
