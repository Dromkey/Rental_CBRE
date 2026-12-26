import React from 'react';
import { AMENITIES_LIST } from '../utils/formatters';
import { Filter, Check } from 'lucide-react';

export default function FilterBar({ selectedAmenities, onToggleAmenity, totalResults }) {
  return (
    <div className="bg-white border-b border-slate-200 py-3 px-4 sm:px-6 lg:px-8 mb-6 sticky top-16 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
        
        {/* Results Counter */}
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping inline-block" />
          <span>Tìm thấy <strong className="text-brand-600 font-bold text-base">{totalResults}</strong> phòng cho thuê phù hợp</span>
        </div>

        {/* Quick Amenity Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none text-xs">
          <span className="text-slate-400 font-medium flex items-center gap-1 mr-1 shrink-0">
            <Filter className="w-3.5 h-3.5" /> Bộ lọc nhanh:
          </span>
          {AMENITIES_LIST.slice(0, 7).map((item) => {
            const isSelected = selectedAmenities.includes(item.id);
            return (
              <button
                key={item.id}
                onClick={() => onToggleAmenity(item.id)}
                className={`shrink-0 px-3 py-1.5 rounded-full border transition-all flex items-center gap-1 ${
                  isSelected
                    ? 'bg-brand-50 border-brand-500 text-brand-700 font-semibold shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {isSelected && <Check className="w-3 h-3 text-brand-600" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

      </div>
    </div>
  );
}
