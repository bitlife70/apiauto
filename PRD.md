# AutoAPI - AI 기반 데이터베이스 온톨로지 자동 구축 및 자연어 질의 플랫폼

## Product Requirements Document (PRD)

**Version:** 1.0
**Last Updated:** 2025-12-01
**Status:** MVP Planning

---

## 1. 제품 개요

### 1.1 비전
데이터베이스 스키마를 업로드하면 AI가 자동으로 엔티티 간 관계를 분석하여 온톨로지를 구축하고, 사용자가 자연어로 데이터를 질의할 수 있는 통합 플랫폼

### 1.2 핵심 가치
- **자동화**: DB 스키마 분석부터 API 생성까지 AI 자동화
- **시각화**: 팔란티어 스타일의 직관적인 노드 관계도
- **접근성**: 비개발자도 자연어로 데이터 조회 가능

### 1.3 타겟 사용자
- 데이터 분석가
- 비즈니스 인텔리전스 담당자
- 백엔드 개발자
- 데이터 엔지니어

---

## 2. 핵심 기능

### 2.1 Studio (온톨로지 구축 도구)

#### 2.1.1 스키마 업로드 및 분석
```
입력 형식:
- SQL DDL 파일 (.sql)
- JSON 스키마 정의
- CSV 샘플 데이터 + 헤더
- 데이터베이스 직접 연결 (MVP 이후)
```

#### 2.1.2 AI 기반 온톨로지 생성
- 테이블 → Entity 자동 매핑
- Foreign Key → Relation 자동 추론
- 컬럼명 분석을 통한 숨겨진 관계 탐지
- Entity 속성 및 타입 자동 분류

#### 2.1.3 관계도 시각화 (Palantir Style)
```
시각화 요소:
- 노드: Entity (테이블)
- 엣지: Relation (FK, 추론된 관계)
- 노드 크기: 레코드 수 또는 중요도
- 색상 코딩: Entity 유형별 분류
- 인터랙션: 드래그, 줌, 클러스터링
```

#### 2.1.4 API 자동 생성
- 각 Entity별 CRUD API 자동 생성
- Relation 기반 Join Query API 생성
- GraphQL 스키마 자동 생성

### 2.2 Chat Interface (자연어 질의)

#### 2.2.1 자연어 → SQL 변환
```
예시:
User: "지난 달 매출이 가장 높은 고객 5명은?"
System:
  1. 의도 파악 → 고객, 매출, 기간 필터, 정렬, 제한
  2. 온톨로지 매핑 → customers, orders, order_items
  3. SQL 생성 → SELECT ... JOIN ... WHERE ... ORDER BY ... LIMIT 5
  4. 실행 및 결과 반환
```

#### 2.2.2 컨텍스트 유지
- 대화 히스토리 기반 후속 질문 처리
- "그 중에서 서울 지역만" 같은 추가 필터링

#### 2.2.3 결과 시각화
- 테이블 형태 기본 출력
- 차트 자동 추천 (막대, 라인, 파이)
- 관련 Entity 하이라이트

---

## 3. 시스템 아키텍처

### 3.1 전체 구조

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (React)                         │
├─────────────────────┬─────────────────────┬─────────────────────┤
│   Studio View       │   Graph View        │   Chat View         │
│   (Schema Upload)   │   (Ontology Viz)    │   (NL Query)        │
└─────────────────────┴─────────────────────┴─────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     API Gateway (FastAPI)                       │
├─────────────────────┬─────────────────────┬─────────────────────┤
│   Schema Parser     │   Query Engine      │   Code Generator    │
└─────────────────────┴─────────────────────┴─────────────────────┘
                              │
          ┌───────────────────┼───────────────────┐
          ▼                   ▼                   ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│   LLM Service   │ │  Graph Database │ │  Target Database│
