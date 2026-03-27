import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MeccivaLogo } from '../components/shared/MeccivaLogo';
import { ConcentricCirclesBg } from '../components/shared/ConcentricCirclesBg';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuthStore } from '../store/authStore';
import { authApi } from '../services/api';

const roles = [
  { id: 'ADMIN', label: 'Admin', color: 'bg-amber text-navy' },
  { id: 'ESTIMATOR', label: 'Estimator', color: 'bg-teal text-navy' },
  { id: 'CLIENT', label: 'Client', color: 'bg-green text-navy' },
];

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [selectedRole, setSelectedRole] = useState('ADMIN');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { setError('Please fill in all fields'); return; }
    setLoading(true);
    setError('');
    try {
      const { data } = await authApi.login(email, password);
      login(data.user, data.token);
      navigate('/admin');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const features = [
    '✦ Curtain Wall & Storefront Systems',
    '✦ AI-Powered Instant Quotations',
    '✦ Live Estimate Dashboard',
    '✦ Excel Export — Arcadia Format',
    '✦ 38% Trade Discount Auto-Applied',
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left Panel */}
      <div className="relative lg:w-1/2 bg-navy flex flex-col items-center justify-center py-12 px-8 overflow-hidden">
        <ConcentricCirclesBg />
        <div className="relative z-10 text-center">
          <MeccivaLogo size={80} />
          <h1 className="text-white font-syne font-bold text-4xl mt-6 tracking-wide">MECCIVA</h1>
          <p className="text-teal font-syne font-bold text-xl mt-1">ESTIMATOR</p>
          <p className="text-lgray text-sm mt-4 font-dm">Build Smarter. Quote Faster. Win More.</p>
          <div className="mt-8 space-y-2.5 text-left">
            {features.map((f, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="text-lgray text-sm font-dm"
              >
                {f}
              </motion.p>
            ))}
          </div>
          <p className="text-lgray/50 text-xs mt-12 font-dm">Powered by Mecciva Infotech</p>
        </div>
      </div>

      {/* Right Panel */}
      <div className="lg:w-1/2 bg-card flex items-center justify-center py-12 px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <h2 className="text-white font-syne font-bold text-3xl mb-2">Welcome Back</h2>
          <p className="text-lgray text-sm mb-6 font-dm">Sign in to Mecciva Estimator</p>

          {/* Role Pills */}
          <div className="flex gap-2 mb-6">
            {roles.map((role) => (
              <button
                key={role.id}
                onClick={() => setSelectedRole(role.id)}
                className={`
                  px-4 py-1.5 rounded-full text-xs font-bold transition-all
                  ${selectedRole === role.id
                    ? role.color
                    : 'bg-transparent border border-dgray text-lgray hover:border-lgray'
                  }
                `}
              >
                {role.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="admin@amglazing.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-9 text-lgray text-xs hover:text-teal"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <div className="text-right">
              <button type="button" className="text-teal text-xs hover:underline">Forgot Password?</button>
            </div>

            {error && <p className="text-red text-sm">{error}</p>}

            <Button type="submit" fullWidth disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In →'}
            </Button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-dgray" />
            <span className="text-lgray text-xs">or</span>
            <div className="flex-1 h-px bg-dgray" />
          </div>

          <Button variant="secondary" fullWidth onClick={() => navigate('/')}>
            ⚡ Get Instant Quote (No Login)
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
