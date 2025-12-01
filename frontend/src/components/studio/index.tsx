import React from 'react';
import { useNavigate } from 'react-router-dom';
import { SchemaUploader } from './SchemaUploader';
import { AnalysisResult } from './AnalysisResult';
import { Loading } from '../common';
import { useOntologyStore, useProjectStore } from '../../stores';

export const StudioPage: React.FC = () => {
  const navigate = useNavigate();
  const { analysisResult, analyzeSchema, isLoading: isAnalyzing } = useOntologyStore();
  const { createProject, isLoading: isSaving } = useProjectStore();

  const handleAnalyze = async (ddl: string) => {
    try {
      await analyzeSchema(ddl);
    } catch (error) {
      alert(`분석 실패: ${(error as Error).message}`);
    }
  };

  const handleSaveProject = async (name: string) => {
    if (!analysisResult) return;

    try {
      // Combine relations
      const allRelations = [
        ...analysisResult.relations,
        ...analysisResult.inferredRelations
      ];

      await createProject({
        name,
        ontology: {
          entities: analysisResult.entities,
          relations: allRelations,
        },
      });

      alert('프로젝트가 저장되었습니다!');
      navigate('/graph');
    } catch (error) {
      alert(`저장 실패: ${(error as Error).message}`);
    }
  };

  return (
    <div className="h-full p-6">
      <div className="h-full grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Schema Uploader */}
        <SchemaUploader onAnalyze={handleAnalyze} isLoading={isAnalyzing} />

        {/* Right: Analysis Result */}
        {isAnalyzing ? (
          <div className="flex items-center justify-center bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <Loading size="lg" text="스키마 분석 중..." />
          </div>
        ) : analysisResult ? (
          <AnalysisResult
            result={analysisResult}
            onSaveProject={handleSaveProject}
            isLoading={isSaving}
          />
        ) : (
          <div className="flex flex-col items-center justify-center bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-500">
            <div className="text-6xl mb-4">📊</div>
            <p className="text-lg">DDL을 분석하면 결과가 여기에 표시됩니다</p>
          </div>
        )}
      </div>
    </div>
  );
};

export { SchemaUploader } from './SchemaUploader';
export { AnalysisResult } from './AnalysisResult';
