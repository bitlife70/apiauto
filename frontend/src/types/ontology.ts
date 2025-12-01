export interface Attribute {
  name: string;
  displayName?: string;
  dataType?: string;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  isNullable: boolean;
  description?: string;
}

export interface Entity {
  id: string;
  name: string;
  displayName?: string;
  description?: string;
  type?: 'master' | 'transaction' | 'reference' | 'junction';
  attributes: Attribute[];
  positionX: number;
  positionY: number;
}

export interface Relation {
  id: string;
  name?: string;
  sourceEntityId: string;
  targetEntityId: string;
  sourceEntity?: string;
  targetEntity?: string;
  sourceAttribute?: string;
  targetAttribute?: string;
  type?: 'one-to-one' | 'one-to-many' | 'many-to-many';
  action?: string;  // action verb in English (e.g., "places", "contains")
  actionDisplay?: string;  // action verb in display language (e.g., "주문한다")
  isInferred: boolean;
  confidence: number;
}

export interface Ontology {
  entities: Entity[];
  relations: Relation[];
}

export interface SchemaAnalyzeRequest {
  ddl: string;
  format: 'sql' | 'json';
}

export interface SchemaAnalyzeResponse {
  entities: Omit<Entity, 'id' | 'positionX' | 'positionY'>[];
  relations: Omit<Relation, 'id' | 'sourceEntityId' | 'targetEntityId'>[];
  inferredRelations: Omit<Relation, 'id' | 'sourceEntityId' | 'targetEntityId'>[];
}
