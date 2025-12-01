import { create } from 'zustand';
import { ChatMessage, ChatQueryResponse } from '../types';
import { chatApi } from '../services';

interface ChatState {
  messages: ChatMessage[];
  sessionId: string | null;
  isLoading: boolean;
  error: string | null;
  suggestedFollowUps: string[];

  sendMessage: (projectId: string, message: string) => Promise<ChatQueryResponse>;
  loadHistory: (sessionId: string) => Promise<void>;
  clearChat: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  sessionId: null,
  isLoading: false,
  error: null,
  suggestedFollowUps: [],

  sendMessage: async (projectId: string, message: string) => {
    const { sessionId, messages } = get();

    // Add user message immediately
    const userMessage: ChatMessage = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: message,
      createdAt: new Date().toISOString(),
    };
    set({ messages: [...messages, userMessage], isLoading: true, error: null });

    try {
      const response = await chatApi.query({
        projectId,
        message,
        sessionId: sessionId || undefined,
      });

      // Add assistant message
      const assistantMessage: ChatMessage = {
        id: `resp-${Date.now()}`,
        role: 'assistant',
        content: response.answer,
        sql: response.sql,
        resultData: response.data,
        createdAt: new Date().toISOString(),
      };

      set((state) => ({
        messages: [...state.messages, assistantMessage],
        sessionId: response.sessionId,
        suggestedFollowUps: response.suggestedFollowUps,
        isLoading: false,
      }));

      return response;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  loadHistory: async (sessionId: string) => {
    set({ isLoading: true, error: null });
    try {
      const history = await chatApi.getHistory(sessionId);
      set({
        messages: history.messages,
        sessionId: history.sessionId,
        isLoading: false,
      });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  clearChat: () => {
    set({ messages: [], sessionId: null, suggestedFollowUps: [] });
  },
}));
