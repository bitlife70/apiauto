import api from './api';
import { SchemaAnalyzeRequest, SchemaAnalyzeResponse } from '../types';

export const schemaApi = {
  analyze: async (request: SchemaAnalyzeRequest): Promise<SchemaAnalyzeResponse> => {
    const response = await api.post<SchemaAnalyzeResponse>('/schema/analyze', request);
    return response.data;
  },
};
