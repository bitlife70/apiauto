from pydantic import BaseModel
from typing import List, Optional


class AttributeSchema(BaseModel):
    name: str
    displayName: Optional[str] = None
    dataType: Optional[str] = None
    isPrimaryKey: bool = False
    isForeignKey: bool = False
    isNullable: bool = True
    description: Optional[str] = None


class EntitySchema(BaseModel):
    name: str
    displayName: Optional[str] = None
    description: Optional[str] = None
    type: Optional[str] = None  # master, transaction, reference, junction
    attributes: List[AttributeSchema] = []


class RelationSchema(BaseModel):
    name: Optional[str] = None
    sourceEntity: str
    targetEntity: str
    sourceAttribute: Optional[str] = None
    targetAttribute: Optional[str] = None
    type: Optional[str] = None  # one-to-one, one-to-many, many-to-many
    action: Optional[str] = None  # action verb in English (e.g., "places", "contains")
    actionDisplay: Optional[str] = None  # action verb in display language (e.g., "주문한다")
    isInferred: bool = False
    confidence: float = 1.0


class SchemaAnalyzeRequest(BaseModel):
    ddl: str
    format: str = "sql"  # sql, json


class SchemaAnalyzeResponse(BaseModel):
    entities: List[EntitySchema]
    relations: List[RelationSchema]
    inferredRelations: List[RelationSchema] = []
