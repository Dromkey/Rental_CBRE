package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type Location struct {
	Type        string    `json:"type" bson:"type"`                 // "Point"
	Coordinates []float64 `json:"coordinates" bson:"coordinates"`   // [longitude, latitude]
}

type Address struct {
	City        string   `json:"city" bson:"city"`
	District    string   `json:"district" bson:"district"`
	Ward        string   `json:"ward" bson:"ward"`
	Street      string   `json:"street" bson:"street"`
	FullAddress string   `json:"full_address" bson:"full_address"`
	Location    Location `json:"location" bson:"location"`
}

type Expenses struct {
	Electricity float64 `json:"electricity" bson:"electricity"` // VNĐ/kWh
	Water       float64 `json:"water" bson:"water"`             // VNĐ/m3 hoặc VNĐ/người
	WaterUnit   string  `json:"water_unit" bson:"water_unit"`   // "m3" hoặc "person"
	Internet    float64 `json:"internet" bson:"internet"`       // VNĐ/tháng
	Service     float64 `json:"service" bson:"service"`         // VNĐ/tháng
}

type Property struct {
	ID          primitive.ObjectID `json:"id,omitempty" bson:"_id,omitempty"`
	Title       string             `json:"title" bson:"title"`
	Slug        string             `json:"slug" bson:"slug"`
	Description string             `json:"description" bson:"description"`
	Type        string             `json:"type" bson:"type"` // "room" (Phòng trọ), "apartment" (Chung cư/Căn hộ), "house" (Nhà nguyên căn), "studio" (Chung cư mini)
	Price       float64            `json:"price" bson:"price"` // VNĐ/tháng
	Deposit     float64            `json:"deposit" bson:"deposit"` // Tiền cọc (VNĐ)
	Area        float64            `json:"area" bson:"area"` // m²
	Address     Address            `json:"address" bson:"address"`
	Expenses    Expenses           `json:"expenses" bson:"expenses"`
	Amenities   []string           `json:"amenities" bson:"amenities"` // ["air_conditioner", "heater", "washing_machine", "parking", "elevator", "no_owner", "free_time", "balcony"]
	Images      []string           `json:"images" bson:"images"`
	LandlordID  primitive.ObjectID `json:"landlord_id" bson:"landlord_id"`
	Landlord    UserSummary        `json:"landlord,omitempty" bson:"-"`
	Status      string             `json:"status" bson:"status"` // "approved", "pending", "rented", "hidden"
	Views       int                `json:"views" bson:"views"`
	CreatedAt   time.Time          `json:"created_at" bson:"created_at"`
	UpdatedAt   time.Time          `json:"updated_at" bson:"updated_at"`
}

type PropertyFilter struct {
	City      string   `form:"city"`
	District  string   `form:"district"`
	Type      string   `form:"type"`
	MinPrice  float64  `form:"min_price"`
	MaxPrice  float64  `form:"max_price"`
	MinArea   float64  `form:"min_area"`
	Amenities []string `form:"amenities"`
	Search    string   `form:"search"`
	Sort      string   `form:"sort"` // "price_asc", "price_desc", "newest"
	Page      int      `form:"page"`
	Limit     int      `form:"limit"`
}
