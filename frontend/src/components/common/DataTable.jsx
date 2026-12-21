import React, { useMemo, useState } from 'react';
import { ArrowUpDown } from 'lucide-react';
import SearchBar from './SearchBar';
import Pagination from './Pagination';
import EmptyState from './EmptyState';
import { TableSkeleton } from './SkeletonLoader';

export default function DataTable({
  columns = [],
  data = [],
  loading = false,
  searchable = true,
  searchPlaceholder = 'Search records...',
  pageSize = 8,
  filterOptions = [],
  filterKey = 'status',
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or filters.',
}) {
  const [search, setSearch] = useState('');
  const [filterValue, setFilterValue] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);

  const filteredData = useMemo(() => {
    let rows = Array.isArray(data) ? [...data] : [];

    if (filterOptions.length > 0 && filterValue !== 'all') {
      rows = rows.filter((row) => String(row[filterKey]).toLowerCase() === String(filterValue).toLowerCase());
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      rows = rows.filter((row) =>
        columns.some((col) => {
          const val = col.accessor ? row[col.accessor] : '';
          return String(val ?? '').toLowerCase().includes(q);
        })
      );
    }

    if (sortConfig.key) {
      rows.sort((a, b) => {
        const va = a[sortConfig.key] ?? '';
        const vb = b[sortConfig.key] ?? '';
        if (va < vb) return sortConfig.direction === 'asc' ? -1 : 1;
        if (va > vb) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return rows;
  }, [data, search, filterValue, filterKey, filterOptions.length, sortConfig, columns]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = filteredData.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (key) => {
    if (!key) return;
    setSortConfig((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' }
    );
  };

  if (loading) return <TableSkeleton rows={5} cols={Math.max(4, columns.length)} />;

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
      {(searchable || filterOptions.length > 0) && (
        <div className="p-4 border-b border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {searchable && (
            <SearchBar
              value={search}
              onChange={(val) => {
                setSearch(val);
                setCurrentPage(1);
              }}
              placeholder={searchPlaceholder}
              className="w-full sm:w-72"
            />
          )}
          {filterOptions.length > 0 && (
            <select
              value={filterValue}
              onChange={(e) => {
                setFilterValue(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm bg-white text-zinc-700 focus:outline-none focus:ring-2 focus:ring-orange-500/30"
            >
              <option value="all">All</option>
              {filterOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {paginatedRows.length === 0 ? (
        <div className="p-6">
          <EmptyState title={emptyTitle} description={emptyDescription} />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200">
                {columns.map((col, idx) => (
                  <th
                    key={col.header || idx}
                    className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-zinc-500 whitespace-nowrap"
                  >
                    {col.sortable && col.accessor ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.accessor)}
                        className="inline-flex items-center gap-1 hover:text-zinc-900 cursor-pointer"
                      >
                        {col.header}
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-sm">
              {paginatedRows.map((row, rIdx) => (
                <tr key={row.id ?? rIdx} className="hover:bg-orange-50/30 transition-colors">
                  {columns.map((col, cIdx) => (
                    <td key={col.header || cIdx} className="px-4 py-3.5 text-zinc-700 whitespace-nowrap">
                      {col.render ? col.render(row) : row[col.accessor] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="px-4 pb-4">
        <Pagination currentPage={safePage} totalPages={totalPages} onPageChange={setCurrentPage} />
      </div>
    </div>
  );
}
