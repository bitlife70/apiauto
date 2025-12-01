import React, { useCallback, useMemo, useEffect } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  BackgroundVariant,
  NodeChange,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { EntityNode } from './EntityNode';
import { Entity, Relation } from '../../types';

interface OntologyGraphProps {
  entities: Entity[];
  relations: Relation[];
  selectedEntityId: string | null;
  onSelectEntity: (id: string | null) => void;
  onNodeDragStop: (entityId: string, x: number, y: number) => void;
}

const nodeTypes = {
  entity: EntityNode,
};

export const OntologyGraph: React.FC<OntologyGraphProps> = ({
  entities,
  relations,
  selectedEntityId,
  onSelectEntity,
  onNodeDragStop,
}) => {
  // Convert entities to nodes
  const initialNodes: Node[] = useMemo(() => {
    return entities.map((entity) => ({
      id: entity.id,
      type: 'entity',
      position: { x: entity.positionX, y: entity.positionY },
      data: {
        entity,
        isSelected: entity.id === selectedEntityId,
      },
    }));
  }, [entities, selectedEntityId]);

  // Convert relations to edges
  const initialEdges: Edge[] = useMemo(() => {
    return relations.map((relation) => {
      // Use actionDisplay if available, otherwise fall back to type
      const edgeLabel = relation.actionDisplay || relation.action || relation.type?.replace('-', ':') || '';

      return {
        id: relation.id,
        source: relation.sourceEntityId,
        target: relation.targetEntityId,
        type: 'smoothstep',
        animated: relation.isInferred,
        style: {
          stroke: relation.isInferred ? '#8b5cf6' : '#3b82f6',
          strokeWidth: 2,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: relation.isInferred ? '#8b5cf6' : '#3b82f6',
        },
        label: edgeLabel,
        labelStyle: {
          fontSize: 11,
          fill: relation.isInferred ? '#7c3aed' : '#1d4ed8',
          fontWeight: 500,
        },
        labelBgStyle: {
          fill: relation.isInferred ? '#f5f3ff' : '#eff6ff',
          fillOpacity: 0.9,
        },
        labelBgPadding: [4, 6] as [number, number],
        labelBgBorderRadius: 4,
      };
    });
  }, [relations]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Update nodes when entities change
  useEffect(() => {
    setNodes(initialNodes);
  }, [initialNodes, setNodes]);

  // Update edges when relations change
  useEffect(() => {
    setEdges(initialEdges);
  }, [initialEdges, setEdges]);

  const handleNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    onSelectEntity(node.id);
  }, [onSelectEntity]);

  const handlePaneClick = useCallback(() => {
    onSelectEntity(null);
  }, [onSelectEntity]);

  const handleNodesChange = useCallback((changes: NodeChange[]) => {
    onNodesChange(changes);

    // Handle drag stop
    changes.forEach((change) => {
      if (change.type === 'position' && change.dragging === false && change.position) {
        onNodeDragStop(change.id, change.position.x, change.position.y);
      }
    });
  }, [onNodesChange, onNodeDragStop]);

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        onPaneClick={handlePaneClick}
        nodeTypes={nodeTypes}
        fitView
        attributionPosition="bottom-left"
      >
        <Controls />
        <MiniMap
          nodeStrokeColor={(n) => {
            const entity = n.data?.entity as Entity;
            switch (entity?.type) {
              case 'master': return '#3b82f6';
              case 'transaction': return '#22c55e';
              case 'reference': return '#eab308';
              case 'junction': return '#8b5cf6';
              default: return '#6b7280';
            }
          }}
          nodeColor={(n) => {
            const entity = n.data?.entity as Entity;
            switch (entity?.type) {
              case 'master': return '#dbeafe';
              case 'transaction': return '#dcfce7';
              case 'reference': return '#fef9c3';
              case 'junction': return '#f3e8ff';
              default: return '#f3f4f6';
            }
          }}
        />
        <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
      </ReactFlow>
    </div>
  );
};
