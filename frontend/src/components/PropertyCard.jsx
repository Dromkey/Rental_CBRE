import React from 'react';
import { MapPin, Maximize2, Heart, Eye, Zap, Droplet, Wifi } from 'lucide-react';
import { formatVND, formatPricePerM2 } from '../utils/formatters';

export default function PropertyCard({ property, isFavorite, onToggleFavorite, onClickDetail }) {
  if (!property) return null;

  const propId = property.id || property._id;
  const typeBadgeMap = {
    room: { label: 'Phòng trọ', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    studio: { label: 'Chung cư mini', color: 'bg-teal-50 text-teal-700 border-teal-200' },
    apartment: { label: 'Căn hộ chung cư', color: 'bg-purple-50 text-purple-700 border-purple-200' },
    house: { label: 'Nhà nguyên căn', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  };

  const currentType = typeBadgeMap[property.type] || { label: 'Thuê phòng', color: 'bg-slate-100 text-slate-700' };

  const images = Array.isArray(property.images) ? property.images : [];
  const mainImage = images.length > 0 ? images[0] : 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80';
  const address = property.address || {};
  const expenses = property.expenses || {};
  const isRented = property.status === 'rented';

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col hover:-translate-y-1">
      {/* Image Banner */}
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden cursor-pointer" onClick={() => onClickDetail && onClickDetail(property)}>
        <img
          src={mainImage}
          alt={property.title || 'Room'}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-60" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold tracking-wide backdrop-blur-md ${currentType.color}`}>
            {currentType.label}
          </span>
          {isRented ? (
            <span className="px-2.5 py-0.5 rounded-full bg-slate-900/85 text-amber-300 border border-amber-400/40 text-[10px] font-bold uppercase tracking-wider backdrop-blur-xs">
              Đã cho thuê
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold uppercase tracking-wider">
              Mới
            </span>
          )}
        </div>

        {/* Favorite Heart Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (onToggleFavorite) onToggleFavorite(propId);
          }}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all cursor-pointer ${
            isFavorite
              ? 'bg-rose-500 text-white shadow-md scale-110'
              : 'bg-white/80 text-slate-600 hover:bg-white hover:text-rose-500'
          }`}
          title={isFavorite ? 'Bỏ lưu' : 'Lưu tin'}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>

        {/* Bottom Image Overlay Info */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs">
          <div className="flex items-center gap-2 font-medium bg-black/40 px-2.5 py-1 rounded-lg backdrop-blur-xs">
            <Maximize2 className="w-3.5 h-3.5 text-teal-300" />
            <span>{property.area || 0} m²</span>
            <span className="text-slate-300">•</span>
            <span>{formatPricePerM2(property.price || 0, property.area || 1)}</span>
          </div>
          <div className="flex items-center gap-1 bg-black/40 px-2 py-1 rounded-lg text-[11px]">
            <Eye className="w-3 h-3 text-slate-300" />
            <span>{property.views || 1}</span>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Title */}
          <h3
            onClick={() => onClickDetail && onClickDetail(property)}
            className="font-bold text-slate-800 text-base leading-snug line-clamp-2 hover:text-brand-600 cursor-pointer transition-colors mb-2"
          >
            {property.title || 'Phòng trọ cho thuê'}
          </h3>

          {/* Location */}
          <div className="flex items-start gap-1.5 text-xs text-slate-500 mb-3">
            <MapPin className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
            <span className="line-clamp-1">{address.full_address || address.street || 'Chưa cập nhật địa chỉ'}</span>
          </div>

          {/* Expenses Mini Badges */}
          <div className="flex items-center gap-2 text-[11px] text-slate-600 bg-slate-50 p-2 rounded-xl border border-slate-100 mb-3">
            <span className="flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-500" />
              {expenses.electricity > 0 ? `${expenses.electricity}k/kWh` : 'Miễn phí điện'}
            </span>
            <span className="text-slate-300">•</span>
            <span className="flex items-center gap-1">
              <Droplet className="w-3 h-3 text-blue-500" />
              {expenses.water > 0 ? `${expenses.water / 1000}k/${expenses.water_unit === 'm3' ? 'm³' : 'người'}` : 'Bao nước'}
            </span>
            <span className="text-slate-300">•</span>
            <span className="flex items-center gap-1">
              <Wifi className="w-3 h-3 text-emerald-500" />
              Wifi free
            </span>
          </div>
        </div>

        {/* Footer Price & Action */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Giá thuê chính chủ</span>
            <span className="text-lg font-extrabold text-brand-600">
              {formatVND(property.price || 0)}
            </span>
          </div>

          <button
            onClick={() => onClickDetail && onClickDetail(property)}
            className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-brand-600 text-white font-semibold text-xs transition-colors shadow-xs flex items-center gap-1 cursor-pointer"
          >
            <span>Xem chi tiết</span>
          </button>
        </div>

      </div>
    </div>
  );
}
