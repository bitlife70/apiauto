import { Ontology } from './ontology';

export interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectCreate {
  name: string;
  description?: string;
  ontology: {
    entities: any[];
    relations: any[];
  };
  originalDdl?: string;
}
