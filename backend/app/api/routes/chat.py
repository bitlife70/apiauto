from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.schemas.chat import ChatQueryRequest, ChatQueryResponse, ChatHistoryResponse
from app.services.query import QueryService
from app.services.ontology import OntologyService

router = APIRouter()


@router.post("/query", response_model=ChatQueryResponse)
async def chat_query(
    request: ChatQueryRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Process natural language query and return SQL + results.
    """
    # Check project exists
    ontology_service = OntologyService(db)
    project = await ontology_service.get_project(request.projectId)
    if not project:
        raise HTTPException(status_code=404, detail="프로젝트를 찾을 수 없습니다.")

    query_service = QueryService(db)

    result = await query_service.process_query(
        project_id=request.projectId,
        message=request.message,
        session_id=request.sessionId
    )

    return ChatQueryResponse(**result)


@router.get("/sessions/{session_id}/history", response_model=ChatHistoryResponse)
async def get_chat_history(
    session_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Get chat history for a session."""
    query_service = QueryService(db)
    result = await query_service.get_chat_history(session_id)

    if not result["messages"]:
        raise HTTPException(status_code=404, detail="세션을 찾을 수 없습니다.")

    return ChatHistoryResponse(**result)
