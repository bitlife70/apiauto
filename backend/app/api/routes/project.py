from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from app.db.database import get_db
from app.schemas.project import ProjectCreate, ProjectResponse, OntologyResponse
from app.services.ontology import OntologyService

router = APIRouter()


@router.post("", response_model=ProjectResponse)
async def create_project(
    request: ProjectCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create a new project with ontology."""
    service = OntologyService(db)

    # Combine regular and inferred relations
    all_relations = request.ontology.relations

    project = await service.create_project(
        name=request.name,
        description=request.description,
        entities_data=[e.model_dump() for e in request.ontology.entities],
        relations_data=[r.model_dump() for r in all_relations],
        original_ddl=request.originalDdl
    )

    return ProjectResponse(
        id=project.id,
        name=project.name,
        description=project.description,
        createdAt=project.created_at,
        updatedAt=project.updated_at
    )


@router.get("", response_model=List[ProjectResponse])
async def list_projects(db: AsyncSession = Depends(get_db)):
    """List all projects."""
    service = OntologyService(db)
    projects = await service.get_all_projects()

    return [
        ProjectResponse(
            id=p.id,
            name=p.name,
            description=p.description,
            createdAt=p.created_at,
            updatedAt=p.updated_at
        )
        for p in projects
    ]


@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(project_id: str, db: AsyncSession = Depends(get_db)):
    """Get a project by ID."""
    service = OntologyService(db)
    project = await service.get_project(project_id)

    if not project:
        raise HTTPException(status_code=404, detail="프로젝트를 찾을 수 없습니다.")

    return ProjectResponse(
        id=project.id,
        name=project.name,
        description=project.description,
        createdAt=project.created_at,
        updatedAt=project.updated_at
    )


@router.get("/{project_id}/ontology")
async def get_ontology(project_id: str, db: AsyncSession = Depends(get_db)):
    """Get full ontology (entities and relations) for a project."""
    service = OntologyService(db)

    # Check project exists
    project = await service.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="프로젝트를 찾을 수 없습니다.")

    ontology = await service.get_ontology(project_id)
    return ontology


@router.put("/{project_id}/entities/{entity_id}/position")
async def update_entity_position(
    project_id: str,
    entity_id: str,
    x: float,
    y: float,
    db: AsyncSession = Depends(get_db)
):
    """Update entity position for graph visualization."""
    service = OntologyService(db)

    success = await service.update_entity_position(entity_id, x, y)
    if not success:
        raise HTTPException(status_code=404, detail="엔티티를 찾을 수 없습니다.")

    return {"success": True}


@router.delete("/{project_id}")
async def delete_project(project_id: str, db: AsyncSession = Depends(get_db)):
    """Delete a project."""
    service = OntologyService(db)

    success = await service.delete_project(project_id)
    if not success:
        raise HTTPException(status_code=404, detail="프로젝트를 찾을 수 없습니다.")

    return {"success": True}
