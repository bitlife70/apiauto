"""Ontology service for managing projects, entities, and relations."""

from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.models.ontology import Project, Entity, Attribute, Relation


class OntologyService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_project(
        self,
        name: str,
        description: Optional[str],
        entities_data: List[dict],
        relations_data: List[dict],
        original_ddl: Optional[str] = None
    ) -> Project:
        """Create a new project with entities and relations."""

        # Create project
        project = Project(
            name=name,
            description=description,
            original_ddl=original_ddl
        )
        self.db.add(project)
        await self.db.flush()

        # Create entities and build name->id mapping
        entity_map = {}
        for idx, entity_data in enumerate(entities_data):
            entity = Entity(
                project_id=project.id,
                name=entity_data["name"],
                display_name=entity_data.get("displayName"),
                description=entity_data.get("description"),
                entity_type=entity_data.get("type"),
                position_x=idx * 200,  # Initial layout
                position_y=(idx % 3) * 150
            )
            self.db.add(entity)
            await self.db.flush()
            entity_map[entity_data["name"]] = entity.id

            # Create attributes
            for attr_data in entity_data.get("attributes", []):
                attr = Attribute(
                    entity_id=entity.id,
                    name=attr_data["name"],
                    display_name=attr_data.get("displayName"),
                    data_type=attr_data.get("dataType"),
                    is_primary_key=attr_data.get("isPrimaryKey", False),
                    is_foreign_key=attr_data.get("isForeignKey", False),
                    is_nullable=attr_data.get("isNullable", True),
                    description=attr_data.get("description")
                )
                self.db.add(attr)

        # Create relations
        for rel_data in relations_data:
            source_entity_id = entity_map.get(rel_data["sourceEntity"])
            target_entity_id = entity_map.get(rel_data["targetEntity"])

            if source_entity_id and target_entity_id:
                relation = Relation(
                    project_id=project.id,
                    name=rel_data.get("name"),
                    source_entity_id=source_entity_id,
                    target_entity_id=target_entity_id,
                    source_attribute=rel_data.get("sourceAttribute"),
                    target_attribute=rel_data.get("targetAttribute"),
                    relation_type=rel_data.get("type"),
                    action=rel_data.get("action"),
                    action_display=rel_data.get("actionDisplay"),
                    is_inferred=rel_data.get("isInferred", False),
                    confidence=rel_data.get("confidence", 1.0)
                )
                self.db.add(relation)

        await self.db.commit()
        await self.db.refresh(project)

        return project

    async def get_project(self, project_id: str) -> Optional[Project]:
        """Get a project by ID."""
        result = await self.db.execute(
            select(Project).where(Project.id == project_id)
        )
        return result.scalar_one_or_none()

    async def get_all_projects(self) -> List[Project]:
        """Get all projects."""
        result = await self.db.execute(select(Project).order_by(Project.created_at.desc()))
        return list(result.scalars().all())

    async def get_ontology(self, project_id: str) -> dict:
        """Get full ontology for a project."""
        # Get entities with attributes
        entities_result = await self.db.execute(
            select(Entity)
            .where(Entity.project_id == project_id)
            .options(selectinload(Entity.attributes))
        )
        entities = list(entities_result.scalars().all())

        # Get relations
        relations_result = await self.db.execute(
            select(Relation).where(Relation.project_id == project_id)
        )
        relations = list(relations_result.scalars().all())

        # Build entity id->name mapping
        entity_id_to_name = {e.id: e.name for e in entities}

        return {
            "entities": [
                {
                    "id": e.id,
                    "name": e.name,
                    "displayName": e.display_name,
                    "description": e.description,
                    "type": e.entity_type,
                    "positionX": e.position_x,
                    "positionY": e.position_y,
                    "attributes": [
                        {
                            "name": a.name,
                            "displayName": a.display_name,
                            "dataType": a.data_type,
                            "isPrimaryKey": a.is_primary_key,
                            "isForeignKey": a.is_foreign_key,
                            "isNullable": a.is_nullable,
                            "description": a.description
                        }
                        for a in e.attributes
                    ]
                }
                for e in entities
            ],
            "relations": [
                {
                    "id": r.id,
                    "name": r.name,
                    "sourceEntityId": r.source_entity_id,
                    "targetEntityId": r.target_entity_id,
                    "sourceEntity": entity_id_to_name.get(r.source_entity_id),
                    "targetEntity": entity_id_to_name.get(r.target_entity_id),
                    "sourceAttribute": r.source_attribute,
                    "targetAttribute": r.target_attribute,
                    "type": r.relation_type,
                    "action": r.action,
                    "actionDisplay": r.action_display,
                    "isInferred": r.is_inferred,
                    "confidence": r.confidence
                }
                for r in relations
            ]
        }

    async def update_entity_position(self, entity_id: str, x: float, y: float) -> bool:
        """Update entity position for graph visualization."""
        result = await self.db.execute(
            select(Entity).where(Entity.id == entity_id)
        )
        entity = result.scalar_one_or_none()

        if entity:
            entity.position_x = x
            entity.position_y = y
            await self.db.commit()
            return True
        return False

    async def delete_project(self, project_id: str) -> bool:
        """Delete a project and all related data."""
        result = await self.db.execute(
            select(Project).where(Project.id == project_id)
        )
        project = result.scalar_one_or_none()

        if project:
            await self.db.delete(project)
            await self.db.commit()
            return True
        return False
