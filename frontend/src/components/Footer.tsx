import React from 'react';
import { Train, Heart, Shield, Activity } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-2 text-white">
              <div className="p-1.5 bg-brand-600 rounded-lg">
                <Train className="h-5 w-5 text-white" />
              </div>
              <span className="font-extrabold text-lg tracking-tight">
                VINASAT EXPRESS
              </span>
            </div>
            <p className="text-sm leading-relaxed max-w-md">
              Hệ thống đặt vé tàu trực tuyến Premium. Mang lại trải nghiệm đặt vé nhanh chóng, 
              an toàn và tiện lợi trên mọi hành trình Bắc - Nam.
            </p>
            <div className="flex items-center space-x-4 text-xs">
              <span className="flex items-center text-slate-500">
                <Shield className="h-3.5 w-3.5 mr-1" /> Bảo mật SSL
              </span>
              <span className="flex items-center text-slate-500">
                <Activity className="h-3.5 w-3.5 mr-1" /> Hoạt động 24/7
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">Hành Trình</h3>
            <ul className="space-y-2 text-sm">
              <li>Ga Hà Nội - Ga Sài Gòn</li>
              <li>Ga Hà Nội - Ga Đà Nẵng</li>
              <li>Ga Đà Nẵng - Ga Sài Gòn</li>
              <li>Các tuyến tàu Thống Nhất</li>
            </ul>
          </div>

          {/* Legal / Contact */}
          <div>
            <h3 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">Hỗ Trợ</h3>
            <ul className="space-y-2 text-sm">
              <li>Điều khoản sử dụng</li>
              <li>Chính sách hoàn đổi trả</li>
              <li>Hotline: 1900 6464</li>
              <li>Email: hotro@vinasatexpress.vn</li>
            </ul>
          </div>
        </div>

        <hr className="border-slate-800 my-8" />

        {/* Bottom Panel */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 space-y-4 sm:space-y-0">
          <p>© 2026 Vinasat Express. Bảo lưu mọi quyền.</p>
          <p className="flex items-center">
            Thiết kế với <Heart className="h-3 w-3 text-red-500 mx-1 fill-red-500" /> bởi đội ngũ Vinasat
          </p>
        </div>
      </div>
    </footer>
  );
};
