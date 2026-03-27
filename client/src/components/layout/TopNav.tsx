import { MeccivaBrand } from '../shared/MeccivaLogo';
import { RoleBadge } from '../ui/Badge';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';

export function TopNav() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  return (
    <nav className="bg-navy border-b border-dgray/50 px-6 py-3 flex items-center justify-between sticky top-0 z-50">
      <div className="cursor-pointer" onClick={() => navigate(user ? '/admin' : '/')}>
        <MeccivaBrand />
      </div>
      {user && (
        <div className="flex items-center gap-4">
          <RoleBadge role={user.role} />
          <span className="text-sm text-lgray font-dm">{user.name}</span>
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="text-xs text-lgray hover:text-red transition-colors"
          >
            Sign Out
          </button>
        </div>
      )}
    </nav>
  );
}
