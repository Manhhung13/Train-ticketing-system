import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './store/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { SearchResults } from './pages/SearchResults';
import { SeatSelection } from './pages/SeatSelection';
import { PassengerDetails } from './pages/PassengerDetails';
import { Payment } from './pages/Payment';
import { TicketConfirmation } from './pages/TicketConfirmation';
import { Lookup } from './pages/Lookup';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminCrud } from './pages/admin/AdminCrud';
import { LayoutDashboard, Database } from 'lucide-react';

const AdminSubNav: React.FC = () => {
  const location = useLocation();
  return (
    <div className="bg-slate-100 border-b border-slate-200 py-3 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center space-x-6 text-xs font-bold text-slate-600">
        <Link
          to="/admin/dashboard"
          className={`flex items-center space-x-1 hover:text-brand-600 transition-colors ${
            location.pathname === '/admin/dashboard' ? 'text-brand-600 font-extrabold' : ''
          }`}
        >
          <LayoutDashboard className="h-4 w-4" />
          <span>Thống Kê Tổng Quan</span>
        </Link>
        <span className="text-slate-300">|</span>
        <Link
          to="/admin/crud"
          className={`flex items-center space-x-1 hover:text-brand-600 transition-colors ${
            location.pathname === '/admin/crud' ? 'text-brand-600 font-extrabold' : ''
          }`}
        >
          <Database className="h-4 w-4" />
          <span>Quản Lý Danh Mục CRUD</span>
        </Link>
      </div>
    </div>
  );
};

const AppContent: React.FC = () => {
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith('/admin');

  return (
    <div className="flex flex-col min-h-screen">
      {/* Main Navigation */}
      <Navbar />

      {/* Admin Secondary Bar */}
      {isAdminPath && <AdminSubNav />}

      {/* Page Content */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/journey/:id" element={<SeatSelection />} />
          <Route path="/booking-details" element={<PassengerDetails />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/ticket-confirmation" element={<TicketConfirmation />} />
          <Route path="/lookup" element={<Lookup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Admin Protected Routes */}
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/crud" element={<AdminCrud />} />
        </Routes>
      </main>

      {/* Main Footer */}
      <Footer />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
