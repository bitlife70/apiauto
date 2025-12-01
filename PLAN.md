# AutoAPI 개발 실행 계획

**AI 자율 개발 계획서**
**Version:** 1.0
**Created:** 2025-12-01

---

## 실행 원칙

```
1. AI는 각 단계를 순차적으로 자동 실행
2. 사용자 입력 필요시 [USER_ACTION] 태그로 명확히 표시
3. 각 단계 완료 후 체크박스 업데이트
4. 오류 발생시 자동 복구 시도 후 불가능하면 사용자에게 보고
```

---

## Phase 0: 환경 설정

### Step 0.1: 프로젝트 초기화
- [ ] 디렉토리 구조 생성
- [ ] Git 초기화

```bash
# AI 자동 실행
mkdir -p frontend backend
git init
```

### Step 0.2: Backend 환경 설정
- [ ] Python 가상환경 생성
- [ ] requirements.txt 생성
- [ ] FastAPI 기본 구조 설정

```
[USER_ACTION] 필요시:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
만약 Python이 설치되어 있지 않다면:
1. https://www.python.org/downloads/ 에서 Python 3.11+ 설치
2. 설치 시 "Add Python to PATH" 체크 필수
3. 설치 완료 후 터미널 재시작

확인 명령어: python --version
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### Step 0.3: Frontend 환경 설정
- [ ] Node.js 확인
- [ ] Vite + React + TypeScript 프로젝트 생성
- [ ] 필수 패키지 설치

```
[USER_ACTION] 필요시:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
만약 Node.js가 설치되어 있지 않다면:
1. https://nodejs.org/ 에서 LTS 버전 설치
2. 설치 완료 후 터미널 재시작

확인 명령어: node --version && npm --version
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### Step 0.4: API 키 설정
- [ ] .env 파일 생성

```
[USER_ACTION] 필수:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Claude API 키가 필요합니다.

1. https://console.anthropic.com/ 접속
2. API Keys 메뉴에서 새 키 생성
3. 아래 명령어로 키 입력 (AI가 .env 파일 생성 후):

   터미널에서 다음 실행:
   echo ANTHROPIC_API_KEY=your-api-key-here >> backend/.env

   또는 backend/.env 파일을 열어 직접 입력:
   ANTHROPIC_API_KEY=sk-ant-xxxxx

완료되면 "API 키 설정 완료" 라고 입력해주세요.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## Phase 1: Backend 핵심 개발

### Step 1.1: FastAPI 기본 구조
- [ ] main.py 생성
- [ ] 라우터 구조 설정
- [ ] CORS 설정
- [ ] 기본 헬스체크 API

**자동 생성 파일:**
```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── api/
│   │   ├── __init__.py
│   │   └── routes/
│   │       ├── __init__.py
│   │       ├── health.py
│   │       ├── schema.py
│   │       ├── project.py
│   │       └── chat.py
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   └── llm.py
│   ├── models/
│   │   ├── __init__.py
│   │   └── ontology.py
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── schema.py
│   │   └── chat.py
│   ├── services/
│   │   ├── __init__.py
│   │   ├── parser.py
│   │   ├── ontology.py
│   │   └── query.py
│   └── db/
│       ├── __init__.py
│       └── database.py
├── requirements.txt
├── .env
└── .env.example
```

### Step 1.2: SQL 파서 서비스
- [ ] sqlglot 기반 DDL 파싱
- [ ] Entity 추출 로직
- [ ] Attribute 추출 로직
- [ ] FK 기반 Relation 추출

### Step 1.3: LLM 서비스
- [ ] Claude API 클라이언트
- [ ] 스키마 분석 프롬프트
- [ ] 관계 추론 프롬프트
- [ ] 자연어→SQL 프롬프트

### Step 1.4: 온톨로지 서비스
- [ ] Entity/Relation 모델
- [ ] SQLite 저장소
- [ ] CRUD 작업

### Step 1.5: Chat 서비스
- [ ] 자연어 질의 처리
- [ ] SQL 생성 및 검증
- [ ] 세션 관리

### Step 1.6: API 라우트 구현
- [ ] POST /api/v1/schema/analyze
- [ ] POST /api/v1/projects
- [ ] GET /api/v1/projects/{id}
- [ ] GET /api/v1/projects/{id}/ontology
- [ ] POST /api/v1/chat/query

---

## Phase 2: Frontend 핵심 개발

### Step 2.1: 프로젝트 구조 설정
- [ ] Vite 설정
- [ ] TypeScript 설정
- [ ] Tailwind CSS 설정
- [ ] 기본 레이아웃

**자동 생성 파일:**
```
frontend/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── Layout.tsx
│   │   ├── studio/
│   │   │   ├── SchemaUploader.tsx
│   │   │   ├── AnalysisResult.tsx
│   │   │   └── index.tsx
│   │   ├── graph/
│   │   │   ├── OntologyGraph.tsx
│   │   │   ├── EntityNode.tsx
│   │   │   ├── RelationEdge.tsx
│   │   │   └── index.tsx
│   │   ├── chat/
│   │   │   ├── ChatContainer.tsx
│   │   │   ├── MessageList.tsx
│   │   │   ├── MessageInput.tsx
│   │   │   ├── ResultTable.tsx
│   │   │   └── index.tsx
│   │   └── common/
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Loading.tsx
│   │       └── Modal.tsx
│   ├── hooks/
│   │   ├── useProject.ts
│   │   ├── useChat.ts
│   │   └── useOntology.ts
│   ├── services/
│   │   ├── api.ts
│   │   ├── schemaApi.ts
│   │   ├── projectApi.ts
│   │   └── chatApi.ts
│   ├── stores/
│   │   ├── projectStore.ts
│   │   ├── ontologyStore.ts
│   │   └── chatStore.ts
│   ├── types/
│   │   ├── ontology.ts
│   │   ├── project.ts
│   │   └── chat.ts
│   ├── utils/
│   │   └── helpers.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── index.html
```

### Step 2.2: 공통 컴포넌트
- [ ] Button, Card, Loading, Modal
- [ ] Layout 컴포넌트
- [ ] 네비게이션

### Step 2.3: API 서비스 레이어
- [ ] Axios 설정
- [ ] TanStack Query 설정
- [ ] API 클라이언트 구현

### Step 2.4: Zustand 스토어
- [ ] Project Store
- [ ] Ontology Store
- [ ] Chat Store

### Step 2.5: Studio 페이지
- [ ] DDL 텍스트 입력
- [ ] 파일 업로드 (드래그 앤 드롭)
- [ ] 분석 결과 표시
- [ ] 분석 실행 버튼

### Step 2.6: Graph 페이지 (React Flow)
- [ ] React Flow 캔버스
- [ ] 커스텀 노드 (Entity)
- [ ] 커스텀 엣지 (Relation)
- [ ] 줌/팬 컨트롤
- [ ] 노드 선택 시 상세 패널
- [ ] 미니맵

### Step 2.7: Chat 페이지
- [ ] 메시지 목록
- [ ] 입력창
- [ ] 결과 테이블 렌더링
- [ ] SQL 표시 토글
- [ ] 로딩 상태

### Step 2.8: 라우팅 설정
- [ ] React Router 설정
- [ ] /studio, /graph, /chat 라우트

---

## Phase 3: 통합 및 테스트

### Step 3.1: Frontend-Backend 연동
- [ ] API 연동 테스트
- [ ] CORS 확인
- [ ] 에러 핸들링

### Step 3.2: E2E 플로우 테스트
- [ ] DDL 업로드 → 분석 → 저장
- [ ] 온톨로지 그래프 표시
- [ ] 자연어 질의 테스트

### Step 3.3: Docker 설정
- [ ] Backend Dockerfile
- [ ] Frontend Dockerfile
- [ ] docker-compose.yml

```
[USER_ACTION] 필요시:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Docker를 사용하려면:
1. https://www.docker.com/products/docker-desktop/ 에서 Docker Desktop 설치
2. 설치 후 Docker Desktop 실행

