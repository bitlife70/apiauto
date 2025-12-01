# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AutoAPI is an AI-powered platform that automatically builds ontologies from database schemas and enables natural language data queries. Users upload DDL files, AI analyzes entity relationships, visualizes them in a Palantir-style graph, and allows querying data through a chat interface.

## Architecture

```
Frontend (React + TypeScript)     Backend (FastAPI + Python)
├── Studio View (DDL upload)  →   ├── Schema Parser (sqlglot)
├── Graph View (React Flow)   ←   ├── LLM Service (Claude API)
└── Chat View (NL queries)    ↔   ├── Ontology Service (SQLite)
                                  └── Query Engine (NL→SQL)
```

## Development Commands

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev                  # Dev server on :5173
npm run build               # Production build
```

### Full Stack (after Docker setup)
```bash
docker-compose up --build
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Graph Viz | React Flow |
| State | Zustand |
| HTTP Client | TanStack Query + Axios |
| Backend | FastAPI, Python 3.11+ |
| SQL Parser | sqlglot |
| ORM | SQLAlchemy |
| LLM | Claude API (Anthropic) |
| Database | SQLite + JSON |

## Key APIs

```
POST /api/v1/schema/analyze     # Parse DDL, extract entities/relations
POST /api/v1/projects           # Create project with ontology
GET  /api/v1/projects/{id}/ontology  # Get ontology graph data
POST /api/v1/chat/query         # Natural language → SQL → Results
```

## Project Structure

```
autoapi/
├── frontend/
│   └── src/
│       ├── components/{studio,graph,chat,common}/
│       ├── stores/          # Zustand stores
│       ├── services/        # API clients
│       └── types/           # TypeScript interfaces
├── backend/
│   └── app/
│       ├── api/routes/      # FastAPI endpoints
│       ├── services/        # parser, ontology, query, llm
│       ├── models/          # SQLAlchemy models
│       └── core/            # config, llm client
├── PRD.md                   # Product requirements
└── PLAN.md                  # Development execution plan
```

## Data Models

Core TypeScript interfaces (see PRD.md Section 5):
- `Entity`: Table with attributes, type (master/transaction/reference/junction)
- `Relation`: FK or inferred relationship between entities
- `Project`: Container for ontology + generated APIs

## Development Notes

- Follow PLAN.md for step-by-step implementation order
- API key required: Set `ANTHROPIC_API_KEY` in `backend/.env`
- Korean language support expected in UI
- Graph visualization should mimic Palantir Foundry style (force-directed, interactive nodes)

## Ports

- Frontend: 5173 (Vite dev)
- Backend: 8000 (FastAPI)
- API Docs: http://localhost:8000/docs
