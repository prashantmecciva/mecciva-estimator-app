import { useEffect, useState } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { Card } from '../components/ui/Card';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { analyticsApi } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from 'recharts';
import type { Analytics, MonthlyData, TopItem, EstimatorPerformance } from '../types';

const COLORS = { teal: '#00D4FF', amber: '#FF9500', green: '#00D46A', red: '#FF3D5A', purple: '#8B5FFF', dgray: '#2E4060' };
const PIE_COLORS = [COLORS.dgray, COLORS.amber, COLORS.green, COLORS.red];

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [monthly, setMonthly] = useState<MonthlyData[]>([]);
  const [topItems, setTopItems] = useState<TopItem[]>([]);
  const [performance, setPerformance] = useState<EstimatorPerformance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsApi.get().then(r => setAnalytics(r.data)).catch(() => {}),
      analyticsApi.quotesByMonth().then(r => setMonthly(r.data)).catch(() => {}),
      analyticsApi.topItems().then(r => setTopItems(r.data)).catch(() => {}),
      analyticsApi.estimatorPerformance().then(r => setPerformance(r.data)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  if (loading) return <AdminLayout><div className="flex justify-center py-12"><LoadingSpinner size={40} /></div></AdminLayout>;

  const statusData = [
    { name: 'Draft', value: analytics?.statusCounts?.DRAFT || 0, color: COLORS.dgray },
    { name: 'Sent', value: analytics?.statusCounts?.SENT || 0, color: COLORS.amber },
    { name: 'Accepted', value: analytics?.statusCounts?.ACCEPTED || 0, color: COLORS.green },
    { name: 'Rejected', value: analytics?.statusCounts?.REJECTED || 0, color: COLORS.red },
  ];

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-syne font-bold text-white">Analytics</h1>
        <p className="text-lgray text-sm">Quote performance and business metrics</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card className="p-5 border-t-2 border-t-teal">
          <p className="text-lgray text-xs mb-1">Total Quotes</p>
          <p className="text-3xl font-bold text-white">{analytics?.totalQuotes || 0}</p>
          <p className="text-teal text-xs mt-1">+{(analytics as any)?.thisWeek || 0} this week</p>
        </Card>
        <Card className="p-5 border-t-2 border-t-amber">
          <p className="text-lgray text-xs mb-1">Pipeline Value</p>
          <p className="text-3xl font-bold text-white">${((analytics?.pipelineValue || 0) / 1000000).toFixed(1)}M</p>
          <p className="text-lgray text-xs mt-1">Open quotes</p>
        </Card>
        <Card className="p-5 border-t-2 border-t-purple">
          <p className="text-lgray text-xs mb-1">Average Quote</p>
          <p className="text-3xl font-bold text-white">${((analytics?.avgQuote || 0) / 1000).toFixed(0)}K</p>
          <p className="text-lgray text-xs mt-1">Per project</p>
        </Card>
        <Card className="p-5 border-t-2 border-t-green">
          <p className="text-lgray text-xs mb-1">Win Rate</p>
          <p className="text-3xl font-bold text-white">{analytics?.winRate || 0}%</p>
          <p className="text-lgray text-xs mt-1">Last 30 days</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Quote Volume by Month */}
        <Card className="p-5">
          <h3 className="text-white font-bold text-sm mb-4">Quote Volume by Month</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2E4060" />
                <XAxis dataKey="month" tick={{ fill: '#A8BCCC', fontSize: 11 }} />
                <YAxis tick={{ fill: '#A8BCCC', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: '#132040', border: '1px solid #2E4060', borderRadius: 8, color: '#fff', fontSize: 12 }}
                  formatter={(value: number) => [`$${(value/1000).toFixed(0)}K`, 'Value']}
                />
                <Bar dataKey="value" fill={COLORS.teal} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Status Distribution */}
        <Card className="p-5">
          <h3 className="text-white font-bold text-sm mb-4">Quotes by Status</h3>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {statusData.map((entry, i) => (
                    <Cell key={i} fill={PIE_COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#132040', border: '1px solid #2E4060', borderRadius: 8, color: '#fff', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Pipeline Value Trend */}
        <Card className="p-5">
          <h3 className="text-white font-bold text-sm mb-4">Monthly Revenue Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2E4060" />
                <XAxis dataKey="month" tick={{ fill: '#A8BCCC', fontSize: 11 }} />
                <YAxis tick={{ fill: '#A8BCCC', fontSize: 11 }} tickFormatter={(v) => `$${(v/1000).toFixed(0)}K`} />
                <Tooltip contentStyle={{ background: '#132040', border: '1px solid #2E4060', borderRadius: 8, color: '#fff', fontSize: 12 }} formatter={(v: number) => [`$${v.toLocaleString()}`, 'Value']} />
                <Line type="monotone" dataKey="value" stroke={COLORS.teal} strokeWidth={2} dot={{ fill: COLORS.teal, r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Top 5 Most Quoted Items */}
        <Card className="p-5">
          <h3 className="text-white font-bold text-sm mb-4">Top Quoted Items</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topItems.slice(0, 5)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#2E4060" />
                <XAxis type="number" tick={{ fill: '#A8BCCC', fontSize: 11 }} tickFormatter={(v) => `$${(v/1000).toFixed(0)}K`} />
                <YAxis dataKey="itemNumber" type="category" tick={{ fill: '#FF9500', fontSize: 10, fontFamily: 'monospace' }} width={90} />
                <Tooltip contentStyle={{ background: '#132040', border: '1px solid #2E4060', borderRadius: 8, color: '#fff', fontSize: 12 }} formatter={(v: number) => [`$${v.toLocaleString()}`, 'Total Value']} />
                <Bar dataKey="totalValue" fill={COLORS.amber} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Estimator Performance Table */}
      {performance.length > 0 && (
        <Card className="overflow-hidden">
          <div className="p-4 border-b border-dgray/30">
            <h3 className="text-white font-bold text-sm">Estimator Performance</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-navy">
                  <th className="px-4 py-3 text-left text-teal text-xs font-bold">Name</th>
                  <th className="px-4 py-3 text-center text-teal text-xs font-bold">Quotes Created</th>
                  <th className="px-4 py-3 text-right text-teal text-xs font-bold">Total Value</th>
                  <th className="px-4 py-3 text-center text-teal text-xs font-bold">Win Rate</th>
                  <th className="px-4 py-3 text-right text-teal text-xs font-bold">Avg Size</th>
                </tr>
              </thead>
              <tbody>
                {performance.map((p, i) => (
                  <tr key={i} className={`border-t border-dgray/30 ${i % 2 === 0 ? 'bg-card' : 'bg-surface/50'}`}>
                    <td className="px-4 py-3 text-sm text-white">{p.name}</td>
                    <td className="px-4 py-3 text-sm text-lgray text-center">{p.quotesCreated}</td>
                    <td className="px-4 py-3 text-sm text-teal text-right font-mono">${(p.totalValue / 1000).toFixed(0)}K</td>
                    <td className="px-4 py-3 text-sm text-center">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${p.winRate >= 60 ? 'bg-green text-navy' : p.winRate >= 30 ? 'bg-amber text-navy' : 'bg-dgray text-white'}`}>
                        {p.winRate}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-white text-right font-mono">${(p.avgSize / 1000).toFixed(0)}K</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </AdminLayout>
  );
}
