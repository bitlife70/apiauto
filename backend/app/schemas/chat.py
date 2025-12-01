from pydantic import BaseModel
from typing import List, Optional, Any
from datetime import datetime


class ChatQueryRequest(BaseModel):
    projectId: str
    message: str
    sessionId: Optional[str] = None


class ChatQueryResponse(BaseModel):
    sessionId: str
    answer: str
    sql: Optional[str] = None
    data: Optional[List[Any]] = None
    relatedEntities: List[str] = []
    suggestedFollowUps: List[str] = []


class ChatMessageResponse(BaseModel):
    id: str
    role: str
    content: str
    sql: Optional[str] = None
    resultData: Optional[Any] = None
    createdAt: datetime


class ChatHistoryResponse(BaseModel):
    sessionId: str
    messages: List[ChatMessageResponse]
