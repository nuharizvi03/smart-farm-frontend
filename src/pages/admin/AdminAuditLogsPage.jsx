import React, { useCallback, useEffect, useState } from 'react';
import {
  Search,
  RefreshCw,
  Eye,
  CalendarDays,
  FileText,
  Filter,
  ChevronLeft,
  ChevronRight,
  X,
  LoaderCircle,
  AlertCircle,
  User,
  Clock,
} from 'lucide-react';
import api from '../../services/api';

const formatDate = (date) => {
  if (!date) return 'N/A';

  return new Date(date).toLocaleString('en-LK', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatAction = (action) => {
  if (!action) return 'Unknown';

  return action
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getActionColor = (action = '') => {
  if (action.includes('DELETE')) {
    return 'bg-red-100 text-red-700';
  }

  if (action.includes('CREATE')) {
    return 'bg-green-100 text-green-700';
  }

  if (action.includes('UPDATE')) {
    return 'bg-blue-100 text-blue-700';
  }

  if (action.includes('ACTIVATE')) {
    return 'bg-emerald-100 text-emerald-700';
  }

  if (action.includes('DEACTIVATE')) {
    return 'bg-orange-100 text-orange-700';
  }

  return 'bg-gray-100 text-gray-700';
};

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [actionTypes, setActionTypes] = useState([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
    from: null,
    to: null,
  });

  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    action_type: '',
    date_from: '',
    date_to: '',
  });

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedLog, setSelectedLog] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/admin/audit-logs', {
        params: {
          ...filters,
          page,
          per_page: 10,
        },
      });

      const result = response.data;

      setLogs(result.data || []);
      setPagination(result.pagination || {
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: 0,
        from: null,
        to: null,
      });

      setActionTypes(result.filters?.action_types || []);
    } catch (err) {
      console.error('Failed to load audit logs:', err);

      setError(
        err.response?.data?.message ||
        'Failed to load audit logs. Please try again.'
      );

      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleApplyFilters = (e) => {
    e.preventDefault();

    setFilters({
      ...filters,
      search: searchInput.trim(),
    });

    setPage(1);
  };

  const handleClearFilters = () => {
    setSearchInput('');

    setFilters({
      search: '',
      action_type: '',
      date_from: '',
      date_to: '',
    });

    setPage(1);
  };

  const handleFilterChange = (field, value) => {
    setFilters((previous) => ({
      ...previous,
      [field]: value,
    }));

    setPage(1);
  };

  const handleViewDetails = async (logId) => {
    try {
      setDetailLoading(true);
      setSelectedLog(null);

      const response = await api.get(`/admin/audit-logs/${logId}`);

      setSelectedLog(response.data.data);
    } catch (err) {
      console.error('Failed to load audit log details:', err);

      setError(
        err.response?.data?.message ||
        'Unable to load audit log details.'
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetails = () => {
    setSelectedLog(null);
  };

  const goToPage = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.last_page) {
      setPage(newPage);
    }
  };

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Audit Logs
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor and review administrative activities across the system.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchLogs}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Summary Card */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Total Audit Logs
              </p>
              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                {pagination.total}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <FileText size={25} />
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            Recorded system activities
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Available Action Types
              </p>
              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                {actionTypes.length}
              </h2>
            </div>

            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <Filter size={25} />
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            Different recorded activity types
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Filter size={18} className="text-gray-600" />
          <h2 className="font-semibold text-gray-900">
            Search and Filters
          </h2>
        </div>

        <form onSubmit={handleApplyFilters}>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

            {/* Search */}
            <div className="lg:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Search Audit Logs
              </label>

              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by action, description, user name or email..."
                  className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Action Type */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Action Type
              </label>

              <select
                value={filters.action_type}
                onChange={(e) =>
                  handleFilterChange('action_type', e.target.value)
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              >
                <option value="">All Action Types</option>

                {actionTypes.map((action) => (
                  <option key={action} value={action}>
                    {formatAction(action)}
                  </option>
                ))}
              </select>
            </div>

            {/* Date From */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Date From
              </label>

              <input
                type="date"
                value={filters.date_from}
                onChange={(e) =>
                  handleFilterChange('date_from', e.target.value)
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              />
            </div>

            {/* Date To */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Date To
              </label>

              <input
                type="date"
                value={filters.date_to}
                min={filters.date_from || undefined}
                onChange={(e) =>
                  handleFilterChange('date_to', e.target.value)
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              />
            </div>

            {/* Buttons */}
            <div className="flex flex-wrap items-end gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                <Search size={16} />
                Apply Filters
              </button>

              <button
                type="button"
                onClick={handleClearFilters}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Clear
              </button>
            </div>

          </div>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <div className="flex-1">{error}</div>
          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Audit Logs Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

        <div className="flex flex-col gap-1 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-semibold text-gray-900">
            Activity History
          </h2>

          <p className="text-sm text-gray-500">
            Showing {pagination.from ?? 0}–{pagination.to ?? 0} of {pagination.total} records
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <LoaderCircle size={30} className="animate-spin text-blue-600" />
            <p className="text-sm text-gray-500">Loading audit logs...</p>
          </div>
        ) : logs.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <FileText size={40} className="mb-3 text-gray-300" />
            <h3 className="font-semibold text-gray-800">
              No audit logs found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              No records match your search or selected filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                      ID
                    </th>
                    <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                      User
                    </th>
                    <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Action
                    </th>
                    <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Description
                    </th>
                    <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Date & Time
                    </th>
                    <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 text-right">
                      Details
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50">
                      <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-gray-700">
                        #{log.id}
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-gray-900">
                          {log.user?.full_name || 'Deleted / Unknown User'}
                        </p>
                        <p className="mt-0.5 text-xs text-gray-500">
                          {log.user?.email || 'User information unavailable'}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${getActionColor(log.action_type)}`}>
                          {formatAction(log.action_type)}
                        </span>
                      </td>

                      <td className="max-w-xs px-5 py-4 text-sm text-gray-600">
                        <p className="line-clamp-2">
                          {log.description || 'No description provided'}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                        {formatDate(log.created_at)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleViewDetails(log.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100"
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-500">
                Page {pagination.current_page} of {pagination.last_page}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => goToPage(page - 1)}
                  disabled={page <= 1 || loading}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() => goToPage(page + 1)}
                  disabled={page >= pagination.last_page || loading}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Details Modal */}
      {(selectedLog || detailLoading) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={closeDetails}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Audit Log Details
                </h2>
                <p className="text-sm text-gray-500">
                  Detailed information about this activity
                </p>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            {detailLoading ? (
              <div className="flex min-h-48 items-center justify-center">
                <LoaderCircle size={30} className="animate-spin text-blue-600" />
              </div>
            ) : selectedLog && (
              <div className="space-y-5 p-6">

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-gray-500">
                    Audit Log #{selectedLog.id}
                  </span>

                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getActionColor(selectedLog.action_type)}`}>
                    {formatAction(selectedLog.action_type)}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-lg bg-gray-50 p-4">
                    <div className="mb-2 flex items-center gap-2 text-gray-500">
                      <User size={16} />
                      <span className="text-xs font-medium uppercase">Performed By</span>
                    </div>
                    <p className="font-semibold text-gray-900">
                      {selectedLog.user?.full_name || 'Deleted / Unknown User'}
                    </p>
                    <p className="mt-1 break-all text-sm text-gray-500">
                      {selectedLog.user?.email || 'Email unavailable'}
                    </p>
                    <p className="mt-1 text-xs capitalize text-gray-500">
                      {selectedLog.user?.role || 'Role unavailable'}
                    </p>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-4">
                    <div className="mb-2 flex items-center gap-2 text-gray-500">
                      <Clock size={16} />
                      <span className="text-xs font-medium uppercase">Date & Time</span>
                    </div>
                    <p className="font-semibold text-gray-900">
                      {formatDate(selectedLog.created_at)}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="mb-2 text-sm font-semibold text-gray-700">
                    Description
                  </h3>
                  <p className="rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-700">
                    {selectedLog.description || 'No description provided'}
                  </p>
                </div>

                <div>
                  <h3 className="mb-2 text-sm font-semibold text-gray-700">
                    Metadata
                  </h3>

                  <pre className="max-h-64 overflow-auto rounded-lg bg-gray-900 p-4 text-xs leading-6 text-green-300">
                    {selectedLog.metadata
                      ? JSON.stringify(selectedLog.metadata, null, 2)
                      : 'No additional metadata available.'}
                  </pre>
                </div>

              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
