export const INITIAL_PROPERTIES = [
  {
    id: "prop-1",
    title: "Phòng trọ studio cao cấp full đồ - Cầu Giấy gần ĐH Quốc Gia",
    slug: "phong-tro-studio-cao-cap-full-do-cau-giay",
    description: "Phòng mới xây 100%, thoáng mát, trang bị đầy đủ điều hòa Inverter, bình nóng lạnh, tủ lạnh, gác xép cao đứng thoải mái, máy giặt chung sân phơi tầng 6. An ninh 24/7 khóa vân tay, không chung chủ, giờ giấc tự do.",
    type: "studio",
    price: 4200000,
    deposit: 4200000,
    area: 28,
    address: {
      city: "Hà Nội",
      district: "Cầu Giấy",
      ward: "Dịch Vọng Hậu",
      street: "Số 15 Ngõ 130 Xuân Thủy",
      full_address: "Số 15 Ngõ 130 Xuân Thủy, Dịch Vọng Hậu, Cầu Giấy, Hà Nội",
      location: { type: "Point", coordinates: [105.7831, 21.0368] }
    },
    expenses: {
      electricity: 3800,
      water: 100000,
      water_unit: "person",
      internet: 100000,
      service: 150000
    },
    amenities: [
      "air_conditioner", "heater", "washing_machine", "parking", "elevator", "no_owner", "free_time", "balcony", "fingerprint_lock"
    ],
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80"
    ],
    landlord: {
      name: "Nguyễn Văn Tuấn",
      phone: "0988123456",
      zalo_phone: "0988123456",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
    },
    status: "approved",
    views: 342,
    created_at: "2026-08-23T10:00:00Z"
  },
  {
    id: "prop-2",
    title: "Căn hộ chung cư mini 1PN + 1K - Đống Đa gần Vincom Nguyễn Chí Thanh",
    slug: "can-ho-chung-cu-mini-1pn-1k-dong-da",
    description: "Căn hộ thiết kế hiện đại sang trọng, phòng khách tách biệt phòng ngủ, có ban công trồng cây siêu chill. Nội thất cao cấp nhập khẩu, tủ bếp từ, hút mùi, sofa. Giờ giấc tự do 24/24.",
    type: "apartment",
    price: 6500000,
    deposit: 6500000,
    area: 40,
    address: {
      city: "Hà Nội",
      district: "Đống Đa",
      ward: "Láng Thượng",
      street: "Số 88 Ngõ 62 Nguyễn Chí Thanh",
      full_address: "Số 88 Ngõ 62 Nguyễn Chí Thanh, Láng Thượng, Đống Đa, Hà Nội",
      location: { type: "Point", coordinates: [105.8089, 21.0224] }
    },
    expenses: {
      electricity: 3500,
      water: 30000,
      water_unit: "m3",
      internet: 100000,
      service: 200000
    },
    amenities: [
      "air_conditioner", "heater", "washing_machine", "parking", "elevator", "kitchen", "balcony", "security_guard"
    ],
    images: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1000&q=80"
    ],
    landlord: {
      name: "Trần Thị Hương",
      phone: "0912987654",
      zalo_phone: "0912987654",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80"
    },
    status: "approved",
    views: 512,
    created_at: "2026-08-24T14:30:00Z"
  },
  {
    id: "prop-3",
    title: "Phòng trọ giá rẻ sinh viên có gác - Bình Thạnh TP.HCM gần HUTECH",
    slug: "phong-tro-gia-re-gac-binh-thanh-hcm",
    description: "Phòng sạch sẽ yên tĩnh ngay mặt tiền đường Xô Viết Nghệ Tĩnh, Bình Thạnh. Có gác đúc chắc chắn, vệ sinh khép kín, có chỗ nấu ăn riêng. Đi bộ 5 phút tới đại học HUTECH và GTVT.",
    type: "room",
    price: 3200000,
    deposit: 3200000,
    area: 22,
    address: {
      city: "TP. Hồ Chí Minh",
      district: "Bình Thạnh",
      ward: "Phường 25",
      street: "480 Xô Viết Nghệ Tĩnh",
      full_address: "480 Xô Viết Nghệ Tĩnh, Phường 25, Bình Thạnh, TP. Hồ Chí Minh",
      location: { type: "Point", coordinates: [106.7145, 10.8032] }
    },
    expenses: {
      electricity: 3500,
      water: 100000,
      water_unit: "person",
      internet: 80000,
      service: 100000
    },
    amenities: [
      "air_conditioner", "parking", "no_owner", "free_time", "mezzanine"
    ],
    images: [
      "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1000&q=80"
    ],
    landlord: {
      name: "Nguyễn Văn Tuấn",
      phone: "0988123456",
      zalo_phone: "0988123456",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
    },
    status: "approved",
    views: 289,
    created_at: "2026-08-25T08:15:00Z"
  },
  {
    id: "prop-4",
    title: "Căn hộ Vinhomes Grand Park Thủ Đức 2PN2WC view công viên 36ha",
    slug: "can-ho-vinhomes-grand-park-thu-duc-2pn2wc",
    description: "Cho thuê căn hộ cao cấp Vinhomes Grand Park phân khu Rainbow. Đầy đủ nội thất bếp, rèm, tủ lạnh, tivi, 3 điều hòa. Tiện ích nội khu miễn phí bể bơi, sân tennis, công viên 36ha.",
    type: "apartment",
    price: 7800000,
    deposit: 15000000,
    area: 59,
    address: {
      city: "TP. Hồ Chí Minh",
      district: "TP. Thủ Đức",
      ward: "Long Thạnh Mỹ",
      street: "Đường Nguyễn Xiển",
      full_address: "Phân khu Rainbow, Vinhomes Grand Park, Long Thạnh Mỹ, TP. Thủ Đức, TP.HCM",
      location: { type: "Point", coordinates: [106.8329, 10.8441] }
    },
    expenses: {
      electricity: 2200,
      water: 18000,
      water_unit: "m3",
      internet: 120000,
      service: 450000
    },
    amenities: [
      "air_conditioner", "heater", "washing_machine", "parking", "elevator", "swimming_pool", "gym", "security_guard"
    ],
    images: [
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80"
    ],
    landlord: {
      name: "Trần Thị Hương",
      phone: "0912987654",
      zalo_phone: "0912987654",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80"
    },
    status: "approved",
    views: 680,
    created_at: "2026-08-25T11:00:00Z"
  },
  {
    id: "prop-5",
    title: "Nhà nguyên căn 3 tầng Thanh Xuân - Ngõ ô tô đỗ cửa, làm văn phòng hoặc ở",
    slug: "nha-nguyen-can-3-tang-thanh-xuan",
    description: "Cho thuê nhà nguyên căn 3 tầng 1 tum tại đường Khuất Duy Tiến, Thanh Xuân. Thiết kế 4 phòng ngủ, 3WC, sân phơi rộng rãi. Thích hợp vừa ở vừa làm văn phòng công ty nhỏ hoặc kinh doanh online.",
    type: "house",
    price: 12500000,
    deposit: 12500000,
    area: 65,
    address: {
      city: "Hà Nội",
      district: "Thanh Xuân",
      ward: "Thanh Xuân Bắc",
      street: "Số 12 Ngõ 102 Khuất Duy Tiến",
      full_address: "Số 12 Ngõ 102 Khuất Duy Tiến, Thanh Xuân Bắc, Thanh Xuân, Hà Nội",
      location: { type: "Point", coordinates: [105.7978, 20.9972] }
    },
    expenses: {
      electricity: 2000,
      water: 15000,
      water_unit: "m3",
      internet: 150000,
      service: 0
    },
    amenities: [
      "air_conditioner", "heater", "parking", "kitchen", "balcony"
    ],
    images: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80"
    ],
    landlord: {
      name: "Nguyễn Văn Tuấn",
      phone: "0988123456",
      zalo_phone: "0988123456",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
    },
    status: "approved",
    views: 420,
    created_at: "2026-08-22T09:00:00Z"
  },
  {
    id: "prop-6",
    title: "Phòng ở ghép KTX cao cấp Homestay Nam/Nữ - Tân Bình gần Sân bay",
    slug: "phong-o-ghep-ktx-homestay-tan-binh",
    description: "Mô hình phòng KTX homestay hiện đại, giường tầng rèm che riêng tư, ổ cắm, đèn đọc sách, tủ khóa cá nhân. Bao trọn gói tất cả chi phí điện nước internet máy lạnh 24/7. Có dọn dẹp vệ sinh 2 lần/tuần.",
    type: "room",
    price: 1800000,
    deposit: 1800000,
    area: 35,
    address: {
      city: "TP. Hồ Chí Minh",
      district: "Tân Bình",
      ward: "Phường 2",
      street: "15 Bạch Đằng",
      full_address: "15 Bạch Đằng, Phường 2, Tân Bình, TP. Hồ Chí Minh",
      location: { type: "Point", coordinates: [106.6667, 10.8125] }
    },
    expenses: {
      electricity: 0,
      water: 0,
      water_unit: "person",
      internet: 0,
      service: 0
    },
    amenities: [
      "air_conditioner", "washing_machine", "parking", "free_time", "no_owner"
    ],
    images: [
      "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1000&q=80"
    ],
    landlord: {
      name: "Trần Thị Hương",
      phone: "0912987654",
      zalo_phone: "0912987654",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80"
    },
    status: "approved",
    views: 195,
    created_at: "2026-08-25T05:00:00Z"
  }
];
