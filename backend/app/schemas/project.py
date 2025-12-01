from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

from app.schemas.schema import EntitySchema, RelationSchema


class OntologySchema(BaseModel):
    entities: List[EntitySchema]
    relations: List[RelationSchema]


class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = None
    ontology: OntologySchema
    originalDdl: Optional[str] = None


class EntityWithPosition(EntitySchema):
    id: str
    positionX: float = 0
    positionY: float = 0


class RelationWithId(RelationSchema):
    id: str
    sourceEntityId: str
    targetEntityId: str


class OntologyResponse(BaseModel):
    entities: List[EntityWithPosition]
    relations: List[RelationWithId]


class ProjectResponse(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    createdAt: datetime
    updatedAt: datetime

    class Config:
        from_attributes = True
