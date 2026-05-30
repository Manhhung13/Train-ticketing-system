import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { journeyApi } from '../services/api';
import { Train, Info, Armchair, Loader2, ChevronRight, AlertTriangle } from 'lucide-react';

interface Seat {
  id: number;
  journeySeatId: number;
  seatNumber: string;
  type: 'STANDARD' | 'VIP';
  priceModifier: number;
  status: 'AVAILABLE' | 'HELD' | 'BOOKED';
}

interface Carriage {
  id: number;
  name: string;
  type: 'SEATING' | 'SLEEPER';
  totalSeats: number;
  seats: Seat[];
}

interface JourneyDetails {
  id: number;
  train: { code: string; name: string };
  route: {
    sourceStation: { name: string };
    destinationStation: { name: string };
  };
  departureTime: string;
  arrivalTime: string;
  basePrice: number;
}

export const SeatSelection: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const journeyId = Number(id);

  const [journey, setJourney] = useState<JourneyDetails | null>(null);
  const [carriages, setCarriages] = useState<Carriage[]>([]);
  const [activeCarriageId, setActiveCarriageId] = useState<number | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [journeyRes, seatmapRes] = await Promise.all([
          journeyApi.getDetails(journeyId),
          journeyApi.getSeatMap(journeyId),
        ]);
        
        setJourney(journeyRes.data);
        setCarriages(seatmapRes.data);
        if (seatmapRes.data.length > 0) {
          setActiveCarriageId(seatmapRes.data[0].id);
        }
      } catch (err: any) {
        console.error(err);
        setError('Không thể tải sơ đồ ghế của chuyến tàu này.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [journeyId]);

  const activeCarriage = carriages.find((c) => c.id === activeCarriageId);

  const handleSeatClick = (seat: Seat) => {
    if (seat.status !== 'AVAILABLE') return;

    const isAlreadySelected = selectedSeats.some((s) => s.id === seat.id);
    if (isAlreadySelected) {
      setSelectedSeats(selectedSeats.filter((s) => s.id !== seat.id));
    } else {
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const getSeatColor = (seat: Seat) => {
    const isSelected = selectedSeats.some((s) => s.id === seat.id);
    if (isSelected) return 'bg-brand-600 hover:bg-brand-700 text-white scale-105';

    switch (seat.status) {
      case 'BOOKED':
        return 'bg-slate-200 text-slate-400 cursor-not-allowed';
      case 'HELD':
        return 'bg-amber-100 text-amber-600 cursor-not-allowed border border-amber-300';
      case 'AVAILABLE':
        return seat.type === 'VIP'
          ? 'bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-400 hover:border-amber-500'
          : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 hover:border-slate-400';
      default:
        return 'bg-white';
    }
  };

  const calculateSeatPrice = (seat: Seat) => {
    if (!journey) return 0;
    return journey.basePrice * seat.priceModifier;
  };

  const totalAmount = selectedSeats.reduce((sum, s) => sum + calculateSeatPrice(s), 0);

  const handleProceed = () => {
    if (selectedSeats.length === 0) return;
    navigate('/booking-details', {
      state: {
        journeyId,
        selectedSeats: selectedSeats.map((s) => ({
          id: s.id,
          seatNumber: s.seatNumber,
          price: calculateSeatPrice(s),
        })),
      },
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-10 w-10 text-brand-600 animate-spin" />
        <p className="text-slate-500 font-medium">Đang tải sơ đồ ghế ngồi trực quan...</p>
      </div>
    );
  }

  if (error || !journey) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <AlertTriangle className="h-12 w-12 text-red-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-800">Đã xảy ra lỗi</h3>
        <p className="text-slate-500">{error || 'Không tìm thấy chuyến tàu.'}</p>
        <Link to="/" className="inline-block bg-brand-600 text-white font-bold px-6 py-2.5 rounded-xl shadow-md">
          Quay lại trang chủ
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left Columns: Carriage Select & Seat Grid */}
      <div className="lg:col-span-2 space-y-8">
        {/* Journey Quick Summary */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-xl font-extrabold text-slate-900 leading-tight">
              {journey.route.sourceStation.name} → {journey.route.destinationStation.name}
            </h1>
            <p className="text-sm font-semibold text-slate-500 flex items-center space-x-2">
              <Train className="h-4 w-4 text-brand-600" />
              <span>{journey.train.name} ({journey.train.code})</span>
              <span>•</span>
              <span>{new Date(journey.departureTime).toLocaleDateString('vi-VN')}</span>
            </p>
          </div>
          <Link to="/" className="text-sm font-bold text-brand-600 hover:text-brand-700">
            Thay đổi
          </Link>
        </div>

        {/* Carriage Tabs */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider pl-1">Chọn Toa Tàu</h3>
          <div className="flex flex-wrap gap-3">
            {carriages.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveCarriageId(c.id)}
                className={`px-5 py-3 rounded-2xl font-bold text-sm transition-all border ${
                  activeCarriageId === c.id
                    ? 'bg-brand-600 text-white border-brand-600 shadow-lg shadow-brand-100 scale-105'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {c.name}
                <span className="block text-[10px] opacity-75 font-medium mt-0.5">
                  {c.type === 'SEATING' ? 'Ngồi Mềm' : 'Nằm Khoang'}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Seat Layout */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 space-y-8 relative overflow-hidden">
          {/* Driver Cab Indicator */}
          <div className="w-full bg-slate-100 text-slate-500 font-bold text-xs py-2 rounded-xl text-center flex items-center justify-center space-x-2">
            <span>Đầu máy / Hướng di chuyển</span>
            <ChevronRight className="h-4 w-4" />
          </div>

          {/* Seat Grid */}
          {activeCarriage && (
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-4">
              {activeCarriage.seats.map((seat) => {
                const isSelected = selectedSeats.some((s) => s.id === seat.id);
                return (
                  <button
                    key={seat.id}
                    onClick={() => handleSeatClick(seat)}
                    disabled={seat.status !== 'AVAILABLE'}
                    className={`aspect-square rounded-2xl flex flex-col items-center justify-center font-bold text-sm shadow-sm transition-all ${getSeatColor(
                      seat
                    )}`}
                  >
                    <Armchair className="h-5 w-5 mb-1" />
                    <span>{seat.seatNumber.split('-')[1]}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Legend */}
          <div className="border-t border-slate-100 pt-6 flex flex-wrap items-center justify-center gap-6 text-xs font-bold text-slate-500">
            <span className="flex items-center space-x-2">
              <span className="w-4 h-4 bg-white border border-slate-300 rounded-md"></span>
              <span>Ghế Thường ({journey.basePrice.toLocaleString()}đ)</span>
            </span>
            <span className="flex items-center space-x-2">
              <span className="w-4 h-4 bg-amber-50 border border-amber-400 rounded-md"></span>
              <span>Ghế VIP / Giường Nằm (x1.4)</span>
            </span>
            <span className="flex items-center space-x-2">
              <span className="w-4 h-4 bg-brand-600 rounded-md"></span>
              <span>Đang Chọn</span>
            </span>
            <span className="flex items-center space-x-2">
              <span className="w-4 h-4 bg-amber-100 border border-amber-300 rounded-md"></span>
              <span>Tạm Giữ</span>
            </span>
            <span className="flex items-center space-x-2">
              <span className="w-4 h-4 bg-slate-200 rounded-md"></span>
              <span>Đã Đặt</span>
            </span>
          </div>
        </div>
      </div>

      {/* Right Column: Checkout Summary panel */}
      <div className="space-y-6">
        <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 space-y-6">
          <div className="space-y-1">
            <h3 className="font-extrabold text-lg tracking-tight">Chi Tiết Đơn Vé</h3>
            <p className="text-slate-400 text-xs">Vui lòng chọn ghế để bắt đầu tiến trình đặt vé.</p>
          </div>

          <hr className="border-slate-800" />

          {selectedSeats.length === 0 ? (
            <div className="text-center py-8 space-y-2">
              <Info className="h-8 w-8 text-brand-500 mx-auto" />
              <p className="text-slate-400 text-sm">Chưa có ghế nào được chọn.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="max-h-40 overflow-y-auto space-y-2.5 pr-2">
                {selectedSeats.map((s) => (
                  <div key={s.id} className="flex justify-between items-center text-sm">
                    <div>
                      <span className="font-bold text-brand-400">Toa {activeCarriage?.name.split(' ')[1]}</span>
                      <span className="text-slate-300 ml-2">Ghế {s.seatNumber.split('-')[1]}</span>
                      <span className="text-[10px] text-slate-500 block">
                        {s.type === 'VIP' ? 'Ghế VIP' : 'Ghế Thường'}
                      </span>
                    </div>
                    <span className="font-bold">{calculateSeatPrice(s).toLocaleString()}đ</span>
                  </div>
                ))}
              </div>

              <hr className="border-slate-800" />

              <div className="flex justify-between items-end">
                <span className="text-sm text-slate-400 font-semibold">Tạm tính ({selectedSeats.length} vé)</span>
                <span className="text-2xl font-black text-brand-400">{totalAmount.toLocaleString()}đ</span>
              </div>

              <button
                onClick={handleProceed}
                className="w-full bg-brand-600 hover:bg-brand-700 text-white font-extrabold py-4 px-6 rounded-2xl shadow-lg shadow-brand-900/50 hover:shadow-brand-600/30 hover:scale-[1.02] transition-all flex items-center justify-center space-x-2"
              >
                <span>Nhập Thông Tin Hành Khách</span>
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
