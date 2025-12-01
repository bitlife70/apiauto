import React, { useState, useCallback } from 'react';
import { Button, Card, CardHeader } from '../common';

interface SchemaUploaderProps {
  onAnalyze: (ddl: string) => void;
  isLoading: boolean;
}

const SAMPLE_DDL = `-- E-commerce Database Schema
CREATE TABLE customers (
    id INTEGER PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
    id INTEGER PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock_quantity INTEGER DEFAULT 0,
    category_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
    id INTEGER PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    parent_id INTEGER,
    FOREIGN KEY (parent_id) REFERENCES categories(id)
);

CREATE TABLE orders (
    id INTEGER PRIMARY KEY,
    customer_id INTEGER NOT NULL,
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_amount DECIMAL(10, 2),
    status VARCHAR(20) DEFAULT 'pending',
    FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE order_items (
    id INTEGER PRIMARY KEY,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);`;

export const SchemaUploader: React.FC<SchemaUploaderProps> = ({ onAnalyze, isLoading }) => {
  const [ddl, setDdl] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const handleFileUpload = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setDdl(content);
    };
    reader.readAsText(file);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && (file.name.endsWith('.sql') || file.type === 'text/plain')) {
      handleFileUpload(file);
    }
  }, [handleFileUpload]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader
        title="스키마 입력"
        subtitle="SQL DDL을 입력하거나 파일을 업로드하세요"
        action={
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDdl(SAMPLE_DDL)}
          >
            샘플 DDL
          </Button>
        }
      />

      {/* Drop zone / Text area */}
      <div
        className={`flex-1 relative border-2 border-dashed rounded-lg transition-colors ${
          isDragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-600'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <textarea
          value={ddl}
          onChange={(e) => setDdl(e.target.value)}
          placeholder="CREATE TABLE customers (
    id INTEGER PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    ...
);"
          className="absolute inset-0 w-full h-full p-4 font-mono text-sm bg-transparent resize-none focus:outline-none text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
        />

        {!ddl && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <div className="text-4xl mb-2">📄</div>
            <p className="text-gray-500 dark:text-gray-400 text-sm">SQL 파일을 드래그하거나</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">직접 입력하세요</p>
          </div>
        )}
      </div>

      {/* File upload button */}
      <div className="mt-4 flex items-center gap-3">
        <label className="flex-1">
          <input
            type="file"
            accept=".sql,.txt"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileUpload(file);
            }}
          />
          <div className="w-full py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-lg text-center text-sm text-gray-600 dark:text-gray-300 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            파일 선택
          </div>
        </label>

        <Button
          onClick={() => onAnalyze(ddl)}
          disabled={!ddl.trim()}
          isLoading={isLoading}
          className="flex-1"
        >
          스키마 분석
        </Button>
      </div>
    </Card>
  );
};
