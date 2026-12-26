import React, { useState } from 'react';
import { X, Plus, Image as ImageIcon, MapPin, DollarSign, Zap, CheckCircle2, Building2, Map, Check, Upload, Trash2, Link } from 'lucide-react';
import { AMENITIES_LIST, PROPERTY_TYPES } from '../utils/formatters';
import LocationPickerMap from './LocationPickerMap';

export default function PostPropertyModal({ onClose, onAddProperty }) {
  const [formData, setFormData] = useState({
    title: '',
    type: 'studio',
    price: 4000000,
    deposit: 4000000,
    area: 25,
    city: 'Hà Nội',
    district: 'Cầu Giấy',
    ward: 'Dịch Vọng Hậu',
    street: 'Xuân Thủy',
    full_address: 'Số 15 Ngõ 130 Xuân Thủy, Dịch Vọng Hậu, Cầu Giấy, Hà Nội',
    lat: 21.0368,
    lng: 105.7831,
    description: '',
    electricity: 3800,
    water: 100000,
    water_unit: 'person',
    internet: 100000,
    service: 150000,
    amenities: ['air_conditioner', 'heater', 'washing_machine', 'parking', 'no_owner', 'free_time'],
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80'
    ]
  });

  const [imageUrlInput, setImageUrlInput] = useState('');
  const [isMapOpen, setIsMapOpen] = useState(false);

  const toggleAmenity = (id) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(id)
        ? prev.amenities.filter((a) => a !== id)
        : [...prev.amenities, id]
    }));
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput) return;
    setFormData((prev) => ({ ...prev, images: [...prev.images, imageUrlInput] }));
    setImageUrlInput('');
  };

  const handleLocalFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file) => {
      if (!file.type.startsWith('image/')) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const base64Url = event.target.result;
        setFormData((prev) => ({
          ...prev,
          images: [...prev.images, base64Url]
        }));
      };
      reader.readAsDataURL(file);
    });

    // Reset input value so re-selecting same file works
    e.target.value = '';
  };

  const handleRemoveImage = (indexToRemove) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== indexToRemove)
    }));
  };

  const handleConfirmMapLocation = (lat, lng, formattedAddress) => {
    setFormData((prev) => {
      let nextCity = prev.city;
      let nextDistrict = prev.district;

      if (formattedAddress) {
        const lower = formattedAddress.toLowerCase();
        if (lower.includes('hồ chí minh') || lower.includes('tp.hcm') || lower.includes('thủ đức')) {
          nextCity = 'TP. Hồ Chí Minh';
        } else if (lower.includes('hà nội')) {
          nextCity = 'Hà Nội';
        }

        const parts = formattedAddress.split(',').map((s) => s.trim());
        const matchedDistrict = parts.find((p) =>
          /^(quận|huyện|thị xã|tp\.?\s|thành phố thủ đức|phường\s)/i.test(p)
        );
        if (matchedDistrict) {
          nextDistrict = matchedDistrict;
        }
      }

      return {
        ...prev,
        lat,
        lng,
        city: nextCity,
        district: nextDistrict,
        full_address: formattedAddress || prev.full_address
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title) return;

    const fullAddr = formData.full_address || `${formData.street}, ${formData.ward}, ${formData.district}, ${formData.city}`;

    const newProperty = {
      id: `prop-${Date.now()}`,
      title: formData.title,
      slug: formData.title.toLowerCase().replace(/ /g, '-'),
      type: formData.type,
      price: Number(formData.price),
      deposit: Number(formData.deposit),
      area: Number(formData.area),
      address: {
        city: formData.city,
        district: formData.district,
        ward: formData.ward,
        street: formData.street,
        full_address: fullAddr,
        location: {
          type: 'Point',
          coordinates: [Number(formData.lng), Number(formData.lat)]
        }
      },
      expenses: {
        electricity: Number(formData.electricity),
        water: Number(formData.water),
        water_unit: formData.water_unit,
        internet: Number(formData.internet),
        service: Number(formData.service)
      },
      amenities: formData.amenities,
      images: formData.images.length > 0 ? formData.images : ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80'],
      description: formData.description,
      status: "pending",
      views: 1,
      created_at: new Date().toISOString()
    };

    onAddProperty(newProperty);
    alert("🎉 Tạo bài đăng thành công! Bài đăng của bạn đang ở trạng thái CHỜ ADMIN DUYỆT trước khi hiển thị công khai.");
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 max-h-[90vh] flex flex-col animate-fadeIn">
          
          {/* Modal Header */}
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Đăng tin cho thuê phòng trọ / căn hộ mới</h3>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-slate-900 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6 flex-1 text-sm">
            
            {/* Section 1: Thông tin cơ bản */}
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-xs border-b pb-1">1. Thông tin cơ bản</h4>
              
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tiêu đề tin đăng *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Cho thuê phòng trọ khép kín full đồ Xuân Thủy Cầu Giấy..."
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Loại hình</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  >
                    <option value="room">Phòng trọ giá rẻ</option>
                    <option value="studio">Chung cư mini / Studio</option>
                    <option value="apartment">Căn hộ chung cư</option>
                    <option value="house">Nhà nguyên căn</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Giá thuê (VNĐ/tháng) *</label>
                  <input
                    type="number"
                    required
                    step="100000"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none font-bold text-brand-600"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Diện tích (m²) *</label>
                  <input
                    type="number"
                    required
                    value={formData.area}
                    onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none font-semibold text-slate-800"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Địa chỉ & Bản đồ vị trí */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-1">
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-xs">2. Địa chỉ tài sản & Bản đồ vị trí</h4>
                <button
                  type="button"
                  onClick={() => setIsMapOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1 bg-teal-50 text-teal-700 border border-teal-200 rounded-xl text-xs font-bold hover:bg-teal-100 transition-colors cursor-pointer"
                >
                  <Map className="w-4 h-4 text-teal-600" />
                  <span>🗺 Mở bản đồ chọn vị trí (Ghim tọa độ)</span>
                </button>
              </div>

              {/* Ô nhập địa chỉ cụ thể */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Địa chỉ cụ thể tài sản *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="VD: Số 15 Ngõ 130 Xuân Thủy, Phường Dịch Vọng Hậu, Cầu Giấy, Hà Nội"
                    value={formData.full_address}
                    onChange={(e) => setFormData({ ...formData, full_address: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 outline-none font-medium"
                  />
                </div>
              </div>

              {/* City, District, Street Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tỉnh / Thành phố</label>
                  <select
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  >
                    <option value="Hà Nội">Hà Nội</option>
                    <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Quận / Huyện</label>
                  <input
                    type="text"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tên đường / Số nhà</label>
                  <input
                    type="text"
                    value={formData.street}
                    onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
              </div>

              {/* Pin Location Badge Banner */}
              <div className="p-3 bg-slate-100 rounded-2xl border border-slate-200 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-teal-500 text-white flex items-center justify-center font-bold">
                    <MapPin className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-800">Vị trí ghim trên bản đồ (MongoDB 2dsphere):</span>
                    <span className="block text-slate-500 text-[11px]">
                      Lat: <code className="text-teal-700 font-bold">{formData.lat.toFixed(5)}</code>, Lng: <code className="text-teal-700 font-bold">{formData.lng.toFixed(5)}</code>
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsMapOpen(true)}
                  className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Đổi vị trí ghim
                </button>
              </div>

            </div>

            {/* Section 3: Bảng chi phí */}
            <div className="space-y-3">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-xs border-b pb-1">3. Chi phí hàng tháng</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Tiền điện (đ/kWh)</label>
                  <input
                    type="number"
                    value={formData.electricity}
                    onChange={(e) => setFormData({ ...formData, electricity: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Tiền nước (đ/đơn vị)</label>
                  <input
                    type="number"
                    value={formData.water}
                    onChange={(e) => setFormData({ ...formData, water: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Tiền Internet (đ/tháng)</label>
                  <input
                    type="number"
                    value={formData.internet}
                    onChange={(e) => setFormData({ ...formData, internet: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Phí dịch vụ chung</label>
                  <input
                    type="number"
                    value={formData.service}
                    onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
            </div>

            {/* Section 4: Tiện ích */}
            <div className="space-y-3">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-xs border-b pb-1">4. Tiện ích đi kèm</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {AMENITIES_LIST.map((item) => {
                  const isChecked = formData.amenities.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleAmenity(item.id)}
                      className={`p-2.5 rounded-xl border text-xs font-medium flex items-center gap-2 transition-all cursor-pointer ${
                        isChecked
                          ? 'border-brand-500 bg-brand-50 text-brand-700 font-bold'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-md border flex items-center justify-center ${isChecked ? 'bg-brand-600 border-brand-600 text-white' : 'border-slate-300 bg-white'}`}>
                        {isChecked && <CheckCircle2 className="w-3 h-3" />}
                      </div>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section 5: Mô tả & Upload Hình ảnh (Local Files & URL) */}
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-xs border-b pb-1">5. Mô tả & Hình ảnh phòng</h4>
              
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mô tả chi tiết phòng trọ</label>
                <textarea
                  rows={3}
                  placeholder="Mô tả về giờ giấc, tiện ích xung quanh, không gian phòng..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>

              {/* Upload Image Section Dual Mode */}
              <div className="space-y-3">
                <label className="block font-semibold text-slate-700">Tải ảnh phòng trọ (Tải tệp từ máy hoặc dán URL)</label>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  
                  {/* Option A: Upload Local Image File */}
                  <label htmlFor="local-file-upload" className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-brand-300 hover:border-brand-500 bg-brand-50/50 hover:bg-brand-50 rounded-2xl cursor-pointer transition-all group text-center">
                    <input
                      id="local-file-upload"
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleLocalFileUpload}
                      className="hidden"
                    />
                    <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center mb-2 shadow-md shadow-brand-500/20 group-hover:scale-110 transition-transform">
                      <Upload className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-brand-900 text-xs">📷 Tải ảnh từ máy tính của bạn</span>
                    <span className="text-[11px] text-slate-500 mt-0.5">Hỗ trợ JPG, PNG, WEBP (Chọn được nhiều ảnh)</span>
                  </label>

                  {/* Option B: Paste Image URL */}
                  <div className="p-4 border border-slate-200 bg-slate-50 rounded-2xl flex flex-col justify-between space-y-2">
                    <span className="font-bold text-slate-700 text-xs flex items-center gap-1.5">
                      <Link className="w-3.5 h-3.5 text-slate-500" />
                      <span>Hoặc dán Link URL ảnh công khai</span>
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        placeholder="https://images.unsplash.com/..."
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        className="flex-1 p-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-brand-500 outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddImageUrl}
                        className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs cursor-pointer shrink-0 transition-colors"
                      >
                        Thêm
                      </button>
                    </div>
                  </div>

                </div>

                {/* Selected Image Previews Grid with Delete Button */}
                <div>
                  <span className="block text-xs font-bold text-slate-600 mb-2">
                    Danh sách ảnh đã đính kèm ({formData.images.length} ảnh):
                  </span>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {formData.images.map((img, idx) => (
                      <div key={idx} className="relative group rounded-2xl overflow-hidden border border-slate-200 shadow-xs h-24 bg-slate-100">
                        <img src={img} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                        
                        {/* Image Index Badge */}
                        <span className="absolute top-1.5 left-1.5 bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-xs">
                          {idx === 0 ? 'Ảnh bìa' : `Ảnh ${idx + 1}`}
                        </span>

                        {/* Delete Image Overlay Button */}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute top-1.5 right-1.5 p-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-full shadow-md opacity-90 hover:opacity-100 transition-all cursor-pointer"
                          title="Xóa ảnh này"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-gradient-to-r from-brand-600 to-teal-500 hover:from-brand-700 hover:to-teal-600 text-white font-bold rounded-xl shadow-md transition-all active:scale-95 cursor-pointer"
              >
                Tạo Bài Đăng Mới
              </button>
            </div>

          </form>

        </div>
      </div>

      {/* Interactive Location Picker Map Modal */}
      {isMapOpen && (
        <LocationPickerMap
          initialLat={formData.lat}
          initialLng={formData.lng}
          city={formData.city}
          onConfirmLocation={handleConfirmMapLocation}
          onClose={() => setIsMapOpen(false)}
        />
      )}
    </>
  );
}
