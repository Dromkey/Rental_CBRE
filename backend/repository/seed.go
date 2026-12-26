package repository

import (
	"time"

	"realestate-backend/models"
	"realestate-backend/utils"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

var (
	adminUserID  = primitive.NewObjectID()
	user1ID      = primitive.NewObjectID()
	tenantUserID = primitive.NewObjectID()
	prop1ID      = primitive.NewObjectID()
	prop2ID      = primitive.NewObjectID()
	prop3ID      = primitive.NewObjectID()
	prop4ID      = primitive.NewObjectID()
	prop5ID      = primitive.NewObjectID()
	prop6ID      = primitive.NewObjectID()
)

func getSeedUsers() []models.User {
	adminHash, _ := utils.HashPassword("wsadjj$$987")
	landlordHash, _ := utils.HashPassword("landlord123")
	tenantHash, _ := utils.HashPassword("tenant123")

	return []models.User{
		{
			ID:           adminUserID,
			Name:         "Quản Trị Viên (Admin)",
			Email:        "admin@taharent.vn",
			Phone:        "0900000000",
			ZaloPhone:    "0900000000",
			PasswordHash: adminHash,
			Role:         "admin",
			Avatar:       "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
			CreatedAt:    time.Now(),
		},
		{
			ID:           user1ID,
			Name:         "Nguyễn Văn Tuấn (Chủ nhà)",
			Email:        "landlord@taharent.vn",
			Phone:        "0988123456",
			ZaloPhone:    "0988123456",
			PasswordHash: landlordHash,
			Role:         "landlord",
			Avatar:       "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
			CreatedAt:    time.Now(),
		},
		{
			ID:           tenantUserID,
			Name:         "Lê Minh Anh (Khách thuê)",
			Email:        "tenant@taharent.vn",
			Phone:        "0933444555",
			ZaloPhone:    "0933444555",
			PasswordHash: tenantHash,
			Role:         "tenant",
			Avatar:       "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
			CreatedAt:    time.Now(),
		},
	}
}

func getSeedInquiries() []models.Inquiry {
	return []models.Inquiry{
		{
			ID:              primitive.NewObjectID(),
			PropertyID:      prop1ID,
			LandlordID:      user1ID,
			TenantID:        tenantUserID,
			PropertyTitle:   "Phòng trọ studio cao cấp full đồ - Cầu Giấy gần ĐH Quốc Gia",
			PropertyAddress: "Số 15 Ngõ 130 Xuân Thủy, Dịch Vọng Hậu, Cầu Giấy, Hà Nội",
			Name:            "Lê Minh Triết",
			Phone:           "0905111222",
			Message:         "Chào chủ nhà, phòng trọ còn trống không ạ? Em muốn hẹn xem phòng vào thứ 7 tuần này.",
			MoveInDate:      "2026-09-01",
			Status:          "pending",
			CreatedAt:       time.Now(),
			UpdatedAt:       time.Now(),
		},
	}
}

func getSeedProperties() []models.Property {
	return []models.Property{
		{
			ID:          prop1ID,
			Title:       "Phòng trọ studio cao cấp full đồ - Cầu Giấy gần ĐH Quốc Gia",
			Slug:        "phong-tro-studio-cao-cap-full-do-cau-giay",
			Description: "Phòng mới xây 100%, thoáng mát, trang bị đầy đủ điều hòa Inverter, bình nóng lạnh, tủ lạnh, gác xép cao đứng thoải mái, máy giặt chung sân phơi tầng 6. An ninh 24/7 khóa vân tay, không chung chủ, giờ giấc tự do.",
			Type:        "studio",
			Price:       4200000,
			Deposit:     4200000,
			Area:        28,
			Address: models.Address{
				City:        "Hà Nội",
				District:    "Cầu Giấy",
				Ward:        "Dịch Vọng Hậu",
				Street:      "Số 15 Ngõ 130 Xuân Thủy",
				FullAddress: "Số 15 Ngõ 130 Xuân Thủy, Dịch Vọng Hậu, Cầu Giấy, Hà Nội",
				Location: models.Location{
					Type:        "Point",
					Coordinates: []float64{105.7831, 21.0368},
				},
			},
			Expenses: models.Expenses{
				Electricity: 3800,
				Water:       100000,
				WaterUnit:   "person",
				Internet:    100000,
				Service:     150000,
			},
			Amenities: []string{
				"air_conditioner", "heater", "washing_machine", "parking", "elevator", "no_owner", "free_time", "balcony", "fingerprint_lock",
			},
			Images: []string{
				"https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80",
				"https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80",
				"https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80",
			},
			LandlordID: user1ID,
			Status:     "approved",
			Views:      342,
			CreatedAt:  time.Now().Add(-48 * time.Hour),
		},
		{
			ID:          prop2ID,
			Title:       "Căn hộ chung cư mini 1PN + 1K - Đống Đa gần Vincom Nguyễn Chí Thanh",
			Slug:        "can-ho-chung-cu-mini-1pn-1k-dong-da",
			Description: "Căn hộ thiết kế hiện đại sang trọng, phòng khách tách biệt phòng ngủ, có ban công trồng cây siêu chill. Nội thất cao cấp nhập khẩu, tủ bếp từ, hút mùi, sofa. Giờ giấc tự do 24/24.",
			Type:        "apartment",
			Price:       6500000,
			Deposit:     6500000,
			Area:        40,
			Address: models.Address{
				City:        "Hà Nội",
				District:    "Đống Đa",
				Ward:        "Láng Thượng",
				Street:      "Số 88 Ngõ 62 Nguyễn Chí Thanh",
				FullAddress: "Số 88 Ngõ 62 Nguyễn Chí Thanh, Láng Thượng, Đống Đa, Hà Nội",
				Location: models.Location{
					Type:        "Point",
					Coordinates: []float64{105.8089, 21.0224},
				},
			},
			Expenses: models.Expenses{
				Electricity: 3500,
				Water:       30000,
				WaterUnit:   "m3",
				Internet:    100000,
				Service:     200000,
			},
			Amenities: []string{
				"air_conditioner", "heater", "washing_machine", "parking", "elevator", "kitchen", "balcony", "security_guard",
			},
			Images: []string{
				"https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80",
				"https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80",
				"https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1000&q=80",
			},
			LandlordID: user1ID,
			Status:     "approved",
			Views:      512,
			CreatedAt:  time.Now().Add(-24 * time.Hour),
		},
		{
			ID:          prop3ID,
			Title:       "Phòng trọ giá rẻ sinh viên có gác - Bình Thạnh TP.HCM gần HUTECH",
			Slug:        "phong-tro-gia-re-gac-binh-thanh-hcm",
			Description: "Phòng sạch sẽ yên tĩnh ngay mặt tiền đường Xô Viết Nghệ Tĩnh, Bình Thạnh. Có gác đúc chắc chắn, vệ sinh khép kín, có chỗ nấu ăn riêng. Đi bộ 5 phút tới đại học HUTECH và GTVT.",
			Type:        "room",
			Price:       3200000,
			Deposit:     3200000,
			Area:        22,
			Address: models.Address{
				City:        "TP. Hồ Chí Minh",
				District:    "Bình Thạnh",
				Ward:        "Phường 25",
				Street:      "480 Xô Viết Nghệ Tĩnh",
				FullAddress: "480 Xô Viết Nghệ Tĩnh, Phường 25, Bình Thạnh, TP. Hồ Chí Minh",
				Location: models.Location{
					Type:        "Point",
					Coordinates: []float64{106.7145, 10.8032},
				},
			},
			Expenses: models.Expenses{
				Electricity: 3500,
				Water:       100000,
				WaterUnit:   "person",
				Internet:    80000,
				Service:     100000,
			},
			Amenities: []string{
				"air_conditioner", "parking", "no_owner", "free_time", "mezzanine",
			},
			Images: []string{
				"https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=1000&q=80",
				"https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1000&q=80",
			},
			LandlordID: user1ID,
			Status:     "approved",
			Views:      289,
			CreatedAt:  time.Now().Add(-12 * time.Hour),
		},
		{
			ID:          prop4ID,
			Title:       "Căn hộ Vinhomes Grand Park Thủ Đức 2PN2WC view công viên 36ha",
			Slug:        "can-ho-vinhomes-grand-park-thu-duc-2pn2wc",
			Description: "Cho thuê căn hộ cao cấp Vinhomes Grand Park phân khu Rainbow. Đầy đủ nội thất bếp, rèm, tủ lạnh, tivi, 3 điều hòa. Tiện ích nội khu miễn phí bể bơi, sân tennis, công viên 36ha.",
			Type:        "apartment",
			Price:       7800000,
			Deposit:     15000000,
			Area:        59,
			Address: models.Address{
				City:        "TP. Hồ Chí Minh",
				District:    "TP. Thủ Đức",
				Ward:        "Long Thạnh Mỹ",
				Street:      "Đường Nguyễn Xiển",
				FullAddress: "Phân khu Rainbow, Vinhomes Grand Park, Long Thạnh Mỹ, TP. Thủ Đức, TP.HCM",
				Location: models.Location{
					Type:        "Point",
					Coordinates: []float64{106.8329, 10.8441},
				},
			},
			Expenses: models.Expenses{
				Electricity: 2200,
				Water:       18000,
				WaterUnit:   "m3",
				Internet:    120000,
				Service:     450000,
			},
			Amenities: []string{
				"air_conditioner", "heater", "washing_machine", "parking", "elevator", "swimming_pool", "gym", "security_guard", "park",
			},
			Images: []string{
				"https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80",
				"https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80",
				"https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80",
			},
			LandlordID: user1ID,
			Status:     "approved",
			Views:      680,
			CreatedAt:  time.Now().Add(-6 * time.Hour),
		},
		{
			ID:          prop5ID,
			Title:       "Nhà nguyên căn 3 tầng Thanh Xuân - Ngõ ô tô đỗ cửa, làm văn phòng hoặc ở",
			Slug:        "nha-nguyen-can-3-tang-thanh-xuan",
			Description: "Cho thuê nhà nguyên căn 3 tầng 1 tum tại đường Khuất Duy Tiến, Thanh Xuân. Thiết kế 4 phòng ngủ, 3WC, sân phơi rộng rãi. Thích hợp vừa ở vừa làm văn phòng công ty nhỏ hoặc kinh doanh online.",
			Type:        "house",
			Price:       12500000,
			Deposit:     12500000,
			Area:        65,
			Address: models.Address{
				City:        "Hà Nội",
				District:    "Thanh Xuân",
				Ward:        "Thanh Xuân Bắc",
				Street:      "Số 12 Ngõ 102 Khuất Duy Tiến",
				FullAddress: "Số 12 Ngõ 102 Khuất Duy Tiến, Thanh Xuân Bắc, Thanh Xuân, Hà Nội",
				Location: models.Location{
					Type:        "Point",
					Coordinates: []float64{105.7978, 20.9972},
				},
			},
			Expenses: models.Expenses{
				Electricity: 2000,
				Water:       15000,
				WaterUnit:   "m3",
				Internet:    150000,
				Service:     0,
			},
			Amenities: []string{
				"air_conditioner", "heater", "parking", "kitchen", "balcony", "terrace",
			},
			Images: []string{
				"https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80",
				"https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80",
			},
			LandlordID: user1ID,
			Status:     "approved",
			Views:      420,
			CreatedAt:  time.Now().Add(-72 * time.Hour),
		},
		{
			ID:          prop6ID,
			Title:       "Phòng ở ghép ktx cao cấp Homestay Nam/Nữ - Tân Bình gần Sân bay",
			Slug:        "phong-o-ghep-ktx-homestay-tan-binh",
			Description: "Mô hình phòng KTX homestay hiện đại, giường tầng rèm che riêng tư, ổ cắm, đèn đọc sách, tủ khóa cá nhân. Bao trọn gói tất cả chi phí điện nước internet máy lạnh 24/7. Có dọn dẹp vệ sinh 2 lần/tần.",
			Type:        "room",
			Price:       1800000,
			Deposit:     1800000,
			Area:        35,
			Address: models.Address{
				City:        "TP. Hồ Chí Minh",
				District:    "Tân Bình",
				Ward:        "Phường 2",
				Street:      "15 Bạch Đằng",
				FullAddress: "15 Bạch Đằng, Phường 2, Tân Bình, TP. Hồ Chí Minh",
				Location: models.Location{
					Type:        "Point",
					Coordinates: []float64{106.6667, 10.8125},
				},
			},
			Expenses: models.Expenses{
				Electricity: 0,
				Water:       0,
				WaterUnit:   "person",
				Internet:    0,
				Service:     0,
			},
			Amenities: []string{
				"air_conditioner", "washing_machine", "parking", "free_time", "no_owner", "wifi_free",
			},
			Images: []string{
				"https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80",
				"https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1000&q=80",
			},
			LandlordID: user1ID,
			Status:     "pending",
			Views:      195,
			CreatedAt:  time.Now().Add(-18 * time.Hour),
		},
	}
}
