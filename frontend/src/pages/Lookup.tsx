import React, { useState } from 'react';
import { bookingApi } from '../services/api';
import { Search, Ticket, User, Calendar, CreditCard, ShieldAlert, Loader2, AlertCircle, Trash2, CheckCircle2 } from 'lucide-react';

interface RefundDetails {
  refundId: number;
  message: string;
}

export const Lookup: React.FC = () => {
  const [bookingCode, setBookingCode] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Refund states
  const [refundingTicket, setRefundingTicket] = useState<any>(null);
  const [refundId, setRefundId] = useState<number | null>(null);
  const [otp, setOtp] = useState('');
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [refundProcessing, setRefundProcessing] = useState(false);
  const [refundError, setRefundError] = useState('');
  const [refundSuccessMsg, setRefundSuccessMsg] = useState('');

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBooking(null);
    setRefundSuccessMsg('');

    if (!bookingCode || !email || !phone) {
      setError('Vui lòng nhập đầy đủ thông tin tra cứu.');
      return;
    }

    try {
      setLoading(true);
      const res = await bookingApi.lookup(bookingCode, email, phone);
      setBooking(res.data);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Không tìm thấy vé. Vui lòng kiểm tra lại thông tin.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestRefund = async (ticket: any) => {
    setRefundError('');
    setRefundSuccessMsg('');
    setRefundingTicket(ticket);

    try {
      setRefundProcessing(true);
      const res = await bookingApi.requestRefund({
        ticketId: ticket.id,
        email: booking.contactEmail,
      });
      setRefundId(res.data.refundId);
      setOtpModalOpen(true);
    } catch (err: any) {
      console.error(err);
      setRefundError(err.response?.data?.message || 'Không thể gửi yêu cầu trả vé.');
    } finally {
      setRefundProcessing(false);
    }
  };

  const handleConfirmRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    setRefundError('');
    if (!refundId || !otp) return;

    try {
      setRefundProcessing(true);
      await bookingApi.confirmRefund({
        refundId,
        otp,
      });

      setOtpModalOpen(false);
      setRefundSuccessMsg(`Đã hoàn trả vé ${refundingTicket.ticketNumber} thành công! Số tiền hoàn lại (đã trừ 10% phí) sẽ được chuyển về tài khoản thanh toán.`);
      setRefundingTicket(null);
      setRefundId(null);
      setOtp('');

      // Refresh booking lookup
      const res = await bookingApi.lookup(bookingCode, email, phone);
      setBooking(res.data);
    } catch (err: any) {
      console.error(err);
      setRefundError(err.response?.data?.message || 'Mã OTP không hợp lệ. Vui lòng nhập 123456.');
    } finally {
      setRefundProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PAID':
        return 'bg-green-50 text-green-600 border border-green-200';
      case 'PENDING_PAYMENT':
        return 'bg-amber-50 text-amber-600 border border-amber-200';
      case 'CANCELLED':
      case 'EXPIRED':
      case 'PAYMENT_FAILED':
        return 'bg-red-50 text-red-600 border border-red-200';
      case 'REFUNDED':
        return 'bg-slate-100 text-slate-600 border border-slate-200';
      default:
        return 'bg-slate-50 text-slate-600';
    }
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-12">
      {/* Lookup Form */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xl p-8 space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
            <Ticket className="h-6 w-6 text-brand-600" />
            <span>Tra Cứu Vé & Trả Vé</span>
          </h1>
          <p className="text-slate-500 text-sm">
            Nhập thông tin đặt vé để tra cứu vé điện tử hoặc yêu cầu hoàn tiền trực tuyến.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-3 rounded-2xl border border-red-100 text-sm font-medium">
            {error}
          </div>
        )}

        {refundSuccessMsg && (
          <div className="bg-green-50 text-green-700 px-5 py-4 rounded-3xl border border-green-100 text-sm font-bold flex items-start space-x-2">
            <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{refundSuccessMsg}</span>
          </div>
        )}

        <form onSubmit={handleLookup} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Mã đặt vé</label>
            <input
              type="text"
              required
              value={bookingCode}
              onChange={(e) => setBookingCode(e.target.value.toUpperCase())}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-slate-800 font-extrabold focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all uppercase"
              placeholder="BK123456"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Địa chỉ Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
              placeholder="email@example.com"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Số điện thoại</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
              placeholder="0123456789"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-brand-600 hover:bg-brand-700 text-white font-extrabold py-3.5 px-6 rounded-2xl shadow-lg shadow-brand-100 hover:shadow-brand-200 transition-all hover:scale-[1.02] flex items-center justify-center space-x-2 disabled:bg-slate-700 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Đang Tìm Vé...</span>
              </>
            ) : (
              <>
                <Search className="h-5 w-5" />
                <span>Tra Cứu</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Lookup Results */}
      {booking && (
        <div className="space-y-8 animate-slide-up">
          {/* Booking Overview Card */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 md:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div className="space-y-1">
                <span className="text-slate-400 font-semibold text-xs tracking-wider uppercase block">Đơn đặt vé</span>
                <p className="text-xl font-extrabold text-slate-900 flex items-center gap-3">
                  <span>Mã Code: {booking.bookingCode}</span>
                  <span className={`text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider ${getStatusBadge(booking.status)}`}>
                    {booking.status}
                  </span>
                </p>
              </div>

              <div className="sm:text-right">
                <span className="text-slate-400 font-semibold text-xs tracking-wider uppercase block">Tổng tiền đơn</span>
                <p className="text-2xl font-black text-brand-600 leading-tight">
                  {booking.totalAmount.toLocaleString('vi-VN')}đ
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 border-t border-slate-100 pt-6 text-xs font-semibold text-slate-500">
              <div className="space-y-1">
                <span className="text-slate-400 uppercase tracking-widest block text-[9px]">Người Liên Hệ</span>
                <p className="text-slate-800 text-sm font-bold flex items-center gap-1">
                  <User className="h-4 w-4 text-brand-500" />
                  <span>{booking.contactName}</span>
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 uppercase tracking-widest block text-[9px]">Thời gian đặt vé</span>
                <p className="text-slate-800 text-sm font-bold flex items-center gap-1">
                  <Calendar className="h-4 w-4 text-brand-500" />
                  <span>{formatDate(booking.createdAt)}</span>
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 uppercase tracking-widest block text-[9px]">Phương thức</span>
                <p className="text-slate-800 text-sm font-bold flex items-center gap-1">
                  <CreditCard className="h-4 w-4 text-brand-500" />
                  <span>Mock Payment Cổng</span>
                </p>
              </div>
            </div>
          </div>

          {/* Tickets Loop */}
          <div className="space-y-6">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider pl-1">Danh Sách Vé</h3>

            {booking.tickets.map((ticket: any) => (
              <div
                key={ticket.id}
                className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-slate-200 transition-all"
              >
                {/* Details */}
                <div className="space-y-4 flex-1">
                  <div className="flex justify-between md:justify-start items-center gap-4">
                    <span className="font-extrabold text-brand-600 text-sm bg-brand-50 px-3 py-1 rounded-xl">
                      Vé #{ticket.ticketNumber}
                    </span>
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                        ticket.status === 'VALID' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                      }`}
                    >
                      {ticket.status === 'VALID' ? 'Hợp lệ' : 'Đã Trả Vé'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm font-semibold text-slate-800">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-widest">Tên hành khách</span>
                      <p className="font-bold text-slate-900">{ticket.passengerName}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-widest">Ga đi → Ga đến</span>
                      <p className="text-slate-800">
                        {ticket.journey.route.sourceStation.name} → {ticket.journey.route.destinationStation.name}
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-widest">Ghế - Toa</span>
                      <p className="text-slate-800 font-bold">
                        Toa {ticket.seat.carriage.name.split(' ')[1]} - Ghế {ticket.seat.seatNumber.split('-')[1]}
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-widest">Khởi hành</span>
                      <p className="text-slate-800">{new Date(ticket.journey.departureTime).toLocaleDateString('vi-VN')}</p>
                    </div>
                  </div>
                </div>

                {/* Refund Button / Cost info */}
                <div className="flex items-center justify-between md:flex-col md:items-end border-t border-slate-100 md:border-0 pt-4 md:pt-0 gap-4">
                  <div className="md:text-right">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Giá vé</span>
                    <p className="font-extrabold text-slate-900">{ticket.price.toLocaleString()}đ</p>
                  </div>

                  {ticket.status === 'VALID' && booking.status === 'PAID' && (
                    <button
                      onClick={() => handleRequestRefund(ticket)}
                      disabled={refundProcessing}
                      className="bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs px-4 py-2.5 rounded-xl border border-red-200 flex items-center space-x-1.5 transition-all"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Yêu cầu trả vé</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* OTP Confirm Modal */}
      {otpModalOpen && refundingTicket && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 border border-slate-100 space-y-6 animate-slide-up">
            <div className="text-center space-y-2">
              <div className="p-3 bg-red-50 text-red-600 rounded-2xl inline-block">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <h3 className="font-extrabold text-lg text-slate-900">Xác Nhận Trả Vé Điện Tử</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Hệ thống hoàn tiền trực tuyến yêu cầu mã OTP để xác thực giao dịch trả vé cho số điện thoại {booking.contactPhone}.
              </p>
            </div>

            {refundError && (
              <p className="bg-red-50 text-red-600 text-xs p-3 border border-red-100 rounded-xl">
                {refundError}
              </p>
            )}

            <div className="bg-blue-50 border border-blue-200 text-blue-800 rounded-2xl p-4 text-xs font-semibold">
              <p>📌 Mã OTP thử nghiệm giả lập cố định là: <span className="font-black text-blue-900">123456</span></p>
              <p className="opacity-75 mt-1">Phí hủy vé là 10% giá trị vé. Bạn sẽ được hoàn lại 90% số tiền.</p>
            </div>

            <form onSubmit={handleConfirmRefund} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Nhập mã OTP</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-center font-extrabold text-xl tracking-widest focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all text-slate-800"
                  placeholder="------"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setOtpModalOpen(false);
                    setRefundingTicket(null);
                    setOtp('');
                  }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl transition-all text-sm"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={refundProcessing}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-extrabold py-3 rounded-xl transition-all text-sm flex items-center justify-center space-x-1.5"
                >
                  {refundProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Đang xác nhận...</span>
                    </>
                  ) : (
                    <span>Xác Nhận Trả Vé</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
