import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

const menuItems = [
  { icon: '📊', label: 'Dashboard', path: '/admin', roles: ['ADMIN', 'ESTIMATOR'] },
  { icon: '📋', label: 'Estimates', path: '/admin/estimates', roles: ['ADMIN', 'ESTIMATOR'] },
  { icon: '📦', label: 'Catalog', path: '/admin/catalog', roles: ['ADMIN'] },
  { icon: '👥', label: 'Users', path: '/admin/users', roles: ['ADMIN'] },
  { icon: '📊', label: 'Analytics', path: '/admin/analytics', roles: ['ADMIN'] },
  { icon: '📝', label: 'Activity Log', path: '/admin/activity-log', roles: ['ADMIN'] },
];

export function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();

  const filteredItems = menuItems.filter(item => user && item.roles.includes(user.role));

  return (
    <aside className="w-56 bg-card border-r border-dgray/50 min-h-[calc(100vh-57px)] py-4">
      {filteredItems.map((item) => {
        const isActive = location.pathname === item.path ||
          (item.path !== '/admin' && location.pathname.startsWith(item.path));
        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`
              w-full flex items-center gap-3 px-5 py-3 text-sm font-dm transition-all duration-200
              ${isActive
                ? 'bg-surface text-teal border-l-2 border-teal'
                : 'text-lgray hover:bg-surface/50 hover:text-white border-l-2 border-transparent'
              }
            `}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        );
      })}
    </aside>
  );
}
