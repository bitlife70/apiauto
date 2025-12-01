import { create } from 'zustand';
import { Entity, Relation, Ontology, SchemaAnalyzeResponse } from '../types';
import { projectApi, schemaApi } from '../services';

interface OntologyState {
  entities: Entity[];
  relations: Relation[];
  analysisResult: SchemaAnalyzeResponse | null;
  selectedEntityId: string | null;
  isLoading: boolean;
  error: string | null;

  analyzeSchema: (ddl: string) => Promise<SchemaAnalyzeResponse>;
  fetchOntology: (projectId: string) => Promise<void>;
  setSelectedEntity: (id: string | null) => void;
  updateEntityPosition: (projectId: string, entityId: string, x: number, y: number) => void;
  clearAnalysis: () => void;
}

export const useOntologyStore = create<OntologyState>((set, get) => ({
  entities: [],
  relations: [],
  analysisResult: null,
  selectedEntityId: null,
  isLoading: false,
  error: null,

  analyzeSchema: async (ddl: string) => {
    set({ isLoading: true, error: null });
    try {
      const result = await schemaApi.analyze({ ddl, format: 'sql' });
      set({ analysisResult: result, isLoading: false });
      return result;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  fetchOntology: async (projectId: string) => {
    set({ isLoading: true, error: null });
    try {
      const ontology = await projectApi.getOntology(projectId);
      set({
        entities: ontology.entities,
        relations: ontology.relations,
        isLoading: false,
      });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  setSelectedEntity: (id) => {
    set({ selectedEntityId: id });
  },

  updateEntityPosition: (projectId, entityId, x, y) => {
    // Update local state immediately for smooth UX
    set((state) => ({
      entities: state.entities.map((e) =>
        e.id === entityId ? { ...e, positionX: x, positionY: y } : e
      ),
    }));

    // Sync to server (fire and forget)
    projectApi.updateEntityPosition(projectId, entityId, x, y).catch(console.error);
  },

  clearAnalysis: () => {
    set({ analysisResult: null, entities: [], relations: [] });
  },
}));
