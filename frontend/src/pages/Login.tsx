import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { Mail, Lock, LogIn, Loader2 } from 'lucide-react';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      if (user.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Sai tên đăng nhập hoặc mật khẩu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xl p-8 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Chào Mừng Trở Lại</h1>
          <p className="text-xs text-slate-500 font-medium">Đăng nhập tài khoản của bạn để đặt vé nhanh hơn</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-3 rounded-2xl border border-red-100 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Địa chỉ Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
                placeholder="name@example.com"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Mật khẩu</label>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-600 hover:bg-brand-700 text-white font-extrabold py-3.5 px-6 rounded-2xl shadow-lg shadow-brand-100 hover:shadow-brand-200 transition-all hover:scale-[1.02] flex items-center justify-center space-x-2 disabled:bg-slate-700"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Đang Đăng Nhập...</span>
              </>
            ) : (
              <>
                <LogIn className="h-5 w-5" />
                <span>Đăng Nhập</span>
              </>
            )}
          </button>
        </form>

        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 text-[11px] font-semibold text-blue-800 space-y-1">
          <p>📌 Tài khoản test nhanh hệ thống:</p>
          <p>• Admin: <span className="font-extrabold text-blue-900">admin@gmail.com</span> / mật khẩu <span className="font-extrabold text-blue-900">admin123</span></p>
          <p>• User: <span className="font-extrabold text-blue-900">user@gmail.com</span> / mật khẩu <span className="font-extrabold text-blue-900">user123</span></p>
        </div>

        <div className="text-center text-xs font-semibold text-slate-500">
          Chưa có tài khoản?{' '}
          <Link to="/register" className="text-brand-600 hover:text-brand-700 font-bold ml-1">
            Đăng ký ngay
          </Link>
        </div>
      </div>
    </div>
  );
};
