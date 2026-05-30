import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../store/AuthContext";
import { bookingApi } from "../services/api";
import {
  User,
  ClipboardList,
  Phone,
  Mail,
  ChevronLeft,
  CreditCard,
  Clock,
  AlertTriangle,
  Loader2,
} from "lucide-react";

interface SelectedSeat {
  id: number;
  seatNumber: string;
  price: number;
}

interface LocationState {
  journeyId: number;
  selectedSeats: SelectedSeat[];
}

interface PassengerFormData {
  passengerName: string;
  passengerIdCard: string;
  seatId: number;
  seatNumber: string;
  price: number;
}

export const PassengerDetails: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const state = location.state as LocationState | null;

  const [contactName, setContactName] = useState(user?.name || "");
  const [contactEmail, setContactEmail] = useState(user?.email || "");
  const [contactPhone, setContactPhone] = useState(user?.phone || "");
  const [passengers, setPassengers] = useState<PassengerFormData[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [timeLeft, setTimeLeft] = useState(600);

  useEffect(() => {
    if (!state || !state.selectedSeats || state.selectedSeats.length === 0) {
      setError("Thông tin đặt vé không hợp lệ.");
      return;
    }

    if (user) {
      setContactName(user.name || "");
      setContactEmail(user.email || "");
      setContactPhone(user.phone || "");
    }

    const initialPassengers = state.selectedSeats.map((seat) => ({
      passengerName: "",
      passengerIdCard: "",
      seatId: seat.id,
      seatNumber: seat.seatNumber,
      price: seat.price,
    }));

    setPassengers(initialPassengers);

    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setError("Hết thời gian giữ ghế. Vui lòng quay lại chọn ghế.");
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [state, user]);

  const handlePassengerChange = (
    index: number,
    field: "passengerName" | "passengerIdCard",
    value: string,
  ) => {
    setPassengers((prev) =>
      prev.map((passenger, passengerIndex) =>
        passengerIndex === index ? { ...passenger, [field]: value } : passenger,
      ),
    );
  };

  const handleSubmit = async (
    e?: React.FormEvent<HTMLFormElement> | React.MouseEvent<HTMLButtonElement>,
  ) => {
    e?.preventDefault();

    if (!state) {
      setError("Thông tin đặt vé không hợp lệ.");
      return;
    }

    setError("");

    if (!contactName.trim() || !contactEmail.trim() || !contactPhone.trim()) {
      setError("Vui lòng điền đầy đủ thông tin liên hệ.");
      return;
    }

    const hasEmptyPassenger = passengers.some(
      (p) => !p.passengerName.trim() || !p.passengerIdCard.trim(),
    );

    if (hasEmptyPassenger) {
      setError("Vui lòng nhập đầy đủ thông tin hành khách.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        contactName: contactName.trim(),
        contactEmail: contactEmail.trim(),
        contactPhone: contactPhone.trim(),
        journeyId: state.journeyId,
        seatIds: state.selectedSeats.map((seat) => seat.id),
        passengers: passengers.map((passenger) => ({
          passengerName: passenger.passengerName.trim(),
          passengerIdCard: passenger.passengerIdCard.trim(),
          seatId: passenger.seatId,
        })),
      };

      const res = await bookingApi.create(payload);

      navigate("/payment", {
        state: {
          bookingCode: res.data.bookingCode,
          totalAmount: res.data.totalAmount,
          contactEmail: contactEmail.trim(),
          contactPhone: contactPhone.trim(),
        },
      });
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          "Không thể tạo mã giữ vé. Ghế có thể đã bị giữ hoặc đã bán.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const formatSeatLabel = (seatNumber: string) => {
    const [carriage, seat] = seatNumber.split("-");

    if (!carriage || !seat) {
      return `Ghế: ${seatNumber}`;
    }

    return `Toa: ${carriage} - Ghế: ${seat}`;
  };

  const totalAmount =
    state?.selectedSeats.reduce((sum, seat) => sum + seat.price, 0) || 0;

  if (error && (!state || timeLeft === 0)) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <AlertTriangle className="h-12 w-12 text-red-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-800">Thông báo</h3>
        <p className="text-slate-500">{error}</p>
        <Link
          to="/"
          className="inline-block bg-brand-600 text-white font-bold px-6 py-2.5 rounded-xl shadow-md"
        >
          Quay lại trang chủ
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
      <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-8">
        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-3xl p-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Clock className="h-6 w-6 text-amber-600 animate-pulse" />
            <div>
              <p className="font-extrabold text-sm">
                Thời Gian Hoàn Tất Đơn Vé
              </p>
              <p className="text-xs text-amber-700 opacity-90">
                Vui lòng điền thông tin để giữ chỗ.
              </p>
            </div>
          </div>

          <span className="font-mono font-extrabold text-xl tracking-wider text-amber-800 bg-amber-100 px-3.5 py-1.5 rounded-xl">
            {formatTimer(timeLeft)}
          </span>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-3 rounded-2xl border border-red-100 text-sm font-medium">
            {error}
          </div>
        )}

        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 md:p-8 space-y-6">
          <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
            <Phone className="h-5 w-5 text-brand-600" />
            <span>Thông Tin Người Liên Hệ (Nhận Vé)</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Họ Tên
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
                  placeholder="Nguyen Van A"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Số Điện Thoại
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
                  placeholder="0123456789"
                />
              </div>
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Địa Chỉ Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
                  placeholder="name@example.com"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 md:p-8 space-y-8">
          <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
            <ClipboardList className="h-5 w-5 text-brand-600" />
            <span>Thông Tin Hành Khách Đi Tàu</span>
          </h2>

          <div className="space-y-6">
            {passengers.map((passenger, index) => (
              <div
                key={passenger.seatId}
                className="border-t border-slate-100 pt-6 first:border-0 first:pt-0 space-y-4"
              >
                <div className="flex justify-between items-center bg-slate-50 px-4 py-2 rounded-xl">
                  <span className="font-extrabold text-sm text-brand-600">
                    Hành khách #{index + 1}
                  </span>
                  <span className="text-xs font-bold text-slate-500">
                    {formatSeatLabel(passenger.seatNumber)}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Họ & Tên Hành Khách
                    </label>
                    <input
                      type="text"
                      required
                      value={passenger.passengerName}
                      onChange={(e) =>
                        handlePassengerChange(
                          index,
                          "passengerName",
                          e.target.value,
                        )
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
                      placeholder="NGUYEN VAN A"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Số CMND / CCCD / Hộ Chiếu
                    </label>
                    <input
                      type="text"
                      required
                      value={passenger.passengerIdCard}
                      onChange={(e) =>
                        handlePassengerChange(
                          index,
                          "passengerIdCard",
                          e.target.value,
                        )
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
                      placeholder="012345678912"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </form>

      <div className="space-y-6">
        <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 space-y-6">
          <div className="space-y-1">
            <h3 className="font-extrabold text-lg tracking-tight">
              Tóm Tắt Đơn Hàng
            </h3>
            <p className="text-slate-400 text-xs">
              Vui lòng hoàn thành thanh toán trong bước tiếp theo.
            </p>
          </div>

          <hr className="border-slate-800" />

          {state && (
            <div className="space-y-4">
              <div className="space-y-2.5 max-h-40 overflow-y-auto pr-2">
                {state.selectedSeats.map((seat) => (
                  <div
                    key={seat.id}
                    className="flex justify-between items-center text-sm"
                  >
                    <span className="font-semibold text-slate-300">
                      Ghế {seat.seatNumber}
                    </span>
                    <span className="font-bold text-brand-400">
                      {seat.price.toLocaleString()}đ
                    </span>
                  </div>
                ))}
              </div>

              <hr className="border-slate-800" />

              <div className="flex justify-between items-end">
                <span className="text-sm text-slate-400 font-semibold">
                  Tổng số tiền
                </span>
                <span className="text-2xl font-black text-brand-400">
                  {totalAmount.toLocaleString()}đ
                </span>
              </div>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="w-full bg-brand-600 hover:bg-brand-700 text-white font-extrabold py-4 px-6 rounded-2xl shadow-lg shadow-brand-900/50 hover:shadow-brand-600/30 hover:scale-[1.02] transition-all flex items-center justify-center space-x-2 disabled:bg-slate-700 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Đang Khóa Chỗ...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="h-5 w-5" />
                    <span>Tiến Hành Đặt Vé & Thanh Toán</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        <Link
          to={state?.journeyId ? `/journey/${state.journeyId}` : "/"}
          className="flex items-center space-x-1 font-bold text-slate-600 hover:text-brand-600 px-4 py-2 border border-slate-200 hover:border-brand-200 rounded-2xl bg-white shadow-sm transition-all justify-center w-full"
        >
          <ChevronLeft className="h-5 w-5" />
          <span>Quay Lại Chọn Ghế</span>
        </Link>
      </div>
    </div>
  );
};
