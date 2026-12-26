import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Check, Search, Navigation, Compass, Loader2, Sparkles, Building } from 'lucide-react';
import axios from 'axios';

// Premium animated SVG marker pin icon for Leaflet
const createPinIcon = (isDragging = false) => L.divIcon({
  className: 'custom-map-pin-container',
  html: `
    <div style="
      position: relative;
      transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
      transform: ${isDragging ? 'scale(1.25) translateY(-8px)' : 'scale(1)'};
    ">
      <div style="
        background: linear-gradient(135deg, #0284c7, #0d9488);
        width: 38px;
        height: 38px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 8px 20px rgba(2, 132, 199, 0.45);
        border: 2.5px solid #ffffff;
      ">
        <div style="
          width: 12px;
          height: 12px;
          background: #ffffff;
          border-radius: 50%;
          transform: rotate(45deg);
          box-shadow: inset 0 2px 4px rgba(0,0,0,0.2);
        "></div>
      </div>
      <div style="
        width: 14px;
        height: 6px;
        background: rgba(0,0,0,0.25);
        border-radius: 50%;
        margin: 2px auto 0 auto;
        filter: blur(2px);
      "></div>
    </div>
  `,
  iconSize: [38, 44],
  iconAnchor: [19, 44],
});

// Component to handle map click & viewport invalidation
function MapController({ center, onLocationChange }) {
  const map = useMap();

  useEffect(() => {
    // Invalidate map size to prevent white tile glitches when modal mounts
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 200);
    return () => clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    if (center) {
      map.flyTo(center, 16, { animate: true, duration: 1.2 });
    }
  }, [center, map]);

  useMapEvents({
    click(e) {
      onLocationChange(e.latlng.lat, e.latlng.lng);
    },
  });

  return null;
}

