import React, { useEffect, useState } from "react";
import { adminApi, journeyApi } from "../../services/api";
import { Plus, Trash, Edit, Loader2 } from "lucide-react";

type AdminTab = "stations" | "routes" | "trains" | "journeys";

const formatCurrency = (value?: number | string | null) => {
  const numericValue = Number(value ?? 0);
  if (Number.isNaN(numericValue)) return "0đ";
  return `${numericValue.toLocaleString("vi-VN")}đ`;
};

const formatDate = (value?: string | Date | null) => {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("vi-VN");
};

const formatTime = (value?: string | Date | null) => {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const toDateTimeLocalValue = (value?: string | Date | null) => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const offsetDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000,
  );
  return offsetDate.toISOString().slice(0, 16);
};

const asArray = (value: any) => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  return [];
};

export const AdminCrud: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>("stations");
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [stations, setStations] = useState<any[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [trains, setTrains] = useState<any[]>([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "update">("create");
  const [editId, setEditId] = useState<number | null>(null);

  const [stationName, setStationName] = useState("");
  const [stationCode, setStationCode] = useState("");
  const [stationCity, setStationCity] = useState("");

  const [routeSourceId, setRouteSourceId] = useState("");
  const [routeDestId, setRouteDestId] = useState("");
  const [routeDistance, setRouteDistance] = useState("");
  const [routeDuration, setRouteDuration] = useState("");

  const [trainCode, setTrainCode] = useState("");
  const [trainName, setTrainName] = useState("");
  const [trainStatus, setTrainStatus] = useState("ACTIVE");
  const [numCarriages, setNumCarriages] = useState("3");

  const [journeyTrainId, setJourneyTrainId] = useState("");
  const [journeyRouteId, setJourneyRouteId] = useState("");
  const [journeyDeparture, setJourneyDeparture] = useState("");
  const [journeyArrival, setJourneyArrival] = useState("");
  const [journeyBasePrice, setJourneyBasePrice] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      let res;

      if (activeTab === "stations") res = await adminApi.getStations();
      if (activeTab === "routes") res = await adminApi.getRoutes();
      if (activeTab === "trains") res = await adminApi.getTrains();
      if (activeTab === "journeys") res = await adminApi.getJourneys();

      setData(asArray(res?.data));
    } catch (err) {
      console.error(err);
      setError("Không thể lấy danh sách dữ liệu.");
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchDropdowns = async () => {
    try {
      const [stationsRes, routesRes, trainsRes] = await Promise.all([
        journeyApi.getStations(),
        adminApi.getRoutes(),
        adminApi.getTrains(),
      ]);

      setStations(asArray(stationsRes.data));
      setRoutes(asArray(routesRes.data));
      setTrains(asArray(trainsRes.data));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
    fetchDropdowns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const clearForm = () => {
    setStationName("");
    setStationCode("");
    setStationCity("");

    setRouteSourceId(stations[0]?.id ? String(stations[0].id) : "");
    setRouteDestId(
      stations[1]?.id
        ? String(stations[1].id)
        : stations[0]?.id
          ? String(stations[0].id)
          : "",
    );
    setRouteDistance("");
    setRouteDuration("");

    setTrainCode("");
    setTrainName("");
    setTrainStatus("ACTIVE");
    setNumCarriages("3");

    setJourneyTrainId(trains[0]?.id ? String(trains[0].id) : "");
    setJourneyRouteId(routes[0]?.id ? String(routes[0].id) : "");
    setJourneyDeparture("");
    setJourneyArrival("");
    setJourneyBasePrice("");
  };

  const handleOpenCreate = () => {
    setModalMode("create");
    setEditId(null);
    clearForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: any) => {
    setModalMode("update");
    setEditId(item.id);
    setIsModalOpen(true);
    setError("");

    if (activeTab === "stations") {
      setStationName(item.name ?? "");
      setStationCode(item.code ?? "");
      setStationCity(item.city ?? "");
      return;
    }

    if (activeTab === "routes") {
      setRouteSourceId(
        item.sourceStationId ? String(item.sourceStationId) : "",
      );
      setRouteDestId(
        item.destinationStationId ? String(item.destinationStationId) : "",
      );
      setRouteDistance(item.distance != null ? String(item.distance) : "");
      setRouteDuration(
        item.estimatedDuration != null ? String(item.estimatedDuration) : "",
      );
      return;
    }

    if (activeTab === "trains") {
      setTrainCode(item.code ?? "");
      setTrainName(item.name ?? "");
      setTrainStatus(item.status ?? "ACTIVE");
      return;
    }

    if (activeTab === "journeys") {
      setJourneyTrainId(item.trainId ? String(item.trainId) : "");
      setJourneyRouteId(item.routeId ? String(item.routeId) : "");
      setJourneyDeparture(toDateTimeLocalValue(item.departureTime));
      setJourneyArrival(toDateTimeLocalValue(item.arrivalTime));
      setJourneyBasePrice(item.basePrice != null ? String(item.basePrice) : "");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa bản ghi này?")) return;

    setError("");

    try {
      if (activeTab === "stations") await adminApi.deleteStation(id);
      if (activeTab === "routes") await adminApi.deleteRoute(id);
      if (activeTab === "trains") await adminApi.deleteTrain(id);
      if (activeTab === "journeys") await adminApi.deleteJourney(id);

      await fetchData();
      await fetchDropdowns();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Không thể xóa bản ghi do ràng buộc khóa ngoại.",
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      if (activeTab === "stations") {
        const payload = {
          name: stationName.trim(),
          code: stationCode.trim().toUpperCase(),
          city: stationCity.trim(),
        };

        if (modalMode === "create") await adminApi.createStation(payload);
        else if (editId) await adminApi.updateStation(editId, payload);
      }

      if (activeTab === "routes") {
        const payload = {
          sourceStationId: Number(routeSourceId),
          destinationStationId: Number(routeDestId),
          distance: Number(routeDistance),
          estimatedDuration: Number(routeDuration),
        };

        if (modalMode === "create") await adminApi.createRoute(payload);
        else if (editId) await adminApi.updateRoute(editId, payload);
      }

      if (activeTab === "trains") {
        const payload = {
          code: trainCode.trim().toUpperCase(),
          name: trainName.trim(),
          status: trainStatus,
        };

        if (modalMode === "create") {
          const trainRes = await adminApi.createTrain(payload);
          const trainId = trainRes.data?.id;

          if (trainId && adminApi.createCarriage) {
            const carriageCount = Number(numCarriages) || 1;

            for (let i = 1; i <= carriageCount; i += 1) {
              await adminApi.createCarriage({
                trainId,
                name: `Toa ${i}`,
                type: i === carriageCount ? "SLEEPER" : "SEATING",
                totalSeats: i === carriageCount ? 8 : 12,
              });
            }
          }
        } else if (editId) {
          await adminApi.updateTrain(editId, payload);
        }
      }

      if (activeTab === "journeys") {
        const payload = {
          trainId: Number(journeyTrainId),
          routeId: Number(journeyRouteId),
          departureTime: journeyDeparture,
          arrivalTime: journeyArrival,
          basePrice: Number(journeyBasePrice),
        };

        if (modalMode === "create") await adminApi.createJourney(payload);
        else if (editId) await adminApi.updateJourney(editId, payload);
      }

      setIsModalOpen(false);
      await fetchData();
      await fetchDropdowns();
    } catch (err: any) {
      setError(err.response?.data?.message || "Lưu thông tin thất bại.");
    }
  };

  const tabLabel = (tab: AdminTab) => {
    if (tab === "stations") return "Ga Tàu";
    if (tab === "routes") return "Tuyến Đường";
    if (tab === "trains") return "Đoàn Tàu";
    return "Chuyến Đi";
  };

  return (
    <div className="space-y-8 py-6">
      <div className="flex justify-between items-center bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 leading-tight">
            Quản Lý Danh Mục CRUD
          </h1>
          <p className="text-slate-500 text-xs font-semibold mt-1">
            CRUD các nhà ga, tuyến đường, tàu hỏa và lập chuyến hành trình.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="bg-brand-600 hover:bg-brand-700 text-white font-bold px-4 py-2.5 rounded-2xl shadow-md transition-all flex items-center space-x-1"
        >
          <Plus className="h-4 w-4" />
          <span>Thêm Mới</span>
        </button>
      </div>

      <div className="flex bg-white rounded-2xl border border-slate-100 p-1.5 shadow-sm max-w-md">
        {(["stations", "routes", "trains", "journeys"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 font-bold text-xs py-2.5 rounded-xl transition-all ${
              activeTab === tab
                ? "bg-brand-600 text-white shadow-md"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tabLabel(tab)}
          </button>
        ))}
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-2xl border border-red-100 text-sm font-medium">
          {error}
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 overflow-hidden">
        {loading ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="h-8 w-8 text-brand-600 animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold text-xs uppercase tracking-wider">
                  <th className="pb-3 pr-4">ID</th>

                  {activeTab === "stations" && (
                    <>
                      <th className="pb-3 px-4">Tên Ga</th>
                      <th className="pb-3 px-4">Mã Ga</th>
                      <th className="pb-3 px-4">Thành Phố</th>
                    </>
                  )}

                  {activeTab === "routes" && (
                    <>
                      <th className="pb-3 px-4">Ga Đi → Ga Đến</th>
                      <th className="pb-3 px-4">Khoảng Cách</th>
                      <th className="pb-3 px-4">Thời Gian</th>
                    </>
                  )}

                  {activeTab === "trains" && (
                    <>
                      <th className="pb-3 px-4">Mã Tàu</th>
                      <th className="pb-3 px-4">Tên Tàu</th>
                      <th className="pb-3 px-4">Trạng Thái</th>
                    </>
                  )}

                  {activeTab === "journeys" && (
                    <>
                      <th className="pb-3 px-4">Tàu Khởi Hành</th>
                      <th className="pb-3 px-4">Tuyến Đi</th>
                      <th className="pb-3 px-4">Giờ Xuất Phát</th>
                      <th className="pb-3 px-4">Giá Vé Cơ Bản</th>
                    </>
                  )}

                  <th className="pb-3 pl-4 text-right">Thao Tác</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-50 font-semibold text-slate-700">
                {data.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-slate-400"
                    >
                      Chưa có dữ liệu.
                    </td>
                  </tr>
                )}

                {data.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="py-3.5 pr-4 text-slate-400 font-bold">
                      {item.id ?? "-"}
                    </td>

                    {activeTab === "stations" && (
                      <>
                        <td className="py-3.5 px-4 text-slate-900">
                          {item.name ?? "-"}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-brand-600">
                          {item.code ?? "-"}
                        </td>
                        <td className="py-3.5 px-4">{item.city ?? "-"}</td>
                      </>
                    )}

                    {activeTab === "routes" && (
                      <>
                        <td className="py-3.5 px-4 text-slate-900">
                          {item.sourceStation?.name ??
                            item.sourceStation?.code ??
                            "-"}{" "}
                          →{" "}
                          {item.destinationStation?.name ??
                            item.destinationStation?.code ??
                            "-"}
                        </td>
                        <td className="py-3.5 px-4">
                          {item.distance != null ? `${item.distance} km` : "-"}
                        </td>
                        <td className="py-3.5 px-4">
                          {item.estimatedDuration != null
                            ? `${item.estimatedDuration} phút`
                            : "-"}
                        </td>
                      </>
                    )}

                    {activeTab === "trains" && (
                      <>
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                          {item.code ?? "-"}
                        </td>
                        <td className="py-3.5 px-4">{item.name ?? "-"}</td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`font-bold ${
                              item.status === "ACTIVE"
                                ? "text-green-600"
                                : "text-slate-500"
                            }`}
                          >
                            {item.status ?? "-"}
                          </span>
                        </td>
                      </>
                    )}

                    {activeTab === "journeys" && (
                      <>
                        <td className="py-3.5 px-4 text-slate-900 font-bold">
                          {item.train?.name ?? item.train?.code ?? "-"}
                        </td>
                        <td className="py-3.5 px-4">
                          {item.route?.sourceStation?.code ?? "-"} →{" "}
                          {item.route?.destinationStation?.code ?? "-"}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-500">
                          {formatDate(item.departureTime)}{" "}
                          {formatTime(item.departureTime)}
                        </td>
                        <td className="py-3.5 px-4 text-brand-600">
                          {formatCurrency(item.basePrice)}
                        </td>
                      </>
                    )}

                    <td className="py-3.5 pl-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="p-2 hover:bg-slate-100 text-slate-500 hover:text-brand-600 rounded-xl transition-all"
                        title="Sửa"
                      >
                        <Edit className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-2 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-xl transition-all"
                        title="Xóa"
                      >
                        <Trash className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 border border-slate-100 space-y-6 max-h-[90vh] overflow-y-auto">
            <h3 className="font-extrabold text-lg text-slate-950">
              {modalMode === "create" ? "Tạo Bản Ghi Mới" : "Cập Nhật Bản Ghi"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              {activeTab === "stations" && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                      Tên nhà ga
                    </label>
                    <input
                      type="text"
                      required
                      value={stationName}
                      onChange={(e) => setStationName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white text-slate-800"
                      placeholder="Ga Đà Nẵng"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                      Mã nhà ga
                    </label>
                    <input
                      type="text"
                      required
                      value={stationCode}
                      onChange={(e) =>
                        setStationCode(e.target.value.toUpperCase())
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white text-slate-800"
                      placeholder="DAD"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                      Thành Phố
                    </label>
                    <input
                      type="text"
                      required
                      value={stationCity}
                      onChange={(e) => setStationCity(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white text-slate-800"
                      placeholder="Đà Nẵng"
                    />
                  </div>
                </div>
              )}

              {activeTab === "routes" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                        Ga đi
                      </label>
                      <select
                        required
                        value={routeSourceId}
                        onChange={(e) => setRouteSourceId(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 font-semibold"
                      >
                        <option value="">Chọn ga đi</option>
                        {stations.map((station) => (
                          <option key={station.id} value={station.id}>
                            {station.name ?? station.code}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                        Ga đến
                      </label>
                      <select
                        required
                        value={routeDestId}
                        onChange={(e) => setRouteDestId(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 font-semibold"
                      >
                        <option value="">Chọn ga đến</option>
                        {stations.map((station) => (
                          <option key={station.id} value={station.id}>
                            {station.name ?? station.code}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                      Khoảng cách (km)
                    </label>
                    <input
                      type="number"
                      required
                      value={routeDistance}
                      onChange={(e) => setRouteDistance(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4"
                      placeholder="935"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                      Thời gian ước tính (phút)
                    </label>
                    <input
                      type="number"
                      required
                      value={routeDuration}
                      onChange={(e) => setRouteDuration(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4"
                      placeholder="1020"
                    />
                  </div>
                </div>
              )}

              {activeTab === "trains" && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                      Mã đoàn tàu
                    </label>
                    <input
                      type="text"
                      required
                      value={trainCode}
                      onChange={(e) =>
                        setTrainCode(e.target.value.toUpperCase())
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4"
                      placeholder="SE1"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                      Tên tàu
                    </label>
                    <input
                      type="text"
                      required
                      value={trainName}
                      onChange={(e) => setTrainName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4"
                      placeholder="Thống Nhất SE1"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                      Trạng thái
                    </label>
                    <select
                      value={trainStatus}
                      onChange={(e) => setTrainStatus(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INACTIVE">INACTIVE</option>
                      <option value="MAINTENANCE">MAINTENANCE</option>
                    </select>
                  </div>

                  {modalMode === "create" && (
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                        Số toa tàu khởi tạo
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        required
                        value={numCarriages}
                        onChange={(e) => setNumCarriages(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 font-extrabold text-brand-600"
                      />
                    </div>
                  )}
                </div>
              )}

              {activeTab === "journeys" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                        Chọn tàu
                      </label>
                      <select
                        required
                        value={journeyTrainId}
                        onChange={(e) => setJourneyTrainId(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4"
                      >
                        <option value="">Chọn tàu</option>
                        {trains.map((train) => (
                          <option key={train.id} value={train.id}>
                            {train.name ?? train.code}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                        Tuyến chạy
                      </label>
                      <select
                        required
                        value={journeyRouteId}
                        onChange={(e) => setJourneyRouteId(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4"
                      >
                        <option value="">Chọn tuyến</option>
                        {routes.map((route) => (
                          <option key={route.id} value={route.id}>
                            {route.sourceStation?.code ?? "-"} →{" "}
                            {route.destinationStation?.code ?? "-"}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                        Khởi hành
                      </label>
                      <input
                        type="datetime-local"
                        required
                        value={journeyDeparture}
                        onChange={(e) => setJourneyDeparture(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-3 text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                        Đến nơi
                      </label>
                      <input
                        type="datetime-local"
                        required
                        value={journeyArrival}
                        onChange={(e) => setJourneyArrival(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-3 text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                      Giá vé cơ bản (đ)
                    </label>
                    <input
                      type="number"
                      required
                      value={journeyBasePrice}
                      onChange={(e) => setJourneyBasePrice(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 font-bold text-slate-800"
                      placeholder="800000"
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl transition-all"
                >
                  Hủy bỏ
                </button>

                <button
                  type="submit"
                  className="flex-1 bg-brand-600 hover:bg-brand-700 text-white font-extrabold py-3 rounded-xl transition-all"
                >
                  Lưu Lại
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
