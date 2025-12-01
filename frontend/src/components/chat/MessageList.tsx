import React from 'react';
import ReactMarkdown from 'react-markdown';
import { ChatMessage } from '../../types';

interface MessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
}

export const MessageList: React.FC<MessageListProps> = ({ messages, isLoading }) => {
  return (
    <div className="flex-1 overflow-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900">
      {messages.length === 0 && !isLoading && (
        <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-500">
          <div className="text-6xl mb-4">💬</div>
          <p className="text-lg">자연어로 데이터를 질의해보세요</p>
          <p className="text-sm mt-2">예: "지난 달 매출 Top 5 고객은?"</p>
        </div>
      )}

      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}

      {isLoading && (
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-lg">
            🤖
          </div>
          <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:0.1s]" />
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:0.2s]" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MessageBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
  const [showSql, setShowSql] = React.useState(false);

  const isUser = message.role === 'user';

  return (
    <div className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center text-lg ${
          isUser ? 'bg-gray-200 dark:bg-gray-700' : 'bg-blue-100 dark:bg-blue-900'
        }`}
      >
        {isUser ? '👤' : '🤖'}
      </div>

      <div
        className={`flex-1 max-w-[80%] ${
          isUser ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100'
        } rounded-lg p-4`}
      >
        <div className="prose prose-sm max-w-none">
          <ReactMarkdown>{message.content}</ReactMarkdown>
        </div>

        {/* SQL Query */}
        {message.sql && (
          <div className="mt-3">
            <button
              onClick={() => setShowSql(!showSql)}
              className={`text-xs ${
                isUser ? 'text-blue-200 hover:text-white' : 'text-blue-600 hover:text-blue-800'
              }`}
            >
              {showSql ? '🔼 SQL 숨기기' : '🔍 SQL 보기'}
            </button>

            {showSql && (
              <pre
                className={`mt-2 p-3 rounded text-xs overflow-auto ${
                  isUser ? 'bg-blue-700' : 'bg-gray-800 text-gray-100'
                }`}
              >
                {message.sql}
              </pre>
            )}
          </div>
        )}

        {/* Result Data */}
        {message.resultData && message.resultData.length > 0 && (
          <div className="mt-3 overflow-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className={isUser ? 'bg-blue-700' : 'bg-gray-200 dark:bg-gray-700'}>
                  {Object.keys(message.resultData[0]).map((key) => (
                    <th
                      key={key}
                      className="px-3 py-2 text-left font-medium border-b border-gray-300 dark:border-gray-600"
                    >
                      {key}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {message.resultData.slice(0, 10).map((row, idx) => (
                  <tr
                    key={idx}
                    className={isUser ? 'bg-blue-500' : 'bg-gray-50 dark:bg-gray-700/50'}
                  >
                    {Object.values(row).map((value, vIdx) => (
                      <td key={vIdx} className="px-3 py-2 border-b border-gray-200 dark:border-gray-600 text-gray-900 dark:text-gray-100">
                        {String(value)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {message.resultData.length > 10 && (
              <p className="text-xs text-gray-500 mt-2">
                +{message.resultData.length - 10}개 더 있음
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
