import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const API = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auto-inject Bearer Token if present
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;

// --- API FUNCTIONS ---

// Auth
export const authApi = {
  login: (data: any) => API.post('/auth/login', data),
  register: (data: any) => API.post('/auth/register', data),
  getProfile: () => API.get('/auth/profile'),
};

// Journeys
export const journeyApi = {
  getStations: () => API.get('/journeys/stations'),
  search: (srcId: number, destId: number, date: string) =>
    API.get(`/journeys?sourceStationId=${srcId}&destinationStationId=${destId}&departureDate=${date}`),
  getDetails: (id: number) => API.get(`/journeys/${id}`),
  getSeatMap: (id: number) => API.get(`/journeys/${id}/seatmap`),
};

// Bookings
export const bookingApi = {
  create: (data: any) => API.post('/bookings', data),
  pay: (data: { bookingCode: string; success: boolean }) => API.post('/bookings/pay', data),
  lookup: (code: string, email: string, phone: string) =>
    API.get(`/bookings/lookup?bookingCode=${code}&email=${email}&phone=${phone}`),
  requestRefund: (data: { ticketId: number; email: string }) => API.post('/bookings/refund/request', data),
  confirmRefund: (data: { refundId: number; otp: string }) => API.post('/bookings/refund/confirm', data),
};

// Admin
export const adminApi = {
  getDashboard: () => API.get('/admin/dashboard'),
  
  // Stations CRUD
  getStations: () => API.get('/admin/stations'),
  createStation: (data: any) => API.post('/admin/stations', data),
  updateStation: (id: number, data: any) => API.put(`/admin/stations/${id}`, data),
  deleteStation: (id: number) => API.delete(`/admin/stations/${id}`),

  // Routes CRUD
  getRoutes: () => API.get('/admin/routes'),
  createRoute: (data: any) => API.post('/admin/routes', data),
  updateRoute: (id: number, data: any) => API.put(`/admin/routes/${id}`, data),
  deleteRoute: (id: number) => API.delete(`/admin/routes/${id}`),

  // Trains CRUD
  getTrains: () => API.get('/admin/trains'),
  createTrain: (data: any) => API.post('/admin/trains', data),
  updateTrain: (id: number, data: any) => API.put(`/admin/trains/${id}`, data),
  deleteTrain: (id: number) => API.delete(`/admin/trains/${id}`),

  // Carriages CRUD
  getCarriages: () => API.get('/admin/carriages'),
  createCarriage: (data: any) => API.post('/admin/carriages', data),
  updateCarriage: (id: number, data: any) => API.put(`/admin/carriages/${id}`, data),
  deleteCarriage: (id: number) => API.delete(`/admin/carriages/${id}`),

  // Journeys CRUD
  getJourneys: () => API.get('/admin/journeys'),
  createJourney: (data: any) => API.post('/admin/journeys', data),
  updateJourney: (id: number, data: any) => API.put(`/admin/journeys/${id}`, data),
  deleteJourney: (id: number) => API.delete(`/admin/journeys/${id}`),

  // Payments & Refunds
  getPayments: () => API.get('/admin/payments'),
  getRefunds: () => API.get('/admin/refunds'),
};
