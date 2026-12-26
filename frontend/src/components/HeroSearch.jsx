import React from 'react';
import { Search, MapPin, DollarSign, Home, SlidersHorizontal, Sparkles, Building2 } from 'lucide-react';
import { PROPERTY_TYPES } from '../utils/formatters';

export default function HeroSearch({
  searchQuery,
  setSearchQuery,
  selectedType,
  setSelectedType,
  priceRange,
  setPriceRange,
  selectedDistrict,
  setSelectedDistrict,
  selectedCity,
  onResetFilters
}) {
  const districtsByCity = {
    "Hà Nội": ["Tất cả Quận/Huyện", "Cầu Giấy", "Đống Đa", "Thanh Xuân", "Hai Bà Trưng", "Nam Từ Liêm", "Bắc Từ Liêm", "Hoàn Kiếm"],
    "TP. Hồ Chí Minh": ["Tất cả Quận/Huyện", "Bình Thạnh", "TP. Thủ Đức", "Tân Bình", "Quận 1", "Quận 7", "Quận 10", "Gò Vấp"],
  };

  const currentDistricts = districtsByCity[selectedCity] || ["Tất cả Quận/Huyện", "Cầu Giấy", "Đống Đa", "Bình Thạnh", "TP. Thủ Đức"];

  return (
    <div className="relative bg-slate-900 pt-8 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden rounded-b-3xl shadow-xl">
      {/* Background Overlay */}
      <div className="absolute inset-0 z-0 opacity-25 bg-[url('https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center filter blur-xs" />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/80 to-brand-950/50 z-0" />

      <div className="relative z-10 max-w-5xl mx-auto text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/30 text-teal-300 text-xs font-semibold mb-4 backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-teal-400" />
          <span>Hệ thống cho thuê phòng trọ & căn hộ uy tín hàng đầu</span>
        </div>

        {/* Heading */}
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight mb-3">
          Tìm <span className="bg-gradient-to-r from-teal-300 via-emerald-400 to-amber-300 bg-clip-text text-transparent">Phòng Trọ - Chung Cư</span> Ưng Ý Nhất
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto mb-8 font-light">
          Hàng ngàn phòng trọ sinh viên, chung cư mini, căn hộ cao cấp chính chủ, không chung chủ, giá tốt tại Hà Nội & TP.HCM.
        </p>

        {/* Property Type Tabs */}
        <div className="flex items-center justify-center flex-wrap gap-2 mb-6">
          {PROPERTY_TYPES.map((type) => (
            <button
              key={type.id}
              onClick={() => setSelectedType(type.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                selectedType === type.id
                  ? 'bg-gradient-to-r from-brand-600 to-teal-500 text-white shadow-lg shadow-brand-500/30 scale-105'
                  : 'bg-white/10 text-slate-200 hover:bg-white/20 backdrop-blur-md border border-white/10'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>

        {/* Search Bar Panel */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-2xl border border-slate-100 text-left grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          {/* Keyword Search */}
          <div className="relative">
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Từ khóa tìm kiếm
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Tên đường, đại học, khu vực..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-800"
              />
            </div>
          </div>

          {/* District Select */}
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Quận / Huyện
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-800 cursor-pointer"
              >
                {currentDistricts.map((d, i) => (
                  <option key={i} value={d === "Tất cả Quận/Huyện" ? "" : d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Price Range */}
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Khoảng giá (tháng)
            </label>
            <div className="relative">
              <DollarSign className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <select
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-800 cursor-pointer"
              >
                <option value="all">Tất cả mức giá</option>
                <option value="under-3">Dưới 3 triệu</option>
                <option value="3-5">Từ 3 - 5 triệu</option>
                <option value="5-8">Từ 5 - 8 triệu</option>
                <option value="above-8">Trên 8 triệu</option>
              </select>
            </div>
          </div>

          {/* Action / Reset */}
          <div className="flex items-end gap-2">
            <button
              onClick={() => {}}
              className="flex-1 bg-brand-600 hover:bg-brand-700 text-white font-bold py-2 px-4 rounded-xl text-sm shadow-md shadow-brand-600/30 transition-all flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" />
              <span>Tìm kiếm</span>
            </button>
            <button
              onClick={onResetFilters}
              title="Đặt lại bộ lọc"
              className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