확인 명령어: docker --version
(Docker 없이도 개발 서버로 실행 가능)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## Phase 4: 샘플 데이터 및 데모

### Step 4.1: 샘플 DDL 생성
- [ ] E-commerce 스키마 예제
- [ ] 테스트용 DDL 파일

### Step 4.2: 데모 시나리오
- [ ] 샘플 자연어 질의 목록
- [ ] 예상 결과 문서화

---

## 실행 체크리스트

### 현재 진행 상태

```
[Phase 0] 환경 설정
├── [ ] Step 0.1: 프로젝트 초기화
├── [ ] Step 0.2: Backend 환경
├── [ ] Step 0.3: Frontend 환경
└── [ ] Step 0.4: API 키 설정

[Phase 1] Backend 개발
├── [ ] Step 1.1: FastAPI 구조
├── [ ] Step 1.2: SQL 파서
├── [ ] Step 1.3: LLM 서비스
├── [ ] Step 1.4: 온톨로지 서비스
├── [ ] Step 1.5: Chat 서비스
└── [ ] Step 1.6: API 라우트

[Phase 2] Frontend 개발
├── [ ] Step 2.1: 프로젝트 구조
├── [ ] Step 2.2: 공통 컴포넌트
├── [ ] Step 2.3: API 서비스
├── [ ] Step 2.4: Zustand 스토어
├── [ ] Step 2.5: Studio 페이지
├── [ ] Step 2.6: Graph 페이지
├── [ ] Step 2.7: Chat 페이지
└── [ ] Step 2.8: 라우팅

[Phase 3] 통합
├── [ ] Step 3.1: 연동 테스트
├── [ ] Step 3.2: E2E 테스트
└── [ ] Step 3.3: Docker

[Phase 4] 데모
├── [ ] Step 4.1: 샘플 데이터
└── [ ] Step 4.2: 데모 시나리오
```

---

## 사용자 액션 요약

개발 전체 과정에서 사용자가 해야 할 작업:

| 시점 | 필수 여부 | 액션 |
|------|----------|------|
| Phase 0 시작 전 | 필수 | Python 설치 확인 |
| Phase 0 시작 전 | 필수 | Node.js 설치 확인 |
| Step 0.4 | **필수** | Claude API 키 입력 |
| Phase 3 | 선택 | Docker 설치 (선택사항) |
| 각 Phase 완료 시 | 선택 | 테스트 및 피드백 |

---

## 실행 명령어

### 개발 서버 시작 (Phase 3 완료 후)

**Backend:**
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

**접속 URL:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

---

## AI 자동 실행 시작점

```
다음 메시지로 개발 시작:
"Phase 0부터 시작해줘" 또는 "개발 시작"

특정 Phase부터 시작:
"Phase 1부터 시작해줘"

특정 Step만 실행:
"Step 1.3만 실행해줘"
```

---

## 오류 대응 프로토콜

### 자동 복구 시도
1. 패키지 설치 실패 → 재시도 3회
2. 포트 충돌 → 대체 포트 사용
3. 파일 권한 오류 → 권한 변경 시도

### 사용자 개입 필요
```
[ERROR_REPORT]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
오류 유형: {error_type}
발생 위치: {step}
오류 메시지: {message}

해결 방법:
1. {solution_1}
2. {solution_2}

완료 후 "계속 진행" 입력
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

*"개발 시작" 이라고 입력하시면 Phase 0부터 자동으로 진행합니다.*
