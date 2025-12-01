import React from 'react';
import { Entity, Relation } from '../../types';
import { Card } from '../common';

interface EntityDetailProps {
  entity: Entity;
  relations: Relation[];
  entities: Entity[];
}

export const EntityDetail: React.FC<EntityDetailProps> = ({ entity, relations, entities }) => {
  const entityMap = new Map(entities.map(e => [e.id, e]));

  // Get related relations
  const outgoingRelations = relations.filter(r => r.sourceEntityId === entity.id);
  const incomingRelations = relations.filter(r => r.targetEntityId === entity.id);

  const getTypeLabel = (type?: string) => {
    switch (type) {
      case 'master': return { label: '마스터', color: 'bg-blue-100 text-blue-700' };
      case 'transaction': return { label: '트랜잭션', color: 'bg-green-100 text-green-700' };
      case 'reference': return { label: '참조', color: 'bg-yellow-100 text-yellow-700' };
      case 'junction': return { label: '연결', color: 'bg-purple-100 text-purple-700' };
      default: return { label: '일반', color: 'bg-gray-100 text-gray-700' };
    }
  };

  const typeInfo = getTypeLabel(entity.type);

  return (
    <Card className="h-full overflow-auto">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">{entity.name}</h3>
          <span className={`px-2 py-0.5 text-xs rounded-full ${typeInfo.color}`}>
            {typeInfo.label}
          </span>
        </div>
        {entity.displayName && (
          <p className="text-sm text-gray-600 dark:text-gray-400">{entity.displayName}</p>
        )}
        {entity.description && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{entity.description}</p>
        )}
      </div>

      {/* Attributes */}
      <div className="mb-4">
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">속성</h4>
        <div className="space-y-1">
          {entity.attributes.map((attr, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between py-1.5 px-2 bg-gray-50 dark:bg-gray-700/50 rounded text-sm"
            >
              <div className="flex items-center gap-2">
                {attr.isPrimaryKey && <span title="Primary Key">🔑</span>}
                {attr.isForeignKey && <span title="Foreign Key">🔗</span>}
                <span className="font-medium text-gray-900 dark:text-gray-100">{attr.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-500 dark:text-gray-400 text-xs">{attr.dataType}</span>
                {!attr.isNullable && (
                  <span className="text-red-500 dark:text-red-400 text-xs">NOT NULL</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Relations */}
      {(outgoingRelations.length > 0 || incomingRelations.length > 0) && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">관계</h4>

          {outgoingRelations.length > 0 && (
            <div className="mb-3">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">나가는 관계</p>
              {outgoingRelations.map((rel, idx) => {
                const target = entityMap.get(rel.targetEntityId);
                const actionLabel = rel.actionDisplay || rel.action || rel.type;
                return (
                  <div
                    key={idx}
                    className={`py-1.5 px-2 rounded text-sm mb-1 ${
                      rel.isInferred ? 'bg-purple-50 dark:bg-purple-900/30' : 'bg-gray-50 dark:bg-gray-700/50'
                    }`}
                  >
                    <span className="text-gray-900 dark:text-gray-100">{entity.name}</span>
                    <span className="text-blue-500 dark:text-blue-400 mx-2 font-medium">{actionLabel || '→'}</span>
                    <span className="text-gray-900 dark:text-gray-100">{target?.name || '?'}</span>
                    {rel.isInferred && (
                      <span className="ml-2 text-xs text-purple-600 dark:text-purple-400">AI 추론</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {incomingRelations.length > 0 && (
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">들어오는 관계</p>
              {incomingRelations.map((rel, idx) => {
                const source = entityMap.get(rel.sourceEntityId);
                const actionLabel = rel.actionDisplay || rel.action || rel.type;
                return (
                  <div
                    key={idx}
                    className={`py-1.5 px-2 rounded text-sm mb-1 ${
                      rel.isInferred ? 'bg-purple-50 dark:bg-purple-900/30' : 'bg-gray-50 dark:bg-gray-700/50'
                    }`}
                  >
                    <span className="text-gray-900 dark:text-gray-100">{source?.name || '?'}</span>
                    <span className="text-blue-500 dark:text-blue-400 mx-2 font-medium">{actionLabel || '→'}</span>
                    <span className="text-gray-900 dark:text-gray-100">{entity.name}</span>
                    {rel.isInferred && (
                      <span className="ml-2 text-xs text-purple-600 dark:text-purple-400">AI 추론</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </Card>
  );
};
