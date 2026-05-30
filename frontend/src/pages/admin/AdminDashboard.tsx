import React, { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import { DollarSign, Ticket, Activity, Map, ArrowRight, Loader2, RefreshCw } from 'lucide-react';

interface Stats {
  totalRevenue: number;
  ticketsCount: number;
  activeTrains: number;
  stationsCount: number;
}

interface Booking {
  id: number;
  bookingCode: string;
  contactName: string;
  totalAmount: number;
  status: string;
  createdAt: string;
}

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [statusCounts, setStatusCounts] = useState<{ [key: string]: number }>({});
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await adminApi.getDashboard();
      setStats(res.data.stats);
      setStatusCounts(res.data.statusCounts);
      setRecentBookings(res.data.recentBookings);
    } catch (err) {
      console.error(err);
      setError('Không thể kết nối đến máy chủ quản trị.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PAID':
        return 'bg-green-50 text-green-600 border border-green-200';
      case 'PENDING_PAYMENT':
        return 'bg-amber-50 text-amber-600 border border-amber-200';
      case 'CANCELLED':
      case 'EXPIRED':
        return 'bg-red-50 text-red-600 border border-red-200';
      case 'REFUNDED':
        return 'bg-slate-100 text-slate-600 border border-slate-200';
      default:
        return 'bg-slate-50 text-slate-600';
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-10 w-10 text-brand-600 animate-spin" />
        <p className="text-slate-500 font-medium">Đang kết nối cổng dữ liệu quản trị...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-red-50 text-red-600 p-6 rounded-3xl border border-red-100 max-w-lg mx-auto my-12 text-center space-y-4">
        <h3 className="font-extrabold">Lỗi hệ thống</h3>
        <p className="text-sm">{error}</p>
        <button
          onClick={fetchDashboardData}
          className="bg-brand-600 text-white font-bold px-6 py-2 rounded-xl"
        >
          Thử lại
        </button>
      </div>
    );
  }

  // Calculate total bookings
  const totalBookings = Object.values(statusCounts).reduce((sum, val) => sum + val, 0) || 1;

  return (
    <div className="space-y-10 py-6">
      {/* Welcome header */}
      <div className="flex justify-between items-center bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 leading-tight">Dashboard Quản Trị</h1>
          <p className="text-slate-500 text-xs font-semibold mt-1">
            Tổng quan hoạt động bán vé tàu trực tuyến và thống kê doanh thu thời gian thực.
          </p>
        </div>
        <button
          onClick={fetchDashboardData}
          className="p-3 hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-brand-600 rounded-2xl transition-all flex items-center space-x-1.5"
          title="Tải lại dữ liệu"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {/* Cards stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Revenue Card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="p-4 bg-green-50 text-green-600 rounded-2xl">
            <DollarSign className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tổng Doanh Thu</span>
            <p className="text-xl font-black text-slate-950 mt-0.5">
              {stats.totalRevenue.toLocaleString('vi-VN')}đ
            </p>
          </div>
        </div>

        {/* Tickets Card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="p-4 bg-brand-50 text-brand-600 rounded-2xl">
            <Ticket className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Vé Đã Bán</span>
            <p className="text-xl font-black text-slate-950 mt-0.5">{stats.ticketsCount} vé</p>
          </div>
        </div>

        {/* Active Trains Card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Đoàn Tàu Hoạt Động</span>
            <p className="text-xl font-black text-slate-950 mt-0.5">{stats.activeTrains} đoàn tàu</p>
          </div>
        </div>

        {/* Stations Card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl">
            <Map className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Ga Tàu Quản Lý</span>
            <p className="text-xl font-black text-slate-950 mt-0.5">{stats.stationsCount} nhà ga</p>
          </div>
        </div>
      </div>

      {/* Two columns: Status ratios & recent bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Status Ratio */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6 flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-base text-slate-900 leading-tight">Phân Tỷ Lệ Trạng Thái</h3>
            <p className="text-slate-400 text-[10px] mt-0.5">Tỷ lệ các đơn đặt vé theo phân loại trạng thái.</p>
          </div>

          <div className="space-y-4">
            {Object.keys(statusCounts).map((status) => {
              const count = statusCounts[status];
              const percentage = Math.round((count / totalBookings) * 100);
              
              let barColor = 'bg-slate-400';
              if (status === 'PAID') barColor = 'bg-green-500';
              if (status === 'PENDING_PAYMENT') barColor = 'bg-amber-500';
              if (status === 'CANCELLED' || status === 'EXPIRED') barColor = 'bg-red-500';

              return (
                <div key={status} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-slate-600">
                    <span>{status}</span>
                    <span>
                      {count} ({percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${barColor} rounded-full transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Recent Bookings */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
          <div>
            <h3 className="font-extrabold text-base text-slate-900 leading-tight">Đơn Đặt Vé Mới Nhất</h3>
            <p className="text-slate-400 text-[10px] mt-0.5">Xem 5 giao dịch đặt chỗ vừa phát sinh gần đây nhất.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold text-xs uppercase tracking-wider">
                  <th className="pb-3 pr-4">Mã Đơn</th>
                  <th className="pb-3 px-4">Tên khách hàng</th>
                  <th className="pb-3 px-4">Số Tiền</th>
                  <th className="pb-3 px-4">Trạng thái</th>
                  <th className="pb-3 pl-4">Ngày tạo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-semibold text-slate-700">
                {recentBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 pr-4 font-mono font-extrabold text-slate-900">{b.bookingCode}</td>
                    <td className="py-3.5 px-4">{b.contactName}</td>
                    <td className="py-3.5 px-4 text-slate-950">{b.totalAmount.toLocaleString()}đ</td>
                    <td className="py-3.5 px-4">
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${getStatusBadge(b.status)}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3.5 pl-4 text-xs text-slate-400">
                      {new Date(b.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
