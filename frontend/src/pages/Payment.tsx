import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { bookingApi } from '../services/api';
import { CreditCard, CheckCircle2, XCircle, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';

interface BookingState {
  bookingCode: string;
  totalAmount: number;
  contactEmail: string;
  contactPhone: string;
}

export const Payment: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as BookingState | null;

  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState<'IDLE' | 'SUCCESS' | 'FAILED'>('IDLE');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!state || !state.bookingCode) {
      setError('Thông tin thanh toán không hợp lệ.');
    }
  }, [state]);

  const handlePay = async (success: boolean) => {
    if (!state) return;
    setError('');
    setProcessing(true);

    try {
      // Simulate network latency
      await new Promise((resolve) => setTimeout(resolve, 2000));
      
      const res = await bookingApi.pay({
        bookingCode: state.bookingCode,
        success,
      });

      if (success) {
        setStatus('SUCCESS');
        // Wait 1.5 seconds to let the user see the success animation before navigating
        setTimeout(() => {
          navigate(`/ticket-confirmation?code=${state.bookingCode}&email=${state.contactEmail}&phone=${state.contactPhone}`);
        }, 1500);
      } else {
        setStatus('FAILED');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Có lỗi xảy ra trong quá trình xử lý thanh toán.');
      setStatus('FAILED');
    } finally {
      setProcessing(false);
    }
  };

  if (error && !state) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-800">Lỗi dữ liệu</h3>
        <p className="text-slate-500">{error}</p>
        <Link to="/" className="inline-block bg-brand-600 text-white font-bold px-6 py-2.5 rounded-xl shadow-md">
          Quay lại trang chủ
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xl p-8 space-y-8 relative overflow-hidden">
        {/* Top brand header */}
        <div className="text-center space-y-2">
          <div className="p-3 bg-brand-50 text-brand-600 rounded-2xl inline-block">
            <CreditCard className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 leading-tight">Cổng Thanh Toán Mockup</h1>
          <p className="text-xs text-slate-500 font-medium">Giả lập thanh toán an toàn cho phiên bản MVP</p>
        </div>

        {/* Booking Details Display */}
        {state && (
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/60 space-y-3.5 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400 font-semibold">Mã Đặt Vé</span>
              <span className="font-mono font-extrabold text-slate-900">{state.bookingCode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-semibold">Khách Hàng</span>
              <span className="font-bold text-slate-800">{state.contactEmail}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-semibold">Số Điện Thoại</span>
              <span className="font-semibold text-slate-800">{state.contactPhone}</span>
            </div>
            <hr className="border-slate-200" />
            <div className="flex justify-between items-end">
              <span className="text-slate-400 font-semibold">Tổng Tiền Cần Thanh Toán</span>
              <span className="text-2xl font-black text-brand-600 leading-tight">
                {state.totalAmount.toLocaleString()}đ
              </span>
            </div>
          </div>
        )}

        {/* Processing State */}
        {processing && (
          <div className="text-center space-y-4 py-4 animate-fade-in">
            <Loader2 className="h-10 w-10 text-brand-600 animate-spin mx-auto" />
            <div>
              <p className="font-bold text-slate-800 text-sm">Đang Xử Lý Giao Dịch...</p>
              <p className="text-xs text-slate-500">Vui lòng không tắt hoặc tải lại trang.</p>
            </div>
          </div>
        )}

        {/* Success State */}
        {status === 'SUCCESS' && (
          <div className="text-center space-y-3 py-4 animate-fade-in text-green-600">
            <CheckCircle2 className="h-12 w-12 mx-auto fill-green-50" />
            <div>
              <p className="font-extrabold text-base">Thanh Toán Thành Công!</p>
              <p className="text-xs text-slate-500">Hệ thống đang xuất vé điện tử...</p>
            </div>
          </div>
        )}

        {/* Failed State */}
        {status === 'FAILED' && !processing && (
          <div className="text-center space-y-4 py-4 animate-fade-in">
            <div className="text-red-500 space-y-2">
              <XCircle className="h-12 w-12 mx-auto fill-red-50" />
              <p className="font-extrabold text-base">Giao Dịch Thất Bại</p>
            </div>
            <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
              Thanh toán không thành công. Ghế giữ chỗ đã được giải phóng trở lại trạng thái trống. 
              Vui lòng quay lại tìm chuyến để đặt vé mới.
            </p>
            {error && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-100 p-3 rounded-xl">
                {error}
              </p>
            )}
            <Link
              to="/"
              className="inline-block w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl transition-all"
            >
              Quay Lại Trang Chủ
            </Link>
          </div>
        )}

        {/* Action Buttons (Idle State) */}
        {status === 'IDLE' && !processing && (
          <div className="space-y-3 animate-fade-in">
            <button
              onClick={() => handlePay(true)}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-extrabold py-4 px-6 rounded-2xl shadow-lg shadow-green-100 hover:shadow-green-200 transition-all hover:scale-[1.02] flex items-center justify-center space-x-2"
            >
              <CheckCircle2 className="h-5 w-5" />
              <span>Giả Lập Thanh Toán Thành Công</span>
            </button>

            <button
              onClick={() => handlePay(false)}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-extrabold py-4 px-6 rounded-2xl shadow-lg shadow-red-100 hover:shadow-red-200 transition-all hover:scale-[1.02] flex items-center justify-center space-x-2"
            >
              <XCircle className="h-5 w-5" />
              <span>Giả Lập Thanh Toán Thất Bại</span>
            </button>
          </div>
        )}

        {/* Footer brand security */}
        <div className="flex items-center justify-center space-x-2 text-[10px] font-bold text-slate-400 border-t border-slate-100 pt-6">
          <ShieldCheck className="h-4 w-4 text-brand-500" />
          <span>Bảo mật chuẩn mã hóa AES-256</span>
        </div>
      </div>
    </div>
  );
};
