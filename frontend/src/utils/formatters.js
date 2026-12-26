export const formatVND = (amount) => {
  if (!amount && amount !== 0) return 'Thỏa thuận';
  if (amount >= 1000000) {
    const million = amount / 1000000;
    return `${million % 1 === 0 ? million : million.toFixed(1)} triệu/tháng`;
  }
  return `${amount.toLocaleString('vi-VN')} đ/tháng`;
};

export const formatPricePerM2 = (price, area) => {
  if (!price || !area) return '';
  const pricePerM2 = Math.round(price / area);
  return `${(pricePerM2 / 1000).toFixed(0)}k đ/m²`;
};

export const AMENITIES_LIST = [
  { id: 'air_conditioner', label: 'Điều hòa', icon: 'Wind' },
  { id: 'heater', label: 'Nóng lạnh', icon: 'Flame' },
  { id: 'washing_machine', label: 'Máy giặt', icon: 'Shirt' },
  { id: 'parking', label: 'Chỗ để xe', icon: 'Car' },
  { id: 'elevator', label: 'Thang máy', icon: 'ArrowUpCircle' },
  { id: 'no_owner', label: 'Không chung chủ', icon: 'Key' },
  { id: 'free_time', label: 'Giờ giấc tự do', icon: 'Clock' },
  { id: 'balcony', label: 'Ban công', icon: 'Sun' },
  { id: 'kitchen', label: 'Bếp ăn', icon: 'Utensils' },
  { id: 'mezzanine', label: 'Gác xép', icon: 'Layers' },
  { id: 'fingerprint_lock', label: 'Khóa vân tay', icon: 'Lock' },
  { id: 'swimming_pool', label: 'Hồ bơi', icon: 'Waves' },
  { id: 'gym', label: 'Phòng Gym', icon: 'Dumbbell' },
  { id: 'security_guard', label: 'Bảo vệ 24/7', icon: 'ShieldCheck' },
];

export const PROPERTY_TYPES = [
  { id: 'all', label: 'Tất cả loại hình' },
  { id: 'room', label: 'Phòng trọ giá rẻ' },
  { id: 'studio', label: 'Chung cư mini / Studio' },
  { id: 'apartment', label: 'Căn hộ chung cư' },
  { id: 'house', label: 'Nhà nguyên căn' },
];
