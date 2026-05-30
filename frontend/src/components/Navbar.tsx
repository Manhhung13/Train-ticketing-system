import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { Train, Search, Ticket, User, LogOut, Menu, X, Settings } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 glass-panel bg-white/90 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="p-2 bg-brand-600 rounded-xl text-white shadow-md shadow-brand-200 group-hover:scale-105 transition-transform">
              <Train className="h-6 w-6" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight text-slate-900 group-hover:text-brand-600 transition-colors">
                VINASAT
              </span>
              <span className="font-semibold text-xs block text-brand-600 tracking-wider -mt-1">
                EXPRESS
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            <Link
              to="/"
              className="flex items-center space-x-1 font-medium text-slate-600 hover:text-brand-600 transition-colors"
            >
              <Search className="h-4 w-4" />
              <span>Tìm Chuyến Tàu</span>
            </Link>
            <Link
              to="/lookup"
              className="flex items-center space-x-1 font-medium text-slate-600 hover:text-brand-600 transition-colors"
            >
              <Ticket className="h-4 w-4" />
              <span>Tra Cứu Vé</span>
            </Link>
            {user?.role === 'ADMIN' && (
              <Link
                to="/admin/dashboard"
                className="flex items-center space-x-1 font-semibold text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100/80 px-3 py-1.5 rounded-lg transition-all"
              >
                <Settings className="h-4 w-4" />
                <span>Trang Quản Trị</span>
              </Link>
            )}
          </div>

          {/* Authentication Section */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 text-slate-700 bg-slate-100 hover:bg-slate-200 px-3.5 py-1.5 rounded-full transition-all">
                  <User className="h-4 w-4 text-brand-600" />
                  <span className="font-medium text-sm">{user.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 text-slate-500 hover:text-red-600 hover:bg-red-50 p-2 rounded-full transition-all"
                  title="Đăng xuất"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="font-medium text-slate-600 hover:text-brand-600 px-4 py-2 transition-colors"
                >
                  Đăng Nhập
                </Link>
                <Link
                  to="/register"
                  className="font-medium bg-brand-600 hover:bg-brand-700 text-white px-5 py-2 rounded-xl shadow-md shadow-brand-100 transition-all hover:scale-[1.02]"
                >
                  Đăng Ký
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-600 hover:text-brand-600 p-2 rounded-lg hover:bg-slate-100 transition-all"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden animate-fade-in border-t border-slate-100 bg-white/95 backdrop-blur-md px-4 pt-2 pb-4 space-y-2">
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className="flex items-center space-x-2 p-2 rounded-lg text-slate-700 hover:bg-brand-50 hover:text-brand-600 transition-all"
          >
            <Search className="h-5 w-5 text-slate-400" />
            <span>Tìm Chuyến Tàu</span>
          </Link>
          <Link
            to="/lookup"
            onClick={() => setIsOpen(false)}
            className="flex items-center space-x-2 p-2 rounded-lg text-slate-700 hover:bg-brand-50 hover:text-brand-600 transition-all"
          >
            <Ticket className="h-5 w-5 text-slate-400" />
            <span>Tra Cứu Vé</span>
          </Link>
          {user?.role === 'ADMIN' && (
            <Link
              to="/admin/dashboard"
              onClick={() => setIsOpen(false)}
              className="flex items-center space-x-2 p-2 rounded-lg text-brand-600 bg-brand-50 hover:bg-brand-100 transition-all font-semibold"
            >
              <Settings className="h-5 w-5" />
              <span>Trang Quản Trị</span>
            </Link>
          )}

          <hr className="border-slate-100 my-2" />

          {user ? (
            <div className="space-y-2">
              <div className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-slate-100 text-slate-800">
                <User className="h-5 w-5 text-brand-600" />
                <span className="font-semibold text-sm">{user.name}</span>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center space-x-2 p-2 rounded-lg text-red-600 hover:bg-red-50 transition-all text-left"
              >
                <LogOut className="h-5 w-5" />
                <span>Đăng xuất</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col space-y-2">
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="text-center font-semibold text-slate-600 hover:bg-slate-100 py-2.5 rounded-xl transition-all"
              >
                Đăng Nhập
              </Link>
              <Link
                to="/register"
                onClick={() => setIsOpen(false)}
                className="text-center font-semibold bg-brand-600 text-white hover:bg-brand-700 py-2.5 rounded-xl shadow-md transition-all"
              >
                Đăng Ký
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};
