import api from './api';
import { Project, ProjectCreate, Ontology } from '../types';

export const projectApi = {
  list: async (): Promise<Project[]> => {
    const response = await api.get<Project[]>('/projects');
    return response.data;
  },

  get: async (id: string): Promise<Project> => {
    const response = await api.get<Project>(`/projects/${id}`);
    return response.data;
  },

  create: async (data: ProjectCreate): Promise<Project> => {
    const response = await api.post<Project>('/projects', data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/projects/${id}`);
  },

  getOntology: async (id: string): Promise<Ontology> => {
    const response = await api.get<Ontology>(`/projects/${id}/ontology`);
    return response.data;
  },

  updateEntityPosition: async (
    projectId: string,
    entityId: string,
    x: number,
    y: number
  ): Promise<void> => {
    await api.put(`/projects/${projectId}/entities/${entityId}/position`, null, {
      params: { x, y },
    });
  },
};
