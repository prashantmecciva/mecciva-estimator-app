import { useEffect, useState } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { RoleBadge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { userApi } from '../services/api';
import type { User } from '../types';
import toast from 'react-hot-toast';

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'ESTIMATOR' });

  useEffect(() => {
    userApi.list()
      .then(({ data }) => setUsers(data))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async () => {
    if (!formData.name || !formData.email || !formData.password) {
      toast.error('Fill all fields');
      return;
    }
    try {
      const { data } = await userApi.create(formData);
      setUsers([data, ...users]);
      setShowForm(false);
      setFormData({ name: '', email: '', password: '', role: 'ESTIMATOR' });
      toast.success('User created');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to create user');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this user?')) return;
    try {
      await userApi.delete(id);
      setUsers(users.filter(u => u.id !== id));
      toast.success('User deleted');
    } catch { toast.error('Failed to delete user'); }
  };

  return (
    <AdminLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-syne font-bold text-white">User Management</h1>
          <p className="text-lgray text-sm">Manage system users and roles</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="text-xs">+ Add User</Button>
      </div>

      {showForm && (
        <Card className="p-4 mb-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <Input placeholder="Full Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            <Input placeholder="Email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
            <Input placeholder="Password" type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
            <div className="flex gap-2">
              <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="flex-1 bg-surface border border-dgray rounded-lg px-3 py-2 text-white text-sm">
                <option value="ADMIN">Admin</option>
                <option value="ESTIMATOR">Estimator</option>
                <option value="CLIENT">Client</option>
              </select>
              <Button onClick={handleCreate} className="text-xs">Add</Button>
            </div>
          </div>
        </Card>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><LoadingSpinner size={40} /></div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-navy">
                  <th className="px-4 py-3 text-left text-teal text-xs font-bold">Name</th>
                  <th className="px-4 py-3 text-left text-teal text-xs font-bold">Email</th>
                  <th className="px-4 py-3 text-center text-teal text-xs font-bold">Role</th>
                  <th className="px-4 py-3 text-left text-teal text-xs font-bold">Created</th>
                  <th className="px-4 py-3 text-center text-teal text-xs font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, i) => (
                  <tr key={user.id} className={`border-t border-dgray/30 ${i % 2 === 0 ? 'bg-card' : 'bg-surface/50'} hover:bg-surface`}>
                    <td className="px-4 py-3 text-sm text-white">{user.name}</td>
                    <td className="px-4 py-3 text-sm text-lgray">{user.email}</td>
                    <td className="px-4 py-3 text-center"><RoleBadge role={user.role} /></td>
                    <td className="px-4 py-3 text-sm text-lgray">{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-center">
                      <button onClick={() => handleDelete(user.id)} className="text-red text-xs hover:underline">Delete</button>
                    </td>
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
