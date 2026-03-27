import { useEffect, useState } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { Card } from '../components/ui/Card';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { activityApi } from '../services/api';
import { RoleBadge } from '../components/ui/Badge';
import type { ActivityLogEntry } from '../types';

const actionLabels: Record<string, { label: string; color: string }> = {
  USER_LOGIN: { label: 'Login', color: 'bg-green' },
  CATALOG_CREATE: { label: 'Catalog Create', color: 'bg-teal' },
  CATALOG_UPDATE: { label: 'Catalog Update', color: 'bg-amber' },
  CATALOG_DELETE: { label: 'Catalog Delete', color: 'bg-red' },
  CATALOG_IMPORT: { label: 'Catalog Import', color: 'bg-purple' },
  CATALOG_EXPORT: { label: 'Catalog Export', color: 'bg-teal' },
  ESTIMATE_CREATE: { label: 'Estimate Create', color: 'bg-teal' },
  ESTIMATE_UPDATE: { label: 'Estimate Update', color: 'bg-amber' },
  ESTIMATE_CLONE: { label: 'Estimate Clone', color: 'bg-purple' },
  ESTIMATE_SEND: { label: 'Email Sent', color: 'bg-green' },
  ESTIMATE_STATUS_CHANGE: { label: 'Status Change', color: 'bg-amber' },
  ESTIMATE_EXPORT_EXCEL: { label: 'Excel Export', color: 'bg-teal' },
  ESTIMATE_EXPORT_PDF: { label: 'PDF Export', color: 'bg-teal' },
  BULK_PRICE_UPDATE: { label: 'Bulk Price Update', color: 'bg-amber' },
  PRICE_CHANGE: { label: 'Price Change', color: 'bg-amber' },
};

export default function ActivityLogPage() {
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [actionFilter, setActionFilter] = useState('');

  useEffect(() => {
    setLoading(true);
    activityApi.list({ page, limit: 30, action: actionFilter || undefined })
      .then(({ data }: any) => {
        setLogs(data.logs || []);
        setTotal(data.total || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, actionFilter]);

  const actionTypes = Object.keys(actionLabels);
  const totalPages = Math.ceil(total / 30);

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-syne font-bold text-white">Activity Log</h1>
        <p className="text-lgray text-sm">Audit trail of all system actions</p>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-4">
        <button
          onClick={() => { setActionFilter(''); setPage(1); }}
          className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${!actionFilter ? 'bg-teal text-navy' : 'bg-surface text-lgray hover:text-white'}`}
        >
          All
        </button>
        {actionTypes.map(action => (
          <button
            key={action}
            onClick={() => { setActionFilter(action); setPage(1); }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${actionFilter === action ? 'bg-teal text-navy' : 'bg-surface text-lgray hover:text-white'}`}
          >
            {actionLabels[action]?.label || action}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><LoadingSpinner size={40} /></div>
      ) : (
        <>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-navy">
                    <th className="px-4 py-3 text-left text-teal text-xs font-bold">Date</th>
                    <th className="px-4 py-3 text-left text-teal text-xs font-bold">User</th>
                    <th className="px-4 py-3 text-center text-teal text-xs font-bold">Action</th>
                    <th className="px-4 py-3 text-left text-teal text-xs font-bold">Entity</th>
                    <th className="px-4 py-3 text-left text-teal text-xs font-bold">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log, i) => {
                    const actionInfo = actionLabels[log.action] || { label: log.action, color: 'bg-dgray' };
                    return (
                      <tr key={log.id} className={`border-t border-dgray/30 ${i % 2 === 0 ? 'bg-card' : 'bg-surface/50'}`}>
                        <td className="px-4 py-3 text-xs text-lgray whitespace-nowrap">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-sm text-white">
                          {log.user?.name || 'System'}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold text-white ${actionInfo.color}`}>
                            {actionInfo.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-lgray">
                          {log.entityType}{log.entityId ? ` #${log.entityId.substring(0, 8)}` : ''}
                        </td>
                        <td className="px-4 py-3 text-xs text-lgray max-w-xs truncate">
                          {log.details ? (typeof log.details === 'string' ? log.details : JSON.stringify(log.details).substring(0, 80)) : '—'}
                        </td>
                      </tr>
                    );
                  })}
                  {logs.length === 0 && (
                    <tr><td colSpan={5} className="px-4 py-8 text-center text-lgray">No activity logged yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-4">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 bg-surface text-lgray rounded text-xs disabled:opacity-50"
              >
                ← Prev
              </button>
              <span className="px-3 py-1.5 text-lgray text-xs">Page {page} of {totalPages}</span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1.5 bg-surface text-lgray rounded text-xs disabled:opacity-50"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
}
