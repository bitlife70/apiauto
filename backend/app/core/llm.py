import json
from anthropic import Anthropic
from app.core.config import settings

client = Anthropic(api_key=settings.ANTHROPIC_API_KEY)


async def analyze_schema_with_llm(ddl: str, entities: list, relations: list) -> dict:
    """Use Claude to analyze schema and infer additional relationships."""

    prompt = f"""당신은 데이터베이스 스키마를 분석하는 전문가입니다.

다음 SQL DDL과 이미 추출된 엔티티/관계 정보를 분석하여:
1. 각 테이블의 한글 표시명과 설명을 생성하세요
2. 테이블 유형을 분류하세요 (master: 마스터 데이터, transaction: 트랜잭션, reference: 참조 테이블, junction: 다대다 연결 테이블)
3. FK로 명시되지 않았지만 컬럼명 패턴으로 추론 가능한 관계를 찾아주세요
4. 각 관계에 대해 소스 엔티티가 타겟 엔티티에 대해 수행하는 액션 동사를 생성하세요
   - 예: customers -> orders 관계라면 "places" (주문한다)
   - 예: orders -> order_items 관계라면 "contains" (포함한다)
   - 예: products -> categories 관계라면 "belongs_to" (속한다)

=== DDL ===
{ddl}

=== 추출된 엔티티 ===
{json.dumps(entities, ensure_ascii=False, indent=2)}

=== 추출된 관계 (FK 기반) ===
{json.dumps(relations, ensure_ascii=False, indent=2)}

다음 JSON 형식으로만 응답하세요:
{{
  "enhancedEntities": [
    {{
      "name": "테이블명",
      "displayName": "한글 표시명",
      "type": "master|transaction|reference|junction",
      "description": "테이블 설명 (1-2문장)"
    }}
  ],
  "inferredRelations": [
    {{
      "sourceEntity": "소스 테이블",
      "targetEntity": "타겟 테이블",
      "sourceAttribute": "소스 컬럼",
      "targetAttribute": "타겟 컬럼",
      "type": "one-to-one|one-to-many|many-to-many",
      "action": "영문 액션 동사 (예: places, contains, belongs_to)",
      "actionDisplay": "한글 액션 표시 (예: 주문한다, 포함한다, 속한다)",
      "reason": "추론 근거",
      "confidence": 0.0~1.0
    }}
  ],
  "relationActions": [
    {{
      "sourceEntity": "소스 테이블",
      "targetEntity": "타겟 테이블",
      "action": "영문 액션 동사",
      "actionDisplay": "한글 액션 표시"
    }}
  ]
}}"""

    response = client.messages.create(
        model=settings.LLM_MODEL,
        max_tokens=settings.LLM_MAX_TOKENS,
        messages=[{"role": "user", "content": prompt}]
    )

    # Extract JSON from response
    content = response.content[0].text

    # Try to parse JSON (handle markdown code blocks)
    if "```json" in content:
        content = content.split("```json")[1].split("```")[0]
    elif "```" in content:
        content = content.split("```")[1].split("```")[0]

    return json.loads(content.strip())


async def natural_language_to_sql(query: str, ontology: dict) -> dict:
    """Convert natural language query to SQL using ontology context."""

    # Build action-based relationship description for better context
    action_context = []
    for rel in ontology.get("relations", []):
        source = rel.get("sourceEntity", "?")
        target = rel.get("targetEntity", "?")
        action = rel.get("actionDisplay") or rel.get("action") or "relates to"
        action_context.append(f"- {source} {action} {target} (via {rel.get('sourceAttribute', '?')} -> {rel.get('targetAttribute', '?')})")

    action_context_str = "\n".join(action_context) if action_context else "관계 정보 없음"

    prompt = f"""당신은 자연어를 SQL로 변환하는 전문가입니다.

=== 엔티티(테이블) 정보 ===
{json.dumps(ontology.get("entities", []), ensure_ascii=False, indent=2)}

=== 엔티티 간 액션 기반 관계 ===
{action_context_str}

=== 전체 관계 상세 ===
{json.dumps(ontology.get("relations", []), ensure_ascii=False, indent=2)}

=== 사용자 질문 ===
{query}

다음 JSON 형식으로만 응답하세요:
{{
  "interpretation": "질문 해석 (한글)",
  "sql": "생성된 SQL 쿼리",
  "relatedEntities": ["관련 엔티티 목록"],
  "explanation": "SQL 설명 (한글, 어떤 액션/관계를 사용했는지 포함)",
  "suggestedFollowUps": ["추천 후속 질문 1", "추천 후속 질문 2"]
}}

주의사항:
- SQL은 SQLite 문법을 사용하세요
- 테이블명과 컬럼명은 온톨로지에 있는 것만 사용하세요
- 날짜 관련 질문은 적절한 날짜 함수를 사용하세요
- 액션 기반 관계를 활용하여 적절한 JOIN을 수행하세요
- 예: "고객이 주문한 상품" -> customers가 orders를 "주문한다"는 관계와 orders가 order_items를 "포함한다"는 관계 사용"""

    response = client.messages.create(
        model=settings.LLM_MODEL,
        max_tokens=settings.LLM_MAX_TOKENS,
        messages=[{"role": "user", "content": prompt}]
    )

    content = response.content[0].text

    if "```json" in content:
        content = content.split("```json")[1].split("```")[0]
    elif "```" in content:
        content = content.split("```")[1].split("```")[0]

    return json.loads(content.strip())
