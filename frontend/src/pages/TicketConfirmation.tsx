import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { bookingApi } from '../services/api';
import { Ticket, Train, User, QrCode, Printer, CheckCircle, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

interface TicketDetails {
  id: number;
  ticketNumber: string;
  passengerName: string;
  passengerIdCard: string;
  price: number;
  status: 'VALID' | 'CANCELLED';
  journey: {
    departureTime: string;
    arrivalTime: string;
    train: { code: string; name: string };
    route: {
      sourceStation: { name: string; code: string };
      destinationStation: { name: string; code: string };
    };
  };
  seat: {
    seatNumber: string;
    type: string;
    carriage: { name: string };
  };
}

interface BookingDetails {
  id: number;
  bookingCode: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  status: string;
  totalAmount: number;
  tickets: TicketDetails[];
}

export const TicketConfirmation: React.FC = () => {
  const [searchParams] = useSearchParams();
  const code = searchParams.get('code') || '';
  const email = searchParams.get('email') || '';
  const phone = searchParams.get('phone') || '';

  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBookingDetails = async () => {
      if (!code || !email || !phone) {
        setError('Thông tin tra cứu vé không đầy đủ.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const res = await bookingApi.lookup(code, email, phone);
        setBooking(res.data);
      } catch (err: any) {
        console.error(err);
        setError(err.response?.data?.message || 'Không tìm thấy thông tin vé tàu.');
      } finally {
        setLoading(false);
      }
    };

    fetchBookingDetails();
  }, [code, email, phone]);

  const handlePrint = () => {
    window.print();
  };

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-10 w-10 text-brand-600 animate-spin" />
        <p className="text-slate-500 font-medium">Đang khởi tạo vé điện tử...</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-800">Lỗi xuất vé</h3>
        <p className="text-slate-500">{error}</p>
        <Link to="/" className="inline-block bg-brand-600 text-white font-bold px-6 py-2.5 rounded-xl shadow-md">
          Quay lại trang chủ
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-10">
      {/* Top success panel */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 text-center space-y-4 no-print">
        <div className="p-3 bg-green-50 text-green-600 rounded-full inline-block">
          <CheckCircle className="h-8 w-8 fill-green-50" />
        </div>
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Đặt Vé Thành Công!</h1>
          <p className="text-slate-500 text-sm max-w-md mx-auto leading-relaxed">
            Vé điện tử của bạn đã được khởi tạo thành công. Bạn có thể in vé ra hoặc lưu lại mã đặt vé để tra cứu tại ga tàu.
          </p>
        </div>

        <div className="flex justify-center gap-3 pt-2">
          <button
            onClick={handlePrint}
            className="bg-brand-600 hover:bg-brand-700 text-white font-bold px-6 py-2.5 rounded-xl shadow-md flex items-center space-x-2 transition-all hover:scale-[1.02]"
          >
            <Printer className="h-4 w-4" />
            <span>In Vé Điện Tử</span>
          </button>
          <Link
            to="/"
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-6 py-2.5 rounded-xl transition-all"
          >
            Quay lại trang chủ
          </Link>
        </div>
      </div>

      {/* Boarding Passes Loop */}
      <div className="space-y-8">
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider pl-1 no-print">
          Vé Điện Tử Của Bạn ({booking.tickets.length} vé)
        </h3>

        {booking.tickets.map((ticket, index) => (
          <div
            key={ticket.id}
            className="print-ticket bg-white rounded-3xl border-2 border-slate-200 shadow-lg relative overflow-hidden flex flex-col md:flex-row transition-all duration-300"
          >
            {/* Cut mark holes for physical aesthetic */}
            <div className="hidden md:block absolute left-[70%] top-0 -mt-3 -ml-3 w-6 h-6 rounded-full bg-slate-50 border-2 border-slate-200"></div>
            <div className="hidden md:block absolute left-[70%] bottom-0 -mb-3 -ml-3 w-6 h-6 rounded-full bg-slate-50 border-2 border-slate-200"></div>

            {/* Left side: Passenger & Train Info */}
            <div className="p-6 md:p-8 flex-1 space-y-6">
              {/* Ticket header */}
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2 text-brand-600">
                  <div className="p-1 bg-brand-50 rounded-lg">
                    <Train className="h-4 w-4" />
                  </div>
                  <span className="font-extrabold text-sm tracking-wider uppercase">
                    Thẻ lên tàu hỏa
                  </span>
                </div>
                <span className="text-slate-400 font-semibold text-xs tracking-wider">
                  Mã đặt vé: <span className="font-bold text-slate-900">{booking.bookingCode}</span>
                </span>
              </div>

              {/* Passenger Detail */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Hành khách</span>
                  <p className="font-extrabold text-slate-900 text-base">{ticket.passengerName}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Số Giấy Tờ</span>
                  <p className="font-semibold text-slate-800 text-sm">{ticket.passengerIdCard}</p>
                </div>
              </div>

              {/* Station Journey Detail */}
              <div className="flex items-center space-x-6 border-t border-b border-slate-100 py-4">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Ga đi</span>
                  <p className="text-lg font-black text-slate-950 leading-tight">
                    {ticket.journey.route.sourceStation.code}
                  </p>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">
                    {ticket.journey.route.sourceStation.name}
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 text-slate-400" />
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Ga đến</span>
                  <p className="text-lg font-black text-slate-950 leading-tight">
                    {ticket.journey.route.destinationStation.code}
                  </p>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">
                    {ticket.journey.route.destinationStation.name}
                  </p>
                </div>
              </div>

              {/* Times & Dates */}
              <div className="grid grid-cols-3 gap-4 text-xs font-bold text-slate-500">
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-slate-400 block mb-0.5">Ngày đi</span>
                  <span className="text-slate-800">{formatDate(ticket.journey.departureTime)}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-slate-400 block mb-0.5">Giờ đi</span>
                  <span className="text-slate-800">{formatTime(ticket.journey.departureTime)}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-slate-400 block mb-0.5">Trạng thái</span>
                  <span className="text-green-600 font-extrabold">Hợp lệ</span>
                </div>
              </div>
            </div>

            {/* Separator Line */}
            <div className="hidden md:block w-[2px] border-l-2 border-dashed border-slate-200 relative"></div>

            {/* Right side: Seat details & QR Code */}
            <div className="p-6 md:p-8 bg-slate-50 md:w-[30%] flex flex-col items-center justify-between border-t border-slate-200 md:border-t-0 md:bg-white text-center space-y-4">
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Toa - Số Ghế</span>
                <p className="text-2xl font-black text-brand-600 leading-tight">Toa {ticket.seat.carriage.name.split(' ')[1]}</p>
                <p className="text-lg font-extrabold text-slate-800 leading-tight">Ghế {ticket.seat.seatNumber.split('-')[1]}</p>
                <span className="inline-block text-[9px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full mt-1 border border-amber-200">
                  {ticket.seat.type === 'VIP' ? 'Ghế VIP' : 'Ghế Thường'}
                </span>
              </div>

              {/* QR Code placeholder */}
              <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm inline-block">
                <QrCode className="h-16 w-16 text-slate-800" />
                <span className="text-[8px] font-mono font-bold text-slate-400 mt-1 block">
                  {ticket.ticketNumber}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
