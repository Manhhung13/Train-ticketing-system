import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { journeyApi } from '../services/api';
import { Search, MapPin, Calendar, ArrowLeftRight, Award, Compass, HeartHandshake } from 'lucide-react';

interface Station {
  id: number;
  code: string;
  name: string;
  city: string;
}

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [stations, setStations] = useState<Station[]>([]);
  const [sourceId, setSourceId] = useState<string>('');
  const [destId, setDestId] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStations = async () => {
      try {
        const res = await journeyApi.getStations();
        setStations(res.data);
        if (res.data.length >= 2) {
          setSourceId(res.data[0].id.toString());
          setDestId(res.data[1].id.toString());
        }
      } catch (err) {
        console.error(err);
        setError('Không thể kết nối đến máy chủ. Vui lòng tải lại trang.');
      } finally {
        setLoading(false);
      }
    };
    fetchStations();
  }, []);

  const handleSwap = () => {
    const temp = sourceId;
    setSourceId(destId);
    setDestId(temp);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (sourceId === destId) {
      setError('Ga đi và ga đến không được trùng nhau!');
      return;
    }
    setError('');
    navigate(`/search?source=${sourceId}&destination=${destId}&date=${date}`);
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Search Section */}
      <div className="relative bg-gradient-to-br from-brand-800 to-brand-950 text-white py-24 overflow-hidden shadow-xl">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col items-center">
          <div className="text-center space-y-4 max-w-3xl mb-12 animate-slide-up">
            <span className="bg-brand-500/20 text-brand-300 font-extrabold text-xs uppercase tracking-widest px-4 py-1.5 rounded-full border border-brand-500/30">
              Vé Tàu Hỏa Trực Tuyến Thế Hệ Mới
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
              Tìm Hành Trình Yêu Thích Của Bạn
            </h1>
            <p className="text-brand-100 text-lg md:text-xl font-light">
              Đặt vé nhanh chóng, sơ đồ ghế 3D trực quan, thanh toán an toàn tiện lợi chỉ trong 3 phút.
            </p>
          </div>

          {/* Search Box */}
          <div className="w-full max-w-4xl bg-white text-slate-800 rounded-3xl shadow-2xl p-6 md:p-8 animate-slide-up glass-panel">
            {error && (
              <div className="mb-4 bg-red-50 text-red-600 px-4 py-3 rounded-xl border border-red-100 text-sm font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-7 gap-4 items-end">
              {/* Departure */}
              <div className="md:col-span-2 space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Ga Đi</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-brand-500" />
                  <select
                    value={sourceId}
                    onChange={(e) => setSourceId(e.target.value)}
                    className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all appearance-none cursor-pointer"
                    disabled={loading}
                  >
                    {stations.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Swap Button */}
              <div className="flex justify-center md:col-span-1 pb-1 md:pb-2">
                <button
                  type="button"
                  onClick={handleSwap}
                  className="p-3 bg-brand-50 hover:bg-brand-100 text-brand-600 rounded-full hover:scale-105 border border-brand-200 transition-all shadow-sm"
                  title="Đổi chiều ga đi/đến"
                >
                  <ArrowLeftRight className="h-5 w-5 rotate-90 md:rotate-0" />
                </button>
              </div>

              {/* Destination */}
              <div className="md:col-span-2 space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Ga Đến</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-brand-500" />
                  <select
                    value={destId}
                    onChange={(e) => setDestId(e.target.value)}
                    className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all appearance-none cursor-pointer"
                    disabled={loading}
                  >
                    {stations.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Departure Date */}
              <div className="md:col-span-1.5 space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Ngày Đi</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3.5 h-5 w-5 text-brand-500" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl pl-10 pr-3 py-3 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all cursor-pointer"
                  />
                </div>
              </div>

              {/* Search Button */}
              <div className="md:col-span-0.5 w-full">
                <button
                  type="submit"
                  className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-2xl py-3.5 px-6 shadow-lg shadow-brand-200 hover:shadow-brand-300 transition-all hover:scale-[1.02] flex items-center justify-center space-x-2"
                >
                  <Search className="h-5 w-5" />
                  <span className="md:hidden lg:inline">Tìm Kiếm</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Trust & Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Ưu Điểm Của Vinasat Express
          </h2>
          <p className="text-slate-500 text-base">
            Chúng tôi cam kết đem lại chất lượng dịch vụ vận chuyển hỏa xa tốt nhất Việt Nam.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm hover:shadow-md transition-all space-y-4">
            <div className="p-4 bg-brand-50 rounded-2xl text-brand-600 inline-block">
              <Award className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Dịch Vụ Hạng Premium</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Trang bị các toa tàu hiện đại, ghế ngồi mềm mại cao cấp, dịch vụ ăn uống và vệ sinh chất lượng cao suốt hành trình.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm hover:shadow-md transition-all space-y-4">
            <div className="p-4 bg-brand-50 rounded-2xl text-brand-600 inline-block">
              <Compass className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Đặt Ghế Linh Hoạt</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Hệ thống sơ đồ ghế ngồi thông minh hiển thị thời gian thực cho phép bạn tự do chọn vị trí ưng ý ngay trên điện thoại.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm hover:shadow-md transition-all space-y-4">
            <div className="p-4 bg-brand-50 rounded-2xl text-brand-600 inline-block">
              <HeartHandshake className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Hoàn Trả Trực Tuyến</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Thay đổi kế hoạch đột xuất? Trả vé trực tiếp cực kỳ an toàn qua phương thức xác thực mã OTP điện tử trong 60 giây.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
