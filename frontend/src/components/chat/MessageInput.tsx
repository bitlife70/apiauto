import React, { useState, useRef, useEffect } from 'react';
import { Button } from '../common';

interface MessageInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  suggestedFollowUps: string[];
}

export const MessageInput: React.FC<MessageInputProps> = ({
  onSend,
  isLoading,
  suggestedFollowUps,
}) => {
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !isLoading) {
      onSend(message.trim());
      setMessage('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [message]);

  return (
    <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
      {/* Suggested Follow-ups */}
      {suggestedFollowUps.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {suggestedFollowUps.map((suggestion, idx) => (
            <button
              key={idx}
              onClick={() => {
                setMessage(suggestion);
                textareaRef.current?.focus();
              }}
              className="px-3 py-1.5 text-sm bg-blue-50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900 transition-colors"
            >
              💡 {suggestion}
            </button>
          ))}
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="flex gap-3">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="자연어로 데이터를 질의하세요... (예: 이번 달 매출이 가장 높은 상품은?)"
            rows={1}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent max-h-32 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
            disabled={isLoading}
          />
        </div>
        <Button
          type="submit"
          disabled={!message.trim() || isLoading}
          isLoading={isLoading}
        >
          전송
        </Button>
      </form>

      <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
        Enter로 전송, Shift+Enter로 줄바꿈
      </p>
    </div>
  );
};
