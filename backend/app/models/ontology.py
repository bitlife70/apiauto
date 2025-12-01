import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, Boolean, Float, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship

from app.db.database import Base


def generate_uuid():
    return str(uuid.uuid4())


class Project(Base):
    __tablename__ = "projects"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    original_ddl = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    entities = relationship("Entity", back_populates="project", cascade="all, delete-orphan")
    relations = relationship("Relation", back_populates="project", cascade="all, delete-orphan")
    chat_sessions = relationship("ChatSession", back_populates="project", cascade="all, delete-orphan")


class Entity(Base):
    __tablename__ = "entities"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=False)
    name = Column(String(255), nullable=False)
    display_name = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)
    entity_type = Column(String(50), nullable=True)  # master, transaction, reference, junction
    position_x = Column(Float, default=0)
    position_y = Column(Float, default=0)

    project = relationship("Project", back_populates="entities")
    attributes = relationship("Attribute", back_populates="entity", cascade="all, delete-orphan")


class Attribute(Base):
    __tablename__ = "attributes"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    entity_id = Column(String(36), ForeignKey("entities.id"), nullable=False)
    name = Column(String(255), nullable=False)
    display_name = Column(String(255), nullable=True)
    data_type = Column(String(100), nullable=True)
    is_primary_key = Column(Boolean, default=False)
    is_foreign_key = Column(Boolean, default=False)
    is_nullable = Column(Boolean, default=True)
    description = Column(Text, nullable=True)

    entity = relationship("Entity", back_populates="attributes")


class Relation(Base):
    __tablename__ = "relations"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=False)
    name = Column(String(255), nullable=True)
    source_entity_id = Column(String(36), nullable=False)
    target_entity_id = Column(String(36), nullable=False)
    source_attribute = Column(String(255), nullable=True)
    target_attribute = Column(String(255), nullable=True)
    relation_type = Column(String(50), nullable=True)  # one-to-one, one-to-many, many-to-many
    action = Column(String(100), nullable=True)  # action verb in English (e.g., "places", "contains")
    action_display = Column(String(100), nullable=True)  # action verb in display language (e.g., "주문한다", "포함한다")
    is_inferred = Column(Boolean, default=False)
    confidence = Column(Float, default=1.0)

    project = relationship("Project", back_populates="relations")


class ChatSession(Base):
    __tablename__ = "chat_sessions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    project = relationship("Project", back_populates="chat_sessions")
    messages = relationship("ChatMessage", back_populates="session", cascade="all, delete-orphan")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    session_id = Column(String(36), ForeignKey("chat_sessions.id"), nullable=False)
    role = Column(String(20), nullable=False)  # user, assistant
    content = Column(Text, nullable=False)
    sql = Column(Text, nullable=True)
    result_data = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    session = relationship("ChatSession", back_populates="messages")