│   (Claude API)  │ │  (Neo4j/SQLite) │ │  (User's DB)    │
└─────────────────┘ └─────────────────┘ └─────────────────┘
```

### 3.2 데이터 흐름

```
1. 스키마 업로드
   DDL File → Parser → AST → LLM Analysis → Ontology Model

2. 온톨로지 저장
   Ontology Model → Graph DB (Nodes + Edges)

3. 자연어 질의
   User Query → LLM (with Ontology Context) → SQL → Execute → Results

4. API 생성
   Ontology Model → Code Generator → REST/GraphQL Endpoints
```

---

## 4. 기술 스택 (MVP)

### 4.1 Frontend

| 영역 | 기술 | 선정 이유 |
|------|------|----------|
| Framework | **React 18 + TypeScript** | 생태계, 타입 안정성 |
| Build | **Vite** | 빠른 HMR, 최신 번들링 |
| State | **Zustand** | 경량, 간단한 API |
| Styling | **Tailwind CSS** | 빠른 UI 개발 |
| Graph Viz | **React Flow** | 노드 기반 인터랙티브 그래프 |
| Graph Viz (Alt) | **D3.js + Force Layout** | 커스텀 시각화 필요시 |
| Charts | **Recharts** | React 친화적 차트 |
| HTTP | **TanStack Query + Axios** | 캐싱, 상태 관리 |
| Markdown | **react-markdown** | 챗 응답 렌더링 |

### 4.2 Backend

| 영역 | 기술 | 선정 이유 |
|------|------|----------|
| Framework | **FastAPI (Python)** | 빠른 개발, 자동 문서화 |
| SQL Parser | **sqlglot** | 다양한 SQL 방언 지원 |
| ORM | **SQLAlchemy** | 동적 쿼리 생성 |
| Validation | **Pydantic** | 스키마 검증 |
| Task Queue | **Celery + Redis** (MVP 이후) | 비동기 처리 |

### 4.3 AI/LLM

| 영역 | 기술 | 선정 이유 |
|------|------|----------|
| Primary LLM | **Claude API (Anthropic)** | 긴 컨텍스트, 코드 생성 우수 |
| Fallback | **OpenAI GPT-4** | 대안 |
| Embedding | **OpenAI Embeddings** | 시맨틱 검색 |
| Vector Store | **ChromaDB** (MVP) | 경량, 로컬 실행 |

### 4.4 Database

| 영역 | 기술 | 선정 이유 |
|------|------|----------|
| Ontology Store | **SQLite + JSON** (MVP) | 심플, 파일 기반 |
| Ontology Store | **Neo4j** (확장시) | 네이티브 그래프 DB |
| Metadata | **SQLite** | 프로젝트, 설정 저장 |
| Session | **Redis** (MVP 이후) | 대화 세션 관리 |

### 4.5 DevOps (MVP)

| 영역 | 기술 |
|------|------|
| Containerization | Docker + Docker Compose |
| API Docs | Swagger UI (FastAPI 내장) |

---

## 5. 데이터 모델

### 5.1 온톨로지 스키마

```typescript
// Entity (노드)
interface Entity {
  id: string;
  name: string;              // 테이블명
  displayName: string;       // 표시명 (AI 생성)
  description: string;       // 설명 (AI 생성)
  type: 'master' | 'transaction' | 'reference' | 'junction';
  attributes: Attribute[];
  position?: { x: number; y: number };  // 시각화 위치
}

// Attribute (컬럼)
interface Attribute {
  id: string;
  name: string;
  displayName: string;
  dataType: string;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  isNullable: boolean;
  description: string;
}

// Relation (엣지)
interface Relation {
  id: string;
  name: string;
  sourceEntityId: string;
  targetEntityId: string;
  sourceAttribute: string;
  targetAttribute: string;
  type: 'one-to-one' | 'one-to-many' | 'many-to-many';
  isInferred: boolean;       // AI 추론 여부
  confidence: number;        // 추론 신뢰도 (0-1)
}

// Project
interface Project {
  id: string;
  name: string;
  description: string;
  ontology: {
    entities: Entity[];
    relations: Relation[];
  };
  dbConnection?: DatabaseConnection;
  generatedApis: GeneratedApi[];
  createdAt: Date;
  updatedAt: Date;
}
```

### 5.2 Generated API 스키마

```typescript
interface GeneratedApi {
  id: string;
  entityId: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  description: string;
  sqlTemplate: string;
  parameters: ApiParameter[];
  responseSchema: object;
}
```

---

## 6. API 설계

### 6.1 Studio APIs

```yaml
# 스키마 분석
POST /api/v1/schema/analyze
  Request: { ddl: string, format: 'sql' | 'json' }
  Response: { entities: Entity[], relations: Relation[] }

# 온톨로지 저장
POST /api/v1/projects
  Request: { name: string, ontology: Ontology }
  Response: { projectId: string }

# 온톨로지 조회
GET /api/v1/projects/{projectId}/ontology
  Response: { entities: Entity[], relations: Relation[] }

# 관계 수동 추가/수정
PUT /api/v1/projects/{projectId}/relations/{relationId}
  Request: Relation
  Response: { success: boolean }

# API 코드 생성
POST /api/v1/projects/{projectId}/generate-api
  Request: { targetEntities: string[], language: 'python' | 'typescript' }
  Response: { code: string, endpoints: GeneratedApi[] }
```

### 6.2 Chat APIs

```yaml
# 자연어 질의
POST /api/v1/chat/query
  Request: {
    projectId: string,
    message: string,
    sessionId?: string,
    executeQuery: boolean  # 실제 DB 실행 여부
  }
  Response: {
    answer: string,
    sql: string,
    data?: any[],
    visualization?: VisualizationHint,
    relatedEntities: string[]
  }

# 대화 히스토리
GET /api/v1/chat/sessions/{sessionId}/history
  Response: { messages: ChatMessage[] }
```

### 6.3 동적 생성 APIs

```yaml
# Entity CRUD (자동 생성)
GET    /api/v1/data/{projectId}/{entityName}
GET    /api/v1/data/{projectId}/{entityName}/{id}
POST   /api/v1/data/{projectId}/{entityName}
PUT    /api/v1/data/{projectId}/{entityName}/{id}
DELETE /api/v1/data/{projectId}/{entityName}/{id}

# 관계 조회
GET /api/v1/data/{projectId}/{entityName}/{id}/{relationName}
```

---

## 7. UI/UX 설계

### 7.1 메인 레이아웃

```
┌────────────────────────────────────────────────────────────────┐
│  Logo   [Projects ▼]   [Studio]   [Graph]   [Chat]      [User]│
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                                                          │  │
│  │                    Main Content Area                     │  │
│  │                                                          │  │
│  │                                                          │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

### 7.2 Studio View

```
┌─────────────────────────────────────────────────────────────────┐
│  Studio - 스키마 분석 및 온톨로지 구축                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────┐  ┌──────────────────────────────┐  │
│  │  Schema Input           │  │  Analysis Result             │  │
│  │  ─────────────────────  │  │  ──────────────────────────  │  │
│  │  [Upload DDL File]      │  │                              │  │
│  │                         │  │  Entities Found: 12          │  │
│  │  ┌───────────────────┐  │  │  Relations: 18               │  │
│  │  │ DROP TABLE IF ... │  │  │  Inferred Relations: 3       │  │
│  │  │ CREATE TABLE ...  │  │  │                              │  │
│  │  │ ...               │  │  │  ┌────────────────────────┐  │  │
│  │  └───────────────────┘  │  │  │ customers (Master)     │  │  │
│  │                         │  │  │ orders (Transaction)   │  │  │
│  │  [Analyze Schema]       │  │  │ products (Master)      │  │  │
│  │                         │  │  │ ...                    │  │  │
│  └─────────────────────────┘  │  └────────────────────────┘  │  │
│                               │                              │  │
│                               │  [View Graph] [Generate API] │  │
│                               └──────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### 7.3 Graph View (Palantir Style)

```
┌─────────────────────────────────────────────────────────────────┐
│  Graph View                    [Zoom +] [Zoom -] [Fit] [Export]│
├────────────┬────────────────────────────────────────────────────┤
│  Filters   │                                                    │
│  ────────  │         ┌─────────┐                                │
│  □ Master  │         │customers│──────┐                         │
│  □ Trans   │         └─────────┘      │                         │
│  □ Ref     │              │           │                         │
│            │              │ 1:N       │ 1:N                      │
│  Search    │              ▼           ▼                         │
│  [_______] │         ┌─────────┐  ┌─────────┐                   │
│            │         │ orders  │──│order_   │                   │
│  Entities  │         └─────────┘  │ items   │                   │
│  ────────  │              │       └─────────┘                   │
│  ◉ customers│              │ N:1       │                         │
│  ◉ orders  │              ▼           │ N:1                      │
│  ◉ products│         ┌─────────┐      │                         │
│  ◯ ...     │         │shipping │      │                         │
│            │         └─────────┘      ▼                         │
│            │                     ┌─────────┐                    │
│            │                     │products │                    │
│            │                     └─────────┘                    │
├────────────┴────────────────────────────────────────────────────┤
│  Selected: orders                                               │
│  Columns: id, customer_id, order_date, total_amount, status    │
│  Relations: customers (N:1), order_items (1:N), shipping (1:1) │
└─────────────────────────────────────────────────────────────────┘
```

### 7.4 Chat View

```
┌─────────────────────────────────────────────────────────────────┐
│  Chat - 자연어로 데이터 질의                   [Clear] [Export] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ 🤖 안녕하세요! 온톨로지가 로드되었습니다.                    │  │
│  │    12개 엔티티와 18개 관계가 준비되어 있습니다.              │  │
│  │    무엇을 도와드릴까요?                                    │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ 👤 지난 달 매출 Top 5 고객을 알려줘                         │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ 🤖 지난 달 매출 상위 5명의 고객입니다:                       │  │
│  │                                                           │  │
│  │  | 순위 | 고객명    | 총 매출      |                       │  │
│  │  |------|----------|-------------|                       │  │
│  │  | 1    | 김철수    | ₩12,500,000 |                       │  │
│  │  | 2    | 이영희    | ₩9,800,000  |                       │  │
│  │  | ...  | ...      | ...         |                       │  │
│  │                                                           │  │
│  │  📊 [차트 보기]  🔍 [SQL 보기]  📥 [CSV 다운로드]           │  │
│  │                                                           │  │
│  │  💡 관련 질문: "이 고객들의 주문 상세는?",                   │  │
│  │              "같은 기간 제품별 매출은?"                     │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│  [__메시지를 입력하세요..._________________________] [Send ➤]   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 8. MVP 범위

### 8.1 Phase 1: Core (2-3주)

#### 필수 기능
- [ ] SQL DDL 파싱 및 Entity 추출
- [ ] Claude API 연동 - 관계 추론
- [ ] 기본 그래프 시각화 (React Flow)
- [ ] 온톨로지 저장/로드 (SQLite + JSON)
- [ ] 기본 Chat UI 및 자연어 질의

#### 기술 작업
- [ ] 프로젝트 scaffolding (Vite + React + FastAPI)
- [ ] Docker Compose 설정
- [ ] 기본 API 구조 설계

### 8.2 Phase 2: Enhancement (2주)

#### 기능 확장
- [ ] 관계 수동 편집 (드래그 앤 드롭)
- [ ] API 코드 자동 생성
- [ ] 대화 컨텍스트 유지
- [ ] 결과 차트 시각화

### 8.3 Phase 3: Polish (1-2주)

#### 완성도
- [ ] 다중 프로젝트 관리
- [ ] 내보내기 (PNG, JSON, SQL)
- [ ] 에러 핸들링 강화
- [ ] 사용자 가이드

### 8.4 MVP 제외 항목 (향후 로드맵)
- 실시간 DB 연결 (직접 쿼리 실행)
- 사용자 인증/권한
- 팀 협업 기능
- GraphQL 지원
- 다국어 DDL 지원

---

## 9. 프로젝트 구조

```
autoapi/
├── frontend/                    # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── studio/         # Schema upload, analysis
│   │   │   ├── graph/          # Ontology visualization
│   │   │   ├── chat/           # Chat interface
│   │   │   └── common/         # Shared components
│   │   ├── hooks/
│   │   ├── services/           # API clients
│   │   ├── stores/             # Zustand stores
│   │   ├── types/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                     # FastAPI Backend
│   ├── app/
│   │   ├── api/
│   │   │   ├── routes/
│   │   │   │   ├── schema.py   # Schema analysis
│   │   │   │   ├── project.py  # Project CRUD
│   │   │   │   ├── chat.py     # NL query
│   │   │   │   └── codegen.py  # API generation
│   │   │   └── deps.py
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   └── llm.py          # Claude API wrapper
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   │   ├── parser.py       # SQL parser
│   │   │   ├── ontology.py     # Ontology builder
│   │   │   ├── query.py        # NL to SQL
│   │   │   └── codegen.py      # Code generator
│   │   └── db/
│   │       └── database.py
│   ├── requirements.txt
│   └── main.py
│
├── docker-compose.yml
├── PRD.md
└── README.md
```

---

## 10. 성공 지표

### 10.1 기능적 지표
- 스키마 분석 정확도: > 90% Entity/Relation 추출
- 자연어 질의 성공률: > 80% 유효한 SQL 생성
- API 생성 정확도: 생성된 코드 즉시 실행 가능

### 10.2 사용성 지표
- 스키마 업로드 → 온톨로지 생성: < 30초
- 자연어 질의 응답 시간: < 5초
- 그래프 렌더링: < 2초 (100 노드 기준)

---

## 11. 리스크 및 대응

| 리스크 | 영향도 | 대응 방안 |
|--------|--------|----------|
| LLM 비용 증가 | 중 | 프롬프트 최적화, 캐싱 |
| 복잡한 SQL 생성 실패 | 상 | Fallback 템플릿, 사용자 피드백 학습 |
| 대규모 스키마 성능 | 중 | 청크 분할 처리, 점진적 로딩 |
| 다양한 DB 방언 | 중 | sqlglot 활용, 주요 DB 우선 지원 |

---

## 12. 참고 자료

### 12.1 유사 제품
- **Palantir Foundry**: 엔터프라이즈 데이터 통합 및 분석
- **Metabase**: 오픈소스 BI 도구
- **Retool**: 내부 도구 빌더
- **Hasura**: GraphQL 자동 생성

### 12.2 기술 문서
- [React Flow Documentation](https://reactflow.dev/)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Claude API Documentation](https://docs.anthropic.com/)
- [sqlglot Documentation](https://sqlglot.com/)

---

## Appendix A: 샘플 프롬프트

### A.1 스키마 분석 프롬프트

```
당신은 데이터베이스 스키마를 분석하는 전문가입니다.

다음 SQL DDL을 분석하여 JSON 형식으로 엔티티와 관계를 추출하세요:

[DDL 내용]

출력 형식:
{
  "entities": [
    {
      "name": "테이블명",
      "displayName": "한글 표시명",
      "type": "master|transaction|reference|junction",
      "description": "테이블 설명"
    }
  ],
  "relations": [
    {
      "source": "소스 테이블",
      "target": "타겟 테이블",
      "type": "one-to-many",
      "isInferred": false
    }
  ],
  "inferredRelations": [
    {
      "source": "소스 테이블",
      "target": "타겟 테이블",
      "reason": "추론 근거",
      "confidence": 0.85
    }
  ]
}
```

### A.2 자연어 → SQL 프롬프트

```
당신은 자연어를 SQL로 변환하는 전문가입니다.

온톨로지:
[Entity 및 Relation JSON]

사용자 질문: "{user_query}"

다음 형식으로 응답하세요:
{
  "interpretation": "질문 해석",
  "sql": "생성된 SQL",
  "relatedEntities": ["관련 엔티티"],
  "explanation": "SQL 설명"
}
```

---

*Document End*