export default function LocationPickerMap({
  initialLat = 21.0285,
  initialLng = 105.8542,
  city = 'Hà Nội',
  onConfirmLocation,
  onClose
}) {
  const defaultCityCenter = city === 'TP. Hồ Chí Minh' 
    ? { lat: 10.7769, lng: 106.7009 } 
    : { lat: 21.0285, lng: 105.8542 };

  const [position, setPosition] = useState({
    lat: initialLat || defaultCityCenter.lat,
    lng: initialLng || defaultCityCenter.lng
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [addressPreview, setAddressPreview] = useState('Đang cập nhật địa chỉ...');
  const [isLocatingGPS, setIsLocatingGPS] = useState(false);
  const [isDraggingPin, setIsDraggingPin] = useState(false);

  const searchDebounceTimer = useRef(null);

  // Auto reverse-geocode on coordinate change
  useEffect(() => {
    const reverseGeocode = async () => {
      try {
        const res = await axios.get(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.lat}&lon=${position.lng}&accept-language=vi`
        );
        if (res.data && res.data.display_name) {
          setAddressPreview(res.data.display_name);
        }
      } catch (e) {
        setAddressPreview(`Vị trí: ${position.lat.toFixed(5)}, ${position.lng.toFixed(5)}`);
      }
    };
    reverseGeocode();
  }, [position]);

  // Handle autocomplete live suggestions as user types
  const handleSearchInputChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);

    if (searchDebounceTimer.current) {
      clearTimeout(searchDebounceTimer.current);
    }

    if (!val || val.trim().length < 2) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }

    searchDebounceTimer.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await axios.get(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            val + ', Việt Nam'
          )}&limit=5&accept-language=vi`
        );
        if (res.data && res.data.length > 0) {
          setSuggestions(res.data);
          setShowDropdown(true);
        } else {
          setSuggestions([]);
        }
      } catch (err) {
        setSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    }, 350);
  };

  const handleSelectSuggestion = (item) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    setPosition({ lat, lng });
    setAddressPreview(item.display_name);
    setSearchQuery(item.display_name.split(',')[0]);
    setShowDropdown(false);
  };

  // Quick Preset District Pills
  const quickPresets = city === 'TP. Hồ Chí Minh' ? [
    { label: 'Q.1', lat: 10.7769, lng: 106.7009 },
    { label: 'Bình Thạnh', lat: 10.8032, lng: 106.7145 },
    { label: 'Tân Bình', lat: 10.8125, lng: 106.6667 },
    { label: 'Q.7', lat: 10.7327, lng: 106.7176 },
    { label: 'Thủ Đức', lat: 10.8505, lng: 106.7719 },
  ] : [
    { label: 'Cầu Giấy', lat: 21.0368, lng: 105.7831 },
    { label: 'Đống Đa', lat: 21.0224, lng: 105.8089 },
    { label: 'Thanh Xuân', lat: 20.9972, lng: 105.7978 },
    { label: 'Bách Khoa', lat: 21.0048, lng: 105.8456 },
    { label: 'Nam Từ Liêm', lat: 21.0174, lng: 105.7645 },
  ];

  // Instant GPS Geolocation
  const handleCurrentGPS = () => {
    if (!navigator.geolocation) {
      alert('Trình duyệt của bạn không hỗ trợ định vị GPS.');
      return;
    }

    setIsLocatingGPS(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setIsLocatingGPS(false);
      },
      (err) => {
        alert('Không thể truy cập GPS vị trí của bạn. Vui lòng chọn trên bản đồ.');
        setIsLocatingGPS(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleConfirm = () => {
    onConfirmLocation(position.lat, position.lng, addressPreview);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col h-[88vh] max-h-[750px] relative">
        
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 text-white flex items-center justify-between shadow-md z-20">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-teal-400 to-emerald-500 flex items-center justify-center text-white font-extrabold shadow-md shadow-teal-500/30">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base tracking-tight">Ghim Vị Trí Bất Động Sản Trên Bản Đồ</h3>
              <p className="text-slate-300 text-[11px]">Click bản đồ, chọn gợi ý địa chỉ hoặc dùng GPS để chọn vị trí chuẩn nhất</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Đóng
          </button>
        </div>

        {/* Search Header & Autocomplete Dropdown */}
        <div className="p-3 bg-slate-50 border-b border-slate-200 z-20 relative space-y-2">
          
          {/* Search Input Bar */}
          <div className="relative">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
              <input
                type="text"
                placeholder="Nhập địa chỉ hoặc tên khu vực (VD: Ngõ 130 Xuân Thủy, Cầu Giấy)..."
                value={searchQuery}
                onChange={handleSearchInputChange}
                onFocus={() => { if (suggestions.length > 0) setShowDropdown(true); }}
                className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-brand-500 outline-none shadow-xs"
              />
              {isSearching && (
                <Loader2 className="w-4 h-4 text-brand-600 animate-spin absolute right-3.5" />
              )}
            </div>

            {/* Autocomplete Dropdown List */}
            {showDropdown && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-fadeIn divide-y divide-slate-100">
                <div className="px-3 py-1.5 bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Gợi ý địa chỉ từ bản đồ
                </div>
                {suggestions.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectSuggestion(item)}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-brand-50/80 transition-colors flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900 block line-clamp-1">{item.display_name.split(',')[0]}</span>
                      <span className="text-[11px] text-slate-500 line-clamp-1">{item.display_name}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Location Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar text-[11px]">
            <span className="font-bold text-slate-400 shrink-0 uppercase tracking-wider text-[10px]">
              Khu vực nhanh:
            </span>
            {quickPresets.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setPosition({ lat: preset.lat, lng: preset.lng });
                  setShowDropdown(false);
                }}
                className="px-2.5 py-1 rounded-full bg-white border border-slate-200 hover:border-brand-500 text-slate-700 hover:text-brand-600 font-semibold shrink-0 transition-colors shadow-2xs cursor-pointer flex items-center gap-1"
              >
                <Building className="w-3 h-3 text-slate-400" />
                <span>{preset.label}</span>
              </button>
            ))}
          </div>

        </div>

        {/* Map Canvas */}
        <div className="flex-1 relative w-full h-full bg-slate-100 z-10">
          <MapContainer
            center={[position.lat, position.lng]}
            zoom={16}
            style={{ width: '100%', height: '100%' }}
            zoomControl={false}
          >
            {/* Free OpenStreetMap Tiles (No API key required) */}
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              maxZoom={19}
            />

            <Marker
              position={[position.lat, position.lng]}
              icon={createPinIcon(isDraggingPin)}
              draggable={true}
              eventHandlers={{
                dragstart: () => setIsDraggingPin(true),
                dragend: (e) => {
                  setIsDraggingPin(false);
                  const newPos = e.target.getLatLng();
                  setPosition({ lat: newPos.lat, lng: newPos.lng });
                },
              }}
            />

            <MapController
              center={[position.lat, position.lng]}
              onLocationChange={(lat, lng) => setPosition({ lat, lng })}
            />
          </MapContainer>

          {/* Floating Action: Current GPS Location Button */}
          <button
            type="button"
            onClick={handleCurrentGPS}
            disabled={isLocatingGPS}
            className="absolute bottom-5 right-5 z-[1000] bg-white text-slate-800 p-3 rounded-2xl shadow-xl border border-slate-200 hover:bg-slate-50 transition-all active:scale-95 flex items-center gap-2 cursor-pointer text-xs font-bold"
            title="Định vị trí hiện tại của tôi"
          >
            <Compass className={`w-5 h-5 text-brand-600 ${isLocatingGPS ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Vị Trí Hiện Tại Của Tôi</span>
          </button>

          {/* Floating Tip Box */}
          <div className="absolute top-3 left-3 z-[1000] bg-slate-900/85 text-white backdrop-blur-md px-3.5 py-2 rounded-2xl text-xs font-semibold shadow-lg flex items-center gap-2 border border-white/10">
            <Sparkles className="w-4 h-4 text-teal-400" />
            <span>Click bản đồ hoặc kéo ghim để định vị chính xác</span>
          </div>

        </div>

        {/* Modal Footer: Address Preview & Confirm Action */}
        <div className="p-4 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 z-20">
          <div className="flex items-start gap-2 text-xs text-slate-700 max-w-xl">
            <Navigation className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-900 block">
                Tọa độ ghim: <code className="bg-slate-100 px-1.5 py-0.5 rounded text-brand-700 font-mono">{position.lat.toFixed(6)}, {position.lng.toFixed(6)}</code>
              </span>
              <span className="text-slate-500 text-[11px] line-clamp-1 font-medium">
                {addressPreview}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            <button
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 font-bold text-xs transition-colors cursor-pointer"
            >
              Hủy
            </button>
            <button
              onClick={handleConfirm}
              className="flex-1 sm:flex-initial px-5 py-2.5 bg-gradient-to-r from-brand-600 to-teal-500 hover:from-brand-700 hover:to-teal-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-brand-500/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Check className="w-4 h-4" />
              <span>Xác Nhận Vị Trí Này</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
