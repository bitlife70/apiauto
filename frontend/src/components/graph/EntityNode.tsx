import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Entity } from '../../types';

interface EntityNodeData {
  entity: Entity;
  isSelected: boolean;
}

interface EntityNodeProps {
  data: EntityNodeData;
  selected?: boolean;
}

export const EntityNode: React.FC<EntityNodeProps> = memo(({ data, selected }) => {
  const { entity, isSelected } = data;

  const getTypeColor = (type?: string) => {
    switch (type) {
      case 'master': return 'border-blue-400 bg-blue-50';
      case 'transaction': return 'border-green-400 bg-green-50';
      case 'reference': return 'border-yellow-400 bg-yellow-50';
      case 'junction': return 'border-purple-400 bg-purple-50';
      default: return 'border-gray-300 bg-white';
    }
  };

  const getTypeLabel = (type?: string) => {
    switch (type) {
      case 'master': return '마스터';
      case 'transaction': return '트랜잭션';
      case 'reference': return '참조';
      case 'junction': return '연결';
      default: return '';
    }
  };

  const pkAttributes = entity.attributes.filter(a => a.isPrimaryKey);
  const fkAttributes = entity.attributes.filter(a => a.isForeignKey);
  const regularAttributes = entity.attributes.filter(a => !a.isPrimaryKey && !a.isForeignKey);

  return (
    <div
      className={`rounded-lg border-2 shadow-lg min-w-[200px] ${getTypeColor(entity.type)} ${
        selected || isSelected ? 'ring-2 ring-blue-500' : ''
      }`}
    >
      {/* Header */}
      <div className="px-3 py-2 border-b border-gray-200 bg-white bg-opacity-50 rounded-t-lg">
        <div className="flex items-center justify-between">
          <span className="font-bold text-gray-900">{entity.name}</span>
          {entity.type && (
            <span className="text-xs px-2 py-0.5 bg-white rounded-full text-gray-600">
              {getTypeLabel(entity.type)}
            </span>
          )}
        </div>
        {entity.displayName && (
          <p className="text-xs text-gray-500 mt-0.5">{entity.displayName}</p>
        )}
      </div>

      {/* Attributes */}
      <div className="px-3 py-2 text-xs space-y-1 max-h-[200px] overflow-y-auto">
        {/* Primary Keys */}
        {pkAttributes.map((attr, idx) => (
          <div key={idx} className="flex items-center gap-1.5 text-amber-700">
            <span>🔑</span>
            <span className="font-medium">{attr.name}</span>
            <span className="text-gray-400 text-[10px]">{attr.dataType}</span>
          </div>
        ))}

        {/* Foreign Keys */}
        {fkAttributes.map((attr, idx) => (
          <div key={idx} className="flex items-center gap-1.5 text-blue-700">
            <span>🔗</span>
            <span>{attr.name}</span>
            <span className="text-gray-400 text-[10px]">{attr.dataType}</span>
          </div>
        ))}

        {/* Regular Attributes */}
        {regularAttributes.slice(0, 5).map((attr, idx) => (
          <div key={idx} className="flex items-center gap-1.5 text-gray-600">
            <span className="w-4">•</span>
            <span>{attr.name}</span>
            <span className="text-gray-400 text-[10px]">{attr.dataType}</span>
          </div>
        ))}

        {regularAttributes.length > 5 && (
          <div className="text-gray-400 text-center pt-1">
            +{regularAttributes.length - 5} more...
          </div>
        )}
      </div>

      {/* Handles for connections */}
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-blue-500 !w-3 !h-3 !border-2 !border-white"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="!bg-blue-500 !w-3 !h-3 !border-2 !border-white"
      />
    </div>
  );
});

EntityNode.displayName = 'EntityNode';
