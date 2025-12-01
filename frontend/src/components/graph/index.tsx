import React, { useEffect } from 'react';
import { OntologyGraph } from './OntologyGraph';
import { EntityDetail } from './EntityDetail';
import { Loading } from '../common';
import { useOntologyStore, useProjectStore } from '../../stores';

export const GraphPage: React.FC = () => {
  const { currentProject } = useProjectStore();
  const {
    entities,
    relations,
    selectedEntityId,
    isLoading,
    fetchOntology,
    setSelectedEntity,
    updateEntityPosition,
  } = useOntologyStore();

  useEffect(() => {
    if (currentProject) {
      fetchOntology(currentProject.id);
    }
  }, [currentProject, fetchOntology]);

  const selectedEntity = entities.find(e => e.id === selectedEntityId);

  if (!currentProject) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-400">
        <div className="text-6xl mb-4">🔗</div>
        <p className="text-lg">프로젝트를 선택해주세요</p>
        <p className="text-sm mt-2">Studio에서 스키마를 분석하고 프로젝트를 생성하세요</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loading size="lg" text="온톨로지 로딩 중..." />
      </div>
    );
  }

  if (entities.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-400">
        <div className="text-6xl mb-4">📊</div>
        <p className="text-lg">온톨로지가 비어있습니다</p>
      </div>
    );
  }

  return (
    <div className="h-full flex">
      {/* Graph */}
      <div className="flex-1">
        <OntologyGraph
          entities={entities}
          relations={relations}
          selectedEntityId={selectedEntityId}
          onSelectEntity={setSelectedEntity}
          onNodeDragStop={(entityId, x, y) => {
            if (currentProject) {
              updateEntityPosition(currentProject.id, entityId, x, y);
            }
          }}
        />
      </div>

      {/* Detail Panel */}
      {selectedEntity && (
        <div className="w-80 border-l border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-4">
          <EntityDetail
            entity={selectedEntity}
            relations={relations}
            entities={entities}
          />
        </div>
      )}
    </div>
  );
};

export { OntologyGraph } from './OntologyGraph';
export { EntityNode } from './EntityNode';
export { EntityDetail } from './EntityDetail';
