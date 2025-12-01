from fastapi import APIRouter, HTTPException

from app.schemas.schema import SchemaAnalyzeRequest, SchemaAnalyzeResponse
from app.services.parser import parse_ddl
from app.core.llm import analyze_schema_with_llm
from app.core.config import settings

router = APIRouter()


@router.post("/analyze", response_model=SchemaAnalyzeResponse)
async def analyze_schema(request: SchemaAnalyzeRequest):
    """
    Analyze SQL DDL and extract entities and relations.
    Uses AI to infer additional relationships and metadata.
    """
    try:
        # Parse DDL to extract basic entities and relations
        entities, relations = parse_ddl(request.ddl)

        if not entities:
            raise HTTPException(
                status_code=400,
                detail="DDL 파싱에 실패했습니다. 유효한 CREATE TABLE 구문을 포함해주세요."
            )

        inferred_relations = []

        # Use LLM to enhance analysis if API key is configured
        if settings.ANTHROPIC_API_KEY:
            try:
                llm_result = await analyze_schema_with_llm(request.ddl, entities, relations)

                # Update entities with LLM-generated metadata
                enhanced = {e["name"]: e for e in llm_result.get("enhancedEntities", [])}
                for entity in entities:
                    if entity["name"] in enhanced:
                        enh = enhanced[entity["name"]]
                        entity["displayName"] = enh.get("displayName")
                        entity["description"] = enh.get("description")
                        entity["type"] = enh.get("type")

                # Get inferred relations
                for inf_rel in llm_result.get("inferredRelations", []):
                    inferred_relations.append({
                        "name": f"{inf_rel['sourceEntity']}_{inf_rel['targetEntity']}_inferred",
                        "sourceEntity": inf_rel["sourceEntity"],
                        "targetEntity": inf_rel["targetEntity"],
                        "sourceAttribute": inf_rel.get("sourceAttribute"),
                        "targetAttribute": inf_rel.get("targetAttribute"),
                        "type": inf_rel.get("type", "one-to-many"),
                        "action": inf_rel.get("action"),
                        "actionDisplay": inf_rel.get("actionDisplay"),
                        "isInferred": True,
                        "confidence": inf_rel.get("confidence", 0.8)
                    })

                # Apply action verbs to existing FK-based relations
                action_map = {
                    (ra["sourceEntity"], ra["targetEntity"]): (ra.get("action"), ra.get("actionDisplay"))
                    for ra in llm_result.get("relationActions", [])
                }
                for rel in relations:
                    key = (rel.get("sourceEntity"), rel.get("targetEntity"))
                    if key in action_map:
                        rel["action"], rel["actionDisplay"] = action_map[key]

            except Exception as e:
                # LLM failed, continue without enhancement
                print(f"LLM analysis failed: {e}")

        return SchemaAnalyzeResponse(
            entities=entities,
            relations=relations,
            inferredRelations=inferred_relations
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"스키마 분석 중 오류 발생: {str(e)}")
