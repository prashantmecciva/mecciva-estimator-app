import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '../components/layout/AdminLayout';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { estimateApi, analyticsApi } from '../services/api';
import type { Estimate, Analytics } from '../types';

const kpiCards = [
  { key: 'totalQuotes', label: 'Total Quotes', prefix: '', suffix: '', color: 'border-t-teal', sub: '+12 this week' },
  { key: 'pipelineValue', label: 'Pipeline Value', prefix: '$', suffix: '', color: 'border-t-amber', sub: 'All open quotes', isCurrency: true },
  { key: 'avgQuote', label: 'Avg Quote', prefix: '$', suffix: '', color: 'border-t-purple', sub: 'Per project', isCurrency: true },
  { key: 'winRate', label: 'Win Rate', prefix: '', suffix: '%', color: 'border-t-green', sub: 'Last 30 days' },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [estimates, setEstimates] = useState<Estimate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsApi.get().catch(() => ({ data: { totalQuotes: 0, pipelineValue: 0, avgQuote: 0, winRate: 0, statusCounts: { DRAFT: 0, SENT: 0, ACCEPTED: 0, REJECTED: 0 } } as const })),
      estimateApi.list().catch(() => ({ data: [] })),
    ]).then(([analyticsRes, estimatesRes]) => {
      setAnalytics(analyticsRes.data as Analytics);
      setEstimates(estimatesRes.data as Estimate[]);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <AdminLayout>
      <div className="flex items-center justify-center h-64"><LoadingSpinner size={40} /></div>
    </AdminLayout>
  );

  const formatValue = (key: string, value: number, isCurrency?: boolean) => {
    if (isCurrency) {
      if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
      if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
      return value.toLocaleString();
    }
    return value.toString();
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-syne font-bold text-white">Dashboard</h1>
        <p className="text-lgray text-sm">Overview of your glazing quotations</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {kpiCards.map((kpi) => {
          const value = analytics ? (analytics as any)[kpi.key] : 0;
          return (
            <Card key={kpi.key} className={`p-5 border-t-2 ${kpi.color}`}>
              <p className="text-lgray text-xs font-dm mb-1">{kpi.label}</p>
              <p className="text-white text-2xl font-bold font-dm">
                {kpi.prefix}{formatValue(kpi.key, value, kpi.isCurrency)}{kpi.suffix}
              </p>
              <p className="text-lgray text-xs mt-1">{kpi.sub}</p>
            </Card>
          );
        })}
      </div>

      {/* Recent Quotes Table */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-dgray/30">
          <h2 className="text-white font-bold text-sm">Recent Quotes</h2>
          <Button variant="secondary" onClick={() => navigate('/admin/estimates')} className="text-xs px-3 py-1.5">
            View All
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-navy">
                <th className="px-4 py-3 text-left text-teal text-xs font-bold">Project</th>
                <th className="px-4 py-3 text-left text-teal text-xs font-bold">Client</th>
                <th className="px-4 py-3 text-left text-teal text-xs font-bold">Date</th>
                <th className="px-4 py-3 text-right text-teal text-xs font-bold">Total</th>
                <th className="px-4 py-3 text-center text-teal text-xs font-bold">Status</th>
                <th className="px-4 py-3 text-center text-teal text-xs font-bold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {estimates.slice(0, 10).map((est, i) => (
                <tr key={est.id} className={`border-t border-dgray/30 ${i % 2 === 0 ? 'bg-card' : 'bg-surface/50'} hover:bg-surface transition-colors`}>
                  <td className="px-4 py-3 text-sm text-white">{est.projectName}</td>
                  <td className="px-4 py-3 text-sm text-lgray">{est.clientName || '—'}</td>
                  <td className="px-4 py-3 text-sm text-lgray">{new Date(est.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-sm text-teal text-right font-mono font-bold">
                    ${Number(est.total).toLocaleString(undefined, { minimumFractionDigits: 0 })}
                  </td>
                  <td className="px-4 py-3 text-center"><StatusBadge status={est.status} /></td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => navigate(`/admin/estimates/${est.id}`)} className="text-teal text-xs hover:underline mr-2">View</button>
                    <button onClick={() => navigate(`/admin/estimates/${est.id}`)} className="text-lgray text-xs hover:underline">Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </AdminLayout>
  );
}
