import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { journeyApi } from '../services/api';
import { Train, Clock, ArrowRight, MapPin, AlertCircle, Loader2 } from 'lucide-react';

interface Journey {
  id: number;
  train: {
    code: string;
    name: string;
  };
  route: {
    sourceStation: { name: string; code: string };
    destinationStation: { name: string; code: string };
    distance: number;
    estimatedDuration: number;
  };
  departureTime: string;
  arrivalTime: string;
  basePrice: number;
  journeySeats: { status: string }[];
}

export const SearchResults: React.FC = () => {
  const [searchParams] = useSearchParams();
  const sourceId = searchParams.get('source');
  const destId = searchParams.get('destination');
  const dateStr = searchParams.get('date');

  const [journeys, setJourneys] = useState<Journey[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchJourneys = async () => {
      if (!sourceId || !destId || !dateStr) {
        setError('Thông tin tìm kiếm không hợp lệ.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const res = await journeyApi.search(Number(sourceId), Number(destId), dateStr);
        setJourneys(res.data);
      } catch (err: any) {
        console.error(err);
        setError(err.response?.data?.message || 'Không tìm thấy chuyến tàu nào phù hợp.');
      } finally {
        setLoading(false);
      }
    };

    fetchJourneys();
  }, [sourceId, destId, dateStr]);

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const getDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours} giờ ${mins > 0 ? `${mins} phút` : ''}`;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 className="h-10 w-10 text-brand-600 animate-spin" />
        <p className="text-slate-500 font-medium animate-pulse">Đang tìm hành trình tốt nhất cho bạn...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-8">
      {/* Header Info */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
            <span>Kết Quả Tìm Kiếm</span>
          </h1>
          {journeys.length > 0 && (
            <p className="text-slate-500 text-sm font-medium flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-brand-600" />
              <span>
                {journeys[0].route.sourceStation.name} → {journeys[0].route.destinationStation.name}
              </span>
              <span className="text-slate-300">•</span>
              <span>Ngày {formatDate(dateStr || '')}</span>
            </p>
          )}
        </div>
        <div className="text-sm font-semibold text-slate-600 bg-slate-100 px-4 py-2 rounded-2xl w-fit">
          Tìm thấy {journeys.length} chuyến tàu
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-6 rounded-3xl border border-red-100 flex items-start space-x-3">
          <AlertCircle className="h-6 w-6 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold">Lỗi Tìm Chuyến</h4>
            <p className="text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Journeys List */}
      {!error && journeys.length === 0 && (
        <div className="bg-white rounded-3xl p-12 border border-slate-100 text-center space-y-4 shadow-sm">
          <Train className="h-12 w-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-800">Không có chuyến tàu nào phù hợp</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            Rất tiếc, hiện tại không có chuyến tàu nào chạy tuyến đường này vào ngày bạn chọn. Vui lòng chọn ngày khác.
          </p>
          <Link
            to="/"
            className="inline-block bg-brand-600 hover:bg-brand-700 text-white font-bold px-6 py-2.5 rounded-xl shadow-md transition-all"
          >
            Quay lại tìm kiếm
          </Link>
        </div>
      )}

      <div className="space-y-6">
        {journeys.map((journey) => {
          const availableSeatsCount = journey.journeySeats.filter(
            (s) => s.status === 'AVAILABLE'
          ).length;

          return (
            <div
              key={journey.id}
              className="bg-white hover:border-brand-300 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              {/* Left Side: Train info & stations */}
              <div className="space-y-4 flex-1">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-brand-50 text-brand-600 rounded-xl">
                    <Train className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-lg leading-tight">{journey.train.name}</h3>
                    <p className="text-xs text-slate-500 font-bold tracking-wider">{journey.train.code}</p>
                  </div>
                </div>

                {/* Stations Timeline */}
                <div className="flex items-center space-x-4">
                  <div className="text-left">
                    <p className="text-2xl font-black text-slate-950 leading-tight">
                      {formatTime(journey.departureTime)}
                    </p>
                    <p className="text-xs font-semibold text-slate-500 mt-1">
                      {journey.route.sourceStation.name}
                    </p>
                  </div>

                  <div className="flex flex-col items-center flex-1 max-w-[120px] px-2">
                    <span className="text-[10px] font-bold text-slate-400 flex items-center space-x-1 mb-1">
                      <Clock className="h-3 w-3" />
                      <span>{getDuration(journey.route.estimatedDuration)}</span>
                    </span>
                    <div className="w-full h-[2px] bg-slate-200 relative flex items-center justify-end">
                      <ArrowRight className="h-3 w-3 text-slate-400 absolute" />
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-2xl font-black text-slate-950 leading-tight">
                      {formatTime(journey.arrivalTime)}
                    </p>
                    <p className="text-xs font-semibold text-slate-500 mt-1">
                      {journey.route.destinationStation.name}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Side: Seat count & Price */}
              <div className="flex items-center justify-between md:flex-col md:items-end gap-4 border-t border-slate-100 md:border-none pt-4 md:pt-0">
                <div className="space-y-1 md:text-right">
                  <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">
                    Giá Vé Cơ Bản Từ
                  </span>
                  <p className="text-2xl font-black text-brand-600 leading-tight">
                    {journey.basePrice.toLocaleString('vi-VN')}đ
                  </p>
                  <span
                    className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full ${
                      availableSeatsCount > 5
                        ? 'bg-green-50 text-green-600'
                        : 'bg-amber-50 text-amber-600'
                    }`}
                  >
                    Còn {availableSeatsCount} ghế trống
                  </span>
                </div>

                <Link
                  to={`/journey/${journey.id}`}
                  className="bg-brand-600 hover:bg-brand-700 text-white font-bold px-6 py-3 rounded-2xl shadow-lg shadow-brand-100 transition-all hover:scale-[1.02]"
                >
                  Chọn Vé
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
