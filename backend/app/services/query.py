"""Query service for natural language to SQL conversion and execution."""

from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.ontology import Project, ChatSession, ChatMessage
from app.services.ontology import OntologyService
from app.services.sample_db import execute_query, create_sample_database
from app.core.llm import natural_language_to_sql


class QueryService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.ontology_service = OntologyService(db)

    async def process_query(
        self,
        project_id: str,
        message: str,
        session_id: Optional[str] = None
    ) -> dict:
        """Process a natural language query and return results."""

        # Get or create chat session
        if session_id:
            result = await self.db.execute(
                select(ChatSession).where(ChatSession.id == session_id)
            )
            session = result.scalar_one_or_none()
        else:
            session = None

        if not session:
            session = ChatSession(project_id=project_id)
            self.db.add(session)
            await self.db.flush()

        # Save user message
        user_message = ChatMessage(
            session_id=session.id,
            role="user",
            content=message
        )
        self.db.add(user_message)

        # Get ontology for context
        ontology = await self.ontology_service.get_ontology(project_id)

        # Convert to SQL using LLM
        data = None
        try:
            llm_result = await natural_language_to_sql(message, ontology)

            sql = llm_result.get("sql")
            related_entities = llm_result.get("relatedEntities", [])
            suggested_follow_ups = llm_result.get("suggestedFollowUps", [])

            # Execute SQL on sample database
            if sql:
                # Ensure sample database exists
                create_sample_database()

                query_result = execute_query(sql)

                if query_result["success"]:
                    data = query_result["data"]
                    row_count = query_result["rowCount"]
                    answer = llm_result.get("explanation", "")
                    if data:
                        answer += f"\n\n총 {row_count}개의 결과가 조회되었습니다."
                    else:
                        answer += "\n\n조회된 결과가 없습니다."
                else:
                    answer = f"쿼리 실행 중 오류가 발생했습니다: {query_result['error']}"
                    data = None
            else:
                answer = llm_result.get("explanation", "SQL을 생성할 수 없습니다.")

        except Exception as e:
            answer = f"쿼리 처리 중 오류가 발생했습니다: {str(e)}"
            sql = None
            related_entities = []
            suggested_follow_ups = []
            data = None

        # Save assistant message
        assistant_message = ChatMessage(
            session_id=session.id,
            role="assistant",
            content=answer,
            sql=sql,
            result_data=data
        )
        self.db.add(assistant_message)

        await self.db.commit()

        return {
            "sessionId": session.id,
            "answer": answer,
            "sql": sql,
            "data": data,
            "relatedEntities": related_entities,
            "suggestedFollowUps": suggested_follow_ups
        }

    async def get_chat_history(self, session_id: str) -> dict:
        """Get chat history for a session."""
        result = await self.db.execute(
            select(ChatMessage)
            .where(ChatMessage.session_id == session_id)
            .order_by(ChatMessage.created_at)
        )
        messages = list(result.scalars().all())

        return {
            "sessionId": session_id,
            "messages": [
                {
                    "id": m.id,
                    "role": m.role,
                    "content": m.content,
                    "sql": m.sql,
                    "resultData": m.result_data,
                    "createdAt": m.created_at
                }
                for m in messages
            ]
        }
