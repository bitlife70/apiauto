import api from './api';
import { ChatQueryRequest, ChatQueryResponse, ChatHistory } from '../types';

export const chatApi = {
  query: async (request: ChatQueryRequest): Promise<ChatQueryResponse> => {
    const response = await api.post<ChatQueryResponse>('/chat/query', request);
    return response.data;
  },

  getHistory: async (sessionId: string): Promise<ChatHistory> => {
    const response = await api.get<ChatHistory>(`/chat/sessions/${sessionId}/history`);
    return response.data;
  },
};
