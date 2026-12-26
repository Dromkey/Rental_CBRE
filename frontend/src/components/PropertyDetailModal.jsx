import React, { useState } from 'react';
import { X, MapPin, Phone, ShieldCheck, Heart, Zap, Droplet, Wifi, DollarSign, Calendar, CheckCircle2 } from 'lucide-react';
import { formatVND, AMENITIES_LIST } from '../utils/formatters';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80';
const FALLBACK_AVATAR = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80';

export default function PropertyDetailModal({ property, onClose, onOpenInquiry, isFavorite, onToggleFavorite }) {
  const [selectedImgIndex, setSelectedImgIndex] = useState(0);

  if (!property) return null;

  const propId = property.id || property._id;
  const images = Array.isArray(property.images) && property.images.length > 0 ? property.images : [FALLBACK_IMAGE];
  const safeImgIndex = selectedImgIndex < images.length ? selectedImgIndex : 0;
  const address = property.address || {};
  const expenses = property.expenses || {};
  const amenities = Array.isArray(property.amenities) ? property.amenities : [];
  const landlord = property.landlord || {};

  const getAmenityDetails = (id) => AMENITIES_LIST.find((a) => a.id === id);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[92vh]">
        
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-brand-100 text-brand-700 font-bold text-xs uppercase tracking-wider">
              {property.type === 'room' ? 'Phòng trọ' : property.type === 'studio' ? 'Chung cư mini' : 'Căn hộ'}
            </span>
            <span className="text-slate-400 text-xs">• Mã tin: #{propId}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleFavorite && onToggleFavorite(propId)}
              className={`p-2 rounded-full border transition-all ${
                isFavorite ? 'bg-rose-50 border-rose-200 text-rose-600' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
              title="Lưu tin này"
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-white border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1">
          
          {/* Main Gallery */}
          <div className="space-y-3">
            <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden bg-slate-100 relative shadow-inner">
              <img
                src={images[safeImgIndex]}
                alt={property.title || 'Phòng cho thuê'}
                className="w-full h-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImgIndex(idx)}
                    className={`w-20 h-14 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                      safeImgIndex === idx ? 'border-brand-600 scale-105 shadow-md' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="thumb" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Main Info */}
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug mb-2">
              {property.title}
            </h1>

            <div className="flex items-center gap-2 text-sm text-slate-600 mb-4">
              <MapPin className="w-4 h-4 text-brand-600 shrink-0" />
              <span>{address.full_address || address.street || 'Chưa cập nhật địa chỉ'}</span>
            </div>

            {/* Key Stats Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
              <div>
                <span className="text-[11px] uppercase font-bold text-slate-400 block">Giá thuê</span>
                <span className="text-lg font-extrabold text-brand-600">{formatVND(property.price)}</span>
              </div>
              <div>
                <span className="text-[11px] uppercase font-bold text-slate-400 block">Diện tích</span>
                <span className="text-base font-bold text-slate-800">{property.area} m²</span>
              </div>
              <div>
                <span className="text-[11px] uppercase font-bold text-slate-400 block">Tiền đặt cọc</span>
                <span className="text-base font-bold text-slate-800">{formatVND(property.deposit)}</span>
              </div>
              <div>
                <span className="text-[11px] uppercase font-bold text-slate-400 block">Trạng thái</span>
                {property.status === 'rented' ? (
                  <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700 text-xs font-bold">
                    Đã cho thuê
                  </span>
                ) : property.status === 'pending' ? (
                  <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                    Chờ duyệt
                  </span>
                ) : property.status === 'rejected' ? (
                  <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
                    Bị từ chối
                  </span>
                ) : (
                  <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                    Còn trống
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Expenses Breakdown Table */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-brand-600" /> Bảng chi phí hàng tháng
            </h3>
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden text-sm">
              <div className="grid grid-cols-2 p-3 bg-slate-50 border-b border-slate-100 font-semibold text-slate-600">
                <span>Khoản chi</span>
                <span>Mức giá quy định</span>
              </div>
              <div className="divide-y divide-slate-100">
                <div className="grid grid-cols-2 p-3 flex items-center">
                  <span className="flex items-center gap-2 text-slate-700">
                    <Zap className="w-4 h-4 text-amber-500" /> Tiền điện
                  </span>
                  <span className="font-bold text-slate-900">{Number(expenses.electricity || 0).toLocaleString('vi-VN')} đ / kWh</span>
                </div>
                <div className="grid grid-cols-2 p-3 flex items-center">
                  <span className="flex items-center gap-2 text-slate-700">
                    <Droplet className="w-4 h-4 text-blue-500" /> Tiền nước
                  </span>
                  <span className="font-bold text-slate-900">
                    {Number(expenses.water || 0) > 0 ? `${Number(expenses.water).toLocaleString('vi-VN')} đ / ${expenses.water_unit === 'm3' ? 'm³' : 'người'}` : 'Bao trọn gói'}
                  </span>
                </div>
                <div className="grid grid-cols-2 p-3 flex items-center">
                  <span className="flex items-center gap-2 text-slate-700">
                    <Wifi className="w-4 h-4 text-emerald-500" /> Internet / Wifi
                  </span>
                  <span className="font-bold text-slate-900">
                    {Number(expenses.internet || 0) > 0 ? `${Number(expenses.internet).toLocaleString('vi-VN')} đ / tháng` : 'Miễn phí'}
                  </span>
                </div>
                <div className="grid grid-cols-2 p-3 flex items-center">
                  <span className="flex items-center gap-2 text-slate-700">
                    <ShieldCheck className="w-4 h-4 text-purple-500" /> Dịch vụ (vệ sinh, thang máy...)
                  </span>
                  <span className="font-bold text-slate-900">
                    {Number(expenses.service || 0) > 0 ? `${Number(expenses.service).toLocaleString('vi-VN')} đ / tháng` : 'Không có'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Amenities Grid */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">
              Tiện ích phòng trọ / căn hộ
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {amenities.length === 0 ? (
                <p className="text-xs text-slate-400 col-span-full">Chưa cập nhật tiện ích.</p>
              ) : (
                amenities.map((itemKey) => {
                  const item = getAmenityDetails(itemKey);
                  if (!item) return null;
                  return (
                    <div key={itemKey} className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs font-semibold text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-brand-600" />
                      <span>{item.label}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">
              Mô tả chi tiết từ chủ nhà
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded-2xl border border-slate-100">
              {property.description}
            </p>
          </div>

          {/* Landlord Card & Booking Actions */}
          <div className="bg-gradient-to-r from-slate-900 to-brand-950 p-5 rounded-2xl text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
            <div className="flex items-center gap-3">
              <img
                src={landlord.avatar || FALLBACK_AVATAR}
                alt={landlord.name || 'Chủ nhà'}
                className="w-12 h-12 rounded-full object-cover ring-2 ring-brand-400"
              />
              <div>
                <span className="text-[10px] uppercase font-bold text-teal-400 block">Chủ nhà tin cậy</span>
                <h4 className="font-bold text-base">{landlord.name || 'Chủ nhà'}</h4>
                <span className="text-xs text-slate-300">Đã xác minh CCCD & Giấy tờ phòng</span>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <a
                href={`tel:${landlord.phone || ''}`}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs transition-colors shadow-md"
              >
                <Phone className="w-4 h-4" />
                <span>{landlord.phone ? `Gọi ${landlord.phone}` : 'Liên hệ chủ nhà'}</span>
              </a>
              {property.status === 'rented' ? (
                <button
                  disabled
                  className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-600 text-slate-300 font-bold rounded-xl text-xs cursor-not-allowed"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Đã cho thuê</span>
                </button>
              ) : (
                <button
                  onClick={() => onOpenInquiry && onOpenInquiry(property)}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-xs transition-colors shadow-md cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Đặt lịch xem</span>
                </button>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
