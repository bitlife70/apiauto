# AutoAPI

AI 기반 데이터베이스 온톨로지 자동 구축 및 자연어 질의 플랫폼

## 주요 기능

- **Studio**: SQL DDL 업로드 → AI가 엔티티/관계 자동 분석
- **Graph**: 팔란티어 스타일의 인터랙티브 노드 관계도
- **Chat**: 자연어로 데이터 질의 → SQL 자동 생성

## 빠른 시작

### 1. 필수 조건

- Python 3.11+
- Node.js 20+
- Claude API Key ([https://console.anthropic.com](https://console.anthropic.com))

### 2. API 키 설정

```bash
# backend/.env 파일에 API 키 입력
echo "ANTHROPIC_API_KEY=sk-ant-api03-xxxxx" > backend/.env
```

### 3. Backend 실행

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# Mac/Linux
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 4. Frontend 실행

```bash
cd frontend
npm install
npm run dev
```

### 5. 접속

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## 사용 방법

### Step 1: Studio에서 스키마 분석

1. Studio 탭으로 이동
2. SQL DDL 입력 (또는 "샘플 DDL" 버튼 클릭)
3. "스키마 분석" 클릭
4. 분석 결과 확인 후 프로젝트 이름 입력
5. "프로젝트 저장" 클릭

### Step 2: Graph에서 관계도 확인

1. Graph 탭으로 이동
2. 노드 드래그로 위치 조정
3. 노드 클릭으로 상세 정보 확인

### Step 3: Chat에서 자연어 질의

1. Chat 탭으로 이동
2. 자연어로 질문 입력
   - 예: "이번 달 매출이 가장 높은 고객은?"
   - 예: "카테고리별 상품 수는?"
3. AI가 SQL을 생성하고 결과를 표시

## 기술 스택

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Graph Viz | React Flow |
| State | Zustand |
| Backend | FastAPI, Python |
| SQL Parser | sqlglot |
| LLM | Claude API (Anthropic) |
| Database | SQLite |

## 프로젝트 구조

```
autoapi/
├── frontend/           # React Frontend
│   ├── src/
│   │   ├── components/ # UI 컴포넌트
│   │   ├── stores/     # Zustand 스토어
│   │   ├── services/   # API 클라이언트
│   │   └── types/      # TypeScript 타입
│   └── ...
├── backend/            # FastAPI Backend
│   ├── app/
│   │   ├── api/        # API 라우트
│   │   ├── services/   # 비즈니스 로직
│   │   ├── models/     # DB 모델
│   │   └── core/       # 설정, LLM
│   └── ...
├── samples/            # 샘플 DDL 파일
└── docker-compose.yml  # Docker 설정
```

## Docker로 실행

```bash
# .env 파일에 API 키 설정
echo "ANTHROPIC_API_KEY=sk-ant-api03-xxxxx" > .env

# 컨테이너 실행
docker-compose up --build
```

## API 엔드포인트

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/schema/analyze` | DDL 분석 |
| POST | `/api/v1/projects` | 프로젝트 생성 |
| GET | `/api/v1/projects/{id}/ontology` | 온톨로지 조회 |
| POST | `/api/v1/chat/query` | 자연어 질의 |

## 라이선스

MIT License
