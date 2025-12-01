import React, { useState } from 'react';
import { Button, Card, CardHeader } from '../common';
import { SchemaAnalyzeResponse } from '../../types';

interface AnalysisResultProps {
  result: SchemaAnalyzeResponse;
  onSaveProject: (name: string) => void;
  isLoading: boolean;
}

export const AnalysisResult: React.FC<AnalysisResultProps> = ({
  result,
  onSaveProject,
  isLoading,
}) => {
  const [projectName, setProjectName] = useState('');
  const [selectedTab, setSelectedTab] = useState<'entities' | 'relations'>('entities');

  const allRelations = [...result.relations, ...result.inferredRelations];

  const getTypeColor = (type?: string) => {
    switch (type) {
      case 'master': return 'bg-blue-100 text-blue-700';
      case 'transaction': return 'bg-green-100 text-green-700';
      case 'reference': return 'bg-yellow-100 text-yellow-700';
      case 'junction': return 'bg-purple-100 text-purple-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader
        title="분석 결과"
        subtitle={`${result.entities.length}개 엔티티, ${allRelations.length}개 관계 발견`}
      />

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setSelectedTab('entities')}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
            selectedTab === 'entities'
              ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
        >
          엔티티 ({result.entities.length})
        </button>
        <button
          onClick={() => setSelectedTab('relations')}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
            selectedTab === 'relations'
              ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
        >
          관계 ({allRelations.length})
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {selectedTab === 'entities' && (
          <div className="space-y-3">
            {result.entities.map((entity, idx) => (
              <div key={idx} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-medium text-gray-900 dark:text-white">{entity.name}</span>
                  {entity.type && (
                    <span className={`px-2 py-0.5 text-xs rounded-full ${getTypeColor(entity.type)}`}>
                      {entity.type}
                    </span>
                  )}
                </div>
                {entity.displayName && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{entity.displayName}</p>
                )}
                {entity.description && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">{entity.description}</p>
                )}
                <div className="mt-2 flex flex-wrap gap-1">
                  {entity.attributes.map((attr, attrIdx) => (
                    <span
                      key={attrIdx}
                      className={`px-2 py-0.5 text-xs rounded ${
                        attr.isPrimaryKey
                          ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300'
                          : attr.isForeignKey
                          ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300'
                          : 'bg-white dark:bg-gray-600 text-gray-600 dark:text-gray-200 border border-gray-200 dark:border-gray-500'
                      }`}
                    >
                      {attr.name}
                      {attr.isPrimaryKey && ' 🔑'}
                      {attr.isForeignKey && ' 🔗'}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedTab === 'relations' && (
          <div className="space-y-2">
            {allRelations.map((rel, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-lg ${
                  rel.isInferred ? 'bg-purple-50 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-700' : 'bg-gray-50 dark:bg-gray-700/50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900 dark:text-white">{rel.sourceEntity}</span>
                  <span className="text-gray-400">→</span>
                  <span className="font-medium text-gray-900 dark:text-white">{rel.targetEntity}</span>
                  {rel.type && (
                    <span className="px-2 py-0.5 text-xs bg-white dark:bg-gray-600 border border-gray-200 dark:border-gray-500 rounded text-gray-700 dark:text-gray-200">
                      {rel.type}
                    </span>
                  )}
                  {rel.isInferred && (
                    <span className="px-2 py-0.5 text-xs bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 rounded-full">
                      AI 추론 ({Math.round(rel.confidence * 100)}%)
                    </span>
                  )}
                </div>
                {rel.sourceAttribute && rel.targetAttribute && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {rel.sourceAttribute} → {rel.targetAttribute}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Save Project */}
      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex gap-3">
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="프로젝트 이름"
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
          />
          <Button
            onClick={() => onSaveProject(projectName)}
            disabled={!projectName.trim()}
            isLoading={isLoading}
          >
            프로젝트 저장
          </Button>
        </div>
      </div>
    </Card>
  );
};
