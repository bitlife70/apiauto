export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sql?: string;
  resultData?: any[];
  createdAt: string;
}

export interface ChatQueryRequest {
  projectId: string;
  message: string;
  sessionId?: string;
}

export interface ChatQueryResponse {
  sessionId: string;
  answer: string;
  sql?: string;
  data?: any[];
  relatedEntities: string[];
  suggestedFollowUps: string[];
}

export interface ChatHistory {
  sessionId: string;
  messages: ChatMessage[];
}
