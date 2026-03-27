import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '../components/layout/AdminLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { estimateApi } from '../services/api';
import type { Estimate, Status } from '../types';
import toast from 'react-hot-toast';

export default function EstimatesPage() {
  const navigate = useNavigate();
  const [estimates, setEstimates] = useState<Estimate[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('All');

  useEffect(() => {
    estimateApi.list()
      .then(({ data }) => setEstimates(data))
      .catch(() => toast.error('Failed to load estimates'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = statusFilter === 'All' ? estimates : estimates.filter(e => e.status === statusFilter);

  const handleStatusChange = async (id: string, status: Status) => {
    try {
      await estimateApi.updateStatus(id, status);
      setEstimates(prev => prev.map(e => e.id === id ? { ...e, status } : e));
      toast.success(`Status updated to ${status}`);
    } catch { toast.error('Failed to update status'); }
  };

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-syne font-bold text-white">Estimates</h1>
          <p className="text-lgray text-sm">Manage all quotations</p>
        </div>
        <Button onClick={() => navigate('/admin/estimates/new')} className="text-xs">+ New Estimate</Button>
      </div>

      <div className="flex gap-1.5 mb-4">
        {['All', 'DRAFT', 'SENT', 'ACCEPTED', 'REJECTED'].map(s => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
              statusFilter === s ? 'bg-teal text-navy' : 'bg-surface text-lgray hover:text-white'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><LoadingSpinner size={40} /></div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-navy">
                  <th className="px-4 py-3 text-left text-teal text-xs font-bold">Reference</th>
                  <th className="px-4 py-3 text-left text-teal text-xs font-bold">Project</th>
                  <th className="px-4 py-3 text-left text-teal text-xs font-bold">Client</th>
                  <th className="px-4 py-3 text-left text-teal text-xs font-bold">Date</th>
                  <th className="px-4 py-3 text-right text-teal text-xs font-bold">Total</th>
                  <th className="px-4 py-3 text-center text-teal text-xs font-bold">Status</th>
                  <th className="px-4 py-3 text-center text-teal text-xs font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((est, i) => (
                  <tr key={est.id} className={`border-t border-dgray/30 ${i % 2 === 0 ? 'bg-card' : 'bg-surface/50'} hover:bg-surface`}>
                    <td className="px-4 py-3 text-sm text-amber font-mono">{est.mcqReference}</td>
                    <td className="px-4 py-3 text-sm text-white">{est.projectName}</td>
                    <td className="px-4 py-3 text-sm text-lgray">{est.clientName || '—'}</td>
                    <td className="px-4 py-3 text-sm text-lgray">{new Date(est.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-sm text-teal text-right font-mono font-bold">
                      ${Number(est.total).toLocaleString(undefined, { minimumFractionDigits: 0 })}
                    </td>
                    <td className="px-4 py-3 text-center"><StatusBadge status={est.status} /></td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <button onClick={() => navigate(`/admin/estimates/${est.id}`)} className="text-teal text-xs hover:underline mr-2">Edit</button>
                      <button onClick={() => window.open(estimateApi.getExcelUrl(est.id), '_blank')} className="text-lgray text-xs hover:underline mr-2">Excel</button>
                      {est.status === 'DRAFT' && (
                        <button onClick={() => handleStatusChange(est.id, 'SENT')} className="text-amber text-xs hover:underline">Mark Sent</button>
                      )}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-lgray">No estimates found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </AdminLayout>
  );
}
