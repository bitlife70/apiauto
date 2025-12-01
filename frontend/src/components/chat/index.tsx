import React, { useRef, useEffect } from 'react';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { Button, Card } from '../common';
import { useChatStore, useProjectStore, useOntologyStore } from '../../stores';

export const ChatPage: React.FC = () => {
  const { currentProject } = useProjectStore();
  const { entities, fetchOntology } = useOntologyStore();
  const {
    messages,
    isLoading,
    suggestedFollowUps,
    sendMessage,
    clearChat,
  } = useChatStore();

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load ontology for context
  useEffect(() => {
    if (currentProject && entities.length === 0) {
      fetchOntology(currentProject.id);
    }
  }, [currentProject, entities.length, fetchOntology]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (message: string) => {
    if (!currentProject) return;

    try {
      await sendMessage(currentProject.id, message);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  if (!currentProject) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
        <div className="text-6xl mb-4">💬</div>
        <p className="text-lg">프로젝트를 선택해주세요</p>
        <p className="text-sm mt-2">Studio에서 스키마를 분석하고 프로젝트를 생성하세요</p>
      </div>
    );
  }

  return (
    <div className="h-full flex">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">자연어 데이터 질의</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {entities.length}개 엔티티 기반으로 질의합니다
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={clearChat}>
            대화 초기화
          </Button>
        </div>

        {/* Messages */}
        <MessageList messages={messages} isLoading={isLoading} />
        <div ref={messagesEndRef} />

        {/* Input */}
        <MessageInput
          onSend={handleSendMessage}
          isLoading={isLoading}
          suggestedFollowUps={suggestedFollowUps}
        />
      </div>

      {/* Sidebar: Entity Reference */}
      <div className="w-72 border-l border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-4 hidden lg:block overflow-auto">
        <Card>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">사용 가능한 엔티티</h3>
          <div className="space-y-2">
            {entities.map((entity) => (
              <div
                key={entity.id}
                className="p-2 bg-gray-50 dark:bg-gray-700/50 rounded text-sm"
              >
                <div className="font-medium text-gray-900 dark:text-white">{entity.name}</div>
                {entity.displayName && (
                  <div className="text-xs text-gray-500 dark:text-gray-400">{entity.displayName}</div>
                )}
                <div className="mt-1 flex flex-wrap gap-1">
                  {entity.attributes.slice(0, 3).map((attr, idx) => (
                    <span
                      key={idx}
                      className="px-1.5 py-0.5 text-xs bg-white dark:bg-gray-600 border border-gray-200 dark:border-gray-500 rounded text-gray-700 dark:text-gray-200"
                    >
                      {attr.name}
                    </span>
                  ))}
                  {entity.attributes.length > 3 && (
                    <span className="text-xs text-gray-400">
                      +{entity.attributes.length - 3}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export { MessageList } from './MessageList';
export { MessageInput } from './MessageInput';
