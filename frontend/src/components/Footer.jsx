import React from 'react';
import { Building2, Phone, Mail, MapPin, Heart, ShieldCheck, Clock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 pt-12 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Col */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center font-bold">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">TAHA RENTALS</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Nền tảng tìm kiếm và cho thuê phòng trọ, chung cư mini, căn hộ chính chủ uy tín hàng đầu tại Việt Nam.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold text-sm mb-3">Về Chúng Tôi</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#" className="hover:text-white transition-colors">Giới thiệu TAHA Rentals</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Quy chế hoạt động</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Chính sách bảo mật</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Giải quyết tranh chấp</a></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-white font-bold text-sm mb-3">Danh Mục Cho Thuê</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#" className="hover:text-white transition-colors">Cho thuê phòng trọ Hà Nội</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Cho thuê phòng trọ TP.HCM</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Chung cư mini Cầu Giấy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Căn hộ chung cư Thủ Đức</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-bold text-sm mb-3">Tổng Đài Hỗ Trợ</h4>
            <div className="space-y-2 text-xs">
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-brand-500" />
                <span className="text-white font-bold text-sm">0988 123 456</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-brand-500" />
                <span>hotro@taharentals.vn</span>
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                <span>Tòa nhà TAHA Tower, 130 Xuân Thủy, Cầu Giấy, Hà Nội</span>
              </p>
            </div>
          </div>

        </div>

        <div className="pt-6 border-t border-slate-800 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 TAHA RENTALS. Tất cả quyền được bảo lưu.</p>
          <p className="flex items-center gap-1">
            Xây dựng với <Heart className="w-3.5 h-3.5 text-rose-500 fill-current" /> ReactJS, Tailwind CSS & Golang
          </p>
        </div>
      </div>
    </footer>
  );
}
