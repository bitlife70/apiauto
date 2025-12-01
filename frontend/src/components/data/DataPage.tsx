import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';

interface TableColumn {
  name: string;
  type: string;
  nullable: boolean;
  primaryKey: boolean;
}

interface TableData {
  table: string;
  data: Record<string, any>[];
  totalCount: number;
  limit: number;
  offset: number;
}

export const DataPage: React.FC = () => {
  const [tables, setTables] = useState<string[]>([]);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [tableData, setTableData] = useState<TableData | null>(null);
  const [columns, setColumns] = useState<TableColumn[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const pageSize = 20;

  // Filter state
  const [filterColumn, setFilterColumn] = useState<string>('');
  const [filterValue, setFilterValue] = useState<string>('');
  const [appliedFilter, setAppliedFilter] = useState<{ column: string; value: string } | null>(null);

  // Sort state
  const [sortBy, setSortBy] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    fetchTables();
  }, []);

  useEffect(() => {
    if (selectedTable) {
      fetchTableSchema(selectedTable);
    }
  }, [selectedTable]);

  useEffect(() => {
    if (selectedTable) {
      fetchTableData(selectedTable, page * pageSize);
    }
  }, [selectedTable, page, sortBy, sortOrder, appliedFilter]);

  const fetchTables = async () => {
    try {
      const response = await api.get('/data/tables');
      setTables(response.data.tables);
      if (response.data.tables.length > 0) {
        setSelectedTable(response.data.tables[0]);
      }
    } catch (error) {
      console.error('Failed to fetch tables:', error);
    }
  };

  const fetchTableData = async (tableName: string, offset: number) => {
    setLoading(true);
    try {
      const params: Record<string, any> = { limit: pageSize, offset };

      if (sortBy) {
        params.sort_by = sortBy;
        params.sort_order = sortOrder;
      }

      if (appliedFilter?.column && appliedFilter?.value) {
        params.filter_column = appliedFilter.column;
        params.filter_value = appliedFilter.value;
      }

      const response = await api.get(`/data/tables/${tableName}`, { params });
      setTableData(response.data);
    } catch (error) {
      console.error('Failed to fetch table data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTableSchema = async (tableName: string) => {
    try {
      const response = await api.get(`/data/tables/${tableName}/schema`);
      setColumns(response.data.columns);
      // Reset filter column when table changes
      setFilterColumn('');
      setFilterValue('');
      setAppliedFilter(null);
      setSortBy('');
      setSortOrder('asc');
    } catch (error) {
      console.error('Failed to fetch table schema:', error);
    }
  };

  const handleApplyFilter = useCallback(() => {
    if (filterColumn && filterValue) {
      setAppliedFilter({ column: filterColumn, value: filterValue });
      setPage(0);
    }
  }, [filterColumn, filterValue]);

  const handleClearFilter = useCallback(() => {
    setFilterColumn('');
    setFilterValue('');
    setAppliedFilter(null);
    setPage(0);
  }, []);

  const handleSort = useCallback((column: string) => {
    if (sortBy === column) {
      // Toggle order if same column
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
    setPage(0);
  }, [sortBy]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleApplyFilter();
    }
  };

  const totalPages = tableData ? Math.ceil(tableData.totalCount / pageSize) : 0;

  const tableDisplayNames: Record<string, string> = {
    categories: '카테고리',
    customers: '고객',
    products: '상품',
    orders: '주문',
    order_items: '주문 상세'
  };

  return (
    <div className="h-full flex bg-gray-50 dark:bg-gray-900">
      {/* Sidebar - Table List */}
      <div className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 p-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">테이블 목록</h2>
        <ul className="space-y-1">
          {tables.map((table) => (
            <li key={table}>
              <button
                onClick={() => {
                  setSelectedTable(table);
                  setPage(0);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                  selectedTable === table
                    ? 'bg-blue-50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 font-medium'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <span className="mr-2">📋</span>
                {tableDisplayNames[table] || table}
                <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">({table})</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Main Content - Data Table */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {selectedTable && (
          <>
            {/* Header */}
            <div className="p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                    {tableDisplayNames[selectedTable] || selectedTable}
                  </h1>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    테이블: {selectedTable} | 총 {tableData?.totalCount || 0}개 레코드
                    {appliedFilter && (
                      <span className="ml-2 text-blue-600 dark:text-blue-400">
                        (필터 적용됨)
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {page + 1} / {totalPages || 1} 페이지
                  </span>
                  <button
                    onClick={() => setPage(Math.max(0, page - 1))}
                    disabled={page === 0}
                    className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 rounded-lg disabled:opacity-50 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                  >
                    이전
                  </button>
                  <button
                    onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                    disabled={page >= totalPages - 1}
                    className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 rounded-lg disabled:opacity-50 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                  >
                    다음
                  </button>
                </div>
              </div>

              {/* Filter & Sort Controls */}
              <div className="flex items-center gap-4 flex-wrap">
                {/* Filter */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">🔍 필터:</span>
                  <select
                    value={filterColumn}
                    onChange={(e) => setFilterColumn(e.target.value)}
                    className="px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">컬럼 선택</option>
                    {columns.map((col) => (
                      <option key={col.name} value={col.name}>
                        {col.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={filterValue}
                    onChange={(e) => setFilterValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="검색어 입력"
                    className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 w-40"
                  />
                  <button
                    onClick={handleApplyFilter}
                    disabled={!filterColumn || !filterValue}
                    className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    적용
                  </button>
                  {appliedFilter && (
                    <button
                      onClick={handleClearFilter}
                      className="px-3 py-1.5 text-sm bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500"
                    >
                      초기화
                    </button>
                  )}
                </div>

                {/* Sort */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">↕️ 정렬:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value);
                      setPage(0);
                    }}
                    className="px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">정렬 없음</option>
                    {columns.map((col) => (
                      <option key={col.name} value={col.name}>
                        {col.name}
                      </option>
                    ))}
                  </select>
                  {sortBy && (
                    <button
                      onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                      className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                    >
                      {sortOrder === 'asc' ? '⬆️ 오름차순' : '⬇️ 내림차순'}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="flex-1 overflow-auto p-4">
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        {columns.map((col) => (
                          <th
                            key={col.name}
                            onClick={() => handleSort(col.name)}
                            className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                          >
                            <div className="flex items-center gap-1">
                              {col.name}
                              {col.primaryKey && (
                                <span className="text-yellow-500" title="Primary Key">🔑</span>
                              )}
                              {sortBy === col.name && (
                                <span className="text-blue-500">
                                  {sortOrder === 'asc' ? '⬆️' : '⬇️'}
                                </span>
                              )}
                            </div>
                            <span className="text-gray-400 dark:text-gray-500 normal-case font-normal">
                              {col.type}
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                      {tableData?.data.length === 0 ? (
                        <tr>
                          <td
                            colSpan={columns.length}
                            className="px-4 py-8 text-center text-gray-500 dark:text-gray-400"
                          >
                            {appliedFilter ? '검색 결과가 없습니다.' : '데이터가 없습니다.'}
                          </td>
                        </tr>
                      ) : (
                        tableData?.data.map((row, idx) => (
                          <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                            {columns.map((col) => (
                              <td
                                key={col.name}
                                className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100 whitespace-nowrap"
                              >
                                {row[col.name] !== null ? String(row[col.name]) : (
                                  <span className="text-gray-400 dark:text-gray-500 italic">NULL</span>
                                )}
                              </td>
                            ))}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
